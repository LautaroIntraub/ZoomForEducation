"use client"

import { useRef, useCallback } from "react"

/**
 * Hook para monitorear el estado de cámara y micrófono del usuario
 * Sistema SIMPLIFICADO: Solo tarjetas amarillas (2 amarillas = 1 roja = expulsión)
 * @param {Function} verifyMediaAccess - Función para verificar acceso a medios
 * @param {Object} options - Opciones de configuración
 * @param {number} options.strikeTimeout - Tiempo antes de dar tarjeta amarilla (5 segundos por defecto)
 * @param {boolean} options.disabled - Si es true, no se activa el monitoreo (para hosts)
 */
export function useMonitoring(verifyMediaAccess, options = {}) {
  const {
    strikeTimeout = 5000, // Tiempo antes de dar tarjeta amarilla (5 segundos)
    disabled = false, // Agregar opción disabled para hosts
  } = options

  const strikeTimeoutRef = useRef(null)
  const lastViolationRef = useRef({ cam: false, mic: false })
  const onAddYellowCardRef = useRef(null)

  const setupMonitoring = useCallback(
    (client, myUserId, setWarning, setWasKicked, setJoined, setZoomJoined, onAddYellowCard = null) => {
      if (disabled) {
        console.log("🎧 Monitoreo DESACTIVADO - Usuario es host/anfitrión")
        return
      }

      console.log("🎧 Monitoreo activado - Sistema de Strikes")
      console.log("⚙️ Configuración:", {
        strikeTimeout: `${strikeTimeout}ms`,
        modo: "Solo tarjetas amarillas (2 amarillas = 1 roja = expulsión)",
      })

      // Guardar callback de strikes
      onAddYellowCardRef.current = onAddYellowCard

      if (!onAddYellowCard) {
        console.warn("⚠️ Sistema de strikes NO conectado - onAddYellowCard es null")
        return
      }

      client.on("user-updated", (payload) => {
        const updates = Array.isArray(payload) ? payload : payload?.users || []
        if (!updates.length) return

        for (const u of updates) {
          if (!myUserId || u.userId === myUserId) {
            const camApagada = u.bVideoOn === false
            const micApagado = u.muted === true

            // Siempre monitorear ambos (cámara y micrófono)
            const hasViolation = camApagada || micApagado

            if (hasViolation) {
              // Determinar el mensaje de advertencia
              let warningMsg = "⚠️ "
              if (camApagada && micApagado) {
                warningMsg += "Mantené cámara y micrófono encendidos o recibirás una tarjeta amarilla."
              } else if (camApagada) {
                warningMsg += "Mantené la cámara encendida o recibirás una tarjeta amarilla."
              } else {
                warningMsg += "Mantené el micrófono encendido o recibirás una tarjeta amarilla."
              }

              console.warn("🚨 Infracción detectada:", {
                camara: camApagada ? "❌ Apagada" : "✅ Encendida",
                microfono: micApagado ? "❌ Apagado" : "✅ Encendido",
                timeout: `${strikeTimeout}ms`,
              })

              setWarning(warningMsg)

              // Limpiar timeout anterior
              clearTimeout(strikeTimeoutRef.current)

              // Dar tarjeta amarilla después del timeout
              strikeTimeoutRef.current = setTimeout(() => {
                console.warn("🟨 Disparando tarjeta amarilla por infracción")

                let reason = ""
                if (camApagada && micApagado) {
                  reason = "Cámara y micrófono apagados"
                } else if (camApagada) {
                  reason = "Cámara apagada"
                } else {
                  reason = "Micrófono apagado"
                }

                onAddYellowCardRef.current(reason)
                setWarning(null)
              }, strikeTimeout)

              // Actualizar última violación
              lastViolationRef.current = { cam: camApagada, mic: micApagado }
            } else {
              // Todo está correcto - limpiar advertencias y timeouts
              clearTimeout(strikeTimeoutRef.current)
              setWarning(null)
              lastViolationRef.current = { cam: false, mic: false }
            }
          }
        }
      })
    },
    [verifyMediaAccess, strikeTimeout, disabled], // Agregar disabled a dependencias
  )

  return { setupMonitoring }
}

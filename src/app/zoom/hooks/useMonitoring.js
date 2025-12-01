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
    initialGracePeriod = 10000, // Período inicial sin monitoreo (10 segundos)
  } = options

  const strikeTimeoutRef = useRef(null)
  const lastViolationRef = useRef({ cam: false, mic: false })
  const onAddYellowCardRef = useRef(null)
  const myUserIdRef = useRef(null)

  const isGracePeriodRef = useRef(true)
  const hasStartedGraceTimerRef = useRef(false)

  // Función auxiliar para verificar estado del usuario
  const checkUserStatus = useCallback((user, setWarning) => {
    if (isGracePeriodRef.current) {
        return
    }

    if (!user) return

    const camApagada = user.bVideoOn === false
    const micApagado = user.muted === true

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

      // Limpiar timeout anterior si existe (para reiniciar contador o mantener el actual)
      // En este caso, si ya hay infracción, queremos mantener el timeout original si es la misma infracción?
      // La lógica original reseteaba el timeout cada vez que llegaba un update con violación?
      // Revisando lógica original:
      // clearTimeout(strikeTimeoutRef.current)
      // strikeTimeoutRef.current = setTimeout(...)
      // Esto significa que CADA update reseteaba el timer. Esto podría ser un bug si hay muchos updates.
      // Pero user-updated solo llega cuando CAMBIA algo.
      // Si no cambia, no llega evento.
      
      // Sin embargo, para checkUserStatus (llamado manualmente), si llamamos repetidamente podría resetear.
      // Pero solo llamaremos al entrar a sala o cambiar estado.

      if (strikeTimeoutRef.current) {
         // Si ya hay un timer corriendo, ¿lo dejamos?
         // El comportamiento original era resetearlo. Mantengamos comportamiento original por ahora.
         clearTimeout(strikeTimeoutRef.current)
      }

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

        if (onAddYellowCardRef.current) {
            onAddYellowCardRef.current(reason)
        }
        setWarning(null)
        strikeTimeoutRef.current = null
      }, strikeTimeout)

      // Actualizar última violación
      lastViolationRef.current = { cam: camApagada, mic: micApagado }
    } else {
      // Todo está correcto - limpiar advertencias y timeouts
      if (strikeTimeoutRef.current) {
        clearTimeout(strikeTimeoutRef.current)
        strikeTimeoutRef.current = null
      }
      setWarning(null)
      lastViolationRef.current = { cam: false, mic: false }
    }
  }, [strikeTimeout])

const attemptStartGracePeriod = useCallback(async (client, setWarning) => {
    if (hasStartedGraceTimerRef.current) return; 
    
    try {
        const users = await client.getAttendees();
        
        if (!users || users.length < 2) {
            return;
        }

        hasStartedGraceTimerRef.current = true;
        console.log(`🛡️ REUNIÓN DETECTADA (${users.length} participantes) -> Iniciando cuenta regresiva (${initialGracePeriod/1000}s)`);

        setTimeout(async () => {
            isGracePeriodRef.current = false
            console.log("🛡️ Fin de inmunidad -> Monitoreo estricto ACTIVADO")
            
            try {
                if (client && client.getCurrentUser) {
                    const currentUser = await client.getCurrentUser()
                    if (currentUser) checkUserStatus(currentUser, setWarning)
                }
            } catch (e) {
                console.error("Error post-gracia:", e)
            }
        }, initialGracePeriod)

    } catch (error) {
    }
  }, [initialGracePeriod, checkUserStatus]);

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

      // Guardar callback de strikes y userId inicial
      onAddYellowCardRef.current = onAddYellowCard
      myUserIdRef.current = myUserId

      if (!onAddYellowCard) {
        console.warn("⚠️ Sistema de strikes NO conectado - onAddYellowCard es null")
        return
      }

      isGracePeriodRef.current = true
      hasStartedGraceTimerRef.current = false

      // 1. Listener para actualizaciones de usuario (comportamiento original mejorado)
      client.on("user-updated", (payload) => {
        attemptStartGracePeriod(client, setWarning)
        const updates = Array.isArray(payload) ? payload : payload?.users || []
        if (!updates.length) return

        // Usar el ref para el ID actual, ya que puede cambiar en breakout rooms
        const currentUserId = myUserIdRef.current

        for (const u of updates) {
          if (!currentUserId || u.userId === currentUserId) {
            checkUserStatus(u, setWarning)
          }
        }
      })

      client.on("user-added", () => {
        attemptStartGracePeriod(client, setWarning)
      })

      // 2. Listener para cambios de sala (Breakout Rooms)
      client.on("room-state-change", async () => {
       isGracePeriodRef.current = true
         setTimeout(() => { isGracePeriodRef.current = false }, 3000)
      })
    },
    [verifyMediaAccess, strikeTimeout, disabled, checkUserStatus],
  )

  return { setupMonitoring }
}

"use client"

import { useRef, useCallback } from "react"

export function useMonitoring(verifyMediaAccess) {
  const timeoutIdRef = useRef(null)

  const setupMonitoring = useCallback(
    (client, myUserId, setWarning, setWasKicked, setJoined, setZoomJoined) => {
      console.log("🎧 Monitoreo activado (Embedded)")

      client.on("user-updated", (payload) => {
        const updates = Array.isArray(payload) ? payload : payload?.users || []
        if (!updates.length) return

        for (const u of updates) {
          if (!myUserId || u.userId === myUserId) {
            const camApagada = u.bVideoOn === false
            const micApagado = u.muted === true

            if (camApagada || micApagado) {
              console.warn("🚨 Se detectó cámara o micrófono apagados")
              setWarning("⚠️ Mantene micrófono y cámara encendidos o serás enviado a sala de espera.")

              clearTimeout(timeoutIdRef.current)
              timeoutIdRef.current = setTimeout(async () => {
                try {
                  console.error("🚫 Alumno removido por infracción")
                  setWarning(null)

                  setWasKicked(true)

                  await client.leaveMeeting()
                  if (client.close) client.close()

                  setJoined(false)
                  if (setZoomJoined) {
                    setZoomJoined(false)
                  }

                  verifyMediaAccess()
                } catch (e) {
                  console.error("❌ Error al salir del meeting:", e)
                }
              }, 14000)
            } else {
              clearTimeout(timeoutIdRef.current)
              setWarning(null)
            }
          }
        }
      })
    },
    [verifyMediaAccess],
  )

  return { setupMonitoring }
}

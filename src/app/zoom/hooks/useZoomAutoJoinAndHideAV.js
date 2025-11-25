"use client"

import { useEffect } from "react"

export function useZoomAutoJoinAndHideAV(joined) {
  useEffect(() => {
    if (!joined) return

    let tries = 0
    const maxTries = 40 

    const interval = setInterval(() => {
      tries++

      // 1) Buscar botones iniciales (antes de cambiar el título)
      const audioInitBtn = document.querySelector('button[title="Audio"]')
      const videoInitBtn = document.querySelector('button[title="Iniciar el vídeo"]')

      if (audioInitBtn) {
        audioInitBtn.click()
      }

      if (videoInitBtn) {
        videoInitBtn.click()
      }

      // 2) Buscar botones ya en estado "activo"
      const audioActiveBtn = document.querySelector(
        'button[title="Silenciar"], button[title="Cancelar silenciar"]'
      )
      const videoActiveBtn = document.querySelector('button[title="Parar el vídeo"]')

      // 3) Ocultarlos cuando ya están en esos estados
      if (audioActiveBtn) {
        audioActiveBtn.style.display = "none"
      }
      if (videoActiveBtn) {
        videoActiveBtn.style.display = "none"
      }

      // 4) Si ya los encontramos y ocultamos, o intentamos muchas veces, paramos
      if ((audioActiveBtn && videoActiveBtn) || tries >= maxTries) {
        clearInterval(interval)
      }
    }, 400)

    return () => clearInterval(interval)
  }, [joined])
}

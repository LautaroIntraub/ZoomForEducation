"use client"

import { useEffect } from "react"

export function useZoomAutoJoinAndHideAV(joined, isHost = false) {
  useEffect(() => {
    if (!joined) return

    const BUTTONS_TO_HIDE_FOR_STUDENTS = [
      'button[title="Silenciar"]',
      'button[title="Cancelar silenciar"]',
      'button[title="Parar el vídeo"]',
      'button[title="Ajustes de audio"]',
      'button[title="Configuración del video…"]',
      'button[title="Información sobre la reunión"]',
    ]

    const BUTTONS_TO_HIDE_FOR_ALL = ['button[title="Salir"]']

    function hideButtons() {
      BUTTONS_TO_HIDE_FOR_ALL.forEach((selector) => {
        const btn = document.querySelector(selector)
        if (btn) {
          btn.style.display = "none"
        }
      })

      if (!isHost) {
        BUTTONS_TO_HIDE_FOR_STUDENTS.forEach((selector) => {
          const btn = document.querySelector(selector)
          if (btn) {
            btn.style.display = "none"
          }
        })
      }
    }

    let audioClicked = false
    let videoClicked = false

    const clickInterval = setInterval(() => {
      if (!audioClicked) {
        const audioBtn = document.querySelector('button[title="Audio"]')
        if (audioBtn) {
          audioBtn.click()
          audioClicked = true
        }
      }

      if (!videoClicked) {
        const videoBtn = document.querySelector('button[title="Iniciar el vídeo"]')
        if (videoBtn) {
          videoBtn.click()
          videoClicked = true
        }
      }

      if (audioClicked && videoClicked) {
        clearInterval(clickInterval)
      }
    }, 400)

    const hideInterval = setInterval(() => {
      hideButtons()
    }, 3000)

    return () => {
      clearInterval(clickInterval)
      clearInterval(hideInterval)
    }
  }, [joined, isHost])
}

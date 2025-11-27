"use client"

import { useMediaAccess } from "./useMediaAccess"
import { useAudioLevelMonitor } from "./useAudioLevelMonitor"
import { useRef } from "react"

/**
 * Hook extendido que incluye monitoreo de nivel de audio
 * @param {Object} options - Opciones de configuración
 * @param {boolean} options.isHost - Si es host, no requiere verificación estricta de medios
 * @param {number} options.noiseThreshold - Umbral de ruido
 * @param {number} options.noiseDuration - Duración de ruido para considerar excesivo
 */
export function useMediaAccessWithAudio(options = {}) {
  const { isHost = false, ...audioOptions } = options
  const streamRef = useRef(null)

  const mediaAccess = useMediaAccess({ isHost })

  // Monitorear nivel de audio del stream
  const audioMonitor = useAudioLevelMonitor(mediaAccess.streamRef?.current || streamRef.current, audioOptions)

  return {
    ...mediaAccess,
    ...audioMonitor,
  }
}

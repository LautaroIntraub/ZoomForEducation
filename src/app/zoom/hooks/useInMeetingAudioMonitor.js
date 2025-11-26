"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAudioLevelMonitor } from "./useAudioLevelMonitor";

/**
 * Hook para monitorear audio durante la reunión activa
 * Se activa automáticamente cuando joined=true
 */
export function useInMeetingAudioMonitor(joined, options = {}) {
  const [meetingStream, setMeetingStream] = useState(null);
  const [error, setError] = useState(null);
  const streamRef = useRef(null);

  const {
    noiseThreshold = 60,
    noiseDuration = 3000,
    onNoiseDetected,
  } = options;

  // Monitorear el stream de la reunión
  const { audioLevel, isNoisy, noisyTime } = useAudioLevelMonitor(
    meetingStream,
    {
      noiseThreshold,
      noiseDuration,
    }
  );

  // Iniciar captura de audio cuando se une a la reunión
  const startMeetingMonitoring = useCallback(async () => {
    try {
      // Capturar solo audio (sin video) para monitoreo
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });

      streamRef.current = stream;
      setMeetingStream(stream);
      setError(null);
      console.log("✅ Monitoreo de audio en reunión iniciado");
    } catch (err) {
      console.error("❌ Error al iniciar monitoreo en reunión:", err);
      setError(err.message);
    }
  }, []);

  // Detener monitoreo
  const stopMeetingMonitoring = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setMeetingStream(null);
      console.log("⏹️ Monitoreo de audio en reunión detenido");
    }
  }, []);

  // Callback cuando se detecta ruido (solo una vez por incidente)
  const hasNotifiedRef = useRef(false);

  useEffect(() => {
    if (isNoisy && onNoiseDetected && !hasNotifiedRef.current) {
      // Solo notificar una vez cuando se detecta ruido sostenido
      onNoiseDetected({ audioLevel, noisyTime });
      hasNotifiedRef.current = true;
    } else if (!isNoisy && hasNotifiedRef.current) {
      // Reset cuando el ruido cesa
      hasNotifiedRef.current = false;
    }
  }, [isNoisy, audioLevel, noisyTime, onNoiseDetected]);

  // Iniciar/detener monitoreo según estado de reunión
  useEffect(() => {
    if (joined) {
      startMeetingMonitoring();
    } else {
      stopMeetingMonitoring();
    }

    return () => {
      stopMeetingMonitoring();
    };
  }, [joined, startMeetingMonitoring, stopMeetingMonitoring]);

  return {
    audioLevel,
    isNoisy,
    noisyTime,
    error,
    stopMeetingMonitoring,
  };
}

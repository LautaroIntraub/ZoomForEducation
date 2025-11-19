import { useRef, useState, useEffect, useCallback } from "react";

/**
 * Hook para monitorear el nivel de audio del micrófono
 * @param {MediaStream} stream - Stream de audio del micrófono
 * @param {Object} options - Opciones de configuración
 * @param {number} options.noiseThreshold - Umbral de ruido (0-100), default: 50
 * @param {number} options.noiseDuration - Duración en ms para considerar ruido excesivo, default: 3000
 * @returns {Object} - Estado del monitoreo de audio
 */
export function useAudioLevelMonitor(stream, options = {}) {
  const {
    noiseThreshold = 30, // Umbral de ruido (0-100)
    noiseDuration = 1000, // 3 segundos de ruido excesivo
  } = options;

  const [audioLevel, setAudioLevel] = useState(0);
  const [isNoisy, setIsNoisy] = useState(false);
  const [noisyTime, setNoisyTime] = useState(0);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const animationFrameRef = useRef(null);
  const noisyStartTimeRef = useRef(null);

  const startMonitoring = useCallback(() => {
    if (!stream) return;

    try {
      // Crear contexto de audio
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();

      // Crear analizador
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.smoothingTimeConstant = 0.8;

      // Conectar stream al analizador
      sourceRef.current =
        audioContextRef.current.createMediaStreamSource(stream);
      sourceRef.current.connect(analyserRef.current);

      // Iniciar análisis
      analyzeAudio();
    } catch (err) {
      console.error("Error al iniciar monitoreo de audio:", err);
    }
  }, [stream]);

  const analyzeAudio = () => {
    if (!analyserRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const checkLevel = () => {
      analyserRef.current.getByteFrequencyData(dataArray);

      // Calcular nivel promedio (0-255) y convertir a 0-100
      const average =
        dataArray.reduce((sum, value) => sum + value, 0) / bufferLength;
      const level = Math.round((average / 255) * 100);

      setAudioLevel(level);

      // Detectar ruido excesivo
      if (level > noiseThreshold) {
        if (!noisyStartTimeRef.current) {
          noisyStartTimeRef.current = Date.now();
        }

        const elapsed = Date.now() - noisyStartTimeRef.current;
        setNoisyTime(elapsed);

        if (elapsed >= noiseDuration) {
          setIsNoisy(true);
        }
      } else {
        noisyStartTimeRef.current = null;
        setNoisyTime(0);
        setIsNoisy(false);
      }

      animationFrameRef.current = requestAnimationFrame(checkLevel);
    };

    checkLevel();
  };

  const stopMonitoring = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    noisyStartTimeRef.current = null;
    setAudioLevel(0);
    setIsNoisy(false);
    setNoisyTime(0);
  }, []);

  useEffect(() => {
    if (stream) {
      startMonitoring();
    }

    return () => {
      stopMonitoring();
    };
  }, [stream, startMonitoring, stopMonitoring]);

  return {
    audioLevel, // Nivel actual (0-100)
    isNoisy, // Si está haciendo mucho ruido
    noisyTime, // Tiempo en ms que ha estado ruidoso
    stopMonitoring,
  };
}

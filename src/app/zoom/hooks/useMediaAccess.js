"use client"

import { useRef, useState, useCallback } from "react"

/**
 * Hook para verificar y gestionar acceso a cámara y micrófono
 * @param {Object} options - Opciones de configuración
 * @param {boolean} options.isHost - Si es host, no requiere verificación estricta
 */
export function useMediaAccess(options = {}) {
  const { isHost = false } = options

  const videoPreviewRef = useRef(null)
  const streamRef = useRef(null)

  const [checking, setChecking] = useState(true)
  const [canJoin, setCanJoin] = useState(false)
  const [error, setError] = useState("")
  const [muted, setMuted] = useState(false)
  const [camOn, setCamOn] = useState(false)

  const verifyMediaAccess = useCallback(async () => {
    setChecking(true)

    if (isHost) {
      console.log("ℹ️ Host: acceso permitido sin verificación de dispositivos")
      setCanJoin(true)
      setError("")
      setChecking(false)
      return
    }

    // Check if we're in a browser environment
    if (typeof window === "undefined" || !navigator?.mediaDevices) {
      setError("⚠️ Acceso a medios no disponible en este entorno.")
      setCanJoin(false)
      setChecking(false)
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      })

      streamRef.current = stream
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream
      }

      const vTrack = stream.getVideoTracks()[0]
      const aTrack = stream.getAudioTracks()[0]
      setCamOn(vTrack.enabled)
      setMuted(!aTrack.enabled)
      setCanJoin(true)
      setError("")
    } catch (err) {
      console.error("❌ Error de acceso:", err)
      setError("⚠️ No se detectó cámara o micrófono habilitado.")
      setCanJoin(false)
    } finally {
      setChecking(false)
    }
  }, [isHost])

  const toggleCamera = useCallback(() => {
    if (!streamRef.current) return
    const track = streamRef.current.getVideoTracks()[0]
    track.enabled = !track.enabled
    setCamOn(track.enabled)
  }, [])

  const toggleMic = useCallback(() => {
    if (!streamRef.current) return
    const track = streamRef.current.getAudioTracks()[0]
    track.enabled = !track.enabled
    setMuted(!track.enabled)
  }, [])

  const stopPreview = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  return {
    videoPreviewRef,
    streamRef,
    checking,
    canJoin,
    error,
    muted,
    camOn,
    verifyMediaAccess,
    toggleCamera,
    toggleMic,
    stopPreview,
  }
}

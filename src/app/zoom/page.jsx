"use client"

import { useEffect, useState, useRef } from "react"
import { useMediaAccessWithAudio } from "./hooks/useMediaAccessWithAudio"
import { useKickTimer } from "./hooks/useKickTimer"
import { useMonitoring } from "./hooks/useMonitoring"
import { useStrikeSystem } from "./hooks/useStrikeSystem"
import { WaitingRoom } from "./components/WaitingRoom"
import { MeetingWarning } from "./components/MeetingWarning"
import { ZoomContainer } from "./components/ZoomContainer"
import { InMeetingAudioAlert } from "./components/InMeetingAudioAlert"
import { InMeetingAudioIndicator } from "./components/InMeetingAudioIndicator"
import { StrikeIndicator } from "./components/StrikeIndicator"
import { StrikeNotification } from "./components/StrikeNotification"
import { useReconnectionLimit, ReconnectionBadge } from "./hooks/useReconnectionLimit"
import { useZoomMeeting } from "./hooks/useZoomMeeting"
import { useInMeetingAudioMonitor } from "./hooks/useInMeetingAudioMonitor"
import { useZoomAutoJoinAndHideAV } from "./hooks/useZoomAutoJoinAndHideAV"
import { SetupLoading } from "./components/SetupLoading"

export default function ZoomPageWithAudio() {
  const [warning, setWarning] = useState(null)
  const [wasKicked, setWasKicked] = useState(false)
  const [showAudioDetails, setShowAudioDetails] = useState(false)
  const [currentStrike, setCurrentStrike] = useState(null)
  const [urlParams, setUrlParams] = useState(null)
  const [joined, setJoined] = useState(false)
  const [hasJoinedOnce, setHasJoinedOnce] = useState(false)
  const [reason, setReason] = useState(null)
  const [showSetupLoading, setShowSetupLoading] = useState(false)
  const clientRef = useRef(null)
  const setZoomJoinedRef = useRef(null)

  useZoomAutoJoinAndHideAV(joined)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlString = window.location.href.replace(/&amp;/g, "&")
      const url = new URL(urlString)
      const params = new URLSearchParams(url.search)

      setUrlParams({
        meetingNumber: params.get("meetingNumber") || process.env.NEXT_PUBLIC_MEETING_NUMBER || "5497286803",
        password: params.get("password") || process.env.NEXT_PUBLIC_MEETING_PASSWORD || "Zpfx3f",
        userName: params.get("userName") || process.env.NEXT_PUBLIC_USER_NAME || "Alumno vigilado",
        signature: params.get("signature"),
        sdkKey: params.get("sdkKey"),
        zoomRole: Number.parseInt(params.get("zoomRole") || "0", 10),
        enableStrikes: params.get("enableStrikes") === "1",
        maxStrikes: Number.parseInt(params.get("maxStrikes") || "3", 10),
        noiseThreshold: Number.parseInt(params.get("noiseThreshold") || "60", 10),
        kickNoCamera: params.get("kickNoCamera") === "1",
        kickNoMic: params.get("kickNoMic") === "1",
        maxReconnects: Number.parseInt(params.get("maxReconnects") || "3", 10),
        kickTimerDuration: Number.parseInt(params.get("kickTimerDuration") || "120", 10),
        kickOnNoise: params.get("kickOnNoise") === "1",
      })
    }
  }, [])

  const {
    count: reconnectCount,
    max: maxReconnects,
    canJoin: canJoinByReconnect,
    hasExceeded: hasExceededReconnects,
    registerReconnect,
    reset: resetReconnects,
  } = useReconnectionLimit({
    meetingId: urlParams?.meetingNumber || "default",
    max: urlParams?.maxReconnects || 3,
  })

  const {
    videoPreviewRef,
    checking,
    canJoin,
    error,
    muted,
    camOn,
    verifyMediaAccess,
    toggleCamera,
    toggleMic,
    stopPreview,
    audioLevel: previewAudioLevel,
    isNoisy: previewIsNoisy,
    noisyTime: previewNoisyTime,
  } = useMediaAccessWithAudio({
    noiseThreshold: urlParams?.noiseThreshold || 60,
    noiseDuration: 3000,
  })

  const { setupMonitoring } = useMonitoring(verifyMediaAccess)

  const { mm, ss, progressPct, cleanupHomeTimers } = useKickTimer(joined, wasKicked)

  const {
    mountRef,
    joined: zoomJoined,
    setJoined: setZoomJoined,
    joinMeeting: zoomJoinMeeting,
  } = useZoomMeeting({
    meetingNumber: urlParams?.meetingNumber || "",
    password: urlParams?.password || "",
    role: urlParams?.zoomRole || 0,
    userName: urlParams?.userName || "Alumno",
    signature: urlParams?.signature,
    sdkKey: urlParams?.sdkKey,
    onJoined: () => {
      setJoined(true)
      setHasJoinedOnce(true)
      setWasKicked(false)
      setReason(null)
      cleanupHomeTimers()
      stopPreview()
    },
    onError: (error) => {
      console.error("Error joining meeting:", error)
      setWarning(`Error al unirse: ${error.message}`)
      setJoined(false)
    },
    onSetupMonitoring: (client, userId) => {
      clientRef.current = client
      setupMonitoring(client, userId, setWarning, setWasKicked, setJoined, setZoomJoinedRef.current)
    },
  })

  useEffect(() => {
    setZoomJoinedRef.current = setZoomJoined
  }, [setZoomJoined])

  const {
    audioLevel: inMeetingAudioLevel,
    isNoisy: inMeetingIsNoisy,
    noisyTime: inMeetingNoisyTime,
  } = useInMeetingAudioMonitor(zoomJoined, {
    noiseThreshold: urlParams?.noiseThreshold || 60,
    noiseDuration: 3000,
    onNoiseDetected: ({ audioLevel, noisyTime }) => {
      if (urlParams?.kickOnNoise && inMeetingIsNoisy) {
        addYellowCard("Ruido excesivo detectado")
      }
    },
  })

  const audioLevel = zoomJoined ? inMeetingAudioLevel : previewAudioLevel
  const isNoisy = zoomJoined ? inMeetingIsNoisy : previewIsNoisy
  const noisyTime = zoomJoined ? inMeetingNoisyTime : previewNoisyTime

  const { yellowCards, redCards, addYellowCard, resetStrikes, isOneCautionAway } = useStrikeSystem({
    yellowCardsForRed: urlParams?.maxStrikes || 3,
    onYellowCard: (strike) => {
      if (!urlParams?.enableStrikes) return
      console.warn("🟨 Tarjeta amarilla recibida:", strike)
      setCurrentStrike(strike)
      setWarning(`⚠️ Tarjeta amarilla: ${strike.reason}`)
      setTimeout(() => setWarning(null), 5000)
    },
    onRedCard: async (strike) => {
      if (!urlParams?.enableStrikes) return
      console.error("🟥 Tarjeta roja recibida:", strike)
      setCurrentStrike(strike)
      setWarning("🚫 TARJETA ROJA: Serás expulsado de la reunión")

      setTimeout(async () => {
        try {
          if (clientRef.current) {
            await clientRef.current.leaveMeeting()
            if (clientRef.current.close) clientRef.current.close()
          }
          setJoined(false)
          setZoomJoined(false)
          setWasKicked(true)
          setReason("strike")
          verifyMediaAccess()
        } catch (e) {
          console.error("Error al expulsar:", e)
        }
      }, 3000)
    },
  })

const handleLeaveMeeting = async () => {
    try {
      if (clientRef.current) {
        await clientRef.current.leaveMeeting()
        if (clientRef.current.close) {
          clientRef.current.close()
        }
      }
    } catch (e) {
      console.error("Error al salir de la reunión:", e)
    } finally {
      setJoined(false)
      setZoomJoined(false)
      setWasKicked(false)
      setReason("user-leave")
      resetStrikes()
      verifyMediaAccess()
    }
  }

  const handleJoinFromWaitingRoom = async () => {
    if (hasExceededReconnects) {
      setReason("max-reconnects")
      setWarning("🔒 Límite de reconexiones alcanzado. Contactá al docente para restablecer tu acceso.")
      return
    }

    if (!canJoin) {
      await verifyMediaAccess()
      return
    }

    if (hasJoinedOnce) {
      registerReconnect()
    }

    setShowSetupLoading(true)
    await zoomJoinMeeting()
  }

useEffect(() => {
  if (!joined || !showSetupLoading) return

  const timeoutId = setTimeout(() => {
    setShowSetupLoading(false)
  }, 6000) // 5 segundos

  return () => clearTimeout(timeoutId)
}, [joined, showSetupLoading])

  useEffect(() => {
    if (wasKicked && !reason) {
      setReason("media-off")
    }
  }, [wasKicked, reason])

  useEffect(() => {
    if (!currentStrike) return
    const id = setTimeout(() => {
      setCurrentStrike(null)
    }, 5000)
    return () => clearTimeout(id)
  }, [currentStrike])

  useEffect(() => {
    if (!zoomJoined) {
      setCurrentStrike(null)
    }
  }, [zoomJoined])

  useEffect(() => {
    if (wasKicked) {
      setCurrentStrike(null)
    }
  }, [wasKicked])

  useEffect(() => {
    verifyMediaAccess()
    return () => {
      stopPreview()
      cleanupHomeTimers()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!urlParams) {
    return <div style={{ color: "white", padding: "20px" }}>Cargando...</div>
  }

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        backgroundColor: "#000",
        color: "#fff",
        position: "relative",
      }}
    >
      <ZoomContainer mountRef={mountRef} joined={zoomJoined} />

      {zoomJoined && showSetupLoading && <SetupLoading />}

      {!zoomJoined && (
        <WaitingRoom
          checking={checking}
          error={error}
          canJoin={canJoin}
          videoPreviewRef={videoPreviewRef}
          camOn={camOn}
          muted={muted}
          wasKicked={wasKicked}
          onToggleCamera={toggleCamera}
          onToggleMic={toggleMic}
          onJoinMeeting={handleJoinFromWaitingRoom}
          onRetry={verifyMediaAccess}
          mm={mm}
          ss={ss}
          progressPct={progressPct}
          showAudioMonitor={true}
          audioLevel={audioLevel}
          isNoisy={isNoisy}
          noisyTime={noisyTime}
          reason={reason}
        />
      )}

      <MeetingWarning message={warning} />

      {zoomJoined && urlParams.enableStrikes && (
        <StrikeIndicator
          yellowCards={yellowCards}
          redCards={redCards}
          isOneCautionAway={isOneCautionAway}
          show={true}
        />
      )}

      {urlParams.enableStrikes && (
        <StrikeNotification strike={currentStrike} onDismiss={() => setCurrentStrike(null)} />
      )}

      {zoomJoined && (
        <>
          <InMeetingAudioIndicator
            audioLevel={audioLevel}
            isNoisy={isNoisy}
            onClick={() => setShowAudioDetails(!showAudioDetails)}
          />

          <InMeetingAudioAlert
            audioLevel={audioLevel}
            isNoisy={isNoisy}
            noisyTime={noisyTime}
            show={showAudioDetails || isNoisy}
          />
        </>
      )}
      
      {zoomJoined && (
        <button
          onClick={handleLeaveMeeting}
          style={{
            position: "absolute",
            top: 50,
            right: 16,
            padding: "8px 16px",
            backgroundColor: "#ff4b4b",
            borderRadius: 999,
            border: "none",
            color: "#fff",
            cursor: "pointer",
            fontWeight: 600,
            zIndex: 9999,
          }}
        >
          Salir
        </button>
      )}
      
      <ReconnectionBadge count={reconnectCount} max={maxReconnects} />
    </div>
  )
}

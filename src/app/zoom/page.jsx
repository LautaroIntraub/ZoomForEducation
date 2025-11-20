"use client"

import { useEffect, useState, useRef } from "react"
import { useMediaAccessWithAudio } from "./hooks/useMediaAccessWithAudio"
import { useKickTimer } from "./hooks/useKickTimer"
import { useMonitoring } from "./hooks/useMonitoring"
import { useInMeetingAudioMonitor } from "./hooks/useInMeetingAudioMonitor"
import { useStrikeSystem } from "./hooks/useStrikeSystem"
import { WaitingRoom } from "./components/WaitingRoom"
import { MeetingWarning } from "./components/MeetingWarning"
import { ZoomContainer } from "./components/ZoomContainer"
import { InMeetingAudioAlert } from "./components/InMeetingAudioAlert"
import { InMeetingAudioIndicator } from "./components/InMeetingAudioIndicator"
import { StrikeIndicator } from "./components/StrikeIndicator"
import { StrikeNotification } from "./components/StrikeNotification"
import { useReconnectionLimit, ReconnectionBadge } from "./hooks/useReconnectionLimit"

export default function ZoomPageWithAudio() {
  const [warning, setWarning] = useState(null)
  const [wasKicked, setWasKicked] = useState(false)
  const [showAudioDetails, setShowAudioDetails] = useState(false)
  const [currentStrike, setCurrentStrike] = useState(null)
  const [urlParams, setUrlParams] = useState(null)
  const [joined, setJoined] = useState(false)
  const [hasJoinedOnce, setHasJoinedOnce] = useState(false)
  const [reason, setReason] = useState(null)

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
        // Settings from Moodle
        enableStrikes: params.get("enableStrikes") === "1",
        maxStrikes: Number.parseInt(params.get("maxStrikes") || "3", 10),
        noiseThreshold: Number.parseInt(params.get("noiseThreshold") || "60", 10),
        kickNoCamera: params.get("kickNoCamera") === "1",
        kickNoMic: params.get("kickNoMic") === "1",
        maxReconnects: Number.parseInt(params.get("maxReconnects") || "3", 10),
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
    audioLevel,
    isNoisy,
    noisyTime,
  } = useMediaAccessWithAudio({
    noiseThreshold: urlParams?.noiseThreshold || 60,
    noiseDuration: 3000,
  })

  const clientRef = useRef(null)
  const mountRef = useRef(null)

  const { setupMonitoring } = useMonitoring(verifyMediaAccess)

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
          setWasKicked(true)
          setReason("strike")
          verifyMediaAccess()
        } catch (e) {
          console.error("Error al expulsar:", e)
        }
      }, 3000)
    },
  })

  const { mm, ss, progressPct, cleanupHomeTimers } = useKickTimer(joined, wasKicked)

  const {
    audioLevel: meetingAudioLevel,
    isNoisy: meetingIsNoisy,
    noisyTime: meetingNoisyTime,
  } = useInMeetingAudioMonitor(joined, {
    noiseThreshold: urlParams?.noiseThreshold || 60,
    noiseDuration: 1000,
    onNoiseDetected: ({ audioLevel, noisyTime }) => {
      if (!urlParams?.enableStrikes) return
      console.warn(`🚨 Ruido excesivo detectado: ${audioLevel}% por ${noisyTime}ms`)
      addYellowCard(`Ruido excesivo: ${audioLevel}%`)
    },
  })

  const joinMeeting = async () => {
    if (!urlParams) return

    if (typeof window === "undefined") {
      console.error("❌ Zoom SDK requires browser environment")
      return
    }

    setJoined(true)
    await new Promise((r) => setTimeout(r, 300))

    try {
      const { default: ZoomMtgEmbedded } = await import("@zoom/meetingsdk/embedded")
      const client = ZoomMtgEmbedded.createClient()
      clientRef.current = client

      await client.init({
        zoomAppRoot: mountRef.current,
        language: "es-ES",
        layout: "default",
        customize: {
          video: {
            isResizable: true,
            viewSizes: {
              default: { width: 550, height: 600 },
            },
            defaultViewType: "active",
            popper: { disableDraggable: true },
          },
          meetingInfo: [],
          toolbar: {
            buttons: [],
            share: false,
            participants: true,
            chat: { popper: { disableDraggable: true } },
          },
        },
      })

      console.log("✅ SDK Meeting Embedded inicializado")

      if (!urlParams.signature) {
        console.error("❌ No signature found in URL params")
        console.error("[v0] urlParams:", urlParams)
        throw new Error("❌ No se encontró firma en los parámetros de la URL")
      }

      await client.join({
        signature: urlParams.signature,
        meetingNumber: urlParams.meetingNumber,
        password: urlParams.password,
        userName: urlParams.userName,
      })

      console.log("✅ Alumno unido correctamente al meeting")

      let myUserId = null
      if (client.getCurrentUser) {
        try {
          const me = await client.getCurrentUser()
          myUserId = me?.userId
        } catch {
          console.warn("⚠️ No se pudo obtener el userId local")
        }
      }

      setupMonitoring(client, myUserId, setWarning, setWasKicked, setJoined, {
        kickNoCamera: urlParams.kickNoCamera,
        kickNoMic: urlParams.kickNoMic,
      })
      setHasJoinedOnce(true)
      setWasKicked(false)
      setReason(null)
      cleanupHomeTimers()
      stopPreview()
    } catch (error) {
      console.error("❌ Error al unirse al meeting:", error)
      setJoined(false)
      verifyMediaAccess()
    }
  }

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
    if (!joined) {
      setCurrentStrike(null)
    }
  }, [joined])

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

  const handleJoinFromWaitingRoom = async () => {
    // 1) Check if user exceeded reconnection limit
    if (hasExceededReconnects) {
      setReason("max-reconnects")
      setWarning("🔒 Límite de reconexiones alcanzado. Contactá al docente para restablecer tu acceso.")
      return
    }

    // 2) Verify media access before allowing join
    if (!canJoin) {
      await verifyMediaAccess()
      return
    }

    // 3) Register reconnection if user has already joined before
    if (hasJoinedOnce) {
      registerReconnect()
    }

    // 4) Clear reason and join meeting
    setReason(null)
    await joinMeeting()
  }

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
      <ZoomContainer mountRef={mountRef} joined={joined} />

      {!joined && (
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

      {joined && urlParams.enableStrikes && (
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

      {joined && (
        <>
          <InMeetingAudioIndicator
            audioLevel={meetingAudioLevel}
            isNoisy={meetingIsNoisy}
            onClick={() => setShowAudioDetails(!showAudioDetails)}
          />

          <InMeetingAudioAlert
            audioLevel={meetingAudioLevel}
            isNoisy={meetingIsNoisy}
            noisyTime={meetingNoisyTime}
            show={showAudioDetails || meetingIsNoisy}
          />
        </>
      )}

      <ReconnectionBadge count={reconnectCount} max={maxReconnects} />
    </div>
  )
}

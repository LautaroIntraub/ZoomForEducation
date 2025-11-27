"use client";

import { useEffect, useState, useRef, useReducer, useCallback } from "react";
import { useMediaAccessWithAudio } from "./hooks/useMediaAccessWithAudio";
import { useKickTimer } from "./hooks/useKickTimer";
import { useMonitoring } from "./hooks/useMonitoring";
import { useStrikeSystem } from "./hooks/useStrikeSystem";
import { WaitingRoom } from "./components/WaitingRoom";
import { MeetingWarning } from "./components/MeetingWarning";
import { ZoomContainer } from "./components/ZoomContainer";
import { InMeetingAudioAlert } from "./components/InMeetingAudioAlert";
import { InMeetingAudioIndicator } from "./components/InMeetingAudioIndicator";
import { StrikeIndicator } from "./components/StrikeIndicator";
import { StrikeNotification } from "./components/StrikeNotification";
import {
  useReconnectionLimit,
  ReconnectionBadge,
} from "./hooks/useReconnectionLimit";
import { useZoomMeeting } from "./hooks/useZoomMeeting";
import { useInMeetingAudioMonitor } from "./hooks/useInMeetingAudioMonitor";
import { useZoomAutoJoinAndHideAV } from "./hooks/useZoomAutoJoinAndHideAV";
import { SetupLoading } from "./components/SetupLoading";
import {
  DEFAULT_VALUES,
  TIMERS,
  KICK_REASONS,
  ERROR_MESSAGES,
} from "./constants";
import { parseUrlParams } from "./utils/urlParamsUtils";
import {
  meetingReducer,
  initialMeetingState,
  MEETING_ACTIONS,
} from "./reducers/meetingReducer";
import { useBreakoutStatus } from "./hooks/useBrakoutStatus";

export default function ZoomPageWithAudio() {
  const [state, dispatch] = useReducer(meetingReducer, initialMeetingState);
  const [urlParams, setUrlParams] = useState(null);
  const [paramError, setParamError] = useState(null);
  const clientRef = useRef(null);
  const setZoomJoinedRef = useRef(null);
  const isVerifyingRef = useRef(false);
  const hasInitializedMediaRef = useRef(false);
  const { isInBreakoutRoom } = useBreakoutStatus(clientRef);

  // Los hosts no están sujetos a reglas disciplinarias
  const isHost = urlParams?.zoomRole === 1;

  useZoomAutoJoinAndHideAV(state.joined, isHost);

  // ==================== INICIALIZACIÓN ====================
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const urlString = window.location.href.replace(/&amp;/g, "&");
        const url = new URL(urlString);
        const parsedParams = parseUrlParams(url);
        setUrlParams(parsedParams);
      } catch (error) {
        console.error("❌ Error al parsear parámetros de URL:", error);
        setParamError(error.message);
        dispatch({ type: MEETING_ACTIONS.SET_WARNING, payload: error.message });
      }
    }
  }, []);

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
    disabled: isHost,
  });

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
    isHost,
    noiseThreshold: urlParams?.noiseThreshold || 60,
    noiseDuration: 3000,
  });

  // ==================== CALLBACKS ESTABILIZADOS ====================
  const handleKick = useCallback((reason) => {
    dispatch({ type: MEETING_ACTIONS.KICKED, payload: reason });
  }, []);

  const handleWarning = useCallback((message) => {
    dispatch({ type: MEETING_ACTIONS.SET_WARNING, payload: message });
  }, []);

  /**
   * Wrapper seguro para verifyMediaAccess que previene llamadas simultáneas
   */
  const safeVerifyMediaAccess = useCallback(async () => {
    // Evitar verificaciones simultáneas
    if (isVerifyingRef.current) {
      console.log("⏳ Verificación ya en progreso, omitiendo...");
      return;
    }

    try {
      isVerifyingRef.current = true;
      await verifyMediaAccess();
    } finally {
      isVerifyingRef.current = false;
    }
  }, [verifyMediaAccess]);

  // Hook de monitoreo - SOLO sistema de strikes
  const { setupMonitoring } = useMonitoring(safeVerifyMediaAccess, {
    strikeTimeout: 5000, // 5 segundos antes de dar tarjeta amarilla
    disabled: isHost,
  });

  const { mm, ss, progressPct, cleanupHomeTimers } = useKickTimer(
    state.joined,
    state.wasKicked
  );

  // ==================== SISTEMA DE STRIKES ====================
  // IMPORTANTE: Debe estar ANTES de useZoomMeeting para que addYellowCard esté disponible
  const {
    yellowCards,
    redCards,
    addYellowCard,
    resetStrikes,
    isOneCautionAway,
  } = useStrikeSystem({
    yellowCardsForRed: urlParams?.maxStrikes || DEFAULT_VALUES.MAX_STRIKES,
    onYellowCard: (strike) => {
      // Los hosts no están sujetos a reglas de strikes
      if (isHost) return;
      if (!urlParams?.enableStrikes) return;
      console.warn("🟨 Tarjeta amarilla recibida:", strike);
      dispatch({ type: MEETING_ACTIONS.SET_STRIKE, payload: strike });
      dispatch({
        type: MEETING_ACTIONS.SET_WARNING,
        payload: ERROR_MESSAGES.YELLOW_CARD(strike.reason),
      });
      setTimeout(
        () => dispatch({ type: MEETING_ACTIONS.CLEAR_WARNING }),
        TIMERS.WARNING_DURATION
      );
    },
    onRedCard: async (strike) => {
      // Los hosts no están sujetos a reglas de strikes
      if (isHost) return;
      console.error("🟥 TARJETA ROJA RECIBIDA → Iniciando expulsión:", strike);
      dispatch({ type: MEETING_ACTIONS.SET_STRIKE, payload: strike });
      dispatch({
        type: MEETING_ACTIONS.SET_WARNING,
        payload: ERROR_MESSAGES.RED_CARD,
      });

      setTimeout(async () => {
        try {
          console.warn("🚫 Expulsando usuario por tarjeta roja...");
          if (clientRef.current) {
            await clientRef.current.leaveMeeting();
            if (clientRef.current.close) clientRef.current.close();
          }
          setZoomJoined(false);
          dispatch({
            type: MEETING_ACTIONS.KICKED,
            payload: KICK_REASONS.STRIKE,
          });
          console.log("✅ Usuario expulsado exitosamente");
          safeVerifyMediaAccess();
        } catch (error) {
          console.error("❌ Error al expulsar por tarjeta roja:", error);
        }
      }, TIMERS.RED_CARD_DELAY);
    },
  });

  // ==================== ZOOM MEETING ====================
  const {
    mountRef,
    joined: zoomJoined,
    setJoined: setZoomJoined,
    joinMeeting: zoomJoinMeeting,
  } = useZoomMeeting({
    meetingNumber: urlParams?.meetingNumber || "",
    password: urlParams?.password || "",
    role: urlParams?.zoomRole || DEFAULT_VALUES.ZOOM_ROLE,
    userName: urlParams?.userName || DEFAULT_VALUES.USER_NAME,
    signature: urlParams?.signature,
    sdkKey: urlParams?.sdkKey,
    onJoined: () => {
      dispatch({ type: MEETING_ACTIONS.JOIN_MEETING });
      cleanupHomeTimers();
      stopPreview();
    },
    onError: (error) => {
      console.error("❌ Error al unirse a la reunión:", error);
      dispatch({
        type: MEETING_ACTIONS.SET_WARNING,
        payload: ERROR_MESSAGES.JOIN_ERROR(error.message),
      });
      dispatch({ type: MEETING_ACTIONS.LEAVE_MEETING });
    },
    onSetupMonitoring: (client, userId) => {
      clientRef.current = client;
      setupMonitoring(
        client,
        userId,
        handleWarning,
        handleKick,
        () => dispatch({ type: MEETING_ACTIONS.LEAVE_MEETING }),
        setZoomJoinedRef.current,
        addYellowCard // ✅ Conectar sistema de strikes con monitoreo
      );
    },
  });

  useEffect(() => {
    setZoomJoinedRef.current = setZoomJoined;
  }, [setZoomJoined]);

  // ==================== MONITOREO DE AUDIO EN REUNIÓN ====================
  const lastNoiseStrikeRef = useRef(0);
  const NOISE_STRIKE_COOLDOWN = 30000;

  const {
    audioLevel: inMeetingAudioLevel,
    isNoisy: inMeetingIsNoisy,
    noisyTime: inMeetingNoisyTime,
  } = useInMeetingAudioMonitor(zoomJoined, {
    noiseThreshold: urlParams?.noiseThreshold || 60,
    noiseDuration: 3000,
    disabled: isHost,
    onNoiseDetected: ({ audioLevel, noisyTime }) => {
      if (isHost) return;
      // Solo si el sistema de strikes está habilitado y kickOnNoise=1
      if (!urlParams?.enableStrikes || !urlParams?.kickOnNoise) return;

      // Cooldown: Evitar múltiples tarjetas por el mismo incidente
      const now = Date.now();
      const timeSinceLastStrike = now - lastNoiseStrikeRef.current;

      if (timeSinceLastStrike < NOISE_STRIKE_COOLDOWN) {
        console.log(
          `⏳ Cooldown activo para tarjeta de ruido (${Math.round(
            (NOISE_STRIKE_COOLDOWN - timeSinceLastStrike) / 1000
          )}s restantes)`
        );
        return;
      }

      console.warn("🔊 Ruido excesivo sostenido detectado:", {
        audioLevel,
        noisyTime: `${(noisyTime / 1000).toFixed(1)}s`,
        threshold: urlParams.noiseThreshold,
      });

      // Disparar tarjeta amarilla
      addYellowCard(
        `Ruido excesivo (${audioLevel}dB durante ${(noisyTime / 1000).toFixed(
          1
        )}s)`
      );
      lastNoiseStrikeRef.current = now;
    },
  });

  const audioLevel = zoomJoined ? inMeetingAudioLevel : previewAudioLevel;
  const isNoisy = zoomJoined ? inMeetingIsNoisy : previewIsNoisy;
  const noisyTime = zoomJoined ? inMeetingNoisyTime : previewNoisyTime;

  // ==================== ACCIONES DE LA REUNIÓN ====================
  const handleLeaveMeeting = useCallback(async () => {
    try {
      if (clientRef.current) {
        await clientRef.current.leaveMeeting();
        if (clientRef.current.close) {
          clientRef.current.close();
        }
      }
    } catch (error) {
      console.error("❌ Error al salir de la reunión:", error);
    } finally {
      setZoomJoined(false);
      dispatch({
        type: MEETING_ACTIONS.LEAVE_MEETING,
        payload: KICK_REASONS.USER_LEAVE,
      });
      resetStrikes();
      safeVerifyMediaAccess();
    }
  }, [resetStrikes, safeVerifyMediaAccess, setZoomJoined]);

  const handleBackToMainSession = useCallback(async () => {
    try {
      if (!clientRef.current) return;
      const result = await clientRef.current.leaveBreakoutRoom();
    } catch (error) {}
  }, []);

  const handleJoinFromWaitingRoom = useCallback(async () => {
    if (!isHost && hasExceededReconnects) {
      dispatch({
        type: MEETING_ACTIONS.KICKED,
        payload: KICK_REASONS.MAX_RECONNECTS,
      });
      dispatch({
        type: MEETING_ACTIONS.SET_WARNING,
        payload: ERROR_MESSAGES.MAX_RECONNECTS,
      });
      return;
    }

    if (!canJoin) {
      await safeVerifyMediaAccess();
      return;
    }

    if (!isHost && state.hasJoinedOnce) {
      registerReconnect();
    }

    await zoomJoinMeeting();
  }, [
    isHost,
    hasExceededReconnects,
    canJoin,
    state.hasJoinedOnce,
    registerReconnect,
    safeVerifyMediaAccess,
    zoomJoinMeeting,
  ]);

  // ==================== EFECTOS CONSOLIDADOS ====================
  // Auto-ocultar setup loading después de unirse
  useEffect(() => {
    if (!state.joined || !state.showSetupLoading) return;

    const timeoutId = setTimeout(() => {
      dispatch({ type: MEETING_ACTIONS.HIDE_SETUP_LOADING });
    }, TIMERS.SETUP_LOADING_DURATION);

    return () => clearTimeout(timeoutId);
  }, [state.joined, state.showSetupLoading]);

  // Gestión de strikes: auto-dismiss y limpieza al salir/ser expulsado
  useEffect(() => {
    // Limpiar strike si salió o fue expulsado
    if (!zoomJoined || state.wasKicked) {
      if (state.currentStrike) {
        dispatch({ type: MEETING_ACTIONS.CLEAR_STRIKE });
      }
      return;
    }

    // Auto-dismiss de notificación de strike después de 5 segundos
    if (state.currentStrike) {
      const timer = setTimeout(() => {
        dispatch({ type: MEETING_ACTIONS.CLEAR_STRIKE });
      }, TIMERS.STRIKE_NOTIFICATION_DURATION);
      return () => clearTimeout(timer);
    }
  }, [zoomJoined, state.wasKicked, state.currentStrike]);

  // Inicialización: verificar acceso a medios (solo una vez en el mount)
  useEffect(() => {
    if (!hasInitializedMediaRef.current) {
      hasInitializedMediaRef.current = true;
      safeVerifyMediaAccess();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      stopPreview();
      cleanupHomeTimers();
    };
  }, [stopPreview, cleanupHomeTimers]);

  // ==================== FUNCIONES DE RENDERIZADO ====================
  /**
   * Renderiza la pantalla de error de configuración
   */
  const renderErrorScreen = () => {
    if (!paramError) return null;

    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          backgroundColor: "#1a1a1a",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "48px", marginBottom: "20px" }}>⚠️</div>
        <h1
          style={{ fontSize: "24px", marginBottom: "16px", color: "#ff4b4b" }}
        >
          Error de Configuración
        </h1>
        <p style={{ maxWidth: "600px", lineHeight: "1.6", color: "#ccc" }}>
          {paramError}
        </p>
      </div>
    );
  };

  /**
   * Renderiza la pantalla de carga inicial
   */
  const renderLoadingScreen = () => {
    if (urlParams) return null;

    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          backgroundColor: "#000",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "40px", marginBottom: "16px" }}>⏳</div>
          <div>Cargando configuración...</div>
        </div>
      </div>
    );
  };

  /**
   * Renderiza la pantalla de setup mientras se carga Zoom
   */
  const renderSetupLoading = () => {
    if (!zoomJoined || !state.showSetupLoading) return null;
    return <SetupLoading />;
  };

  /**
   * Renderiza la sala de espera (cuando no está en la reunión)
   */
  const renderWaitingRoom = () => {
    if (zoomJoined) return null;

    return (
      <WaitingRoom
        checking={checking}
        error={error}
        canJoin={canJoin}
        videoPreviewRef={videoPreviewRef}
        camOn={camOn}
        muted={muted}
        wasKicked={state.wasKicked}
        isHost={isHost} // Pasar isHost al WaitingRoom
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
        reason={state.reason}
      />
    );
  };

  /**
   * Renderiza el sistema de strikes (si está habilitado)
   */
  const renderStrikesSystem = () => {
    if (isHost) return null;
    if (!urlParams.enableStrikes) return null;

    return (
      <>
        {zoomJoined && (
          <StrikeIndicator
            yellowCards={yellowCards}
            redCards={redCards}
            isOneCautionAway={isOneCautionAway}
            show={true}
          />
        )}
        <StrikeNotification
          strike={state.currentStrike}
          onDismiss={() => dispatch({ type: MEETING_ACTIONS.CLEAR_STRIKE })}
        />
      </>
    );
  };

  /**
   * Renderiza los indicadores de audio durante la reunión
   */
  const renderInMeetingAudioMonitors = () => {
    if (isHost) return null;
    if (!zoomJoined) return null;

    return (
      <>
        <InMeetingAudioIndicator
          audioLevel={audioLevel}
          isNoisy={isNoisy}
          onClick={() =>
            dispatch({ type: MEETING_ACTIONS.TOGGLE_AUDIO_DETAILS })
          }
        />
        <InMeetingAudioAlert
          audioLevel={audioLevel}
          isNoisy={isNoisy}
          noisyTime={noisyTime}
          show={state.showAudioDetails || isNoisy}
        />
      </>
    );
  };

  /**
   * Renderiza el botón de salir de la reunión
   */
  const renderLeaveButton = () => {
    if (!zoomJoined) return null;

    return (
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
    );
  };

  /**
   * Renderiza el botón para volver a la sala principal desde una sub-sala
   */
  const renderBackToMainButton = () => {
    //if (!zoomJoined || !isInBreakoutRoom) return null;

    return (
      <button
        onClick={handleBackToMainSession}
        style={{
          position: "absolute",
          top: 150,
          right: 16,
          padding: "8px 16px",
          backgroundColor: "#007bff",
          borderRadius: 999,
          border: "none",
          color: "#fff",
          cursor: "pointer",
          fontWeight: 600,
          zIndex: 9999,
        }}
      >
        Volver a sala principal
      </button>
    );
  };

  // ==================== RENDERIZADO PRINCIPAL ====================
  // Early returns para estados especiales
  if (paramError) return renderErrorScreen();
  if (!urlParams) return renderLoadingScreen();

  // Layout principal - sin lógica condicional anidada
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

      {renderSetupLoading()}
      {renderWaitingRoom()}

      <MeetingWarning message={state.warning} />

      {renderStrikesSystem()}
      {renderInMeetingAudioMonitors()}
      {renderLeaveButton()}
      {renderBackToMainButton()}

      {!isHost && (
        <ReconnectionBadge count={reconnectCount} max={maxReconnects} />
      )}
    </div>
  );
}

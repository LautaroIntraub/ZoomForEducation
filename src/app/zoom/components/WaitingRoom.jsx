"use client"

import { VideoPreview } from "./VideoPreview"
import { MediaControls } from "./MediaControls"
import { JoinButton } from "./JoinButton"
import { KickWarning } from "./KickWarning"
import { AudioLevelIndicator } from "./AudioLevelIndicator"

export function WaitingRoom({
  checking,
  error,
  canJoin,
  videoPreviewRef,
  camOn,
  muted,
  wasKicked,
  onToggleCamera,
  onToggleMic,
  onJoinMeeting,
  onRetry,
  mm,
  ss,
  progressPct,
  // Audio monitoring props (opcionales)
  audioLevel,
  isNoisy,
  noisyTime,
  showAudioMonitor = false,
  reason,
}) {
  const showMaxReconnectMsg = reason === "max-reconnects"

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#111",
        zIndex: 2,
        padding: 20,
        textAlign: "center",
      }}
    >
      <h2 style={{ marginBottom: 20, fontSize: 22 }}>🧑‍💻 Sala de verificación previa</h2>

      {checking && <p>Verificando cámara y micrófono...</p>}

      {error && (
        <p style={{ color: "red", marginBottom: 10 }}>
          {error}
          <br />
          <button
            onClick={onRetry}
            style={{
              marginTop: 10,
              padding: "8px 18px",
              backgroundColor: "#007bff",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            Reintentar
          </button>
        </p>
      )}

      {canJoin && (
        <>
          <VideoPreview videoRef={videoPreviewRef} />

          <MediaControls camOn={camOn} muted={muted} onToggleCamera={onToggleCamera} onToggleMic={onToggleMic} />

          {/* Mostrar indicador de audio si está habilitado */}
          {showAudioMonitor && audioLevel !== undefined && (
            <AudioLevelIndicator audioLevel={audioLevel} isNoisy={isNoisy} noisyTime={noisyTime} />
          )}

          {showMaxReconnectMsg && (
            <div
              style={{
                marginTop: 10,
                padding: "10px 14px",
                borderRadius: 8,
                background: "#2a0000",
                color: "#ffb3b3",
                border: "1px solid #a11",
                maxWidth: 520,
              }}
            >
              <strong>⚠️ No podés ingresar:</strong> superaste la <strong>máxima cantidad de reconexiones</strong>{" "}
              permitidas. Si creés que es un error, contactá al docente para restablecer tu acceso.
            </div>
          )}

          {!showMaxReconnectMsg && <JoinButton camOn={camOn} muted={muted} onClick={onJoinMeeting} />}

          {wasKicked && <KickWarning mm={mm} ss={ss} progressPct={progressPct} />}
        </>
      )}
    </div>
  )
}

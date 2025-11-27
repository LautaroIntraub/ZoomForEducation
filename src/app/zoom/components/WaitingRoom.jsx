"use client"

import { VideoPreview } from "./VideoPreview"
import { JoinButton } from "./JoinButton"
import { KickWarning } from "./KickWarning"
import { AudioLevelIndicator } from "./AudioLevelIndicator"
import { UI_STYLES, UI_MESSAGES, KICK_REASONS } from "../constants"

/**
 * Sala de espera con verificación de medios
 * Permite al usuario verificar cámara y micrófono antes de unirse
 *
 * @param {Object} props - Props del componente
 * @param {boolean} props.checking - Si está verificando permisos
 * @param {string|null} props.error - Error de verificación
 * @param {boolean} props.canJoin - Si puede unirse
 * @param {React.RefObject} props.videoPreviewRef - Ref del video
 * @param {boolean} props.camOn - Si la cámara está encendida
 * @param {boolean} props.muted - Si el micrófono está muteado
 * @param {boolean} props.wasKicked - Si fue expulsado
 * @param {boolean} props.isHost - Si es host/profesor (puede unirse sin restricciones)
 * @param {Function} props.onToggleCamera - Toggle de cámara
 * @param {Function} props.onToggleMic - Toggle de micrófono
 * @param {Function} props.onJoinMeeting - Callback para unirse
 * @param {Function} props.onRetry - Callback para reintentar
 * @param {string} props.mm - Minutos del timer
 * @param {string} props.ss - Segundos del timer
 * @param {number} props.progressPct - Porcentaje de progreso
 * @param {number} props.audioLevel - Nivel de audio (0-100)
 * @param {boolean} props.isNoisy - Si hay ruido excesivo
 * @param {number} props.noisyTime - Tiempo de ruido en ms
 * @param {boolean} props.showAudioMonitor - Si mostrar monitor de audio
 * @param {string|null} props.reason - Razón de expulsión/bloqueo
 */
export function WaitingRoom({
  checking,
  error,
  canJoin,
  videoPreviewRef,
  camOn,
  muted,
  wasKicked,
  isHost = false, // Agregado prop isHost
  onToggleCamera,
  onToggleMic,
  onJoinMeeting,
  onRetry,
  mm,
  ss,
  progressPct,
  audioLevel,
  isNoisy,
  noisyTime,
  showAudioMonitor = false,
  reason,
}) {
  const showMaxReconnectMsg = reason === KICK_REASONS.MAX_RECONNECTS

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: UI_STYLES.COLORS.DARK,
        zIndex: 2,
        padding: 20,
        textAlign: "center",
      }}
    >
      <h2 style={{ marginBottom: 20, fontSize: 22 }}>{UI_MESSAGES.WAITING_ROOM.TITLE}</h2>

      {checking && <p>{UI_MESSAGES.WAITING_ROOM.CHECKING}</p>}

      {error && (
        <p style={{ color: UI_STYLES.COLORS.DANGER, marginBottom: 10 }}>
          {error}
          <br />
          <button
            onClick={onRetry}
            style={{
              marginTop: 10,
              padding: "8px 18px",
              backgroundColor: UI_STYLES.COLORS.INFO,
              color: UI_STYLES.COLORS.LIGHT,
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              transition: "background 0.2s ease",
            }}
          >
            {UI_MESSAGES.WAITING_ROOM.RETRY_BUTTON}
          </button>
        </p>
      )}

      {(canJoin || isHost) && (
        <>
          <VideoPreview videoRef={videoPreviewRef} />

          {/* Mostrar indicador de audio si está habilitado y no es host */}
          {showAudioMonitor && audioLevel !== undefined && !isHost && (
            <AudioLevelIndicator audioLevel={audioLevel} isNoisy={isNoisy} noisyTime={noisyTime} />
          )}

          {/* No mostrar mensaje de max reconnects para hosts */}
          {showMaxReconnectMsg && !isHost && (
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
              <strong>⚠️ {UI_MESSAGES.WAITING_ROOM.MAX_RECONNECT_WARNING}</strong>
            </div>
          )}

          {(!showMaxReconnectMsg || isHost) && (
            <JoinButton camOn={camOn} muted={muted} onClick={onJoinMeeting} isHost={isHost} />
          )}

          {/* No mostrar KickWarning para hosts */}
          {wasKicked && !isHost && <KickWarning mm={mm} ss={ss} progressPct={progressPct} />}
        </>
      )}
    </div>
  )
}

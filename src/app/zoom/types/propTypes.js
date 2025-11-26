/**
 * Tipos y estructuras de datos para props de componentes
 * Esto facilita el mantenimiento y la documentación
 */

/**
 * Props relacionadas con el estado de verificación de medios
 * @typedef {Object} MediaVerificationProps
 * @property {boolean} checking - Si está verificando permisos
 * @property {string|null} error - Error de verificación si existe
 * @property {boolean} canJoin - Si puede unirse a la reunión
 */

/**
 * Props relacionadas con controles de medios (cámara/micrófono)
 * @typedef {Object} MediaControlsProps
 * @property {React.RefObject} videoPreviewRef - Ref del elemento video
 * @property {boolean} camOn - Si la cámara está encendida
 * @property {boolean} muted - Si el micrófono está muteado
 * @property {Function} onToggleCamera - Callback para toggle de cámara
 * @property {Function} onToggleMic - Callback para toggle de micrófono
 */

/**
 * Props relacionadas con el estado de expulsión
 * @typedef {Object} KickStateProps
 * @property {boolean} wasKicked - Si fue expulsado
 * @property {string} mm - Minutos del timer de reconexión
 * @property {string} ss - Segundos del timer de reconexión
 * @property {number} progressPct - Porcentaje de progreso del timer
 * @property {string|null} reason - Razón de la expulsión
 */

/**
 * Props relacionadas con monitoreo de audio
 * @typedef {Object} AudioMonitoringProps
 * @property {boolean} showAudioMonitor - Si debe mostrar el monitor
 * @property {number} audioLevel - Nivel de audio (0-100)
 * @property {boolean} isNoisy - Si hay ruido excesivo
 * @property {number} noisyTime - Tiempo de ruido en ms
 */

/**
 * Props relacionadas con acciones
 * @typedef {Object} ActionProps
 * @property {Function} onJoinMeeting - Callback para unirse
 * @property {Function} onRetry - Callback para reintentar verificación
 */

/**
 * Agrupa props relacionadas en objetos estructurados
 * @param {Object} allProps - Todas las props sin estructurar
 * @returns {Object} Props agrupadas lógicamente
 */
export function groupWaitingRoomProps(allProps) {
  const {
    // Media verification
    checking,
    error,
    canJoin,

    // Media controls
    videoPreviewRef,
    camOn,
    muted,
    onToggleCamera,
    onToggleMic,

    // Kick state
    wasKicked,
    mm,
    ss,
    progressPct,
    reason,

    // Audio monitoring
    showAudioMonitor = false,
    audioLevel,
    isNoisy,
    noisyTime,

    // Actions
    onJoinMeeting,
    onRetry,
  } = allProps;

  return {
    verification: { checking, error, canJoin },
    mediaControls: {
      videoPreviewRef,
      camOn,
      muted,
      onToggleCamera,
      onToggleMic,
    },
    kickState: { wasKicked, mm, ss, progressPct, reason },
    audioMonitoring: { showAudioMonitor, audioLevel, isNoisy, noisyTime },
    actions: { onJoinMeeting, onRetry },
  };
}

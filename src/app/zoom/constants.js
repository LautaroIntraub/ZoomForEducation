// ==================== VALORES POR DEFECTO ====================
export const DEFAULT_VALUES = {
  MEETING_NUMBER: process.env.NEXT_PUBLIC_MEETING_NUMBER || "",
  PASSWORD: process.env.NEXT_PUBLIC_MEETING_PASSWORD || "",
  USER_NAME: process.env.NEXT_PUBLIC_USER_NAME || "Participante",
  ZOOM_ROLE: 0,
  MAX_STRIKES: 2, // 2 amarillas = 1 roja automática
  NOISE_THRESHOLD: 60,
  MAX_RECONNECTS: 3,
  KICK_TIMER_DURATION: 120,
}

// ==================== TIMERS ====================
export const TIMERS = {
  STRIKE_NOTIFICATION_DURATION: 5000,
  RED_CARD_DELAY: 3000,
  SETUP_LOADING_DURATION: 6000,
  WARNING_DURATION: 5000,
}

// ==================== RAZONES DE EXPULSIÓN ====================
export const KICK_REASONS = {
  STRIKE: "strike",
  MEDIA_OFF: "media-off",
  USER_LEAVE: "user-leave",
  MAX_RECONNECTS: "max-reconnects",
}

// ==================== PARÁMETROS REQUERIDOS ====================
export const REQUIRED_PARAMS = ["meetingNumber", "signature", "sdkKey"]

// ==================== ESTADOS DE LA REUNIÓN ====================
export const MEETING_STATES = {
  INITIALIZING: "initializing",
  WAITING_ROOM: "waiting_room",
  JOINING: "joining",
  IN_MEETING: "in_meeting",
  KICKED: "kicked",
  LEFT: "left",
  ERROR: "error",
}

// ==================== MENSAJES DE ERROR ====================
export const ERROR_MESSAGES = {
  MISSING_PARAMS: (params) =>
    `⚠️ Parámetros requeridos faltantes: ${params.join(", ")}. ` +
    `Por favor, verifica que la URL contenga todos los parámetros necesarios.`,
  JOIN_ERROR: (error) => `Error al unirse: ${error}`,
  LEAVE_ERROR: "Error al salir de la reunión",
  RED_CARD: "🚫 TARJETA ROJA: Serás expulsado de la reunión",
  YELLOW_CARD: (reason) => `⚠️ Tarjeta amarilla: ${reason}`,
  MAX_RECONNECTS: "🔒 Límite de reconexiones alcanzado. Contactá al docente para restablecer tu acceso.",
  RETURN_TO_MAIN_ERROR: "Error al intentar volver a la sala principal:",
}

// ==================== ESTILOS UI ====================
export const UI_STYLES = {
  // Colores
  COLORS: {
    PRIMARY: "#28a745",
    DANGER: "#ff4b4b",
    WARNING: "#ffc107",
    SUCCESS: "#28a745",
    INFO: "#007bff",
    DARK: "#111",
    LIGHT: "#fff",
    TRANSPARENT_WHITE: "rgba(255,255,255,0.05)",
    BORDER: "rgba(255,255,255,0.1)",
  },

  // Audio Level Colors
  AUDIO_COLORS: {
    LOW: "#28a745", // Verde
    MEDIUM: "#ffc107", // Amarillo
    HIGH: "#ff4444", // Rojo
  },

  // Tamaños de video preview
  VIDEO_PREVIEW: {
    WIDTH: 320,
    HEIGHT: 240,
    BORDER_RADIUS: 10,
  },

  // Audio indicator
  AUDIO_INDICATOR: {
    BARS: 10,
    LOW_THRESHOLD: 50,
    HIGH_THRESHOLD: 70,
  },
}

// ==================== MENSAJES DE UI ====================
export const UI_MESSAGES = {
  WAITING_ROOM: {
    TITLE: "🧑‍💻 Sala de verificación previa",
    CHECKING: "Verificando cámara y micrófono...",
    RETRY_BUTTON: "Reintentar",
    JOIN_BUTTON: "Ingresar al aula",
    MAX_RECONNECT_WARNING:
      "No podés ingresar: superaste la máxima cantidad de reconexiones permitidas. " +
      "Si creés que es un error, contactá al docente para restablecer tu acceso.",
  },

  AUDIO_MONITOR: {
    LABEL: "🎤 Nivel de audio:",
    NOISE_WARNING: "⚠️ ¡MUCHO RUIDO!",
    NOISE_TIP:
      "⚠️ Tu micrófono está captando mucho ruido. Considera alejarte de " +
      "fuentes de ruido o ajustar la sensibilidad del micrófono.",
  },

  KICK_WARNING: {
    TITLE: "⏳ Reconexión automática en",
    MESSAGE:
      "⚠️ Si se acaba el tiempo y no ha ingresado a la sala con cámara y " +
      "micrófono prendidos, usted volverá a la pantalla principal.",
  },
}

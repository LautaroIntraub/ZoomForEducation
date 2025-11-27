import { DEFAULT_VALUES, REQUIRED_PARAMS } from "../constants";

/**
 * Valida que todos los parámetros requeridos estén presentes en la URL
 * @param {URLSearchParams} params - Parámetros de URL a validar
 * @throws {Error} Si faltan parámetros requeridos
 */
export function validateUrlParams(params) {
  const missing = REQUIRED_PARAMS.filter((p) => !params.get(p));

  if (missing.length > 0) {
    throw new Error(
      `⚠️ Parámetros requeridos faltantes: ${missing.join(", ")}. ` +
        `Por favor, verifica que la URL contenga todos los parámetros necesarios.`
    );
  }
}

/**
 * Parsea y valida los parámetros de URL para la reunión de Zoom
 * @param {URL} url - URL completa con parámetros
 * @returns {Object} Objeto con todos los parámetros parseados
 */
export function parseUrlParams(url) {
  const params = new URLSearchParams(url.search);

  // Validar parámetros requeridos
  validateUrlParams(params);

  return {
    meetingNumber: params.get("meetingNumber") || DEFAULT_VALUES.MEETING_NUMBER,
    password: params.get("password") || DEFAULT_VALUES.PASSWORD,
    userName: params.get("userName") || DEFAULT_VALUES.USER_NAME,
    signature: params.get("signature"),
    sdkKey: params.get("sdkKey"),
    zoomRole: Number.parseInt(
      params.get("zoomRole") || String(DEFAULT_VALUES.ZOOM_ROLE),
      10
    ),
    enableStrikes: params.get("enableStrikes") === "1",
    maxStrikes: Number.parseInt(
      params.get("maxStrikes") || String(DEFAULT_VALUES.MAX_STRIKES),
      10
    ),
    noiseThreshold: Number.parseInt(
      params.get("noiseThreshold") || String(DEFAULT_VALUES.NOISE_THRESHOLD),
      10
    ),
    kickNoCamera: params.get("kickNoCamera") === "1",
    kickNoMic: params.get("kickNoMic") === "1",
    maxReconnects: Number.parseInt(
      params.get("maxReconnects") || String(DEFAULT_VALUES.MAX_RECONNECTS),
      10
    ),
    kickTimerDuration: Number.parseInt(
      params.get("kickTimerDuration") ||
        String(DEFAULT_VALUES.KICK_TIMER_DURATION),
      10
    ),
    kickOnNoise: params.get("kickOnNoise") === "1",
  };
}

/**
 * Extrae y parsea los parámetros de la URL actual
 * @returns {Object|null} Parámetros parseados o null si no hay window
 */
export function extractUrlParams() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const urlString = window.location.href.replace(/&amp;/g, "&");
    const url = new URL(urlString);
    return parseUrlParams(url);
  } catch (error) {
    console.error("❌ Error al parsear parámetros de URL:", error);
    throw error;
  }
}

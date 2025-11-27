import { KICK_REASONS } from "../constants";

/**
 * Estado inicial de la reunión
 */
export const initialMeetingState = {
  joined: false,
  hasJoinedOnce: false,
  wasKicked: false,
  reason: null,
  warning: null,
  showAudioDetails: false,
  currentStrike: null,
  showSetupLoading: false,
};

/**
 * Tipos de acciones para el reducer
 */
export const MEETING_ACTIONS = {
  JOIN_MEETING: "JOIN_MEETING",
  LEAVE_MEETING: "LEAVE_MEETING",
  KICKED: "KICKED",
  SET_WARNING: "SET_WARNING",
  CLEAR_WARNING: "CLEAR_WARNING",
  SET_STRIKE: "SET_STRIKE",
  CLEAR_STRIKE: "CLEAR_STRIKE",
  TOGGLE_AUDIO_DETAILS: "TOGGLE_AUDIO_DETAILS",
  HIDE_SETUP_LOADING: "HIDE_SETUP_LOADING",
};

/**
 * Reducer para manejar el estado de la reunión
 * @param {Object} state - Estado actual
 * @param {Object} action - Acción a ejecutar
 * @returns {Object} Nuevo estado
 */
export function meetingReducer(state, action) {
  switch (action.type) {
    case MEETING_ACTIONS.JOIN_MEETING:
      return {
        ...state,
        joined: true,
        hasJoinedOnce: true,
        wasKicked: false,
        reason: null,
        showSetupLoading: true,
      };

    case MEETING_ACTIONS.LEAVE_MEETING:
      return {
        ...state,
        joined: false,
        wasKicked: false,
        reason: action.payload || KICK_REASONS.USER_LEAVE,
        currentStrike: null,
      };

    case MEETING_ACTIONS.KICKED:
      return {
        ...state,
        joined: false,
        wasKicked: true,
        reason: action.payload || KICK_REASONS.MEDIA_OFF,
        currentStrike: null,
      };

    case MEETING_ACTIONS.SET_WARNING:
      return { ...state, warning: action.payload };

    case MEETING_ACTIONS.CLEAR_WARNING:
      return { ...state, warning: null };

    case MEETING_ACTIONS.SET_STRIKE:
      return { ...state, currentStrike: action.payload };

    case MEETING_ACTIONS.CLEAR_STRIKE:
      return { ...state, currentStrike: null };

    case MEETING_ACTIONS.TOGGLE_AUDIO_DETAILS:
      return { ...state, showAudioDetails: !state.showAudioDetails };

    case MEETING_ACTIONS.HIDE_SETUP_LOADING:
      return { ...state, showSetupLoading: false };

    default:
      return state;
  }
}

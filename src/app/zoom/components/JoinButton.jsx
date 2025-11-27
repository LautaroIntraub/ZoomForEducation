import { UI_STYLES, UI_MESSAGES } from "../constants";

/**
 * Botón para unirse a la reunión
 * Deshabilitado si cámara o micrófono están apagados
 */
export function JoinButton({ camOn, muted, onClick }) {
  const disabled = !camOn || muted;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        marginTop: 16,
        padding: "10px 25px",
        borderRadius: 8,
        background: disabled ? "#777" : UI_STYLES.COLORS.PRIMARY,
        color: UI_STYLES.COLORS.LIGHT,
        border: "none",
        fontSize: "16px",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background 0.2s ease",
      }}
    >
      {UI_MESSAGES.WAITING_ROOM.JOIN_BUTTON}
    </button>
  );
}

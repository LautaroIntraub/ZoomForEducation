"use client"

import { UI_STYLES, UI_MESSAGES } from "../constants"

/**
 * Botón para unirse a la reunión
 * Deshabilitado si cámara o micrófono están apagados (solo para participantes)
 * Los hosts pueden unirse sin importar el estado de los dispositivos
 *
 * @param {Object} props - Props del componente
 * @param {boolean} props.camOn - Si la cámara está encendida
 * @param {boolean} props.muted - Si el micrófono está muteado
 * @param {boolean} props.isHost - Si es host/profesor (puede unirse sin restricciones)
 * @param {Function} props.onClick - Callback al hacer click
 */
export function JoinButton({ camOn, muted, onClick, isHost = false }) {
  const disabled = isHost ? false : !camOn || muted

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
  )
}

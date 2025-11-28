"use client";

import { useBreakoutStatus } from "../hooks/useBreakoutStatus";
import { ERROR_MESSAGES } from "../constants";

export const ReturnToMainButton = ({ client }) => {
  const { isInBreakoutRoom } = useBreakoutStatus(client);

  const handleReturn = async () => {
    if (client && client.leaveBreakoutRoom) {
      try {
        await client.leaveBreakoutRoom();
      } catch (e) {
        console.error(ERROR_MESSAGES.RETURN_TO_MAIN_ERROR, e);
      }
    }
  };

  if (!isInBreakoutRoom) return null;

  return (
    <button
      onClick={handleReturn}
      style={{
        position: "absolute",
        top: "100px",
        right: "16px",
        backgroundColor: "#007bff",
        color: "white",
        border: "none",
        padding: "8px 16px",
        borderRadius: "999px",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
        zIndex: 9999,
        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        display: "flex",
        alignItems: "center",
        gap: "6px"
      }}
    >
    Volver a sala principal
    </button>
  );
};

export default ReturnToMainButton;
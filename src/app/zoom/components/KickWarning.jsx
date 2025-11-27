import { UI_MESSAGES } from "../constants";

/**
 * Advertencia de tiempo límite para reconexión
 * Muestra timer y progreso visual
 */
export function KickWarning({ mm, ss, progressPct }) {
  return (
    <div
      style={{
        marginTop: 18,
        width: 360,
        maxWidth: "90vw",
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))",
        border: "1px solid rgba(255,255,255,0.15)",
        borderRadius: 12,
        padding: "12px 14px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
      }}
    >
      <div
        style={{
          fontSize: 16,
          marginBottom: 8,
          fontWeight: 600,
        }}
      >
        {UI_MESSAGES.KICK_WARNING.TITLE} {mm}:{ss}
      </div>
      <div
        style={{
          height: 8,
          borderRadius: 6,
          overflow: "hidden",
          background: "rgba(255,255,255,0.12)",
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            background: "linear-gradient(90deg, #00c853, #1de9b6, #00e676)",
            transition: "width 1s linear",
          }}
        />
      </div>
      <p
        style={{
          marginTop: 10,
          fontSize: 13.5,
          color: "rgba(255,255,255,0.85)",
          lineHeight: 1.4,
        }}
      >
        {UI_MESSAGES.KICK_WARNING.MESSAGE}
      </p>
    </div>
  );
}

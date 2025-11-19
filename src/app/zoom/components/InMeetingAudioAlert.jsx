/**
 * Alerta flotante que se muestra durante la reunión cuando hay ruido excesivo
 */
export function InMeetingAudioAlert({ audioLevel, isNoisy, noisyTime, show }) {
  if (!show) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 80,
        right: 20,
        background: isNoisy
          ? "linear-gradient(135deg, rgba(255,0,0,0.95), rgba(220,0,0,0.95))"
          : "linear-gradient(135deg, rgba(0,200,0,0.9), rgba(0,150,0,0.9))",
        color: "#fff",
        padding: "12px 16px",
        borderRadius: 12,
        fontSize: 14,
        zIndex: 9998,
        minWidth: 280,
        maxWidth: 320,
        boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
        border: isNoisy
          ? "2px solid #ff6666"
          : "2px solid rgba(255,255,255,0.2)",
        animation: isNoisy ? "pulse 1.5s ease-in-out infinite" : "none",
      }}
    >
      <style>
        {`
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.02); }
          }
        `}
      </style>

      <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
        <span style={{ fontSize: 20, marginRight: 8 }}>
          {isNoisy ? "🔴" : "🎤"}
        </span>
        <strong style={{ fontSize: 15 }}>
          {isNoisy ? "⚠️ RUIDO EXCESIVO" : "Monitor de Audio"}
        </strong>
      </div>

      {/* Barra de nivel */}
      <div
        style={{
          height: 6,
          background: "rgba(255,255,255,0.2)",
          borderRadius: 3,
          overflow: "hidden",
          marginBottom: 8,
        }}
      >
        <div
          style={{
            width: `${audioLevel}%`,
            height: "100%",
            background: audioLevel > 70 ? "#fff" : "rgba(255,255,255,0.7)",
            transition: "width 0.1s ease",
          }}
        />
      </div>

      <div style={{ fontSize: 12, opacity: 0.9 }}>
        Nivel: {audioLevel}%
        {isNoisy && (
          <span style={{ marginLeft: 8, fontWeight: "bold" }}>
            ({(noisyTime / 1000).toFixed(1)}s)
          </span>
        )}
      </div>

      {isNoisy && (
        <div
          style={{
            marginTop: 8,
            padding: 8,
            background: "rgba(255,255,255,0.15)",
            borderRadius: 6,
            fontSize: 11,
            lineHeight: 1.4,
          }}
        >
          ⚠️ Tu micrófono está captando mucho ruido. Por favor, reduce el ruido
          de fondo o aléjate de fuentes de sonido.
        </div>
      )}
    </div>
  );
}

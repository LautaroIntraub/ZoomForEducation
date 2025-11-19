/**
 * Indicador compacto de nivel de audio durante la reunión
 * Versión minimalista que se muestra en la esquina
 */
export function InMeetingAudioIndicator({ audioLevel, isNoisy, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        position: "absolute",
        bottom: 20,
        right: 20,
        background: isNoisy ? "rgba(255,0,0,0.9)" : "rgba(40, 40, 40, 0.85)",
        backdropFilter: "blur(10px)",
        padding: "10px 14px",
        borderRadius: 30,
        display: "flex",
        alignItems: "center",
        gap: 10,
        cursor: "pointer",
        zIndex: 9997,
        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
        border: isNoisy
          ? "2px solid #ff6666"
          : "1px solid rgba(255,255,255,0.1)",
        transition: "all 0.3s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.05)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      {/* Icono */}
      <span style={{ fontSize: 18 }}>{isNoisy ? "🔴" : "🎤"}</span>

      {/* Mini barras de audio */}
      <div style={{ display: "flex", gap: 2, alignItems: "flex-end" }}>
        {[1, 2, 3, 4, 5].map((i) => {
          const isActive = audioLevel > (i - 1) * 20;
          let color = "#4CAF50"; // Verde

          if (audioLevel > 70) color = "#ff4444"; // Rojo
          else if (audioLevel > 50) color = "#FFC107"; // Amarillo

          return (
            <div
              key={i}
              style={{
                width: 3,
                height: i * 3 + 2,
                background: isActive ? color : "rgba(255,255,255,0.2)",
                borderRadius: 1,
                transition: "background 0.1s ease",
              }}
            />
          );
        })}
      </div>

      {/* Nivel numérico */}
      <span style={{ fontSize: 12, fontWeight: "bold", color: "#fff" }}>
        {audioLevel}%
      </span>
    </div>
  );
}

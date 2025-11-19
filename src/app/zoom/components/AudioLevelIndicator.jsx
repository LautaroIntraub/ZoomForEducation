/**
 * Indicador visual del nivel de audio del micrófono
 */
export function AudioLevelIndicator({ audioLevel, isNoisy, noisyTime }) {
  const bars = 10;
  const activeBars = Math.ceil((audioLevel / 100) * bars);

  return (
    <div
      style={{
        marginTop: 12,
        padding: "12px",
        background: "rgba(255,255,255,0.05)",
        borderRadius: 8,
        border: isNoisy
          ? "2px solid #ff4444"
          : "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div
        style={{
          fontSize: 12,
          marginBottom: 8,
          color: isNoisy ? "#ff4444" : "#fff",
          fontWeight: isNoisy ? "bold" : "normal",
        }}
      >
        🎤 Nivel de audio: {audioLevel}%
        {isNoisy && ` ⚠️ ¡MUCHO RUIDO! (${(noisyTime / 1000).toFixed(1)}s)`}
      </div>

      {/* Barras de nivel */}
      <div
        style={{
          display: "flex",
          gap: 4,
          height: 20,
          alignItems: "flex-end",
        }}
      >
        {Array.from({ length: bars }).map((_, i) => {
          const isActive = i < activeBars;
          let color = "#28a745"; // Verde

          // Color basado en nivel
          if (audioLevel > 70) color = "#ff4444"; // Rojo
          else if (audioLevel > 50) color = "#ffc107"; // Amarillo

          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${((i + 1) / bars) * 100}%`,
                background: isActive ? color : "rgba(255,255,255,0.1)",
                borderRadius: 2,
                transition: "background 0.1s ease",
              }}
            />
          );
        })}
      </div>

      {isNoisy && (
        <p
          style={{
            marginTop: 8,
            fontSize: 11,
            color: "#ff8888",
            margin: "8px 0 0 0",
          }}
        >
          ⚠️ Tu micrófono está captando mucho ruido. Considera alejarte de
          fuentes de ruido o ajustar la sensibilidad del micrófono.
        </p>
      )}
    </div>
  );
}

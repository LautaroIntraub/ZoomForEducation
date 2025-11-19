/**
 * Indicador visual del sistema de tarjetas (strikes)
 * Muestra tarjetas amarillas y rojas acumuladas
 */
export function StrikeIndicator({
  yellowCards,
  redCards,
  isOneCautionAway,
  show = true,
}) {
  if (!show) return null;

  const hasCards = yellowCards > 0 || redCards > 0;
  if (!hasCards) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 20,
        left: 20,
        background: "rgba(20, 20, 20, 0.95)",
        backdropFilter: "blur(10px)",
        padding: "12px 16px",
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        gap: 12,
        zIndex: 9998,
        boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
        border: isOneCautionAway
          ? "2px solid #ff9800"
          : "1px solid rgba(255,255,255,0.1)",
        animation: isOneCautionAway
          ? "warning-pulse 2s ease-in-out infinite"
          : "none",
      }}
    >
      <style>
        {`
          @keyframes warning-pulse {
            0%, 100% { 
              border-color: #ff9800;
              box-shadow: 0 8px 24px rgba(0,0,0,0.4);
            }
            50% { 
              border-color: #ff5722;
              box-shadow: 0 8px 32px rgba(255,152,0,0.3);
            }
          }
        `}
      </style>

      {/* Tarjetas amarillas */}
      {yellowCards > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span style={{ fontSize: 14, color: "#fff", fontWeight: "bold" }}>
            Amarillas:
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            {Array.from({ length: yellowCards }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 20,
                  height: 28,
                  background: "linear-gradient(135deg, #ffd600, #ffab00)",
                  borderRadius: 3,
                  border: "1px solid #ffc107",
                  boxShadow: "0 2px 8px rgba(255,193,7,0.3)",
                  animation:
                    i === yellowCards - 1 ? "card-appear 0.3s ease" : "none",
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 12, color: "#ffc107", marginLeft: 4 }}>
            {yellowCards}
          </span>
        </div>
      )}

      {/* Tarjetas rojas */}
      {redCards > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginLeft: yellowCards > 0 ? 8 : 0,
            paddingLeft: yellowCards > 0 ? 8 : 0,
            borderLeft:
              yellowCards > 0 ? "1px solid rgba(255,255,255,0.2)" : "none",
          }}
        >
          <span style={{ fontSize: 14, color: "#fff", fontWeight: "bold" }}>
            Rojas:
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            {Array.from({ length: redCards }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 20,
                  height: 28,
                  background: "linear-gradient(135deg, #ff1744, #d50000)",
                  borderRadius: 3,
                  border: "1px solid #ff5252",
                  boxShadow: "0 2px 8px rgba(255,23,68,0.4)",
                  animation:
                    i === redCards - 1 ? "card-appear 0.3s ease" : "none",
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 12, color: "#ff5252", marginLeft: 4 }}>
            {redCards}
          </span>
        </div>
      )}

      {/* Advertencia si está a una amarilla de la roja */}
      {isOneCautionAway && (
        <div
          style={{
            marginLeft: 8,
            paddingLeft: 8,
            borderLeft: "1px solid rgba(255,255,255,0.2)",
            fontSize: 12,
            color: "#ff9800",
            fontWeight: "bold",
          }}
        >
          ⚠️ Última advertencia
        </div>
      )}

      <style>
        {`
          @keyframes card-appear {
            0% {
              transform: scale(0) rotateZ(-45deg);
              opacity: 0;
            }
            60% {
              transform: scale(1.2) rotateZ(5deg);
            }
            100% {
              transform: scale(1) rotateZ(0deg);
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
}

import { useEffect, useState } from "react";

/**
 * Notificación que aparece cuando se recibe una tarjeta
 * Se auto-oculta después de unos segundos
 */
export function StrikeNotification({ strike, onDismiss }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (strike) {
      setVisible(true);

      // Auto-ocultar después de 5 segundos
      const timer = setTimeout(() => {
        setVisible(false);
        if (onDismiss) {
          setTimeout(onDismiss, 300); // Esperar animación
        }
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [strike, onDismiss]);

  if (!strike || !visible) return null;

  const isYellow = strike.type === "yellow";
  const isRed = strike.type === "red";

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: isRed
          ? "linear-gradient(135deg, rgba(255,23,68,0.98), rgba(213,0,0,0.98))"
          : "linear-gradient(135deg, rgba(255,214,0,0.98), rgba(255,171,0,0.98))",
        color: isRed ? "#fff" : "#000",
        padding: "30px 40px",
        borderRadius: 20,
        zIndex: 99999,
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        border: isRed ? "3px solid #ff5252" : "3px solid #ffc107",
        textAlign: "center",
        minWidth: 320,
        maxWidth: 400,
        animation: "strike-appear 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
      }}
    >
      <style>
        {`
          @keyframes strike-appear {
            0% {
              transform: translate(-50%, -50%) scale(0) rotateZ(-180deg);
              opacity: 0;
            }
            100% {
              transform: translate(-50%, -50%) scale(1) rotateZ(0deg);
              opacity: 1;
            }
          }
        `}
      </style>

      {/* Icono de tarjeta */}
      <div
        style={{
          width: 80,
          height: 110,
          margin: "0 auto 20px",
          background: isRed
            ? "linear-gradient(135deg, #ff1744, #d50000)"
            : "linear-gradient(135deg, #ffd600, #ffab00)",
          borderRadius: 8,
          border: isRed ? "2px solid #ff5252" : "2px solid #fff",
          boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
          animation: "card-rotate 0.6s ease",
        }}
      />

      <h2
        style={{
          fontSize: 28,
          marginBottom: 12,
          fontWeight: "bold",
          textShadow: isRed ? "0 2px 8px rgba(0,0,0,0.3)" : "none",
        }}
      >
        {isRed ? "🟥 TARJETA ROJA" : "🟨 TARJETA AMARILLA"}
      </h2>

      <p
        style={{
          fontSize: 16,
          marginBottom: 8,
          opacity: 0.95,
        }}
      >
        {strike.reason}
      </p>

      {isYellow && strike.count && (
        <p
          style={{
            fontSize: 14,
            marginTop: 12,
            opacity: 0.9,
            fontWeight: strike.count === 1 ? "bold" : "normal",
          }}
        >
          {strike.count === 1
            ? "⚠️ Una más y serás expulsado"
            : `Advertencia ${strike.count} de 2`}
        </p>
      )}

      {isRed && (
        <p
          style={{
            fontSize: 15,
            marginTop: 12,
            fontWeight: "bold",
            opacity: 0.95,
          }}
        >
          🚫 Serás enviado a la sala de espera
        </p>
      )}

      <style>
        {`
          @keyframes card-rotate {
            0% {
              transform: rotateY(0deg) scale(0.5);
            }
            50% {
              transform: rotateY(180deg) scale(1.1);
            }
            100% {
              transform: rotateY(360deg) scale(1);
            }
          }
        `}
      </style>
    </div>
  );
}

"use client";

import { useRef, useState, useEffect } from "react";
import { useAudioLevelMonitor } from "../hooks/useAudioLevelMonitor";
import { AudioLevelIndicator } from "../components/AudioLevelIndicator";

/**
 * Página simple para probar el monitor de audio
 * Accede a: /zoom/test-audio
 */
export default function TestAudioPage() {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState("");
  const videoRef = useRef(null);

  const { audioLevel, isNoisy, noisyTime } = useAudioLevelMonitor(stream, {
    noiseThreshold: 30, // Umbral de 50%
    noiseDuration: 1000, // 3 segundos
  });

  const startTest = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError("");
    } catch (err) {
      setError("Error al acceder a cámara/micrófono: " + err.message);
    }
  };

  const stopTest = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          background: "#1a1a1a",
          padding: 30,
          borderRadius: 16,
          maxWidth: 500,
          width: "100%",
          color: "#fff",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        <h1 style={{ marginBottom: 20, fontSize: 24, textAlign: "center" }}>
          🎤 Test de Monitor de Audio
        </h1>

        <p style={{ marginBottom: 20, fontSize: 14, color: "#aaa" }}>
          Prueba el detector de nivel de audio. Habla cerca del micrófono, haz
          ruido, o aplaude para ver cómo responde.
        </p>

        {error && (
          <div
            style={{
              padding: 12,
              background: "rgba(255,0,0,0.2)",
              border: "1px solid #ff4444",
              borderRadius: 8,
              marginBottom: 15,
              color: "#ff8888",
            }}
          >
            {error}
          </div>
        )}

        {!stream ? (
          <button
            onClick={startTest}
            style={{
              width: "100%",
              padding: "12px 24px",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: 16,
              fontWeight: "bold",
              cursor: "pointer",
              transition: "transform 0.2s",
            }}
            onMouseOver={(e) => (e.target.style.transform = "scale(1.05)")}
            onMouseOut={(e) => (e.target.style.transform = "scale(1)")}
          >
            ▶️ Iniciar Test
          </button>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: "100%",
                borderRadius: 12,
                marginBottom: 15,
                background: "#000",
              }}
            />

            <AudioLevelIndicator
              audioLevel={audioLevel}
              isNoisy={isNoisy}
              noisyTime={noisyTime}
            />

            <div
              style={{
                marginTop: 15,
                padding: 12,
                background: "rgba(255,255,255,0.05)",
                borderRadius: 8,
                fontSize: 13,
              }}
            >
              <div style={{ marginBottom: 5 }}>
                📊 <strong>Nivel actual:</strong> {audioLevel}%
              </div>
              <div style={{ marginBottom: 5 }}>
                🔊 <strong>¿Ruidoso?</strong> {isNoisy ? "Sí ⚠️" : "No ✅"}
              </div>
              <div>
                ⏱️ <strong>Tiempo ruidoso:</strong>{" "}
                {(noisyTime / 1000).toFixed(1)}s
              </div>
            </div>

            <button
              onClick={stopTest}
              style={{
                width: "100%",
                padding: "10px 20px",
                background: "#dc3545",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontSize: 14,
                cursor: "pointer",
                marginTop: 15,
              }}
            >
              ⏹️ Detener Test
            </button>
          </>
        )}

        <div
          style={{
            marginTop: 20,
            padding: 15,
            background: "rgba(255,255,255,0.03)",
            borderRadius: 8,
            fontSize: 12,
            color: "#888",
          }}
        >
          <strong>💡 Consejos:</strong>
          <ul style={{ marginTop: 8, paddingLeft: 20, lineHeight: 1.6 }}>
            <li>Habla normalmente para ver nivel moderado</li>
            <li>Aplaude o grita para activar alerta de ruido</li>
            <li>El umbral está en 50% (ajustable)</li>
            <li>La alerta se activa después de 3 segundos</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function MediaControls({ camOn, muted, onToggleCamera, onToggleMic }) {
  return (
    <div>
      <button
        onClick={onToggleCamera}
        style={{
          marginRight: 10,
          padding: "6px 12px",
          borderRadius: 8,
          border: "none",
          background: camOn ? "#dc3545" : "#198754",
          color: "white",
          cursor: "pointer",
        }}
      >
        {camOn ? "Apagar cámara" : "Encender cámara"}
      </button>
      <button
        onClick={onToggleMic}
        style={{
          padding: "6px 12px",
          borderRadius: 8,
          border: "none",
          background: muted ? "#198754" : "#dc3545",
          color: "white",
          cursor: "pointer",
        }}
      >
        {muted ? "Activar micrófono" : "Silenciar micrófono"}
      </button>
    </div>
  );
}

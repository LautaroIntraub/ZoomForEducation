export function JoinButton({ camOn, muted, onClick }) {
  const disabled = !camOn || muted;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        marginTop: 16,
        padding: "10px 25px",
        borderRadius: 8,
        background: disabled ? "#777" : "#28a745",
        color: "white",
        border: "none",
        fontSize: "16px",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      Ingresar al aula
    </button>
  );
}

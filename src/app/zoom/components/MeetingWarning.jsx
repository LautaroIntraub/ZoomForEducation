export function MeetingWarning({ message }) {
  if (!message) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 20,
        left: "50%",
        transform: "translateX(-50%)",
        backgroundColor: "rgba(255,0,0,0.85)",
        color: "#fff",
        padding: "12px 20px",
        borderRadius: "8px",
        fontSize: "16px",
        zIndex: 9999,
      }}
    >
      {message}
    </div>
  );
}

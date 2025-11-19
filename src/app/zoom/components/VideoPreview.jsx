export function VideoPreview({ videoRef }) {
  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      style={{
        width: 320,
        height: 240,
        borderRadius: 10,
        background: "#000",
        objectFit: "cover",
        marginBottom: 12,
      }}
    />
  );
}

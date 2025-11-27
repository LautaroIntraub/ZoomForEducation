import { UI_STYLES } from "../constants";

/**
 * Componente de vista previa de video
 * Muestra el stream de video de la cámara del usuario
 */
export function VideoPreview({ videoRef }) {
  const { WIDTH, HEIGHT, BORDER_RADIUS } = UI_STYLES.VIDEO_PREVIEW;

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      style={{
        width: WIDTH,
        height: HEIGHT,
        borderRadius: BORDER_RADIUS,
        background: "#000",
        objectFit: "cover",
        marginBottom: 12,
      }}
    />
  );
}

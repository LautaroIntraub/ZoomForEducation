export function ZoomContainer({ mountRef, joined }) {
  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: joined ? 1 : 0,
        background: "#000",
      }}
    />
  );
}

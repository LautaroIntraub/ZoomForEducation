export function ZoomContainer({ mountRef }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",   
        background: "#000",
        overflow: "hidden",
      }}
    >
      <div
        ref={mountRef}
        style={{
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
}
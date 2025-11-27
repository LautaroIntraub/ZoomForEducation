export function SetupLoading() {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "#000", // Fondo negro para tapar Zoom
        color: "white",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9998, // Muy alto, para tapar todo
      }}
    >
      <div style={{ fontSize: "24px", marginBottom: "16px" }}>
        Preparando el aula virtual...
      </div>
      {/* Un spinner simple con CSS */}
      <div className="spinner" style={{
         width: "40px",
         height: "40px",
         border: "4px solid rgba(255,255,255,0.3)",
         borderTop: "4px solid white",
         borderRadius: "50%",
         animation: "spin 1s linear infinite"
      }}></div>
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <p style={{ marginTop: "20px", opacity: 0.7, fontSize: "14px" }}>
        Ingresando al aula virtual...
      </p>
    </div>
  )
}
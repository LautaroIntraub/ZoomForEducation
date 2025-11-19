import { useRef, useState, useCallback } from "react";

export function useZoomMeeting(config) {
  const {
    meetingNumber,
    password,
    role,
    userName,
    onJoined,
    onError,
    onSetupMonitoring,
  } = config;

  const mountRef = useRef(null);
  const clientRef = useRef(null);

  const [joined, setJoined] = useState(false);

  const joinMeeting = useCallback(async () => {
    
    // Check if we're in a browser environment
    if (typeof window === "undefined") {
      console.error("❌ Zoom SDK requires browser environment");
      return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    
    setJoined(true);

    await new Promise((r) => setTimeout(r, 300));

    try {
      // Dynamically import Zoom SDK only when needed
      const { default: ZoomMtgEmbedded } = await import(
        "@zoom/meetingsdk/embedded"
      );
      const client = ZoomMtgEmbedded.createClient();
      clientRef.current = client;

      await client.init({
        zoomAppRoot: mountRef.current,
        language: "es-ES",
        layout: "default",
        customize: {
          video: {
            isResizable: true,
            viewSizes: {
              default: { width: 550, height: 600 },
            },
            defaultViewType: "active",
            popper: { disableDraggable: true },
          },
          meetingInfo: [],
          toolbar: {
            buttons: [],
            share: false,
            participants: true,
            chat: { popper: { disableDraggable: true } },
          },
        },
      });

      console.log("✅ SDK Meeting Embedded inicializado");

      const signature = urlParams.get('signature');
      
      if (!signature) {
        console.error("❌ No signature found in URL params");
        throw new Error("❌ No se encontró firma en los parámetros de la URL");
      }

      await client.join({
        signature: signature,
        meetingNumber,
        password,
        userName,
      });

      console.log("✅ Alumno unido correctamente al meeting");

      let myUserId = null;
      if (client.getCurrentUser) {
        try {
          const me = await client.getCurrentUser();
          myUserId = me?.userId;
        } catch {
          console.warn("⚠️ No se pudo obtener el userId local");
        }
      }

      if (onSetupMonitoring) {
        onSetupMonitoring(client, myUserId);
      }

      if (onJoined) {
        onJoined();
      }
    } catch (error) {
      console.error("❌ Error al unirse al meeting:", error);
      setJoined(false);
      if (onError) {
        onError(error);
      }
    }
  }, [
    meetingNumber,
    password,
    role,
    userName,
    onJoined,
    onError,
    onSetupMonitoring,
  ]);

  return {
    mountRef,
    clientRef,
    joined,
    setJoined,
    joinMeeting,
  };
}

"use client";
import { useEffect, useState } from "react";

export function useBreakoutStatus(clientRef) {
  const [isInBreakoutRoom, setIsInBreakoutRoom] = useState(false);

  useEffect(() => {
    if (!clientRef?.current) return;

    const handleRoomStateChange = (payload) => {
      setIsInBreakoutRoom(payload.status !== "MainSession");
    };

    clientRef.current.on("room-state-change", handleRoomStateChange);

    return () => {
      if (clientRef.current?.off) {
        clientRef.current.off("room-state-change", handleRoomStateChange);
      }
    };
  }, [clientRef]);

  return { isInBreakoutRoom };
}

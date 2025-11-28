"use client";
import { useEffect, useState } from "react";

export function useBreakoutStatus(client) {
  const [isInBreakoutRoom, setIsInBreakoutRoom] = useState(false);

  useEffect(() => {
    if (!client) return;

    const checkStatus = () => {
      try {
        const room = client.getCurrentBreakoutRoom ? client.getCurrentBreakoutRoom() : null;
        
        const inBreakout = !!(room && room.name);
        
        setIsInBreakoutRoom(prev => prev !== inBreakout ? inBreakout : prev);
      } catch (e) {
        console.error("Error verificando sala:", e);
      }
    };

    checkStatus();

    const handleRoomChange = (payload) => {
      setTimeout(checkStatus, 1500);
    };

    if (client.on) {
      client.on("room-state-change", handleRoomChange);
    }

    const intervalId = setInterval(checkStatus, 2000);

    return () => {
      if (client.off) client.off("room-state-change", handleRoomChange);
      clearInterval(intervalId);
    };
  }, [client]);

  return { isInBreakoutRoom };
}
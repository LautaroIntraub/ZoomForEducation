import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export function useKickTimer(joined, wasKicked) {
  const [secondsLeft, setSecondsLeft] = useState(120);
  const countdownIntervalRef = useRef(null);
  const homeTimeoutRef = useRef(null);
  const router = useRouter();

  const cleanupHomeTimers = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (homeTimeoutRef.current) {
      clearTimeout(homeTimeoutRef.current);
      homeTimeoutRef.current = null;
    }
  };

  const startHomeTimers = () => {
    cleanupHomeTimers();
    setSecondsLeft(120);
    countdownIntervalRef.current = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    homeTimeoutRef.current = setTimeout(() => {
      router.replace("/");
    }, 120000); // 2 minutos
  };

  useEffect(() => {
    if (!joined && wasKicked) {
      startHomeTimers();
    } else {
      cleanupHomeTimers();
    }
    return cleanupHomeTimers;
  }, [joined, wasKicked]); // eslint-disable-line react-hooks/exhaustive-deps

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const progressPct = 100 - Math.round(((120 - secondsLeft) / 120) * 100);

  return {
    secondsLeft,
    mm,
    ss,
    progressPct,
    cleanupHomeTimers,
  };
}

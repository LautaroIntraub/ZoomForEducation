import { useMediaAccess } from "./useMediaAccess";
import { useAudioLevelMonitor } from "./useAudioLevelMonitor";
import { useRef } from "react";

/**
 * Hook extendido que incluye monitoreo de nivel de audio
 */
export function useMediaAccessWithAudio(audioOptions = {}) {
  const streamRef = useRef(null);

  const mediaAccess = useMediaAccess();

  // Monitorear nivel de audio del stream
  const audioMonitor = useAudioLevelMonitor(
    mediaAccess.streamRef?.current || streamRef.current,
    audioOptions
  );

  return {
    ...mediaAccess,
    ...audioMonitor,
  };
}

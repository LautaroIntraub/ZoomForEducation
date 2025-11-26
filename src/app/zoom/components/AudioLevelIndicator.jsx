import { UI_STYLES, UI_MESSAGES } from "../constants";

/**
 * Indicador visual del nivel de audio del micrófono
 * Muestra barras de nivel y advertencias de ruido
 */
export function AudioLevelIndicator({ audioLevel, isNoisy, noisyTime }) {
  const bars = UI_STYLES.AUDIO_INDICATOR.BARS;
  const activeBars = Math.ceil((audioLevel / 100) * bars);

  // Determinar color basado en nivel de audio
  const getAudioColor = (level) => {
    if (level > UI_STYLES.AUDIO_INDICATOR.HIGH_THRESHOLD) {
      return UI_STYLES.AUDIO_COLORS.HIGH;
    }
    if (level > UI_STYLES.AUDIO_INDICATOR.LOW_THRESHOLD) {
      return UI_STYLES.AUDIO_COLORS.MEDIUM;
    }
    return UI_STYLES.AUDIO_COLORS.LOW;
  };

  const audioColor = getAudioColor(audioLevel);

  return (
    <div
      style={{
        marginTop: 12,
        padding: "12px",
        background: UI_STYLES.COLORS.TRANSPARENT_WHITE,
        borderRadius: 8,
        border: isNoisy
          ? `2px solid ${UI_STYLES.AUDIO_COLORS.HIGH}`
          : `1px solid ${UI_STYLES.COLORS.BORDER}`,
      }}
    >
      <div
        style={{
          fontSize: 12,
          marginBottom: 8,
          color: isNoisy ? UI_STYLES.AUDIO_COLORS.HIGH : UI_STYLES.COLORS.LIGHT,
          fontWeight: isNoisy ? "bold" : "normal",
        }}
      >
        {UI_MESSAGES.AUDIO_MONITOR.LABEL} {audioLevel}%
        {isNoisy &&
          ` ${UI_MESSAGES.AUDIO_MONITOR.NOISE_WARNING} (${(
            noisyTime / 1000
          ).toFixed(1)}s)`}
      </div>

      {/* Barras de nivel */}
      <div
        style={{
          display: "flex",
          gap: 4,
          height: 20,
          alignItems: "flex-end",
        }}
      >
        {Array.from({ length: bars }).map((_, i) => {
          const isActive = i < activeBars;

          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${((i + 1) / bars) * 100}%`,
                background: isActive ? audioColor : UI_STYLES.COLORS.BORDER,
                borderRadius: 2,
                transition: "background 0.1s ease",
              }}
            />
          );
        })}
      </div>

      {isNoisy && (
        <p
          style={{
            marginTop: 8,
            fontSize: 11,
            color: "#ff8888",
            margin: "8px 0 0 0",
          }}
        >
          {UI_MESSAGES.AUDIO_MONITOR.NOISE_TIP}
        </p>
      )}
    </div>
  );
}

# 🎤 Monitor de Nivel de Audio

## ¿Qué hace?

El monitor de nivel de audio detecta en tiempo real:

- El nivel de volumen del micrófono (0-100%)
- Si hay ruido excesivo
- Cuánto tiempo ha estado ruidoso

## Cómo funciona

Usa la **Web Audio API** para analizar las frecuencias del audio en tiempo real:

1. Captura el stream del micrófono
2. Analiza las frecuencias con un `AnalyserNode`
3. Calcula el promedio de nivel de audio
4. Detecta si el nivel supera un umbral por cierto tiempo

## Componentes creados

### 1. Hook: `useAudioLevelMonitor`

\`\`\`javascript
const { audioLevel, isNoisy, noisyTime } = useAudioLevelMonitor(stream, {
  noiseThreshold: 60, // Umbral (0-100)
  noiseDuration: 3000, // 3 segundos
});
\`\`\`

### 2. Hook combinado: `useMediaAccessWithAudio`

\`\`\`javascript
const {
  // Props normales de media
  videoPreviewRef, camOn, muted, toggleCamera, toggleMic, ...
  // Props de audio
  audioLevel, isNoisy, noisyTime
} = useMediaAccessWithAudio({
  noiseThreshold: 60,
  noiseDuration: 3000
});
\`\`\`

### 3. Componente: `AudioLevelIndicator`

Muestra barras visuales del nivel de audio con colores:

- 🟢 Verde: Nivel normal (0-50%)
- 🟡 Amarillo: Nivel alto (50-70%)
- 🔴 Rojo: Nivel excesivo (70-100%)

## Cómo usar

### Opción 1: Reemplazar página actual

Renombra `page-with-audio.jsx` a `page.jsx`:

\`\`\`bash
mv src/app/zoom/page.jsx src/app/zoom/page-original.jsx
mv src/app/zoom/page-with-audio.jsx src/app/zoom/page.jsx
\`\`\`

### Opción 2: Integración manual

1. **Importa el hook con audio:**

\`\`\`javascript
import { useMediaAccessWithAudio } from "./hooks/useMediaAccessWithAudio";
\`\`\`

2. **Úsalo en lugar de useMediaAccess:**

\`\`\`javascript
const {
  videoPreviewRef,
  camOn,
  muted,
  toggleCamera,
  toggleMic,
  audioLevel,
  isNoisy,
  noisyTime,
  // ... otros
} = useMediaAccessWithAudio({
  noiseThreshold: 60, // Ajusta según necesidad
  noiseDuration: 3000,
});
\`\`\`

3. **Pasa las props al WaitingRoom:**

\`\`\`javascript
<WaitingRoom
  // ... props normales
  showAudioMonitor={true}
  audioLevel={audioLevel}
  isNoisy={isNoisy}
  noisyTime={noisyTime}
/>
\`\`\`

## Configuración

### `noiseThreshold` (0-100)

- **30-40**: Sensible (detecta hasta susurros)
- **50-60**: Normal (detecta conversación y ruido)
- **70-80**: Menos sensible (solo ruido muy alto)

### `noiseDuration` (milisegundos)

- **1000**: 1 segundo (alerta rápida)
- **3000**: 3 segundos (recomendado)
- **5000**: 5 segundos (más tolerante)

## Casos de uso

1. **Alertar al usuario:** Avisar cuando su micrófono está captando mucho ruido
2. **Control de calidad:** Asegurar buena calidad de audio en exámenes
3. **Estadísticas:** Registrar nivel de participación basado en audio
4. **Auto-mute:** Silenciar automáticamente si hay ruido excesivo

## Ejemplo de auto-mute

\`\`\`javascript
useEffect(() => {
  if (isNoisy && noisyTime > 5000) {
    // Si hay ruido excesivo por más de 5 segundos
    toggleMic(); // Auto-silenciar
    alert("Tu micrófono fue silenciado por ruido excesivo");
  }
}, [isNoisy, noisyTime]);
\`\`\`

## Limitaciones

- Solo funciona en navegadores con soporte para Web Audio API
- El nivel detectado depende de la sensibilidad del micrófono
- Los umbrales pueden necesitar ajuste según el entorno

## Compatibilidad

✅ Chrome/Edge (v23+)
✅ Firefox (v25+)
✅ Safari (v14.1+)
✅ Opera (v15+)

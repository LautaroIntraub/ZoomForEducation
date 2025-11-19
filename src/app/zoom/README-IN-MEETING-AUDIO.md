# 🎤 Monitor de Audio Durante la Reunión

## ¿Qué es esto?

Sistema de monitoreo de audio que funciona **DENTRO de la reunión activa**, no solo en la waiting room. Detecta y alerta sobre ruido excesivo en tiempo real mientras el alumno está en el examen.

## ✨ Características

### 🎯 Monitoreo en tiempo real

- Captura y analiza audio continuamente durante la reunión
- No interfiere con el audio de Zoom
- Stream de audio independiente solo para monitoreo

### 🎨 Interfaz dual

1. **Indicador compacto** (esquina inferior derecha)

   - Siempre visible durante la reunión
   - Muestra nivel de audio con mini-barras
   - Click para ver detalles

2. **Alerta flotante** (esquina superior derecha)
   - Aparece automáticamente cuando hay ruido excesivo
   - Puede abrirse manualmente haciendo click en el indicador
   - Muestra nivel, tiempo y consejos

### 🚨 Sistema de alertas

- **Verde**: Audio normal (0-50%)
- **Amarillo**: Audio elevado (50-70%)
- **Rojo**: Ruido excesivo (70-100%)
- **Animación**: Pulso cuando hay alerta activa

## 📁 Archivos creados

### Hook principal

\`\`\`
hooks/useInMeetingAudioMonitor.js
\`\`\`

- Se activa automáticamente cuando `joined=true`
- Captura stream de audio independiente
- Limpieza automática al salir de la reunión

### Componentes UI

\`\`\`
components/InMeetingAudioIndicator.jsx    - Indicador compacto
components/InMeetingAudioAlert.jsx        - Alerta flotante detallada
\`\`\`

## 🚀 Cómo funciona

### 1. Automático al unirse

\`\`\`javascript
const {
  audioLevel: meetingAudioLevel,
  isNoisy: meetingIsNoisy,
  noisyTime: meetingNoisyTime,
} = useInMeetingAudioMonitor(joined, {
  noiseThreshold: 60,
  noiseDuration: 3000,
  onNoiseDetected: ({ audioLevel, noisyTime }) => {
    // Tu lógica personalizada
    console.warn(`Ruido: ${audioLevel}%`);
  },
});
\`\`\`

### 2. Mostrar componentes

\`\`\`javascript
{
  joined && (
    <>
      <InMeetingAudioIndicator
        audioLevel={meetingAudioLevel}
        isNoisy={meetingIsNoisy}
        onClick={() => setShowAudioDetails(!showAudioDetails)}
      />

      <InMeetingAudioAlert
        audioLevel={meetingAudioLevel}
        isNoisy={meetingIsNoisy}
        noisyTime={meetingNoisyTime}
        show={showAudioDetails || meetingIsNoisy}
      />
    </>
  );
}
\`\`\`

## ⚙️ Configuración

### Parámetros del hook

\`\`\`javascript
useInMeetingAudioMonitor(joined, {
  noiseThreshold: 60, // Umbral de ruido (0-100)
  noiseDuration: 3000, // Tiempo para considerar excesivo (ms)
  onNoiseDetected: fn, // Callback cuando se detecta ruido
});
\`\`\`

### Niveles recomendados

**Para exámenes estrictos:**

\`\`\`javascript
noiseThreshold: 40,   // Muy sensible
noiseDuration: 2000,  // 2 segundos
\`\`\`

**Para clases normales:**

\`\`\`javascript
noiseThreshold: 60,   // Normal
noiseDuration: 3000,  // 3 segundos
\`\`\`

**Para ambientes ruidosos:**

\`\`\`javascript
noiseThreshold: 70,   // Tolerante
noiseDuration: 5000,  // 5 segundos
\`\`\`

## 💡 Casos de uso avanzados

### 1. Auto-silenciar después de alerta

\`\`\`javascript
const { meetingIsNoisy, meetingNoisyTime } = useInMeetingAudioMonitor(joined, {
  onNoiseDetected: ({ audioLevel, noisyTime }) => {
    if (noisyTime > 5000) {
      // Silenciar automáticamente después de 5 segundos
      // Aquí llamarías a la API de Zoom para silenciar
      console.log("Auto-mute activado");
    }
  },
});
\`\`\`

### 2. Registrar eventos en backend

\`\`\`javascript
onNoiseDetected: async ({ audioLevel, noisyTime }) => {
  await fetch("/api/log-noise", {
    method: "POST",
    body: JSON.stringify({
      userId,
      meetingId,
      audioLevel,
      noisyTime,
      timestamp: new Date(),
    }),
  });
};
\`\`\`

### 3. Sistema de advertencias progresivas

\`\`\`javascript
const [warningCount, setWarningCount] = useState(0);

onNoiseDetected: ({ audioLevel, noisyTime }) => {
  if (noisyTime > 5000 && audioLevel > 70) {
    setWarningCount((c) => c + 1);

    if (warningCount >= 3) {
      // Tercera advertencia = expulsar
      alert("Serás removido por ruido excesivo");
      // Lógica de expulsión
    }
  }
};
\`\`\`

### 4. Guardar estadísticas de audio

\`\`\`javascript
const audioStats = useRef({ samples: [], avgLevel: 0 });

useEffect(() => {
  if (joined && meetingAudioLevel > 0) {
    audioStats.current.samples.push(meetingAudioLevel);
    const avg =
      audioStats.current.samples.reduce((a, b) => a + b) /
      audioStats.current.samples.length;
    audioStats.current.avgLevel = avg;
  }
}, [meetingAudioLevel, joined]);
\`\`\`

## 🎮 Controles del usuario

### Indicador compacto (siempre visible)

- **🎤 Verde**: Todo bien
- **🔴 Rojo**: Ruido excesivo
- **Click**: Ver detalles

### Alerta flotante (cuando hay ruido)

- Aparece automáticamente
- Barra de progreso visual
- Consejos para reducir ruido
- Se oculta cuando el ruido se normaliza

## 🔧 Integración

### Opción 1: Usar página de ejemplo

\`\`\`bash
# Renombra el archivo de ejemplo
mv src/app/zoom/page.jsx src/app/zoom/page-original.jsx
mv src/app/zoom/page-with-audio.jsx src/app/zoom/page.jsx
\`\`\`

### Opción 2: Integrar en tu página existente

Ver código en `page-with-audio.jsx` para referencia completa.

## 📊 Comparación

| Característica   | Waiting Room       | In-Meeting          |
| ---------------- | ------------------ | ------------------- |
| Cuándo se activa | Antes de unirse    | Durante reunión     |
| Stream usado     | Preview de cámara  | Solo audio          |
| Propósito        | Verificar hardware | Monitorear conducta |
| Auto-limpieza    | Al unirse          | Al salir            |

## ⚠️ Notas importantes

1. **Privacidad**: El audio solo se analiza localmente, no se graba
2. **Rendimiento**: Impacto mínimo, usa requestAnimationFrame
3. **Compatibilidad**: Funciona en todos los navegadores modernos
4. **Permisos**: Requiere permiso de micrófono (ya otorgado en waiting room)

## 🐛 Troubleshooting

### El monitor no se activa

- Verifica que `joined={true}`
- Revisa permisos de micrófono en el navegador
- Mira la consola para errores

### Nivel siempre en 0

- El stream no se capturó correctamente
- Micrófono puede estar silenciado por el sistema
- Otro proceso puede estar usando el micrófono

### Alertas muy frecuentes

- Reduce `noiseThreshold`
- Aumenta `noiseDuration`
- Verifica ganancia del micrófono en sistema

## 🎯 Próximas mejoras posibles

- [ ] Gráfico de historial de niveles
- [ ] Exportar estadísticas de sesión
- [ ] Detección de tipos de ruido (habla vs. ruido de fondo)
- [ ] Calibración automática según ambiente
- [ ] Modo "silencio automático" configurable

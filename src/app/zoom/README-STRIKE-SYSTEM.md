# 🟨🟥 Sistema de Gestión de Tarjetas (Strikes)

## 📋 ¿Qué es?

Sistema de tarjetas **amarillas** y **rojas** similar al fútbol, que se integra con el monitoreo de audio para gestionar infracciones durante reuniones/exámenes de Zoom.

## 🎯 Reglas del sistema

### Tarjetas Amarillas 🟨

- Se otorgan por **ruido excesivo detectado**
- Advertencia al usuario
- Se acumulan durante toda la sesión

### Tarjetas Rojas 🟥

- **2 amarillas = 1 roja** (configurable)
- **Expulsión automática** a la sala de espera
- El usuario tiene 120 segundos para volver con cámara y mic activos

### Cooldown

- **5 segundos** entre tarjetas para evitar múltiples penalizaciones por el mismo incidente

## 📁 Archivos creados

### Hook principal

\`\`\`
hooks/useStrikeSystem.js
\`\`\`

- Gestiona contadores de tarjetas
- Historial de strikes
- Callbacks para eventos
- Sistema de cooldown

### Componentes visuales

\`\`\`
components/StrikeIndicator.jsx       - Indicador permanente (esquina superior izquierda)
components/StrikeNotification.jsx    - Notificación animada de tarjeta recibida
\`\`\`

## 🚀 Uso básico

### 1. Configurar el hook

\`\`\`javascript
const {
  yellowCards,
  redCards,
  addYellowCard,
  addRedCard,
  resetStrikes,
  isOneCautionAway, // true si tiene 1 amarilla y necesita 2 para roja
} = useStrikeSystem({
  yellowCardsForRed: 2, // Cuántas amarillas para una roja
  onYellowCard: (strike) => {
    console.warn("Tarjeta amarilla:", strike);
    // Tu lógica personalizada
  },
  onRedCard: (strike) => {
    console.error("Tarjeta roja:", strike);
    // Expulsar usuario
  },
});
\`\`\`

### 2. Integrar con monitoreo de audio

\`\`\`javascript
useInMeetingAudioMonitor(joined, {
  noiseThreshold: 30,
  noiseDuration: 1000,
  onNoiseDetected: ({ audioLevel, noisyTime }) => {
    // Dar tarjeta amarilla automáticamente
    addYellowCard(`Ruido excesivo: ${audioLevel}%`);
  },
});
\`\`\`

### 3. Mostrar componentes visuales

\`\`\`javascript
{
  /* Indicador de tarjetas */
}
{
  joined && (
    <StrikeIndicator
      yellowCards={yellowCards}
      redCards={redCards}
      isOneCautionAway={isOneCautionAway}
    />
  );
}

{
  /* Notificación animada */
}
<StrikeNotification
  strike={currentStrike}
  onDismiss={() => setCurrentStrike(null)}
/>;
\`\`\`

## ⚙️ Configuración

### yellowCardsForRed

Número de tarjetas amarillas necesarias para una roja.

\`\`\`javascript
yellowCardsForRed: 2; // Estricto (2 amarillas = roja)
yellowCardsForRed: 3; // Normal
yellowCardsForRed: 5; // Tolerante
\`\`\`

### Callbacks personalizados

#### onYellowCard

Se ejecuta cuando se otorga una tarjeta amarilla:

\`\`\`javascript
onYellowCard: (strike) => {
  // strike contiene:
  // - type: "yellow"
  // - reason: "Ruido excesivo: 75%"
  // - timestamp: Date
  // - count: 1

  // Mostrar advertencia
  setWarning(`⚠️ ${strike.reason}`);

  // Registrar en backend
  fetch("/api/strikes", {
    method: "POST",
    body: JSON.stringify(strike),
  });
};
\`\`\`

#### onRedCard

Se ejecuta cuando se otorga una tarjeta roja:

\`\`\`javascript
onRedCard: async (strike) => {
  // Mostrar notificación
  setCurrentStrike(strike);

  // Esperar 3 segundos (para que vea la tarjeta)
  setTimeout(async () => {
    // Expulsar del meeting
    await clientRef.current.leaveMeeting();
    setJoined(false);
    setWasKicked(true);
  }, 3000);
};
\`\`\`

## 🎨 Personalización visual

### StrikeIndicator

Ubicado en la esquina superior izquierda, muestra:

- Contador de amarillas con mini-tarjetas animadas
- Contador de rojas
- Advertencia "Última advertencia" cuando está a una amarilla de la roja
- Animación de pulso cuando está en peligro

### StrikeNotification

Notificación central animada que muestra:

- Tarjeta grande con animación 3D
- Tipo de tarjeta (amarilla/roja)
- Razón de la infracción
- Contador de advertencias
- Auto-desaparece después de 5 segundos

## 💡 Casos de uso avanzados

### 1. Diferentes tipos de infracciones

\`\`\`javascript
// Por ruido
addYellowCard("Ruido excesivo detectado");

// Por cámara apagada
addYellowCard("Cámara apagada durante examen");

// Por micrófono apagado
addYellowCard("Micrófono desactivado");

// Por sospecha de ayuda externa
addYellowCard("Movimiento sospechoso detectado");

// Directa roja (casos graves)
addRedCard("Trampa detectada");
\`\`\`

### 2. Sistema de perdón

\`\`\`javascript
// Perdonar última tarjeta amarilla
const handleForgive = () => {
  forgiveLastYellow();
  console.log("Última amarilla perdonada");
};
\`\`\`

### 3. Resetear strikes al inicio de nuevo examen

\`\`\`javascript
useEffect(() => {
  if (newExamStarted) {
    resetStrikes();
  }
}, [newExamStarted]);
\`\`\`

### 4. Guardar historial en backend

\`\`\`javascript
const { strikes } = useStrikeSystem({...});

// Enviar historial completo al finalizar
useEffect(() => {
  if (examFinished) {
    fetch('/api/exam-report', {
      method: 'POST',
      body: JSON.stringify({
        userId,
        examId,
        strikes,
        totalYellow: yellowCards,
        totalRed: redCards,
      }),
    });
  }
}, [examFinished]);
\`\`\`

### 5. Sistema de puntuación

\`\`\`javascript
const calculateScore = () => {
  const baseScore = 100;
  const yellowPenalty = 5; // -5 puntos por amarilla
  const redPenalty = 20; // -20 puntos por roja

  return Math.max(
    0,
    baseScore - yellowCards * yellowPenalty - redCards * redPenalty
  );
};
\`\`\`

### 6. Advertencias progresivas

\`\`\`javascript
useEffect(() => {
  if (isOneCautionAway) {
    // Mostrar advertencia más severa
    setWarning("🚨 ÚLTIMA ADVERTENCIA: Una falta más y serás expulsado");
  }
}, [isOneCautionAway]);
\`\`\`

## 🔄 Flujo completo

\`\`\`
1. Usuario en reunión
   ↓
2. Hace ruido excesivo (detectado por useInMeetingAudioMonitor)
   ↓
3. addYellowCard() se ejecuta
   ↓
4. Aparece StrikeNotification (tarjeta amarilla)
   ↓
5. StrikeIndicator se actualiza (muestra 1 amarilla)
   ↓
6. Cooldown de 5 segundos
   ↓
7. Si hace ruido otra vez → Segunda amarilla
   ↓
8. useStrikeSystem detecta 2 amarillas → Ejecuta onRedCard
   ↓
9. Aparece StrikeNotification (tarjeta roja)
   ↓
10. Después de 3 segundos → Expulsión automática
    ↓
11. Usuario vuelve a sala de espera
    ↓
12. Timer de 120 segundos para volver a entrar
\`\`\`

## 📊 Estado del sistema

\`\`\`javascript
const {
  yellowCards,      // Número de amarillas: 0, 1, 2, ...
  redCards,         // Número de rojas: 0, 1, 2, ...
  strikes,          // Array con historial completo
  lastStrikeReason, // Razón de la última infracción
  hasRedCard,       // Boolean: tiene tarjeta roja
  isOneCautionAway, // Boolean: está a una amarilla de la roja
} = useStrikeSystem({...});
\`\`\`

## 🎮 Métodos disponibles

\`\`\`javascript
addYellowCard(reason); // Agregar tarjeta amarilla
addRedCard(reason); // Agregar tarjeta roja
resetStrikes(); // Resetear todo
forgiveLastYellow(); // Perdonar última amarilla
\`\`\`

## ⚠️ Consideraciones

### Cooldown

- Evita múltiples tarjetas por el mismo incidente
- 5 segundos entre tarjetas
- No se puede bypass

### Persistencia

- Los strikes NO se resetean automáticamente al volver a entrar
- Mantiene el historial de toda la sesión
- Debes llamar `resetStrikes()` manualmente si quieres resetear

### Sincronización

- Las tarjetas se manejan en el cliente
- Debes sincronizar con el backend si necesitas persistencia
- Usa callbacks para enviar datos al servidor

## 🐛 Debugging

### Ver historial de strikes

\`\`\`javascript
console.log("Historial:", strikes);
// [{type: "yellow", reason: "...", timestamp: Date, count: 1}, ...]
\`\`\`

### Ver estado actual

\`\`\`javascript
console.log("Amarillas:", yellowCards);
console.log("Rojas:", redCards);
console.log("En peligro:", isOneCautionAway);
\`\`\`

## 🎯 Recomendaciones

1. **Ajusta thresholds según contexto:**

   - Exámenes: más estricto (threshold bajo, cooldown corto)
   - Clases: más tolerante (threshold alto, cooldown largo)

2. **Combina con otros detectores:**

   - Movimiento facial
   - Detección de múltiples personas
   - Cambio de ventana/pestaña

3. **Da feedback claro:**

   - Notificaciones visuales grandes
   - Sonidos (opcional)
   - Explicaciones claras de la infracción

4. **Guarda evidencia:**

   - Timestamp de cada strike
   - Nivel de audio al momento de la infracción
   - Screenshot opcional

5. **Permite apelaciones:**
   - Sistema de perdón para falsos positivos
   - Revisión manual post-examen

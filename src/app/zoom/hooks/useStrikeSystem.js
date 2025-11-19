import { useState, useCallback, useRef, useEffect } from "react";

/**
 * Hook para gestionar sistema de tarjetas (strikes)
 * - Amarilla: Advertencia por ruido excesivo
 * - Roja: Expulsión (2 amarillas = 1 roja)
 */
export function useStrikeSystem(options = {}) {
  const {
    yellowCardsForRed = 2, // Cuántas amarillas necesarias para una roja
    onYellowCard,
    onRedCard,
    autoResetOnRejoin = false, // Resetear strikes al volver a unirse
  } = options;

  const [yellowCards, setYellowCards] = useState(0);
  const [redCards, setRedCards] = useState(0);
  const [strikes, setStrikes] = useState([]); // Historial de strikes
  const [lastStrikeReason, setLastStrikeReason] = useState(null);

  const cooldownRef = useRef(null); // Para evitar múltiples tarjetas por el mismo incidente

  // Agregar tarjeta amarilla
  const addYellowCard = useCallback(
    (reason = "Ruido excesivo") => {
      // Cooldown de 5 segundos entre tarjetas
      if (cooldownRef.current) {
        console.log("⏳ Cooldown activo, tarjeta ignorada");
        return;
      }

      const newYellowCount = yellowCards + 1;
      setYellowCards(newYellowCount);
      setLastStrikeReason(reason);

      const strike = {
        type: "yellow",
        reason,
        timestamp: new Date(),
        count: newYellowCount,
      };

      setStrikes((prev) => [...prev, strike]);

      console.warn(`🟨 Tarjeta amarilla #${newYellowCount}: ${reason}`);

      if (onYellowCard) {
        onYellowCard(strike);
      }

      // Verificar si merece tarjeta roja
      if (newYellowCount >= yellowCardsForRed) {
        addRedCard("Acumulación de tarjetas amarillas");
        setYellowCards(0); // Resetear amarillas después de roja
      }

      // Cooldown de 5 segundos
      cooldownRef.current = setTimeout(() => {
        cooldownRef.current = null;
      }, 5000);
    },
    [yellowCards, yellowCardsForRed, onYellowCard]
  );

  // Agregar tarjeta roja (expulsión)
  const addRedCard = useCallback(
    (reason = "Expulsión por acumulación de faltas") => {
      const newRedCount = redCards + 1;
      setRedCards(newRedCount);
      setLastStrikeReason(reason);

      const strike = {
        type: "red",
        reason,
        timestamp: new Date(),
        count: newRedCount,
      };

      setStrikes((prev) => [...prev, strike]);

      console.error(`🟥 Tarjeta roja #${newRedCount}: ${reason}`);

      if (onRedCard) {
        onRedCard(strike);
      }
    },
    [redCards, onRedCard]
  );

  // Resetear sistema de strikes
  const resetStrikes = useCallback(() => {
    setYellowCards(0);
    setRedCards(0);
    setStrikes([]);
    setLastStrikeReason(null);
    if (cooldownRef.current) {
      clearTimeout(cooldownRef.current);
      cooldownRef.current = null;
    }
    console.log("🔄 Sistema de strikes reseteado");
  }, []);

  // Perdonar última tarjeta amarilla
  const forgiveLastYellow = useCallback(() => {
    if (yellowCards > 0) {
      setYellowCards((prev) => prev - 1);
      setStrikes((prev) => prev.filter((s, i) => i !== prev.length - 1));
      console.log("✅ Última tarjeta amarilla perdonada");
    }
  }, [yellowCards]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (cooldownRef.current) {
        clearTimeout(cooldownRef.current);
      }
    };
  }, []);

  return {
    yellowCards,
    redCards,
    strikes,
    lastStrikeReason,
    addYellowCard,
    addRedCard,
    resetStrikes,
    forgiveLastYellow,
    hasRedCard: redCards > 0,
    isOneCautionAway: yellowCards === yellowCardsForRed - 1,
  };
}

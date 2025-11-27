"use client";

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

  // Agregar tarjeta roja (expulsión)
  const addRedCard = useCallback(
    (reason = "Expulsión por acumulación de faltas") => {
      // Usar forma funcional para evitar problemas de closure
      setRedCards((prevCount) => {
        const newRedCount = prevCount + 1;
        console.error(`🟥 Tarjeta roja #${newRedCount}: ${reason}`);

        const strike = {
          type: "red",
          reason,
          timestamp: new Date(),
          count: newRedCount,
        };

        setStrikes((prev) => [...prev, strike]);
        setLastStrikeReason(reason);

        if (onRedCard) {
          onRedCard(strike);
        }

        return newRedCount;
      });
    },
    [onRedCard]
  );

  // Agregar tarjeta amarilla
  const addYellowCard = useCallback(
    (reason = "Ruido excesivo") => {
      // Cooldown de 5 segundos entre tarjetas
      if (cooldownRef.current) {
        console.log("⏳ Cooldown activo, tarjeta ignorada");
        return;
      }

      // Usar forma funcional para evitar problemas de closure
      setYellowCards((prevCount) => {
        const newYellowCount = prevCount + 1;
        console.warn(`🟨 Tarjeta amarilla #${newYellowCount}: ${reason}`);

        const strike = {
          type: "yellow",
          reason,
          timestamp: new Date(),
          count: newYellowCount,
        };

        setStrikes((prev) => [...prev, strike]);
        setLastStrikeReason(reason);

        if (onYellowCard) {
          onYellowCard(strike);
        }

        // Verificar si merece tarjeta roja
        if (newYellowCount >= yellowCardsForRed) {
          console.warn(
            `⚠️ ${newYellowCount} amarillas alcanzadas → Disparando tarjeta roja`
          );
          addRedCard("Acumulación de tarjetas amarillas");
          return 0; // Resetear amarillas después de roja
        }

        return newYellowCount;
      });

      // Cooldown de 5 segundos
      cooldownRef.current = setTimeout(() => {
        cooldownRef.current = null;
      }, 5000);
    },
    [yellowCardsForRed, onYellowCard, addRedCard]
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

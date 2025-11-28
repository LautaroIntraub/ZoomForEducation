"use client";

import { useEffect, useCallback, useRef } from "react";

// Constantes fuera del componente (no se recrean en cada render)
const BUTTONS_TO_HIDE = {
  ALL: ['button[title="Salir"]'],
  STUDENTS: [
    'button[title="Silenciar"]',
    // 'button[title="Cancelar silenciar"]', // Permitir unmute
    'button[title="Parar el vídeo"]',
    'button[title="Ajustes de audio"]',
    'button[title="Configuración del video…"]',
    'button[title="Información sobre la reunión"]',
  ],
};

const BUTTONS_TO_RESTORE = [
  'button[title="Cancelar silenciar"]',
  'button[title="Iniciar el vídeo"]',
];

const BUTTONS_TO_AUTO_CLICK = [
  'button[title="Audio"]',
  'button[title="Iniciar el vídeo"]',
];

const STYLE_ID = "zoom-hide-buttons-style";

export function useZoomAutoJoinAndHideAV(joined, isHost = false) {
  const observerRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const clickedButtonsRef = useRef(new Set());

  // Inyectar CSS para ocultar botones (más eficiente que inline styles)
  const injectHideStyles = useCallback(() => {
    // Evitar inyectar el mismo estilo múltiples veces
    if (document.getElementById(STYLE_ID)) return;

    const selectorsToHide = [
      ...BUTTONS_TO_HIDE.ALL,
      ...(isHost ? [] : BUTTONS_TO_HIDE.STUDENTS),
    ];

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      ${selectorsToHide.join(",\n")} {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
    `;
    document.head.appendChild(style);
    console.log("✅ Estilos de ocultación inyectados");
  }, [isHost]);

  // Remover estilos inyectados
  const removeHideStyles = useCallback(() => {
    const styleElement = document.getElementById(STYLE_ID);
    if (styleElement) {
      styleElement.remove();
      console.log("🗑️ Estilos de ocultación removidos");
    }
  }, []);

  // Reforzar ocultación con inline styles (respaldo)
  const enforceHiddenButtons = useCallback(() => {
    const selectorsToHide = [
      ...BUTTONS_TO_HIDE.ALL,
      ...(isHost ? [] : BUTTONS_TO_HIDE.STUDENTS),
    ];

    // Query una sola vez con selector combinado
    const selector = selectorsToHide.join(", ");
    const buttons = document.querySelectorAll(selector);

    buttons.forEach((btn) => {
      if (btn.style.display !== "none") {
        btn.style.display = "none";
      }
    });

    // Restaurar botones que deben ser visibles (si cambiaron de estado)
    if (!isHost) {
      const restoreSelector = BUTTONS_TO_RESTORE.join(", ");
      const buttonsToRestore = document.querySelectorAll(restoreSelector);
      
      buttonsToRestore.forEach((btn) => {
        if (btn.style.display === "none") {
          btn.style.display = "";
          btn.style.visibility = "";
          btn.style.pointerEvents = "";
        }
      });
    }
  }, [isHost]);

  // Auto-click de botones con tracking
  const autoClickButtons = useCallback(() => {
    BUTTONS_TO_AUTO_CLICK.forEach((selector) => {
      if (clickedButtonsRef.current.has(selector)) return;

      const btn = document.querySelector(selector);
      if (btn) {
        btn.click();
        clickedButtonsRef.current.add(selector);
        console.log(`✅ Auto-clicked: ${selector}`);
      }
    });

    // Si ya se clickearon todos, limpiar el set para liberar memoria
    if (clickedButtonsRef.current.size >= BUTTONS_TO_AUTO_CLICK.length) {
      return true; // Indica que ya terminó
    }
    return false;
  }, []);

  useEffect(() => {
    if (!joined) {
      clickedButtonsRef.current.clear();
      removeHideStyles();
      return;
    }

    // 1. Inyectar CSS inmediatamente
    injectHideStyles();

    // 2. Reforzar con inline styles como respaldo
    enforceHiddenButtons();

    // 3. MutationObserver con debounce (evita ejecuciones excesivas)
    observerRef.current = new MutationObserver(() => {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        enforceHiddenButtons();
      }, 100); // Debounce de 100ms
    });

    // Buscar contenedor específico de Zoom
    const zoomContainer =
      document.querySelector("#zmmtg-root") ||
      document.querySelector('[aria-label*="Zoom"]') ||
      document.querySelector('[class*="zoom"]') ||
      document.body;

    observerRef.current.observe(zoomContainer, {
      childList: true,
      subtree: true,
      attributes: false,
      characterData: false,
    });

    // 4. Interval para auto-click (se detiene cuando termina)
    const clickInterval = setInterval(() => {
      const allClicked = autoClickButtons();
      if (allClicked) {
        clearInterval(clickInterval);
      }
    }, 400);

    // 5. Interval de respaldo espaciado (el CSS y observer hacen el trabajo pesado)
    const hideInterval = setInterval(() => {
      enforceHiddenButtons();
    }, 2000); // 2 segundos en lugar de 500ms

    // 6. Cleanup completo
    return () => {
      clearTimeout(debounceTimerRef.current);
      clearInterval(clickInterval);
      clearInterval(hideInterval);
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
      removeHideStyles();
    };
  }, [
    joined,
    isHost,
    injectHideStyles,
    removeHideStyles,
    enforceHiddenButtons,
    autoClickButtons,
  ]);
}

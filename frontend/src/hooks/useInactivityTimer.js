import { useEffect, useRef } from "react";

export const useInactivityTimer = (timeout, onTimeout) => {
  const timer = useRef(null);
  const onTimeoutRef = useRef(onTimeout);
  const hasTimedOut = useRef(false);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  const resetTimer = () => {
    if (timer.current) {
      clearTimeout(timer.current);
    }

    hasTimedOut.current = false;

    timer.current = setTimeout(() => {
      if (hasTimedOut.current) return;
      hasTimedOut.current = true;
      onTimeoutRef.current();
    }, timeout);
  };

  useEffect(() => {
    // Eventos de actividad para reiniciar el contador.
    const events = [
      "mousemove",
      "pointerdown",
      "mousedown",
      "keydown",
      "touchstart",
      "wheel",
      "scroll",
      "focus",
      "click",
    ];

    const handleActivity = () => resetTimer();

    for (const event of events) {
      globalThis.addEventListener(event, handleActivity, { passive: true });
    }

    // Inicia el temporizador cuando se monta el componente.
    resetTimer();

    return () => {
      // Limpia eventos y temporizador al desmontar.
      for (const event of events) {
        globalThis.removeEventListener(event, handleActivity);
      }
      clearTimeout(timer.current);
    };
  }, [timeout]);

  return null;
};

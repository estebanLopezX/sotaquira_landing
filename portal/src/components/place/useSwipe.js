import { useRef } from 'react';

/**
 * Gesto horizontal (dedo o mouse) → onSwipe(+1 | -1). Ignora los movimientos cortos y los que son más verticales
 * que horizontales, para no estorbar el scroll de la ficha. Devuelve los manejadores para el elemento.
 */
export function useSwipe(onSwipe, threshold = 40) {
  const start = useRef(null);
  return {
    onPointerDown: (e) => { if (e.isPrimary) start.current = { x: e.clientX, y: e.clientY }; },
    onPointerUp: (e) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy) * 1.3) onSwipe(dx < 0 ? 1 : -1);
    },
    onPointerCancel: () => { start.current = null; },
  };
}

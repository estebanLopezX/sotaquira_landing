import { useCallback, useEffect, useRef, useState } from 'react';
import { scrollToTarget } from '@/lib/scroller';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const LEAD = 0.35; // pausa (en pasos) al inicio y al final del recorrido

/**
 * Convierte el scroll vertical sobre `wrapper` en un avance de 0 a steps-1.
 * - Escribe el avance continuo en la variable CSS --p de `target` (sin re-render: 60 fps).
 * - Entre paso y paso hay una meseta, así cada restaurante se queda quieto un momento.
 * - Devuelve el paso activo (entero) y `goTo(i)` para saltar a un paso con el scroll de la página.
 */
export function useScrollSteps(steps) {
  const wrapper = useRef(null);
  const target = useRef(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const lock = useRef(null); // paso elegido con flecha/miniatura mientras el scroll suave llega a él
  const lockTimer = useRef(0);

  const span = steps - 1 + LEAD * 2;

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = wrapper.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      const t = total > 0 ? clamp(-el.getBoundingClientRect().top / total, 0, 1) : 0;
      const raw = clamp(t * span - LEAD, 0, steps - 1);
      const i = Math.floor(raw);
      const f = raw - i;
      // meseta: el tramo central (40 %) de cada paso es el desplazamiento; el resto, quietud.
      const eased = i + smooth(clamp((f - 0.3) / 0.4, 0, 1));
      target.current?.style.setProperty('--p', eased.toFixed(4));
      const next = clamp(Math.round(eased), 0, steps - 1);
      if (lock.current != null) {
        // Mientras viaja el scroll suave no se muestran las paradas intermedias.
        if (next !== lock.current) return;
        lock.current = null;
      }
      if (next !== activeRef.current) { activeRef.current = next; setActive(next); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [steps, span]);

  const goTo = useCallback((i, { instant = false } = {}) => {
    const el = wrapper.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const j = clamp(i, 0, steps - 1);
    activeRef.current = j; setActive(j);
    lock.current = j;
    clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => { lock.current = null; window.dispatchEvent(new Event('scroll')); }, 1500);
    scrollToTarget(top + total * ((j + LEAD) / span), { immediate: instant || reduce, duration: 1.1 });
  }, [steps, span]);

  return { wrapper, target, active, goTo };
}

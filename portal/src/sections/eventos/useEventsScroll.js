import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToTarget } from '@/lib/scroller';

gsap.registerPlugin(ScrollTrigger);

/**
 * Convierte el progreso del scroll en un índice de evento con tramos iguales y estables
 * (el evento inicial y el final también tienen su tramo completo).
 */
export function useEventsScroll({ sectionRef, count, start, onUserScroll }) {
  const [scrollIndex, setScrollIndex] = useState(start);
  const trigger = useRef(null);
  const steps = Math.max(0, count - 1 - start);
  const cb = useRef(onUserScroll);
  cb.current = onUserScroll;

  useLayoutEffect(() => {
    setScrollIndex(start);
    if (steps === 0) return undefined;
    let last = window.scrollY;
    const ctx = gsap.context(() => {
      trigger.current = ScrollTrigger.create({
        trigger: sectionRef.current, start: 'top top', end: 'bottom bottom',
        onUpdate: (self) => {
          const y = self.scroll();
          if (Math.abs(y - last) > 2) { last = y; cb.current?.(); }
          const i = start + Math.min(steps, Math.floor(self.progress * (steps + 1)));
          setScrollIndex((p) => (p === i ? p : i));
        },
      });
    }, sectionRef);
    return () => { ctx.revert(); trigger.current = null; };
  }, [sectionRef, start, steps]);

  /** Desplaza al tramo del evento `i`. Devuelve false si ese evento no es alcanzable por scroll. */
  const scrollToIndex = useCallback((i) => {
    const st = trigger.current;
    if (!st || i < start) return false;
    scrollToTarget(Math.round(st.start + (st.end - st.start) * ((i - start + 0.5) / (steps + 1))));
    return true;
  }, [start, steps]);

  return { scrollIndex, scrollToIndex, steps };
}

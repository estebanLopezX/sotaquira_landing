import { useCallback, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToTarget } from '@/lib/scroller';

gsap.registerPlugin(ScrollTrigger);

/**
 * El scroll vertical de la página mueve el carrusel horizontal: el progreso se discretiza
 * en `count` tramos iguales y `onIndex` se llama solo cuando cambia el tramo.
 */
export function useStayScroll({ sectionRef, count, onIndex }) {
  const trigger = useRef(null);
  const cb = useRef(onIndex);
  cb.current = onIndex;

  useLayoutEffect(() => {
    let last = -1;
    const ctx = gsap.context(() => {
      trigger.current = ScrollTrigger.create({
        trigger: sectionRef.current, start: 'top top', end: 'bottom bottom',
        onUpdate: (self) => {
          const i = Math.round(self.progress * (count - 1));
          if (i !== last) { last = i; cb.current(i); }
        },
      });
    }, sectionRef);
    return () => { ctx.revert(); trigger.current = null; };
  }, [sectionRef, count]);

  /** Lleva el scroll al tramo `i` (mantiene scroll y tarjeta sincronizados). */
  const scrollToIndex = useCallback((i, onComplete) => {
    const st = trigger.current;
    if (!st) { onComplete?.(); return; }
    scrollToTarget(Math.round(st.start + ((st.end - st.start) * i) / (count - 1)), { onComplete });
  }, [count]);

  return { scrollToIndex };
}

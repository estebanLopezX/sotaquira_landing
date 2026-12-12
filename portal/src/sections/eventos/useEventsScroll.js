import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToTarget } from '@/lib/scroller';
import { END_HOLD } from './layout';

gsap.registerPlugin(ScrollTrigger);

/**
 * Convierte el scroll de la sección en el mes activo: cada mes tiene un tramo igual y diciembre
 * conserva un tramo extra (END_HOLD) para leerse completo antes de la transición.
 * `onProgress(p)` recibe el avance continuo (0 = enero, 1 = diciembre) para el trazo dorado,
 * sin pasar por React en cada fotograma.
 */
export function useEventsScroll({ sectionRef, count, onProgress }) {
  const [scrollIndex, setScrollIndex] = useState(0);
  const trigger = useRef(null);
  const units = count + END_HOLD;
  const progressCb = useRef(onProgress);
  progressCb.current = onProgress;

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      trigger.current = ScrollTrigger.create({
        trigger: sectionRef.current, start: 'top top', end: 'bottom bottom',
        onUpdate: (self) => {
          const u = self.progress * units;
          const i = Math.min(count - 1, Math.floor(u));
          setScrollIndex((p) => (p === i ? p : i));
          progressCb.current?.(gsap.utils.clamp(0, 1, (u - 0.5) / (count - 1)));
        },
        onRefresh: (self) => progressCb.current?.(gsap.utils.clamp(0, 1, (self.progress * units - 0.5) / (count - 1))),
      });
    }, sectionRef);
    return () => { ctx.revert(); trigger.current = null; };
  }, [sectionRef, count, units]);

  /** Lleva el scroll al centro del tramo del mes `i` (scroll y línea de tiempo quedan sincronizados). */
  const scrollToIndex = useCallback((i, onComplete) => {
    const st = trigger.current;
    if (!st) { onComplete?.(); return; }
    scrollToTarget(Math.round(st.start + (st.end - st.start) * ((i + 0.5) / units)), { duration: 1.1, onComplete });
  }, [units]);

  return { scrollIndex, scrollToIndex };
}

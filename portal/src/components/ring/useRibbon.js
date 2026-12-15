import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';

/** Ángulo entre tarjetas contiguas y radio del anillo (en múltiplos del ancho de tarjeta). */
export const STEP = 32;
export const RADIUS = 1.8;

/**
 * Carrusel 3D en anillo (cilindro visto desde fuera). `pos` es un número real: la tarjeta a distancia 0
 * queda al frente; las demás giran alrededor del eje vertical, se alejan en profundidad y se oscurecen.
 * La geometría la resuelve el navegador con transformaciones 3D (GPU); aquí solo se escribe un
 * `transform` por tarjeta, directo en el DOM y sin re-render de React por fotograma.
 */
export function useRibbon({ count, itemsRef, containerRef, onChange, reduced }) {
  const state = useRef({ pos: 0 });
  const tween = useRef(null);
  const width = useRef(300);
  const selected = useRef(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const render = useCallback(() => {
    const { pos } = state.current;
    const radius = width.current * RADIUS;
    itemsRef.current.forEach((el, i) => {
      if (!el) return;
      let d = i - pos;
      d -= count * Math.round(d / count); // distancia circular con signo
      const a = Math.abs(d);
      const front = Math.max(0, 1 - a); // 1 al frente → 0 a una posición de distancia
      el.style.transform = `translate(-50%, -50%) rotateY(${(d * STEP).toFixed(2)}deg) translateZ(${radius.toFixed(1)}px) scale(${(1 + 0.07 * front).toFixed(3)})`;
      el.style.opacity = (a <= 1 ? 1 : Math.max(0, 1 - (a - 1) * 0.45)).toFixed(2);
      el.style.setProperty('--dim', Math.min(0.6, a <= 1 ? a * 0.16 : 0.16 + (a - 1) * 0.28).toFixed(2));
      el.style.visibility = a > 2.6 ? 'hidden' : 'visible'; // las del reverso ni se pintan ni se enfocan
    });
    const s = ((Math.round(pos) % count) + count) % count;
    if (s !== selected.current) { selected.current = s; onChangeRef.current(s); }
  }, [count, itemsRef]);

  const measure = useCallback(() => {
    const first = itemsRef.current[0];
    if (first) width.current = first.offsetWidth;
    render();
  }, [itemsRef, render]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => { ro.disconnect(); tween.current?.kill(); };
  }, [measure, containerRef]);

  /** Gira el anillo hasta `idx` por el camino más corto. */
  const moveTo = useCallback((idx) => {
    const cur = state.current.pos;
    let d = idx - cur;
    d -= count * Math.round(d / count);
    tween.current?.kill();
    if (reduced || d === 0) { state.current.pos = cur + d; render(); return; }
    tween.current = gsap.to(state.current, {
      pos: cur + d, duration: Math.min(1.25, 0.7 + Math.abs(d) * 0.12), ease: 'power3.inOut', onUpdate: render,
    });
  }, [count, reduced, render]);

  return { moveTo, measure };
}

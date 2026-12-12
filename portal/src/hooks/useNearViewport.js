import { useEffect, useState } from 'react';

/**
 * true en cuanto el elemento queda a `margin` de la pantalla (y se queda en true).
 * Sirve para montar secciones, descargar el 3D o el video solo cuando el visitante se acerca.
 */
export function useNearViewport(ref, margin = '150% 0px') {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return undefined;
    if (!('IntersectionObserver' in window)) { setNear(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return [near, setNear];
}

/** true mientras el elemento está en pantalla (para pausar el render 3D o el video fuera de ella). */
export function useInViewport(ref, margin = '0px') {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

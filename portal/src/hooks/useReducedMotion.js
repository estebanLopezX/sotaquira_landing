import { useEffect, useState, useSyncExternalStore } from 'react';

export function useMediaQuery(query) {
  const subscribe = (cb) => {
    const m = window.matchMedia(query);
    m.addEventListener('change', cb);
    return () => m.removeEventListener('change', cb);
  };
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

// Movimiento reducido si lo pide el sistema operativo O el panel de accesibilidad del sitio
// (<html data-movimiento="reducido"> o la clase .reduce-motion). Se observa en vivo.
const siteReduced = () => {
  const h = document.documentElement;
  return h.dataset.movimiento === 'reducido' || h.classList.contains('reduce-motion');
};
export const isReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || siteReduced();

export function useReducedMotion() {
  const [reduced, setReduced] = useState(isReducedMotion);
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(isReducedMotion());
    m.addEventListener('change', update);
    const mo = new MutationObserver(update);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-movimiento', 'class'] });
    return () => { m.removeEventListener('change', update); mo.disconnect(); };
  }, []);
  return reduced;
}

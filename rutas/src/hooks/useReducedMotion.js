import { useEffect, useState } from 'react';

// Movimiento reducido si lo pide el sistema operativo O el panel de accesibilidad del sitio.
// El panel del prototipo debe marcar <html data-movimiento="reducido"> (o la clase .reduce-motion);
// este hook lo observa en vivo, así que el video se detiene en cuanto se cambia el ajuste.
const siteReduced = () => {
  const h = document.documentElement;
  return h.dataset.movimiento === 'reducido' || h.classList.contains('reduce-motion');
};

export default function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && (window.matchMedia('(prefers-reduced-motion: reduce)').matches || siteReduced()));

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches || siteReduced());
    mq.addEventListener('change', update);
    const mo = new MutationObserver(update);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-movimiento', 'class'] });
    return () => { mq.removeEventListener('change', update); mo.disconnect(); };
  }, []);

  return reduced;
}

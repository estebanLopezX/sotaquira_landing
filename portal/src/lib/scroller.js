import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Único punto de acceso a Lenis: evita dos sistemas controlando el scroll.
let lenis = null;
export const setLenis = (l) => { lenis = l; };
export const getLenis = () => lenis;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  || document.documentElement.dataset.movimiento === 'reducido';

/** Desplaza a una posición (px) o a un elemento, con Lenis si está activo. */
export function scrollToTarget(target, opts = {}) {
  if (lenis) { lenis.scrollTo(target, { duration: 1.5, ...opts }); return; }
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + (opts.offset || 0);
  window.scrollTo({ top, behavior: reduced() || opts.immediate ? 'auto' : 'smooth' });
  if (opts.onComplete) setTimeout(opts.onComplete, reduced() ? 0 : 900);
}

/** Lleva a una sección por su id y después recalcula los disparadores (por si una sección diferida cambió de alto). */
export function scrollToSection(id, opts = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  scrollToTarget(el, { ...opts, onComplete: () => { ScrollTrigger.refresh(); opts.onComplete?.(); } });
}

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

// LazySection muestra un marcador aria-hidden mientras la sección no está montada.
const mounted = (el) => !!el.firstElementChild && el.firstElementChild.getAttribute('aria-hidden') !== 'true';

/**
 * Navegación del portal a una sección (barra, «Saltar eventos», enlaces #id):
 * 1. pide montar la sección (si se carga bajo demanda) y espera a que esté en el DOM;
 * 2. desplaza hasta su inicio, donde la sección ya está fija con su título bajo la barra;
 * 3. al llegar recalcula los disparadores y corrige el desplazamiento si algo cambió de alto.
 * `focus: true` mueve el foco del teclado a la sección sin volver a desplazar.
 */
export function goToSection(id, { focus = false, immediate = false, hash = true } = {}) {
  const el = document.getElementById(id);
  if (!el) return;
  window.dispatchEvent(new CustomEvent('sotaquira:montar', { detail: id }));
  if (hash) history.replaceState(null, '', `#${id}`);
  const top = () => Math.ceil(el.getBoundingClientRect().top + window.scrollY) + 1;
  const settle = (tries = 0) => {
    ScrollTrigger.refresh();
    const t = top();
    if (Math.abs(t - window.scrollY) > 2 && tries < 3) {
      scrollToTarget(t, { immediate: true, force: true, onComplete: () => requestAnimationFrame(() => settle(tries + 1)) });
      return;
    }
    if (focus) {
      const target = el.querySelector('h2') || el;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  };
  const go = () => scrollToTarget(top(), { immediate: immediate || reduced(), force: true, onComplete: () => requestAnimationFrame(() => settle()) });
  // Espera (máx. ~2 s) a que la sección diferida termine de montarse antes de calcular el destino.
  const start = performance.now();
  const wait = () => (mounted(el) || performance.now() - start > 2000 ? go() : requestAnimationFrame(wait));
  requestAnimationFrame(wait);
}

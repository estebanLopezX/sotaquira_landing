import { Fragment, useEffect } from 'react';
import { SECTIONS } from '@/config/sections';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useActiveSection } from '@/hooks/useActiveSection';
import { scrollToSection, scrollToTarget, getLenis } from '@/lib/scroller';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SiteNav from '@/components/layout/SiteNav';
import LazySection from '@/components/layout/LazySection';
import RouteTransition from '@/components/transitions/RouteTransition';
import Footer from '@/components/layout/Footer';

const IDS = SECTIONS.map((s) => s.id);

/**
 * Una sola página: Plaza 3D → Eventos → Dónde dormir → Gastronomía → Rutas,
 * con una transición de "viaje" entre cada par de secciones.
 */
export default function App() {
  const reduced = useReducedMotion();
  useSmoothScroll(!reduced);
  const active = useActiveSection(IDS);

  // Enlace directo (#rutas): se monta la sección y se lleva allí cuando la página ya tiene su alto.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!IDS.includes(id) || id === IDS[0]) return;
    window.dispatchEvent(new CustomEvent('sotaquira:montar', { detail: id }));
    // Al saltar, las secciones de arriba se montan y pueden crecer más que su alto reservado (Gastronomía, Dónde
    // dormir…): la sección destino se corre hacia abajo. Mientras el alto de la página cambie (máx. 6 s) y el
    // visitante no haya desplazado por su cuenta, se vuelve a llevar al inicio de la sección.
    let done = false, timer = 0;
    // Destino: la sección, o un elemento dentro de ella que pida anclarse (p. ej. ?recorrido= en Rutas).
    let el = document.getElementById(id), offset = 0;
    const onAnchor = (e) => { el = e.detail.el; offset = e.detail.offset || 0; realign(); };
    window.addEventListener('sotaquira:anclar', onAnchor);
    const stop = () => { done = true; ro.disconnect(); window.removeEventListener('sotaquira:anclar', onAnchor); clearTimeout(timer); ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => window.removeEventListener(e, stop)); };
    const realign = () => {
      if (done || !el) return;
      const top = Math.ceil(el.getBoundingClientRect().top + window.scrollY - offset) + 1;
      if (Math.abs(top - window.scrollY) > 2) {
        // Lenis guarda el límite de desplazamiento: sin resize() se quedaría en el alto anterior de la página.
        getLenis()?.resize?.(); ScrollTrigger.refresh();
        scrollToTarget(top, { immediate: true, force: true });
      }
    };
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(realign, 80); });
    const t = setTimeout(() => {
      scrollToSection(id, { immediate: true });
      ro.observe(document.querySelector('main') || document.body);
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((e) => window.addEventListener(e, stop, { passive: true }));
    }, 120);
    const end = setTimeout(stop, 6000);
    return () => { clearTimeout(t); clearTimeout(end); stop(); };
  }, []);

  return (
    <>
      <a className="skip" href="#eventos">Saltar la plaza en 3D</a>
      <SiteNav sections={SECTIONS} active={active} />
      <main>
        {SECTIONS.map((section, i) => (
          <Fragment key={section.id}>
            {i > 0 && <RouteTransition from={SECTIONS[i - 1]} to={section} sections={SECTIONS} />}
            <LazySection section={section} />
          </Fragment>
        ))}
      </main>
      <Footer />
    </>
  );
}

import { Fragment, useEffect } from 'react';
import { SECTIONS } from '@/config/sections';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useActiveSection } from '@/hooks/useActiveSection';
import { scrollToSection } from '@/lib/scroller';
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
    const t = setTimeout(() => scrollToSection(id, { immediate: true }), 120);
    return () => clearTimeout(t);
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

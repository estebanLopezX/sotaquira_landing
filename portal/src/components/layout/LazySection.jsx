import { Suspense, lazy, useEffect, useMemo, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useNearViewport } from '@/hooks/useNearViewport';

/** Avisa a ScrollTrigger cuando la sección ya está en el DOM (recalcula inicios y finales). */
function Mounted({ children }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, []);
  return children;
}

/**
 * Contenedor de cada sección: es el ancla de la navegación (#id) y monta la sección
 * cuando el visitante se acerca (a dos pantallas). Mientras tanto reserva su alto real.
 */
export default function LazySection({ section, zIndex = 1 }) {
  const ref = useRef(null);
  const [near, setNear] = useNearViewport(ref, '200% 0px');
  const Component = useMemo(() => lazy(section.load), [section]);
  const mounted = section.eager || near;

  // Si se llega con un enlace directo (#rutas) o desde la barra, se monta sin esperar al observador.
  useEffect(() => {
    const onWant = (e) => { if (e.detail === section.id) setNear(true); };
    window.addEventListener('sotaquira:montar', onWant);
    return () => window.removeEventListener('sotaquira:montar', onWant);
  }, [section.id, setNear]);

  const placeholder = <div style={{ height: section.reserve || '100svh' }} aria-hidden="true" />;
  return (
    <div id={section.id} ref={ref} data-section={section.id} style={{ position: 'relative', zIndex }}>
      {mounted ? <Suspense fallback={placeholder}><Mounted><Component /></Mounted></Suspense> : placeholder}
    </div>
  );
}

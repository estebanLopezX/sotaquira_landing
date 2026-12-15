import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { ArrowRight, Pin, Route } from '@/components/ui/Icons';
import { mapsDirectionsHref, mapsSearchHref } from './placeLinks';

/*
 * Bloque «Ubicación» de la ficha.
 * - Con coordenadas verificadas (`coords`): mapa de OpenStreetMap con el pin del lugar, que se carga solo cuando
 *   el bloque se acerca a la pantalla, y enlace al trayecto desde la Plaza Principal.
 * - Sin ellas (hoy, todos): la dirección que trae la guía, «Ubicación exacta por confirmar» y una búsqueda del
 *   lugar por su nombre en Google Maps. No se dibuja un pin en un punto que no está verificado.
 */
const Frame = styled.div`
  position: relative; overflow: hidden; border-radius: 16px; aspect-ratio: 16 / 9; max-width: 720px; margin-bottom: .9rem;
  background: ${({ theme }) => theme.color.paper}; border: 1px solid ${({ theme }) => theme.color.paperDk};
  iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  .wait { position: absolute; inset: 0; display: grid; place-items: center; font-size: .9rem; color: ${({ theme }) => theme.color.inkSoft}; }
`;
const Pending = styled.div`
  display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: .9rem; align-items: center; max-width: 720px; margin-bottom: .9rem;
  padding: 1rem 1.1rem; border-radius: 16px; background: ${({ theme }) => theme.color.paper}; border: 1px dashed ${({ theme }) => theme.color.mustardDk};
  .ic { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #FFFDF8; color: ${({ theme }) => theme.color.terracotta}; }
  p { margin: 0 !important; } .a { font-weight: 600; } .b { font-size: .88rem; color: ${({ theme }) => theme.color.inkSoft}; }
`;
const Links = styled.p`
  display: flex; flex-wrap: wrap; gap: .5rem 1.4rem;
  a { display: inline-flex; align-items: center; gap: .35rem; min-height: 44px; font-weight: 700; color: ${({ theme }) => theme.color.bosque};
    text-decoration: underline; text-decoration-color: ${({ theme }) => theme.color.mustard}; text-decoration-thickness: 2px; text-underline-offset: 4px; }
  a:hover { color: ${({ theme }) => theme.color.terracotta}; }
  a:focus-visible { outline: 3px solid ${({ theme }) => theme.color.mustard}; outline-offset: 2px; border-radius: 4px; }
  svg { width: 18px; height: 18px; flex: none; }
`;

function LazyMap({ coords, name }) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: '300px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const d = 0.006;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - d},${coords.lat - d},${coords.lng + d},${coords.lat + d}&layer=mapnik&marker=${coords.lat},${coords.lng}`;
  return (
    <Frame ref={ref}>
      {show ? <iframe src={src} title={`Mapa: ubicación de ${name}`} loading="lazy" /> : <span className="wait">Cargando mapa…</span>}
    </Frame>
  );
}

export default function LocationBlock({ name, location, coords }) {
  return (
    <>
      {coords ? <LazyMap coords={coords} name={name} /> : (
        <Pending>
          <span className="ic"><Pin size={22} /></span>
          <div>
            <p className="a">{location || 'Sotaquirá, Boyacá'}</p>
            <p className="b">Ubicación exacta por confirmar: el mapa y el trayecto desde la Plaza Principal se mostrarán cuando tengamos sus coordenadas verificadas.</p>
          </div>
        </Pending>
      )}
      <Links>
        {coords && <a href={mapsDirectionsHref(coords)} target="_blank" rel="noopener noreferrer"><Route />Cómo llegar desde la Plaza Principal<span className="sr-only"> (se abre en otra pestaña)</span></a>}
        <a href={mapsSearchHref(name)} target="_blank" rel="noopener noreferrer"><ArrowRight />Buscar «{name}» en Google Maps<span className="sr-only"> (se abre en otra pestaña)</span></a>
      </Links>
    </>
  );
}

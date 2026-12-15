import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { mq, posterType, theme } from '@/styles/theme';
import NavSpace from '@/components/ui/NavSpace';
import { ROUTES, MORE_ROUTES, ALL_ROUTES } from './routes';
import VideoBackground, { VideoToggle, useVideoPause } from './components/VideoBackground';
import SiteMap from './components/SiteMap';
import { useNearViewport } from '@/hooks/useNearViewport';
import RouteCards from './components/RouteCards';
import RouteDialog from './components/RouteDialog';
import { scrollToTarget } from '@/lib/scroller';
import { ArrowRight } from '@/components/ui/Icons';

const Section = styled.section`
  position: relative; isolation: isolate; min-height: 100vh; min-height: 100svh; color: ${({ theme }) => theme.color.warm};
  display: flex; flex-direction: column;
`;
const Inner = styled.div`
  position: relative; z-index: 2; flex: 1; display: grid; gap: 1.6rem; align-content: start;
  padding: 1.4rem clamp(1rem, 4.5vw, 3.2rem) 2rem;
  grid-template-areas: 'title' 'cards' 'map' 'tracks';
  ${mq.desktop} {
    /* Sin el sendero decorativo, las tarjetas suben justo debajo del encabezado y del mapa. */
    grid-template-columns: minmax(0, 1fr) clamp(440px, 42vw, 600px); grid-template-areas: 'title map' 'cards cards' 'tracks tracks';
    gap: 1.6rem 3rem; padding-top: 1rem; padding-bottom: 2.4rem;
  }
`;
const Title = styled.div`
  grid-area: title; position: relative;
  h2 { ${({ theme }) => posterType(theme, { onPhoto: true })} font-size: clamp(2.7rem, 7.4vw, 5.6rem); }
  /* Junto al mapa la columna del título es más angosta: la letra se ajusta para que «HUELLAS» no pase debajo del mapa. */
  ${mq.desktop} { h2 { font-size: clamp(2.7rem, 4.6vw, 5.6rem); } }
  p { margin-top: .6rem; font-size: clamp(1rem, 1.6vw, 1.2rem); color: rgb(246 247 244 / .9); text-shadow: 0 2px 12px rgb(0 0 0 / .5); }
`;
const MapArea = styled.div`
  grid-area: map; position: relative;
  ${mq.desktop} { align-self: start; }
  .status { margin-top: .5rem; display: flex; gap: .6rem; align-items: center; font-size: .8rem; ${mq.desktop} { position: absolute; top: 100%; left: 0; } }
  .status button { background: none; border: 0; padding: 0; cursor: pointer; text-decoration: underline; color: ${({ theme }) => theme.color.goldLt}; }
`;
const Rutas = styled.div`
  grid-area: cards; display: grid; gap: .5rem;
  header { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
  h2 { ${({ theme }) => posterType(theme, { onPhoto: true })} font-size: clamp(1.4rem, 2.4vw, 1.9rem); }
  header a { display: inline-flex; align-items: center; gap: .3rem; font-size: .8rem; font-weight: 600; color: ${({ theme }) => theme.color.warm}; text-decoration: none; white-space: nowrap; }
  header a:hover { color: ${({ theme }) => theme.color.goldLt}; }
  footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6rem 1rem; }
  footer p { font-size: .72rem; color: rgb(246 247 244 / .7); }
`;

// El explorador de recorridos (mapa grande, perfil, reproducción, filtros) se carga al acercarse.
const RouteExplorer = lazy(() => import('./explorer/RouteExplorer'));
const ExplorerSlot = styled.div`
  grid-area: tracks; min-height: 640px; scroll-margin-top: calc(${({ theme }) => theme.navH} + .5rem);
`;

const More = styled.section`
  position: relative; z-index: 2; display: grid; gap: 1rem; padding: 2.5rem clamp(1rem, 4.5vw, 3.2rem) 4rem;
  scroll-margin-top: 1rem;
  header { display: grid; gap: .3rem; }
  h2 { font: 400 clamp(1.6rem, 3vw, 2.2rem) ${({ theme }) => theme.font.serif}; }
  header p { font-size: .85rem; color: rgb(246 247 244 / .75); }
`;

export default function RutasSection() {
  const [preview, setPreview] = useState(null); // ruta resaltada en el mapa (hover/foco en tarjeta)
  const [pinned, setPinned] = useState(null);   // ruta elegida con «Ver en el mapa»
  const [place, setPlace] = useState(null);
  const [open, setOpen] = useState(null);
  const [track, setTrack] = useState(null);         // recorrido GPS elegido en el mapa general
  const [xTrack, setXTrack] = useState(null);       // recorrido elegido en el explorador
  const slotRef = useRef(null);
  const [nearX, setNearX] = useNearViewport(slotRef, '100% 0px');
  // Enlace directo ?recorrido=: el explorador se monta enseguida.
  useEffect(() => { if (new URLSearchParams(window.location.search).get('recorrido')) setNearX(true); }, [setNearX]);
  const opener = useRef(null);
  const sectionRef = useRef(null);

  // Cuando el contenido de Rutas pasa por debajo de la barra fija, la barra toma fondo (html[data-nav-solid]).
  useEffect(() => {
    const sec = sectionRef.current; const html = document.documentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const on = r.top < -8 && r.bottom > (parseFloat(theme.navH) || 72);
      if (on !== html.hasAttribute('data-nav-solid')) html.toggleAttribute('data-nav-solid', on);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); html.removeAttribute('data-nav-solid'); };
  }, []);
  const [videoPaused, toggleVideo] = useVideoPause();

  const mapRouteId = preview || pinned;
  const mapRoute = ALL_ROUTES.find((r) => r.id === mapRouteId) || null;
  const openRoute = ALL_ROUTES.find((r) => r.id === open) || null;

  const onOpen = (id, el) => { opener.current = el; setOpen(id); };
  const onClose = () => { setOpen(null); opener.current?.focus({ preventScroll: true }); };
  // «Ver recorrido» en el mapa general → el explorador lo elige y se lleva la vista hasta él.
  const onOpenTrack = useCallback((id) => {
    setNearX(true); setXTrack(id);
    const go = (tries = 0) => {
      const el = document.getElementById('recorridos-gps');
      const fr = el?.querySelector('[data-explorador]');
      if (fr) {
        // El marco del explorador queda entero bajo la barra (su alto ya descuenta la barra).
        const navH = parseFloat(theme.navH) || 72;
        scrollToTarget(Math.round(fr.getBoundingClientRect().top + window.scrollY - navH - 8));
      } else if (tries < 60) setTimeout(() => go(tries + 1), 50);
    };
    go();
  }, [setNearX]);
  // Elegir un lugar quita el recorrido elegido y al revés: el panel del mapa muestra una sola cosa a la vez.
  const onPlace = useCallback((id) => { setPlace(id); setPinned(null); if (id) setTrack(null); }, []);
  const onTrack = useCallback((id) => { setTrack(id); if (id) { setPlace(null); setPinned(null); } }, []);
  const showOnMap = (id) => {
    setPinned(id); setPlace(null); setTrack(null); // el mapa general vuelve a verse con la ruta temática
    const m = document.getElementById('mapa');
    if (m) {
      // Centrar el mapa, sin dejar que su parte de arriba quede bajo la barra y sin subir antes del inicio de Rutas
      // (ahí está el rótulo de la transición «RUTAS», que taparía el mapa).
      const abs = (el) => el.getBoundingClientRect().top + window.scrollY;
      const navH = parseFloat(theme.navH) || 72;
      const centered = abs(m) - window.innerHeight / 2 + m.offsetHeight / 2;
      const sectionTop = abs(document.getElementById('rutas') || m.closest('section'));
      scrollToTarget(Math.round(Math.max(Math.min(centered, abs(m) - navH - 8), sectionTop)));
    }
    m?.querySelector('button')?.focus({ preventScroll: true });
  };

  return (
    <Section ref={sectionRef} aria-labelledby="titulo-huellas">
      <VideoBackground userPaused={videoPaused} />
      <NavSpace style={{ position: 'relative', zIndex: 4 }} />
      <Inner>
        <Title>
          <h2 id="titulo-huellas">Sigue las huellas</h2>
          <p>Cada camino tiene una historia.</p>
        </Title>

        <MapArea>
          <SiteMap route={mapRoute} place={place} onPlace={onPlace} track={track} onTrack={onTrack} onOpenTrack={onOpenTrack} />
          {pinned && (
            <p className="status" role="status">
              Mostrando la {ALL_ROUTES.find((r) => r.id === pinned)?.name} en el mapa.
              <button type="button" onClick={() => setPinned(null)}>Quitar</button>
            </p>
          )}
        </MapArea>

        <Rutas id="rutas-tematicas" aria-labelledby="rutas-titulo">
          <header>
            <h2 id="rutas-titulo">Rutas temáticas</h2>
            {MORE_ROUTES.length > 0 && <a href="#todas-las-rutas">Ver todas las rutas <ArrowRight size={16} /></a>}
          </header>
          <RouteCards routes={ROUTES} active={mapRouteId} onOpen={onOpen} onPreview={setPreview} />
          <footer>
            <p>Distancias y duraciones por confirmar con la Alcaldía.</p>
            <VideoToggle paused={videoPaused} onToggle={toggleVideo} />
          </footer>
        </Rutas>

        <ExplorerSlot ref={slotRef} data-slot-recorridos>
          {nearX && (
            <Suspense fallback={null}>
              <RouteExplorer selected={xTrack} onSelect={setXTrack} />
            </Suspense>
          )}
        </ExplorerSlot>
      </Inner>
      {MORE_ROUTES.length > 0 && <More id="todas-las-rutas" aria-labelledby="todas-titulo">
        <header>
          <h2 id="todas-titulo">Todas las rutas</h2>
          <p>{MORE_ROUTES.length} rutas más para recorrer Sotaquirá</p>
        </header>
        <RouteCards routes={MORE_ROUTES} active={pinned} onOpen={onOpen} grid />
      </More>}
      <RouteDialog route={openRoute} onClose={onClose} onShowOnMap={showOnMap} />
    </Section>
  );
}

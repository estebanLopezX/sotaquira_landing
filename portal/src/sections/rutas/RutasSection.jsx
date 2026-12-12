import { useRef, useState } from 'react';
import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import NavSpace from '@/components/ui/NavSpace';
import { ROUTES, MORE_ROUTES, ALL_ROUTES } from './routes';
import VideoBackground, { VideoToggle, useVideoPause } from './components/VideoBackground';
import TourMap from './components/TourMap';
import RouteCards from './components/RouteCards';
import RouteDialog from './components/RouteDialog';
import { scrollToTarget } from '@/lib/scroller';
import { ArrowRight, Church, Pot, Tree, Mask, Footprints } from '@/components/ui/Icons';

const Section = styled.section`
  position: relative; isolation: isolate; min-height: 100vh; min-height: 100svh; color: ${({ theme }) => theme.color.warm};
  display: flex; flex-direction: column;
`;
const Inner = styled.div`
  position: relative; z-index: 2; flex: 1; display: grid; gap: 1.6rem; align-content: start;
  padding: 1.4rem clamp(1rem, 4.5vw, 3.2rem) 2rem;
  grid-template-areas: 'title' 'cards' 'map';
  ${mq.desktop} {
    grid-template-columns: minmax(0, 1fr) minmax(0, 520px); grid-template-areas: 'title map' 'cards cards';
    align-content: space-between; gap: 1.2rem 3rem; padding-top: 1rem; padding-bottom: 1.4rem;
  }
`;
const Title = styled.div`
  grid-area: title; position: relative;
  h2 { font: 400 clamp(2.5rem, 7vw, 4.6rem)/1 ${({ theme }) => theme.font.serif}; letter-spacing: -.01em; text-shadow: 0 4px 24px rgb(0 0 0 / .45); }
  p { margin-top: .6rem; font-size: clamp(1rem, 1.6vw, 1.2rem); color: rgb(246 247 244 / .9); text-shadow: 0 2px 12px rgb(0 0 0 / .5); }
  .ej { display: inline-block; margin-top: .9rem; font-size: .72rem; color: ${({ theme }) => theme.color.goldLt}; }
`;
/* Sendero decorativo (solo escritorio): las huellas que dan nombre a la sección. */
const Trail = styled.svg`
  display: none; ${mq.desktop} { display: block; } width: min(100%, 620px); height: auto; margin-top: 1.4rem; overflow: visible;
  .dash { stroke-dasharray: 2 9; }
  .stop circle { fill: rgb(20 33 31 / .9); stroke: #C9A227; stroke-width: 1.6; }
  .stop svg { color: #F0D77C; }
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
  h2 { font: 400 clamp(1.4rem, 2.6vw, 1.9rem) ${({ theme }) => theme.font.serif}; }
  header a { display: inline-flex; align-items: center; gap: .3rem; font-size: .8rem; font-weight: 600; color: ${({ theme }) => theme.color.warm}; text-decoration: none; white-space: nowrap; }
  header a:hover { color: ${({ theme }) => theme.color.goldLt}; }
  footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6rem 1rem; }
  footer p { font-size: .72rem; color: rgb(246 247 244 / .7); }
`;

const More = styled.section`
  position: relative; z-index: 2; display: grid; gap: 1rem; padding: 2.5rem clamp(1rem, 4.5vw, 3.2rem) 4rem;
  scroll-margin-top: 1rem;
  header { display: grid; gap: .3rem; }
  h2 { font: 400 clamp(1.6rem, 3vw, 2.2rem) ${({ theme }) => theme.font.serif}; }
  header p { font-size: .85rem; color: rgb(246 247 244 / .75); }
`;

const TRAIL_STOPS = [[60, 150, Church], [190, 118, Tree], [320, 96, Pot], [450, 60, Mask], [575, 26, Footprints]];

export default function RutasSection() {
  const [preview, setPreview] = useState(null); // ruta resaltada en el mapa (hover/foco en tarjeta)
  const [pinned, setPinned] = useState(null);   // ruta elegida con «Ver en el mapa»
  const [place, setPlace] = useState(null);
  const [open, setOpen] = useState(null);
  const opener = useRef(null);
  const [videoPaused, toggleVideo] = useVideoPause();

  const mapRouteId = preview || pinned;
  const mapRoute = ALL_ROUTES.find((r) => r.id === mapRouteId) || null;
  const openRoute = ALL_ROUTES.find((r) => r.id === open) || null;

  const onOpen = (id, el) => { opener.current = el; setOpen(id); };
  const onClose = () => { setOpen(null); opener.current?.focus({ preventScroll: true }); };
  const showOnMap = (id) => {
    setPinned(id); setPlace(null);
    const m = document.getElementById('mapa');
    if (m) scrollToTarget(m, { offset: -window.innerHeight / 2 + m.offsetHeight / 2 });
    m?.querySelector('button')?.focus({ preventScroll: true });
  };

  return (
    <Section aria-labelledby="titulo-huellas">
      <VideoBackground userPaused={videoPaused} />
      <NavSpace style={{ position: 'relative', zIndex: 4 }} />
      <Inner>
        <Title>
          <h2 id="titulo-huellas">Sigue las huellas</h2>
          <p>Cada camino tiene una historia.</p>
          <Trail viewBox="0 0 620 180" aria-hidden="true">
            <path className="dash" d="M10 170 C80 150 120 130 190 118 S290 110 320 96 S420 80 450 60 S540 40 610 14" fill="none" stroke="#F0D77C" strokeWidth="3" strokeLinecap="round" />
            {TRAIL_STOPS.map(([x, y, Icon]) => (
              <g className="stop" key={x}>
                <circle cx={x} cy={y} r="17" />
                <svg x={x - 9} y={y - 9} width="18" height="18" viewBox="0 0 24 24"><Icon size={18} /></svg>
              </g>
            ))}
          </Trail>
        </Title>

        <MapArea>
          <TourMap route={mapRoute} place={place} onPlace={(id) => { setPlace(id); setPinned(null); }} />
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
            <a href="#todas-las-rutas">Ver todas las rutas <ArrowRight size={16} /></a>
          </header>
          <RouteCards routes={ROUTES} active={mapRouteId} onOpen={onOpen} onPreview={setPreview} />
          <footer>
            <p>Rutas, distancias y ubicaciones del mapa son contenido de ejemplo.</p>
            <VideoToggle paused={videoPaused} onToggle={toggleVideo} />
          </footer>
        </Rutas>
      </Inner>
      <More id="todas-las-rutas" aria-labelledby="todas-titulo">
        <header>
          <h2 id="todas-titulo">Todas las rutas</h2>
          <p>{MORE_ROUTES.length} rutas más para recorrer Sotaquirá · contenido de ejemplo</p>
        </header>
        <RouteCards routes={MORE_ROUTES} active={pinned} onOpen={onOpen} grid />
      </More>
      <RouteDialog route={openRoute} onClose={onClose} onShowOnMap={showOnMap} />
    </Section>
  );
}

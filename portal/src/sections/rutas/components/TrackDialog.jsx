import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { useModalScrollLock } from './useModalScrollLock';
import { asset } from '@/lib/asset';
import { Close, Clock, Gauge, Route, Footprints, Pin } from '@/components/ui/Icons';
import { Dialog, CloseBtn } from './RouteDialog';
import SourceEmbed from './SourceEmbed';
import TrackMap from './TrackMap';
import ElevationProfile from './ElevationProfile';
import { loadGpx } from '../lib/gpx';
import { fmtKm, fmtGain, fmtTime, fmtSource, kmNumber } from '../tracks';

const Body = styled.div`
  display: grid; gap: 1rem; padding: 1.3rem clamp(1.1rem, 4vw, 1.8rem) 1.6rem;
  .kicker { font-size: .72rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: ${({ theme }) => theme.color.gold}; padding-right: 3rem; }
  h2 { font: 400 clamp(1.45rem, 4.5vw, 2rem)/1.12 ${({ theme }) => theme.font.serif}; margin-top: .25rem; padding-right: 2.4rem; }
  .origin { font-size: .88rem; color: rgb(246 247 244 / .82); }
  .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: .5rem; ${mq.tablet} { grid-template-columns: repeat(4, 1fr); } }
  .stats div { padding: .55rem .7rem; border-radius: 12px; background: rgb(255 255 255 / .05); border: 1px solid rgb(255 255 255 / .08); }
  .stats dt { display: flex; align-items: center; gap: .35rem; font-size: .66rem; text-transform: uppercase; letter-spacing: .08em; color: ${({ theme }) => theme.color.mist}; }
  .stats dt svg { color: ${({ theme }) => theme.color.gold}; }
  .stats dd { margin-top: .15rem; font-weight: 700; font-size: 1.02rem; }
  .warn { font-size: .82rem; border-left: 3px solid ${({ theme }) => theme.color.goldLt}; padding-left: .7rem; color: ${({ theme }) => theme.color.mist}; }
  .source { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6rem 1rem; font-size: .84rem; color: ${({ theme }) => theme.color.mist}; }
  .source a { display: inline-flex; align-items: center; gap: .35rem; min-height: 40px; padding: .4rem 1rem; border-radius: 999px; border: 1px solid rgb(246 247 244 / .45); color: ${({ theme }) => theme.color.warm}; text-decoration: none; font-weight: 600; }
  .source a:hover { border-color: ${({ theme }) => theme.color.goldLt}; color: ${({ theme }) => theme.color.goldLt}; }
`;

/** Ficha de un recorrido GPS dentro del portal: métricas siempre visibles; mapa del sitio (GPX) o el oficial de la fuente. */
export default function TrackDialog({ track: t, onClose }) {
  const ref = useRef(null);
  useModalScrollLock(Boolean(t));
  const [gpx, setGpx] = useState(null);
  useEffect(() => {
    const d = ref.current;
    if (t && d && !d.open) d.showModal();
  }, [t]);
  useEffect(() => {
    setGpx(null);
    if (!t?.gpx) return undefined;
    let alive = true;
    loadGpx(asset(t.gpx)).then((g) => alive && g.points.length > 1 && setGpx(g)).catch(() => {});
    return () => { alive = false; };
  }, [t]);
  if (!t) return null;
  const close = () => ref.current.close();

  return (
    <Dialog ref={ref} data-lenis-prevent aria-labelledby="recorrido-titulo" aria-describedby="recorrido-origen" onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}>
      <CloseBtn type="button" onClick={close} aria-label="Cerrar ficha del recorrido"><Close size={20} /></CloseBtn>
      <Body>
        <div>
          <p className="kicker">Recorrido GPS · {t.mode}{t.shape ? ` · ${t.shape}` : ''}</p>
          <h2 id="recorrido-titulo">{t.name}</h2>
        </div>
        <p className="origin" id="recorrido-origen">{t.origin}</p>
        <dl className="stats">
          <div><dt><Footprints size={14} />Modalidad</dt><dd>{t.mode}</dd></div>
          <div><dt><Route size={14} />Distancia</dt><dd>{fmtKm(t)}</dd></div>
          <div><dt><Gauge size={14} />Desnivel positivo</dt><dd>{fmtGain(t)}</dd></div>
          <div><dt><Clock size={14} />Tiempo registrado</dt><dd>{fmtTime(t)}</dd></div>
          {t.level && <div><dt><Gauge size={14} />Dificultad</dt><dd>{t.level}</dd></div>}
          {t.start && <div><dt><Pin size={14} />Salida</dt><dd>{t.start}</dd></div>}
        </dl>
        {t.accessConfirmed === false && (
          <p className="warn">Recorrido de la comunidad: el acceso vigente a caminos y predios está por confirmar. No se presenta como itinerario recomendado.</p>
        )}
        {gpx ? (
          <>
            <TrackMap gpx={gpx} name={t.name} />
            {gpx.hasEle && <ElevationProfile gpx={gpx} officialKm={kmNumber(t)} />}
          </>
        ) : <SourceEmbed track={t} />}
        <p className="source">
          <span>Fuente: {t.source.author ? <>{t.source.provider === 'Strava' ? 'actividad registrada' : 'ruta publicada'} en {t.source.provider} por <strong>{t.source.author}</strong></> : fmtSource(t)}</span>
          {t.source.url
            ? <a href={t.source.url} target="_blank" rel="noopener noreferrer">Ver en {t.source.provider} <span aria-hidden="true">↗</span><span className="sr-only"> (se abre en otra pestaña)</span></a>
            : <span>Enlace de la ficha por confirmar</span>}
        </p>
      </Body>
    </Dialog>
  );
}

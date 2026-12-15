import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { asset } from '@/lib/asset';
import { ArrowRight, Clock, Gauge, Route } from '@/components/ui/Icons';
import { PLACES, MAP_CENTER, PENDING_CATEGORIES } from '../places';
import { TRACKS, fmtKm, fmtGain, fmtTime } from '../tracks';
import { loadLeaflet, createMap, leafletSkin } from '../lib/leaflet';
import { loadGpx } from '../lib/gpx';

const Panel = styled.section`
  position: relative; display: grid; gap: .8rem; padding: 1rem; border-radius: 18px;
  /* Fondo opaco en lugar de vidrio esmerilado: sobre un video, el desenfoque cuesta en cada fotograma. */
  background: linear-gradient(160deg, rgb(20 33 31 / .88), rgb(12 22 20 / .92)); border: 1px solid rgb(201 162 39 / .35);
  box-shadow: 0 20px 50px rgb(0 0 0 / .35);
  ${mq.tablet} { grid-template-columns: minmax(0, 1fr) minmax(12.5rem, 15rem); align-items: start; padding: 1.1rem 1.2rem; }
  > header { display: flex; align-items: center; gap: .5rem; grid-column: 1 / -1; }
  h2 { font: 600 .95rem ${({ theme }) => theme.font.sans}; letter-spacing: .02em; }
`;
const MapBox = styled.div`
  position: relative; border-radius: 12px; overflow: hidden; border: 1px solid rgb(201 162 39 / .4);
  .map { height: clamp(210px, 52vw, 260px); }
  /* En tableta y escritorio el mapa ocupa todo el alto de la columna de la lista. */
  ${mq.tablet} { align-self: stretch; min-height: 260px; .map { position: absolute; inset: 0; height: auto; } }
  ${({ theme }) => leafletSkin(theme)}
  .sq-pin {
    display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%;
    background: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; border: 2px solid ${({ theme }) => theme.color.deep};
    font: 800 .74rem ${({ theme }) => theme.font.sans}; box-shadow: 0 3px 10px rgb(0 0 0 / .45); transition: transform .2s, background .2s, opacity .2s;
  }
  .sq-pin.on { background: ${({ theme }) => theme.color.goldLt}; transform: scale(1.25); box-shadow: 0 0 0 6px rgb(240 215 124 / .35), 0 3px 10px rgb(0 0 0 / .45); }
  .sq-pin.dim { opacity: .4; }
  .fallback { position: absolute; inset: 0; display: grid; place-items: center; padding: 1rem; text-align: center; font-size: .8rem; color: ${({ theme }) => theme.color.mist}; }
`;
/* Brújula de la tarjeta: el norte siempre arriba (el mapa no rota). */
const Compass = styled.svg`
  position: absolute; z-index: 500; top: 10px; right: 10px; width: 38px; height: 46px; pointer-events: none;
  filter: drop-shadow(0 2px 4px rgb(0 0 0 / .6));
`;
const Side = styled.div`
  display: grid; gap: .7rem; align-content: start;
  h3 { font: 700 .66rem ${({ theme }) => theme.font.sans}; letter-spacing: .12em; text-transform: uppercase; color: ${({ theme }) => theme.color.goldLt}; margin-bottom: .25rem; }
  ol, ul { display: grid; gap: .1rem; }
  button.item {
    display: flex; align-items: center; gap: .55rem; width: 100%; min-height: 36px; padding: .28rem .45rem; border: 0; border-radius: 8px; background: none; cursor: pointer;
    text-align: left; font-size: .84rem; line-height: 1.2; color: ${({ theme }) => theme.color.warm};
  }
  button.item:hover, button.item[aria-pressed='true'] { background: rgb(201 162 39 / .18); }
  button.item[aria-pressed='true'] { box-shadow: inset 3px 0 0 ${({ theme }) => theme.color.gold}; }
  button.item.dim { opacity: .5; }
  button.item:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 1px; }
  .n { flex: none; display: grid; place-items: center; width: 1.45rem; height: 1.45rem; border-radius: 50%; font-size: .72rem; font-weight: 800; background: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; }
  .mode { flex: none; font-size: .6rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: ${({ theme }) => theme.color.gold}; width: 2.6rem; }
  .note { font-size: .7rem; line-height: 1.35; color: rgb(227 233 230 / .75); }
`;
const TrackInfo = styled.div`
  grid-column: 1 / -1; display: grid; gap: .6rem; padding: .75rem .85rem; border-radius: 12px; background: rgb(255 255 255 / .05); border: 1px solid rgb(201 162 39 / .3);
  ${mq.tablet} { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
  strong { font: 400 1rem/1.2 ${({ theme }) => theme.font.serif}; }
  dl { display: flex; flex-wrap: wrap; gap: .25rem .9rem; margin-top: .3rem; font-size: .8rem; }
  dl div { display: inline-flex; align-items: center; gap: .3rem; }
  dt { color: ${({ theme }) => theme.color.gold}; display: inline-flex; }
  dd { font-weight: 700; }
  .src { font-size: .7rem; color: rgb(227 233 230 / .75); margin-top: .2rem; }
  button.go {
    display: inline-flex; align-items: center; justify-content: center; gap: .45rem; min-height: 40px; padding: .45rem 1rem; border-radius: 999px; border: 0; cursor: pointer;
    font: 700 .84rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.cocoaDk}; background: linear-gradient(180deg, #E6C14E, ${({ theme }) => theme.color.mustard});
  }
  button.go:focus-visible { outline: 3px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 3px; }
`;

const pinHtml = (p, on, dim) => `<span class="sq-pin${on ? ' on' : ''}${dim ? ' dim' : ''}">${p.id}</span>`;

/**
 * Mapa real de Sotaquirá (OpenStreetMap) centrado en la Plaza Principal.
 * - Lista ↔ marcadores: elegir en uno resalta el otro.
 * - Recorridos GPS: al elegir uno se muestran distancia, desnivel y tiempo, con «Ver recorrido» (abre la ficha en Rutas).
 *   Si el recorrido tiene GPX publicable, su trazado se dibuja aquí.
 * - `route`: ruta temática resaltada desde las tarjetas (atenúa los puntos que no forman parte de ella).
 */
export default function SiteMap({ route, place, onPlace, track, onTrack, onOpenTrack }) {
  const box = useRef(null);
  const mapRef = useRef(null);
  const markers = useRef({});
  const lines = useRef(null);
  const [L, setL] = useState(null);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();

  const inRoute = (id) => !route || route.points.includes(id);
  const sel = TRACKS.find((t) => t.id === track) || null;

  // Crear el mapa una vez.
  useEffect(() => {
    let alive = true;
    loadLeaflet().then((Lf) => {
      if (!alive || !box.current) return;
      const map = createMap(Lf, box.current, { center: [MAP_CENTER.lat, MAP_CENTER.lng], zoom: 18 });
      map.fitBounds(Lf.latLngBounds(PLACES.map((p) => [p.lat, p.lng])), { padding: [36, 36], maxZoom: 19 });
      PLACES.forEach((p) => {
        const m = Lf.marker([p.lat, p.lng], {
          icon: Lf.divIcon({ className: '', html: pinHtml(p, false, false), iconSize: [26, 26], iconAnchor: [13, 13] }),
          keyboard: false, title: p.name, riseOnHover: true,
        }).addTo(map);
        m.bindTooltip(p.name, { className: 'sq-tip', direction: 'top', offset: [0, -14] });
        markers.current[p.id] = m;
      });
      lines.current = Lf.layerGroup().addTo(map);
      mapRef.current = map;
      // Si la tarjeta cambia de alto (lista, ficha del recorrido elegido), Leaflet recalcula su tamaño.
      const ro = new ResizeObserver(() => map.invalidateSize());
      ro.observe(box.current);
      map.on('unload', () => ro.disconnect());
      setL(Lf);
    }).catch(() => alive && setFailed(true));
    return () => { alive = false; mapRef.current?.remove(); mapRef.current = null; markers.current = {}; };
  }, []);

  // Clic en marcador → misma acción que en la lista.
  useEffect(() => {
    if (!L) return undefined;
    const entries = Object.entries(markers.current);
    const handlers = entries.map(([id, m]) => { const h = () => onPlace(place === Number(id) ? null : Number(id)); m.on('click', h); return [m, h]; });
    return () => handlers.forEach(([m, h]) => m.off('click', h));
  }, [L, place, onPlace]);

  // Estado visual de los marcadores (elegido / fuera de la ruta temática) y encuadre del lugar elegido.
  useEffect(() => {
    if (!L) return;
    PLACES.forEach((p) => {
      const m = markers.current[p.id];
      m.setIcon(L.divIcon({ className: '', html: pinHtml(p, place === p.id, !inRoute(p.id)), iconSize: [26, 26], iconAnchor: [13, 13] }));
      m.setZIndexOffset(place === p.id ? 1000 : 0);
      if (place === p.id) m.openTooltip(); else m.closeTooltip();
    });
    if (place) {
      const p = PLACES.find((x) => x.id === place);
      mapRef.current.setView([p.lat, p.lng], Math.max(mapRef.current.getZoom(), 18), { animate: !reduced });
    }
  }, [L, place, route, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trazados GPX publicables: todos en el mapa general; el elegido, resaltado y encuadrado.
  useEffect(() => {
    if (!L) return undefined;
    let alive = true;
    const withGpx = TRACKS.filter((t) => t.gpx);
    Promise.all(withGpx.map((t) => loadGpx(asset(t.gpx)).then((g) => [t, g]).catch(() => null))).then((res) => {
      if (!alive) return;
      lines.current.clearLayers();
      res.filter(Boolean).forEach(([t, g]) => {
        const on = t.id === track;
        const line = L.polyline(g.points.map((p) => [p.lat, p.lng]), {
          color: on ? '#F0D77C' : '#C9A227', weight: on ? 4 : 2.5, opacity: on ? 1 : 0.6, interactive: true,
        }).addTo(lines.current);
        line.on('click', () => onTrack(t.id));
        if (on) { line.bringToFront(); mapRef.current.fitBounds(line.getBounds(), { padding: [20, 20], animate: !reduced }); }
      });
    });
    return () => { alive = false; };
  }, [L, track, reduced, onTrack]);

  return (
    <Panel aria-labelledby="mapa-titulo" id="mapa">
      <header>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A227" strokeWidth="1.8" aria-hidden="true"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" /><path d="M9 4v13.5M15 6.5V20" /></svg>
        <h2 id="mapa-titulo">Mapa de Sotaquirá</h2>
      </header>

      <MapBox>
        <div ref={box} className="map" role="region" aria-label="Mapa de Sotaquirá centrado en la Plaza Principal. Use la lista para elegir lugares y recorridos." data-lenis-prevent />
        {failed && <p className="fallback">El mapa no pudo cargarse. La lista de lugares y recorridos sigue disponible.</p>}
        <Compass viewBox="-19 -25 38 46" aria-hidden="true">
          <circle r="16" fill="rgb(20 33 31 / .88)" stroke="#C9A227" strokeWidth="1.2" />
          <path d="M0-12 4 0 0 12-4 0Z" fill="none" stroke="#F0D77C" strokeWidth="1" /><path d="M0-12 4 0H-4Z" fill="#F0D77C" />
          <text y="-18" textAnchor="middle" fontSize="8" fill="#F0D77C" fontWeight="800">N</text>
        </Compass>
      </MapBox>

      <Side>
        <div>
          <h3 id="lugares-titulo">Lugares</h3>
          <ol aria-labelledby="lugares-titulo">
            {PLACES.map((p) => (
              <li key={p.id}>
                <button type="button" className={`item${inRoute(p.id) ? '' : ' dim'}`} aria-pressed={place === p.id}
                  onClick={() => onPlace(place === p.id ? null : p.id)}>
                  <span className="n" aria-hidden="true">{p.id}</span>{p.name}
                </button>
              </li>
            ))}
          </ol>
          <p className="note">{PENDING_CATEGORIES.join(', ')}: ubicaciones por confirmar.</p>
        </div>
        <div>
          <h3 id="recorridos-mapa-titulo">Recorridos GPS</h3>
          <ul aria-labelledby="recorridos-mapa-titulo">
            {TRACKS.map((t) => (
              <li key={t.id}>
                <button type="button" className="item" aria-pressed={track === t.id} onClick={() => onTrack(track === t.id ? null : t.id)}>
                  <span className="mode" aria-hidden="true">{t.mode === 'Ciclomontañismo' ? 'MTB' : t.mode === 'Ciclismo' ? 'Bici' : 'A pie'}</span>
                  <span><span className="sr-only">{t.mode}: </span>{t.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Side>

      {sel && (
        <TrackInfo role="status" aria-live="polite">
          <div>
            <strong>{sel.name}</strong>
            <dl>
              <div><dt><Route size={14} /><span className="sr-only">Distancia</span></dt><dd>{fmtKm(sel)}</dd></div>
              <div><dt><Gauge size={14} /><span className="sr-only">Desnivel positivo</span></dt><dd>+{fmtGain(sel)}</dd></div>
              <div><dt><Clock size={14} /><span className="sr-only">Tiempo registrado</span></dt><dd>{fmtTime(sel)}</dd></div>
            </dl>
            <p className="src">{sel.gpx ? 'Trazado dibujado en el mapa.' : `Trazado en la ficha (mapa de ${sel.source.provider}).`}</p>
          </div>
          <button type="button" className="go" onClick={(e) => onOpenTrack(sel.id, e.currentTarget)}>Ver recorrido <ArrowRight size={16} /></button>
        </TrackInfo>
      )}
    </Panel>
  );
}

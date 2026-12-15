import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { asset } from '@/lib/asset';
import { ArrowRight, Clock, Close, Gauge, Pin, Route } from '@/components/ui/Icons';
import SourceEmbed from './SourceEmbed';
import ElevationProfile from './ElevationProfile';
import { PLACES, MAP_CENTER, PENDING_CATEGORIES } from '../places';
import { TRACKS, fmtKm, fmtGain, fmtTime, fmtSource, kmNumber } from '../tracks';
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
  /* position: relative por defecto: si la página se abrió ancha y luego se estrecha, las capas de Leaflet no se salen. */
  .map { position: relative; height: clamp(210px, 52vw, 260px); }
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
  /* Recorrido sin GPX: el mapa oficial de la fuente ocupa el lugar del mapa general. */
  &.embed .map, &.embed > svg { display: none; }
  &.embed { border: 0; border-radius: 12px; }
  /* Con un recorrido elegido (trazado propio o mapa oficial) el mapa ocupa toda la tarjeta y la lista pasa debajo. */
  ${mq.tablet} { &.wide { grid-column: 1 / -1; min-height: 340px; } }
  .fallback { position: absolute; inset: 0; display: grid; place-items: center; padding: 1rem; text-align: center; font-size: .8rem; color: ${({ theme }) => theme.color.mist}; }
`;
/* Brújula de la tarjeta: el norte siempre arriba (el mapa no rota). */
const Compass = styled.svg`
  position: absolute; z-index: 500; top: 10px; right: 10px; width: 38px; height: 46px; pointer-events: none;
  filter: drop-shadow(0 2px 4px rgb(0 0 0 / .6));
`;
const Side = styled.div`
  display: grid; gap: .7rem; align-content: start;
  ${mq.tablet} { &.wide { grid-column: 1 / -1; grid-template-columns: 1fr 1fr; gap: 1.2rem; } }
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
  .src a { color: ${({ theme }) => theme.color.goldLt}; }
  .acts { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; }
  .profile { grid-column: 1 / -1; }
  button.go {
    display: inline-flex; align-items: center; justify-content: center; gap: .45rem; min-height: 40px; padding: .45rem 1rem; border-radius: 999px; border: 0; cursor: pointer;
    font: 700 .84rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.cocoaDk}; background: linear-gradient(180deg, #E6C14E, ${({ theme }) => theme.color.mustard});
  }
  button.go:focus-visible { outline: 3px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 3px; }
`;

/* Ficha breve del lugar elegido, sobre el mapa. */
const PlaceCard = styled.div`
  /* Móvil: debajo del mapa (el mapa es bajo y la ficha lo taparía). Tableta y escritorio: sobre el mapa, abajo. */
  position: relative; display: flex; gap: .7rem; align-items: center;
  padding: .6rem .7rem; background: rgb(20 33 31 / .95); border-top: 1px solid ${({ theme }) => theme.color.gold};
  ${mq.tablet} { position: absolute; z-index: 600; left: 10px; right: 10px; bottom: 22px; border-radius: 12px; border: 1px solid ${({ theme }) => theme.color.gold}; }
  box-shadow: 0 10px 24px rgb(0 0 0 / .45);
  img { flex: none; width: 64px; height: 64px; border-radius: 8px; object-fit: cover; }
  .txt { flex: 1; min-width: 0; display: grid; gap: .15rem; }
  strong { font: 400 .98rem/1.15 ${({ theme }) => theme.font.serif}; }
  .meta { font-size: .72rem; color: rgb(227 233 230 / .8); }
  .acts { display: flex; flex-wrap: wrap; gap: .4rem; margin-top: .3rem; }
  .acts a, .acts button.ficha {
    display: inline-flex; align-items: center; gap: .3rem; min-height: 32px; padding: .25rem .7rem; border-radius: 999px; font: 700 .74rem ${({ theme }) => theme.font.sans};
    text-decoration: none; cursor: pointer; color: ${({ theme }) => theme.color.cocoaDk}; background: linear-gradient(180deg, #E6C14E, ${({ theme }) => theme.color.mustard}); border: 0;
  }
  .acts a.sec { background: none; border: 1px solid rgb(246 247 244 / .5); color: ${({ theme }) => theme.color.warm}; }
  button.x { align-self: start; flex: none; width: 32px; height: 32px; display: grid; place-items: center; border: 0; border-radius: 50%; background: rgb(255 255 255 / .08); color: ${({ theme }) => theme.color.warm}; cursor: pointer; }
  a:focus-visible, button:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
`;

// Enlace de indicaciones de Google Maps (URL pública documentada, sin clave): destino por coordenadas.
const directionsUrl = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;

const pinHtml = (p, on, dim) => `<span class="sq-pin${on ? ' on' : ''}${dim ? ' dim' : ''}">${p.id}</span>`;

/**
 * Mapa real de Sotaquirá (OpenStreetMap) centrado en la Plaza Principal.
 * - Lista ↔ marcadores: elegir en uno resalta el otro.
 * - Recorridos GPS: al elegir uno se muestran distancia, desnivel y tiempo, con «Ver recorrido» (abre la ficha en Rutas).
 *   Si el recorrido tiene GPX publicable, su trazado se dibuja aquí.
 * - `route`: ruta temática resaltada desde las tarjetas (atenúa los puntos que no forman parte de ella).
 */
export default function SiteMap({ route, place, onPlace, track, onTrack, onOpenTrack, onOpenPlace }) {
  const box = useRef(null);
  const mapRef = useRef(null);
  const markers = useRef({});
  const lines = useRef(null);
  const ends = useRef(null);   // inicio y fin del recorrido elegido
  const probe = useRef(null);  // punto señalado en el perfil de elevación
  const [gpxData, setGpxData] = useState({});
  const [L, setL] = useState(null);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();

  const inRoute = (id) => !route || route.points.includes(id);
  const sel = TRACKS.find((t) => t.id === track) || null;
  const selGpx = sel?.gpx ? gpxData[sel.id] : null;
  const showEmbed = Boolean(sel && !sel.gpx);
  const placeObj = PLACES.find((p) => p.id === place) || null;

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
      ends.current = Lf.layerGroup().addTo(map);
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
    if (!L) return undefined;
    PLACES.forEach((p) => {
      const m = markers.current[p.id];
      m.setIcon(L.divIcon({ className: '', html: pinHtml(p, place === p.id, !inRoute(p.id)), iconSize: [26, 26], iconAnchor: [13, 13] }));
      m.setZIndexOffset(place === p.id ? 1000 : 0);
      if (place === p.id) m.openTooltip(); else m.closeTooltip();
    });
    if (place) {
      // Tras un frame: si el mapa estaba oculto (mapa oficial de un recorrido), Leaflet necesita su tamaño real.
      // El punto queda centrado en la parte del mapa que no tapa la ficha breve.
      const p = PLACES.find((x) => x.id === place);
      const id = requestAnimationFrame(() => {
        const map = mapRef.current; if (!map) return;
        const wasHidden = map.getSize().y === 0;
        map.invalidateSize();
        const z = Math.max(map.getZoom(), 18);
        const card = box.current?.parentElement.querySelector('[data-ficha-breve]');
        const off = card && getComputedStyle(card).position === 'absolute' ? card.offsetHeight / 2 + 8 : 0;
        const target = map.unproject(map.project([p.lat, p.lng], z).add([0, off]), z);
        map.setView(target, z, { animate: !reduced && !wasHidden });
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [L, place, route, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trazados GPX publicables: todos en el mapa general; el elegido, resaltado, con inicio y fin, y encuadrado completo.
  useEffect(() => {
    if (!L) return undefined;
    let alive = true;
    const withGpx = TRACKS.filter((t) => t.gpx);
    Promise.all(withGpx.map((t) => loadGpx(asset(t.gpx)).then((g) => [t, g]).catch(() => null))).then((res) => {
      if (!alive) return;
      lines.current.clearLayers(); ends.current.clearLayers();
      const ok = res.filter(Boolean);
      setGpxData((prev) => (ok.every(([t]) => prev[t.id]) ? prev : Object.fromEntries(ok.map(([t, g]) => [t.id, g]))));
      ok.forEach(([t, g]) => {
        const on = t.id === track;
        const line = L.polyline(g.points.map((p) => [p.lat, p.lng]), {
          color: on ? '#F0D77C' : '#C9A227', weight: on ? 4 : 2.5, opacity: on ? 1 : 0.6, interactive: true,
        }).addTo(lines.current);
        line.on('click', () => onTrack(t.id));
        if (!on) return;
        line.bringToFront();
        const a = g.points[0], z = g.points[g.points.length - 1];
        L.circleMarker([a.lat, a.lng], { radius: 7, color: '#14211F', weight: 2, fillColor: '#5FB37B', fillOpacity: 1 }).bindTooltip('Inicio', { className: 'sq-tip' }).addTo(ends.current);
        L.circleMarker([z.lat, z.lng], { radius: 7, color: '#14211F', weight: 2, fillColor: '#B4482D', fillOpacity: 1 }).bindTooltip('Fin', { className: 'sq-tip' }).addTo(ends.current);
        // Tras un frame: la tarjeta acaba de ensancharse y Leaflet debe conocer su tamaño nuevo antes de encuadrar.
        requestAnimationFrame(() => { const map = mapRef.current; if (!map || !alive) return; map.invalidateSize(); map.fitBounds(line.getBounds(), { padding: [24, 24], animate: !reduced }); });
      });
    });
    return () => { alive = false; };
  }, [L, track, reduced, onTrack]);

  // Sin lugar ni recorrido elegidos: vuelve el encuadre general de los lugares.
  useEffect(() => {
    if (!L || place || track) return undefined;
    // Tras un frame y con invalidateSize: el mapa puede venir de estar oculto (mapa oficial de un recorrido).
    const id = requestAnimationFrame(() => {
      const map = mapRef.current; if (!map) return;
      const wasHidden = map.getSize().y === 0;
      map.invalidateSize();
      map.fitBounds(L.latLngBounds(PLACES.map((p) => [p.lat, p.lng])), { padding: [36, 36], maxZoom: 19, animate: !reduced && !wasHidden });
    });
    return () => cancelAnimationFrame(id);
  }, [L, place, track, reduced]);

  // Punto señalado en el perfil de elevación → círculo en el mapa.
  const onProfilePoint = (pt) => {
    if (!L || !mapRef.current) return;
    if (!pt) { probe.current?.remove(); probe.current = null; return; }
    if (!probe.current) probe.current = L.circleMarker([pt.lat, pt.lng], { radius: 8, color: '#14211F', weight: 2, fillColor: '#F6F7F4', fillOpacity: 1, interactive: false }).addTo(mapRef.current);
    else probe.current.setLatLng([pt.lat, pt.lng]);
  };
  useEffect(() => () => { probe.current?.remove(); probe.current = null; }, [track]);

  return (
    <Panel aria-labelledby="mapa-titulo" id="mapa">
      <header>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A227" strokeWidth="1.8" aria-hidden="true"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" /><path d="M9 4v13.5M15 6.5V20" /></svg>
        <h2 id="mapa-titulo">Mapa de Sotaquirá</h2>
      </header>

      <MapBox className={[showEmbed && 'embed', sel && 'wide'].filter(Boolean).join(' ') || undefined}>
        {showEmbed && <SourceEmbed track={sel} />}
        <div ref={box} className="map" role="region" aria-label="Mapa de Sotaquirá centrado en la Plaza Principal. Use la lista para elegir lugares y recorridos." data-lenis-prevent />
        {failed && <p className="fallback">El mapa no pudo cargarse. La lista de lugares y recorridos sigue disponible.</p>}
        <Compass viewBox="-19 -25 38 46" aria-hidden="true">
          <circle r="16" fill="rgb(20 33 31 / .88)" stroke="#C9A227" strokeWidth="1.2" />
          <path d="M0-12 4 0 0 12-4 0Z" fill="none" stroke="#F0D77C" strokeWidth="1" /><path d="M0-12 4 0H-4Z" fill="#F0D77C" />
          <text y="-18" textAnchor="middle" fontSize="8" fill="#F0D77C" fontWeight="800">N</text>
        </Compass>
        {placeObj && !showEmbed && (
          <PlaceCard data-ficha-breve role="group" aria-label={`Ficha breve: ${placeObj.name}`}>
            {placeObj.photo && <img src={placeObj.photo.src} alt={placeObj.photo.alt} width="64" height="64" />}
            <div className="txt">
              <strong>{placeObj.name}</strong>
              <span className="meta">{placeObj.category} · {placeObj.address || 'Dirección por confirmar'}</span>
              <div className="acts">
                {placeObj.ficha && onOpenPlace && <button type="button" className="ficha" onClick={(e) => onOpenPlace(placeObj.ficha, e.currentTarget)}>Ver ficha</button>}
                <a className={placeObj.ficha ? 'sec' : undefined} href={directionsUrl(placeObj)} target="_blank" rel="noopener noreferrer">
                  <Pin size={14} />Cómo llegar<span className="sr-only"> (Google Maps, se abre en otra pestaña)</span>
                </a>
              </div>
            </div>
            <button type="button" className="x" onClick={() => onPlace(null)} aria-label={`Cerrar ficha de ${placeObj.name}`}><Close size={16} /></button>
          </PlaceCard>
        )}
      </MapBox>

      <Side className={sel ? 'wide' : undefined}>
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
        <TrackInfo>
          <div role="status" aria-live="polite">
            <strong>{sel.name}</strong>
            <dl>
              <div><dt><Route size={14} /><span className="sr-only">Distancia</span></dt><dd>{fmtKm(sel)}</dd></div>
              <div><dt><Gauge size={14} /><span className="sr-only">Desnivel positivo</span></dt><dd>+{fmtGain(sel)}</dd></div>
              <div><dt><Clock size={14} /><span className="sr-only">Tiempo registrado</span></dt><dd>{fmtTime(sel)}</dd></div>
            </dl>
            <p className="src">
              {sel.gpx
                ? `Trazado propio en el mapa (simplificado a partir de ${sel.source.provider}).`
                : `Mapa oficial de ${sel.source.provider} · GPX publicable y punto de inicio por confirmar.`}
              {' '}Fuente: {sel.source.url
                ? <a href={sel.source.url} target="_blank" rel="noopener noreferrer">{fmtSource(sel)}<span className="sr-only"> (se abre en otra pestaña)</span></a>
                : sel.source.provider}
            </p>
          </div>
          <div className="acts">
            <button type="button" className="go" onClick={(e) => onOpenTrack(sel.id, e.currentTarget)}>Ver recorrido <ArrowRight size={16} /></button>
          </div>
          {selGpx?.hasEle && <div className="profile"><ElevationProfile gpx={selGpx} onPoint={onProfilePoint} officialKm={kmNumber(sel)} /></div>}
        </TrackInfo>
      )}
    </Panel>
  );
}

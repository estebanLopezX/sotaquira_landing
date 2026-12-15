import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { mq, posterType, theme } from '@/styles/theme';
import { asset } from '@/lib/asset';
import { getLenis, scrollToTarget } from '@/lib/scroller';
import { useReducedMotion, useMediaQuery } from '@/hooks/useReducedMotion';
import { TRACKS } from '../tracks';
import { leafletSkin } from '../lib/leaflet';
import { loadGpx } from '../lib/gpx';
import ExplorerMap, { BASE_LAYERS } from './ExplorerMap';
import ProfileChart from './ProfileChart';
import PlaybackBar from './PlaybackBar';
import RouteDetail from './RouteDetail';
import RouteList, { applyFilters, EMPTY_FILTERS } from './RouteList';
import CompareDialog from './CompareDialog';
import { usePlayback } from './usePlayback';
import { computeStats, readFavs, writeFavs, colorOf } from './data';

const Wrap = styled.section`
  grid-area: tracks; display: grid; gap: .9rem; scroll-margin-top: calc(${({ theme }) => theme.navH} + .5rem);
  > header { display: grid; gap: .3rem; }
  > header h2 { ${({ theme }) => posterType(theme, { onPhoto: true })} font-size: clamp(1.4rem, 2.4vw, 1.9rem); }
  > header p { font-size: .82rem; color: rgb(246 247 244 / .85); text-shadow: 0 1px 8px rgb(0 0 0 / .5); max-width: 70ch; }
`;

const Frame = styled.div`
  --sheet: 9rem;
  position: relative; display: grid; overflow: hidden; border-radius: 18px; color: ${({ theme }) => theme.color.warm};
  background: linear-gradient(160deg, rgb(20 33 31 / .94), rgb(12 22 20 / .96)); border: 1px solid rgb(201 162 39 / .38); box-shadow: 0 24px 60px rgb(0 0 0 / .4);
  /* Móvil y tableta: mapa amplio con panel inferior desplegable. */
  height: max(540px, calc(100svh - ${({ theme }) => theme.navH} - 1.5rem));
  ${mq.desktop} {
    /* Escritorio: panel lateral + mapa amplio con perfil y reproducción debajo. */
    height: clamp(600px, calc(100svh - ${({ theme }) => theme.navH} - 1rem), 900px);
    grid-template-columns: clamp(330px, 27vw, 400px) minmax(0, 1fr);
  }
  &:fullscreen, &.fs { height: 100%; width: 100%; border-radius: 0; border: 0; }
  &.fs { position: fixed; inset: 0; z-index: 3000; height: 100svh; }
  ${({ theme }) => leafletSkin(theme)}
  .leaflet-tile-pane { filter: saturate(.9) brightness(.97); }
  .xmap[data-base='satelite'] .leaflet-tile-pane, .xmap[data-base='topo'] .leaflet-tile-pane { filter: none; }
  /* z-index 0: los controles de Leaflet (z 1000) quedan dentro del mapa y el panel inferior los cubre bien. */
  .xmap { position: absolute; inset: 0; z-index: 0; }
  /* Móvil: la atribución del mapa (obligatoria) sube por encima del panel inferior para seguir visible. */
  .leaflet-bottom { bottom: var(--h, 0px); transition: bottom .35s ${({ theme }) => theme.ease}; }
  ${mq.desktop} { .leaflet-bottom { bottom: 0; } }
  .xfail { position: absolute; inset: 0; display: grid; place-items: center; padding: 1rem; text-align: center; font-size: .85rem; color: ${({ theme }) => theme.color.mist}; }
  .sq-end { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; border: 2.5px solid #0B1513; font: 800 .72rem ${({ theme }) => theme.font.sans}; color: #0B1513; box-shadow: 0 2px 8px rgb(0 0 0 / .5); }
  .sq-end.start { background: #7CD38E; }
  .sq-end.end { background: #F08A6B; }
  .sq-arrow { display: block; width: 16px; height: 16px; }
  .sq-arrow::before { content: ''; position: absolute; left: 3px; top: 1px; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 12px solid var(--c); filter: drop-shadow(0 0 1.5px #0B1513) drop-shadow(0 0 1px #0B1513); }
  .sq-poi { display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; border: 2px solid ${({ theme }) => theme.color.deep}; font: 800 .62rem ${({ theme }) => theme.font.sans}; }
  .sq-mover { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--c); color: #0B1513; border: 3px solid #FFFFFF; box-shadow: 0 3px 12px rgb(0 0 0 / .55); }
  path.sq-track { cursor: pointer; transition: opacity .25s, stroke-width .25s; }
`;

const Side = styled.div`
  display: none;
  ${mq.desktop} { display: block; overflow: auto; overscroll-behavior: contain; padding: 1rem 1rem 1.2rem; border-right: 1px solid rgb(201 162 39 / .25); scrollbar-width: thin; scrollbar-color: rgb(201 162 39 / .5) transparent; }
`;
const MapCol = styled.div`
  position: relative; display: grid; grid-template-rows: minmax(0, 1fr) auto; min-height: 0;
  .mapwrap { position: relative; min-height: 0; }
  .under { display: grid; grid-template-columns: minmax(0, 1fr); gap: .6rem; padding: .7rem 1rem .8rem; border-top: 1px solid rgb(201 162 39 / .25); background: rgb(10 18 16 / .9); }
  ${mq.wide} { .under { grid-template-columns: minmax(300px, 380px) minmax(0, 1fr); align-items: start; gap: 1.2rem; } }
`;

const Tools = styled.div`
  position: absolute; z-index: 800; display: flex; gap: .35rem; pointer-events: none;
  > * { pointer-events: auto; }
  &.layers { top: 10px; left: 54px; }
  &.acts { top: 10px; right: 10px; flex-direction: column; align-items: flex-end; }
  .seg { display: inline-flex; padding: 3px; border-radius: 999px; background: rgb(14 24 22 / .9); border: 1px solid rgb(201 162 39 / .45); box-shadow: 0 4px 14px rgb(0 0 0 / .35); }
  .seg button { min-height: 32px; padding: .2rem .7rem; border: 0; border-radius: 999px; background: none; color: ${({ theme }) => theme.color.warm}; font: 600 .74rem ${({ theme }) => theme.font.sans}; cursor: pointer; }
  .seg button[aria-pressed='true'] { background: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; font-weight: 800; }
  button.ico { display: inline-flex; align-items: center; gap: .35rem; min-height: 38px; min-width: 38px; justify-content: center; padding: .25rem .6rem; border-radius: 10px; border: 1px solid rgb(201 162 39 / .5); background: rgb(14 24 22 / .92); color: ${({ theme }) => theme.color.goldLt}; font: 600 .72rem ${({ theme }) => theme.font.sans}; cursor: pointer; box-shadow: 0 4px 14px rgb(0 0 0 / .35); }
  button.ico[aria-disabled='true'] { opacity: .6; }
  button.ico .t { display: none; ${mq.tablet} { display: inline; } }
  button:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
  @media (max-width: 420px) { &.layers { left: 50px; } .seg button { padding: .2rem .5rem; font-size: .7rem; } }
`;

const Toast = styled.p`
  position: absolute; z-index: 900; left: 50%; top: 58px; transform: translateX(-50%); max-width: min(90%, 420px); padding: .5rem .9rem; border-radius: 10px;
  background: ${({ theme }) => theme.color.deep}; border: 1px solid ${({ theme }) => theme.color.gold}; font-size: .78rem; text-align: center; box-shadow: 0 8px 24px rgb(0 0 0 / .45);
  &:empty { display: none; }
`;

const Sheet = styled.div`
  position: absolute; z-index: 850; left: 0; right: 0; bottom: 0; display: grid; grid-template-rows: auto minmax(0, 1fr);
  border-radius: 18px 18px 0 0; background: rgb(14 24 22 / .97); border-top: 1px solid rgb(201 162 39 / .5); box-shadow: 0 -12px 30px rgb(0 0 0 / .4);
  height: var(--h); transition: height .35s ${({ theme }) => theme.ease};
  &.drag { transition: none; }
  ${mq.reduce} { transition: none; }
  .grip { display: grid; justify-items: center; gap: .25rem; padding: .45rem 1rem .35rem; border: 0; background: none; color: ${({ theme }) => theme.color.mist}; cursor: grab; touch-action: none; font: 600 .72rem ${({ theme }) => theme.font.sans}; }
  .grip::before { content: ''; width: 44px; height: 5px; border-radius: 3px; background: rgb(246 247 244 / .45); }
  .grip:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: -2px; }
  .body { overflow: auto; overscroll-behavior: contain; padding: .2rem 1rem 1.2rem; }
  ${mq.desktop} { display: none; }
`;

const SHEET = { peek: 0.24, half: 0.55, full: 0.92 };
const NEXT = { peek: 'half', half: 'full', full: 'peek' };
const SHEET_LABEL = { peek: 'Mostrar más', half: 'Ampliar panel', full: 'Reducir panel' };

const FsIco = ({ on }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    {on ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
  </svg>
);

/**
 * Explorador de recorridos GPS: mapa amplio (capas, colores por ruta, flechas de sentido, salida y llegada),
 * reproducción animada, perfil interactivo sincronizado, ficha detallada, filtros, favoritos y comparación.
 * `selected`/`onSelect`: recorrido elegido (lo comparte con el mapa general de Rutas).
 */
export default function RouteExplorer({ selected, onSelect }) {
  const reduced = useReducedMotion();
  const desk = useMediaQuery('(min-width: 1024px)');
  const frame = useRef(null);
  const sheetRef = useRef(null);
  const [data, setData] = useState({});
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [favs, setFavs] = useState(readFavs);
  const [compare, setCompare] = useState([]);
  const [cmpOpen, setCmpOpen] = useState(false);
  const [base, setBase] = useState('mapa');
  const [fitKey, setFitKey] = useState(0);
  const [full, setFull] = useState(false);
  const [fallbackFs, setFallbackFs] = useState(false);
  const [follow, setFollow] = useState(false);
  const [cursor, setCursor] = useState(null);
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState('');
  const [sheet, setSheet] = useState('peek');
  const [frameH, setFrameH] = useState(600);
  const [drag, setDrag] = useState(null);

  // Los seis GPX (pequeños, en paralelo) y sus estadísticas calculadas.
  useEffect(() => {
    let alive = true;
    Promise.all(TRACKS.filter((t) => t.gpx).map((t) => loadGpx(asset(t.gpx)).then((gpx) => [t.id, { gpx, stats: computeStats(t, gpx) }]).catch(() => null)))
      .then((res) => alive && setData(Object.fromEntries(res.filter(Boolean))));
    return () => { alive = false; };
  }, []);

  const list = useMemo(() => applyFilters(filters, favs), [filters, favs]);
  const track = TRACKS.find((t) => t.id === selected) || null;
  const cur = selected ? data[selected] : null;
  const total = cur ? cur.gpx.points[cur.gpx.points.length - 1].d : 0;
  const pb = usePlayback(total);

  const notify = useCallback((msg) => setToast(msg), []);
  useEffect(() => { if (!toast) return undefined; const id = setTimeout(() => setToast(''), 3800); return () => clearTimeout(id); }, [toast]);

  // Enlace directo ?recorrido=<id>: se elige al cargar. Al elegir otro, la dirección se actualiza (sin recargar).
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('recorrido');
    if (id && TRACKS.some((t) => t.id === id)) {
      onSelect(id);
      setTimeout(() => {
        const fr = frame.current; if (!fr) return;
        // La portada mantiene el destino mientras la página termina de crecer.
        window.dispatchEvent(new CustomEvent('sotaquira:anclar', { detail: { el: fr, offset: (parseFloat(theme.navH) || 72) + 8 } }));
        scrollToTarget(Math.round(fr.getBoundingClientRect().top + window.scrollY - (parseFloat(theme.navH) || 72) - 8), { immediate: true });
      }, 900);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const u = new URL(window.location.href);
    if ((u.searchParams.get('recorrido') || null) === (selected || null)) return;
    if (selected) u.searchParams.set('recorrido', selected); else u.searchParams.delete('recorrido');
    history.replaceState(history.state, '', u);
  }, [selected]);

  // Al cambiar de recorrido: sin punto señalado y, en móvil, panel a media altura para ver mapa y ficha.
  const prevSel = useRef(selected);
  useEffect(() => {
    setCursor(null);
    // La lista y la ficha empiezan arriba (el panel conserva su desplazamiento entre una y otra).
    frame.current?.querySelectorAll('[data-lenis-prevent]').forEach((el) => { if (!el.classList.contains('xmap')) el.scrollTop = 0; });
    if (selected && !desk) setSheet('half'); // mapa arriba, ficha y reproducción abajo
    if (selected) {
      // Foco a la ficha (teclado y lector de pantalla); al volver, al recorrido en la lista.
      requestAnimationFrame(() => document.getElementById(`ficha-${selected}`)?.focus({ preventScroll: true }));
    } else if (prevSel.current) {
      const prev = prevSel.current;
      requestAnimationFrame(() => frame.current?.querySelector(`[data-pick="${prev}"]`)?.focus({ preventScroll: true }));
    }
    prevSel.current = selected;
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si un filtro deja fuera al elegido, se deselecciona.
  useEffect(() => { if (selected && !list.some((t) => t.id === selected)) onSelect(null); }, [list]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = useCallback((id) => onSelect(id === selected ? null : id), [onSelect, selected]);
  const onFav = (id) => setFavs((f) => { const n = f.includes(id) ? f.filter((x) => x !== id) : [...f, id]; writeFavs(n); return n; });
  const onCompare = (id) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]));

  // Pantalla completa: API del navegador; si no existe (iPhone), el marco se fija a toda la pantalla.
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  useEffect(() => {
    if (!fallbackFs) return undefined;
    const lenis = getLenis(); lenis?.stop();
    const prev = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    const key = (e) => { if (e.key === 'Escape') { setFallbackFs(false); setFull(false); } };
    window.addEventListener('keydown', key);
    return () => { lenis?.start(); document.documentElement.style.overflow = prev; window.removeEventListener('keydown', key); };
  }, [fallbackFs]);
  const toggleFull = () => {
    const el = frame.current;
    if (full) {
      if (document.fullscreenElement) document.exitFullscreen?.();
      setFallbackFs(false); setFull(false);
    } else if (el.requestFullscreen && document.fullscreenEnabled) {
      el.requestFullscreen().catch(() => { setFallbackFs(true); setFull(true); });
    } else { setFallbackFs(true); setFull(true); }
  };

  // Mi ubicación: el navegador solo la da con HTTPS y con permiso del visitante. No se guarda ni se envía.
  const secure = typeof window !== 'undefined' && window.isSecureContext;
  const locate = () => {
    if (!secure || !navigator.geolocation) { notify('Mi ubicación necesita que el portal se abra con HTTPS (candado en la barra). En esta dirección (http) el navegador no la permite.'); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { setUser({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }); notify('Ubicación aproximada mostrada en el mapa (no se guarda).'); },
      () => notify('No se obtuvo la ubicación (permiso denegado o sin señal).'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  // Alto del marco (para las alturas del panel inferior) y arrastre del panel con el dedo.
  useEffect(() => {
    const el = frame.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setFrameH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const sheetPx = drag != null ? drag : Math.round(frameH * SHEET[sheet]);
  const onGripDown = (e) => {
    const startY = e.clientY, startH = sheetPx; let moved = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    const move = (ev) => { const h = Math.max(frameH * 0.16, Math.min(frameH * 0.94, startH + (startY - ev.clientY))); if (Math.abs(ev.clientY - startY) > 6) moved = true; setDrag(h); };
    const up = (ev) => {
      ev.currentTarget.removeEventListener('pointermove', move); ev.currentTarget.removeEventListener('pointerup', up); ev.currentTarget.removeEventListener('pointercancel', up);
      const h = Math.max(frameH * 0.16, Math.min(frameH * 0.94, startH + (startY - ev.clientY)));
      setDrag(null);
      if (!moved) { setSheet((s) => NEXT[s]); return; }
      const near = Object.entries(SHEET).sort((a, b) => Math.abs(a[1] * frameH - h) - Math.abs(b[1] * frameH - h))[0][0];
      setSheet(near);
    };
    e.currentTarget.addEventListener('pointermove', move); e.currentTarget.addEventListener('pointerup', up); e.currentTarget.addEventListener('pointercancel', up);
  };
  const onGripKey = (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); setSheet((s) => (s === 'peek' ? 'half' : 'full')); }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSheet((s) => (s === 'full' ? 'half' : 'peek')); }
  };

  const seek = (m) => { pb.pause(); pb.seek(m); };
  const player = cur && cur.stats.hasEle && (
    <>
      <PlaybackBar pb={pb} gpx={cur.gpx} stats={cur.stats} follow={follow} onFollow={setFollow} />
      <ProfileChart gpx={cur.gpx} stats={cur.stats} cursor={cursor} onCursor={setCursor} playPos={pb.pos} onSeek={seek} name={track.name} />
    </>
  );
  const listEl = (
    <RouteList list={list} filters={filters} setFilters={setFilters} favs={favs} onFav={onFav} selected={selected} onSelect={pick}
      compare={compare} onCompare={onCompare} onOpenCompare={() => setCmpOpen(true)} />
  );
  const detailEl = (inner) => track && (
    <RouteDetail track={track} stats={cur?.stats} fav={favs.includes(track.id)} onFav={onFav} onBack={() => onSelect(null)} notify={notify}>{inner}</RouteDetail>
  );

  return (
    <Wrap id="recorridos-gps" aria-labelledby="recorridos-titulo">
      <header>
        <h2 id="recorridos-titulo">Recorridos GPS</h2>
        <p>Seis salidas registradas con GPS en Strava y Wikiloc, en nuestro propio mapa. Elija una para ver su trazado, su perfil y reproducirla; filtre, guarde favoritas o compare hasta tres.</p>
      </header>
      <Frame ref={frame} className={fallbackFs ? 'fs' : undefined} style={{ '--h': `${sheetPx}px` }} data-explorador>
        <Side data-lenis-prevent aria-label="Lista y ficha de recorridos">
          {desk && (track ? detailEl(null) : listEl)}
        </Side>
        <MapCol>
          <div className="mapwrap">
            <ExplorerMap tracks={list} data={data} selected={selected} onSelect={pick} cursor={cursor} onCursor={setCursor}
              playPos={pb.pos} follow={follow && pb.playing} base={base} fitKey={fitKey} full={full} user={user} reduced={reduced}
              padBottom={desk ? 0 : Math.round(frameH * SHEET[sheet])} />
            <Tools className="layers" role="group" aria-label="Tipo de mapa">
              <div className="seg">
                {BASE_LAYERS.map((b) => <button key={b.id} type="button" aria-pressed={base === b.id} onClick={() => setBase(b.id)}>{b.label}</button>)}
              </div>
            </Tools>
            <Tools className="acts" role="group" aria-label="Controles del mapa">
              <button type="button" className="ico" onClick={toggleFull} aria-pressed={full} aria-label={full ? 'Salir de pantalla completa' : 'Pantalla completa'}>
                <FsIco on={full} /><span className="t" aria-hidden="true">{full ? 'Salir' : 'Pantalla completa'}</span>
              </button>
              <button type="button" className="ico" onClick={() => setFitKey((k) => k + 1)} aria-label={track ? 'Reencuadrar el recorrido' : 'Reencuadrar todos los recorridos'}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg>
                <span className="t" aria-hidden="true">Reencuadrar</span>
              </button>
              <button type="button" className="ico" onClick={locate} aria-label="Mostrar mi ubicación">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></svg>
                <span className="t" aria-hidden="true">Mi ubicación</span>
              </button>
            </Tools>
            <Toast role="status" aria-live="polite">{toast}</Toast>
          </div>
          {desk && track && player && <div className="under" data-perfil-panel>{player}</div>}
        </MapCol>
        {!desk && (
          <Sheet ref={sheetRef} className={drag != null ? 'drag' : undefined} data-sheet={sheet} aria-label="Panel de recorridos">
            <button type="button" className="grip" onPointerDown={onGripDown} onKeyDown={onGripKey} onClick={(e) => { if (e.detail === 0) setSheet((s) => NEXT[s]); }} aria-label={`${SHEET_LABEL[sheet]} (panel de recorridos)`}>
              {track ? <span><span aria-hidden="true" style={{ color: colorOf(track.id) }}>● </span>{track.name}</span> : <span>{list.length} recorridos · Filtros y lista</span>}
            </button>
            <div className="body" data-lenis-prevent>
              {track ? detailEl(player) : listEl}
            </div>
          </Sheet>
        )}
      </Frame>
      <CompareDialog ids={compare} data={data} open={cmpOpen} onClose={() => setCmpOpen(false)} />
    </Wrap>
  );
}

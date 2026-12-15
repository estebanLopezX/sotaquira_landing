import { useEffect, useRef, useState } from 'react';
import { loadLeaflet, createMap } from '../lib/leaflet';
import { PLACES } from '../places';
import { colorOf, pointAt, nearestAlong, bearing, isWalk } from './data';

// Capas base. Cada una con su atribución obligatoria, visible en el mapa.
export const BASE_LAYERS = [
  {
    id: 'mapa', label: 'Mapa', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Colaboradores de OpenStreetMap</a>',
  },
  {
    id: 'satelite', label: 'Satélite', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', maxZoom: 19,
    attribution: 'Imágenes &copy; <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, Maxar, Earthstar Geographics y la comunidad de usuarios de SIG',
  },
  {
    id: 'topo', label: 'Topográfico', url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', maxZoom: 17, subdomains: 'abc',
    attribution: 'Datos: &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, SRTM · Estilo: &copy; <a href="https://opentopomap.org" target="_blank" rel="noopener">OpenTopoMap</a> (CC-BY-SA)',
  },
];

const BIKE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 9h6l3.5 7.5M9 9l3 7.5L15 9M8 6h3"/></svg>';
const WALK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4.5" r="2"/><path d="M10 21l2.5-6.5L15 17v4M9 12.5l1.5-4.5 4 1.5 2 3M10.5 8l-2.5 3"/></svg>';

const endIcon = (L, kind) => L.divIcon({
  className: '', iconSize: [26, 26], iconAnchor: [13, 13],
  html: `<span class="sq-end ${kind}" aria-hidden="true">${kind === 'start' ? 'S' : 'L'}</span>`,
});
const arrowIcon = (L, deg, color) => L.divIcon({
  className: '', iconSize: [16, 16], iconAnchor: [8, 8],
  html: `<span class="sq-arrow" style="transform:rotate(${deg.toFixed(0)}deg);--c:${color}"></span>`,
});

/**
 * Mapa del explorador (Leaflet). Todo lo de Leaflet es imperativo; React solo pasa el estado:
 * - `tracks`: recorridos visibles (filtrados) · `data`: { id: { gpx, stats } } · `selected`: id elegido
 * - `cursor`: metros a lo largo del elegido señalados en el perfil · `onCursor`: al pasar el ratón por su trazado
 * - `playPos`: posición de la reproducción (metros) · `follow`: la cámara sigue al marcador
 * - `base`: capa base · `fitKey`: al cambiar, reencuadra · `full`: pantalla completa (se puede arrastrar con un dedo)
 */
export default function ExplorerMap({ tracks, data, selected, onSelect, cursor, onCursor, playPos, follow, base, fitKey, full, user, padBottom = 0, reduced }) {
  const el = useRef(null);
  const st = useRef({});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const cb = useRef({}); cb.current = { onSelect, onCursor, selected };

  // Crear el mapa una vez.
  useEffect(() => {
    let alive = true;
    loadLeaflet().then((L) => {
      if (!alive || !el.current) return;
      const map = createMap(L, el.current, { center: [5.7655, -73.2478], zoom: 13, zoomControl: true });
      // createMap añade la capa OSM: se quita para manejar las capas base aquí.
      map.eachLayer((l) => l instanceof L.TileLayer && map.removeLayer(l));
      const s = st.current;
      s.L = L; s.map = map; s.tiles = {};
      s.trackGroup = L.layerGroup().addTo(map);
      s.extras = L.layerGroup().addTo(map);
      s.lines = {};
      PLACES.forEach((p) => {
        L.marker([p.lat, p.lng], {
          icon: L.divIcon({ className: '', html: `<span class="sq-poi" aria-hidden="true">${p.id}</span>`, iconSize: [20, 20], iconAnchor: [10, 10] }),
          keyboard: false, title: p.name, zIndexOffset: 500,
        }).bindTooltip(`${p.name} · punto verificado`, { className: 'sq-tip', direction: 'top', offset: [0, -10] }).addTo(map);
      });
      const ro = new ResizeObserver(() => map.invalidateSize());
      ro.observe(el.current);
      map.on('unload', () => ro.disconnect());
      setReady(true);
    }).catch(() => alive && setFailed(true));
    return () => { alive = false; st.current.map?.remove(); st.current = {}; };
  }, []);

  // Capa base.
  useEffect(() => {
    const { L, map, tiles } = st.current; if (!ready) return;
    const def = BASE_LAYERS.find((b) => b.id === base) || BASE_LAYERS[0];
    if (!tiles[def.id]) tiles[def.id] = L.tileLayer(def.url, { maxZoom: def.maxZoom, maxNativeZoom: def.maxZoom, attribution: def.attribution, subdomains: def.subdomains || 'abc', crossOrigin: true });
    Object.values(tiles).forEach((t) => t !== tiles[def.id] && map.hasLayer(t) && map.removeLayer(t));
    if (!map.hasLayer(tiles[def.id])) tiles[def.id].addTo(map).bringToBack();
    map.setMaxZoom(def.maxZoom);
    el.current.dataset.base = def.id;
  }, [ready, base]);

  // Pantalla completa: arrastre con un dedo y zoom con la rueda.
  useEffect(() => {
    const { map } = st.current; if (!ready) return;
    if (full) { map.dragging.enable(); map.scrollWheelZoom.enable(); }
    else { if (window.matchMedia('(pointer: coarse)').matches) map.dragging.disable(); map.scrollWheelZoom.disable(); }
  }, [ready, full]);

  // Trazados: uno por recorrido con datos; se crean una vez y se reestilan según filtro y selección.
  const ids = Object.keys(data).join();
  useEffect(() => {
    const { L, trackGroup, lines } = st.current; if (!ready) return;
    Object.entries(data).forEach(([id, { gpx }]) => {
      if (lines[id]) return;
      const ll = gpx.points.map((p) => [p.lat, p.lng]);
      const casing = L.polyline(ll, { color: '#0B1513', weight: 7, opacity: 0.55, interactive: false, lineCap: 'round' });
      const line = L.polyline(ll, { color: colorOf(id), weight: 4, opacity: 0.9, lineCap: 'round', className: `sq-track sq-track-${id}` });
      // Clic: elige el recorrido. Ratón sobre el elegido: el perfil señala ese punto.
      line.on('click', (e) => { L.DomEvent.stop(e); cb.current.onSelect(id); });
      line.on('mousemove', (e) => { if (cb.current.selected === id) cb.current.onCursor(nearestAlong(gpx.points, e.latlng.lat, e.latlng.lng)); });
      line.on('mouseout', () => { if (cb.current.selected === id) cb.current.onCursor(null); });
      line.bindTooltip('', { className: 'sq-tip', sticky: true, direction: 'top', offset: [0, -8] });
      lines[id] = { casing, line, gpx };
      trackGroup.addLayer(casing); trackGroup.addLayer(line);
    });
  }, [ready, ids]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = tracks.map((t) => t.id).join();
  useEffect(() => {
    const { lines, trackGroup } = st.current; if (!ready) return;
    tracks.forEach((t) => lines[t.id]?.line.setTooltipContent(selected === t.id ? `${t.name} · pase el ratón para ver la altitud` : `${t.name} · clic para elegir`));
    Object.entries(lines).forEach(([id, { casing, line }]) => {
      const show = tracks.some((t) => t.id === id) || id === selected;
      [casing, line].forEach((l) => { if (show && !trackGroup.hasLayer(l)) trackGroup.addLayer(l); if (!show && trackGroup.hasLayer(l)) trackGroup.removeLayer(l); });
      if (!show) return;
      const on = id === selected, dim = selected && !on;
      line.setStyle({ weight: on ? 5.5 : dim ? 3 : 4, opacity: dim ? 0.38 : playPos != null && on ? 0.5 : 0.95 });
      casing.setStyle({ weight: on ? 9 : 7, opacity: dim ? 0.15 : 0.55 });
      line.getElement()?.classList.toggle('sq-on', on);
    });
    if (selected && lines[selected]) { lines[selected].casing.bringToFront(); lines[selected].line.bringToFront(); }
  }, [ready, ids, visible, selected, playPos != null]); // eslint-disable-line react-hooks/exhaustive-deps

  // Elegido: salida, llegada y flechas de sentido (una cada ~1/8 del trazado, mín. 400 m).
  useEffect(() => {
    const { L, extras, lines } = st.current; if (!ready) return;
    extras.clearLayers();
    const cur = selected && lines[selected]; if (!cur) return;
    const pts = cur.gpx.points, total = pts[pts.length - 1].d, color = colorOf(selected);
    const step = Math.max(400, total / 8);
    for (let d = step / 2; d < total - step / 3; d += step) {
      const a = pointAt(pts, d - 25), b = pointAt(pts, d + 25);
      L.marker([pointAt(pts, d).lat, pointAt(pts, d).lng], { icon: arrowIcon(L, bearing(a, b), color), interactive: false, keyboard: false }).addTo(extras);
    }
    const a = pts[0], z = pts[pts.length - 1];
    const same = Math.hypot(a.lat - z.lat, a.lng - z.lng) < 0.0008;
    L.marker([a.lat, a.lng], { icon: endIcon(L, 'start'), keyboard: false, zIndexOffset: 800 })
      .bindTooltip(same ? 'Salida y llegada del trazado' : 'Salida del trazado', { className: 'sq-tip', direction: 'top', offset: [0, -12] }).addTo(extras);
    if (!same) L.marker([z.lat, z.lng], { icon: endIcon(L, 'end'), keyboard: false, zIndexOffset: 790 }).bindTooltip('Llegada del trazado', { className: 'sq-tip', direction: 'top', offset: [0, -12] }).addTo(extras);
  }, [ready, ids, selected]);

  // Encuadre: el elegido completo, o todos los visibles. Tras un frame para que Leaflet conozca su tamaño.
  useEffect(() => {
    const { L, map, lines } = st.current; if (!ready) return undefined;
    const id = requestAnimationFrame(() => {
      map.invalidateSize();
      const sel = selected && lines[selected];
      const group = sel ? [sel.line] : tracks.map((t) => lines[t.id]?.line).filter(Boolean);
      if (!group.length) return;
      const b = group.reduce((acc, l) => acc.extend(l.getBounds()), L.latLngBounds(group[0].getBounds().getSouthWest(), group[0].getBounds().getNorthEast()));
      const fit = () => map.fitBounds(b, { paddingTopLeft: [28, 28], paddingBottomRight: [28, 28 + padBottom], animate: !reduced, maxZoom: 16 });
      // Leaflet ignora un encuadre nuevo mientras anima un zoom (p. ej. elegir y abrir el panel móvil a la vez):
      // se espera a que termine.
      if (map._animatingZoom) map.once('zoomend', fit); else fit();
    });
    return () => cancelAnimationFrame(id);
  }, [ready, ids, selected, fitKey, visible, full, padBottom]); // eslint-disable-line react-hooks/exhaustive-deps

  // Punto señalado en el perfil.
  useEffect(() => {
    const s = st.current; if (!ready) return;
    const cur = selected && s.lines[selected];
    if (cursor == null || !cur) { s.probe?.remove(); s.probe = null; return; }
    const p = pointAt(cur.gpx.points, cursor);
    if (!s.probe) s.probe = s.L.circleMarker([p.lat, p.lng], { radius: 7, color: '#0B1513', weight: 2.5, fillColor: '#FFFFFF', fillOpacity: 1, interactive: false, className: 'sq-probe' }).addTo(s.map);
    else s.probe.setLatLng([p.lat, p.lng]);
  }, [ready, cursor, selected]);

  // Reproducción: tramo recorrido coloreado, marcador que avanza y cámara opcional.
  useEffect(() => {
    const s = st.current; if (!ready) return;
    const cur = selected && s.lines[selected];
    if (playPos == null || !cur) { s.done?.remove(); s.mover?.remove(); s.done = null; s.mover = null; return; }
    const pts = cur.gpx.points, p = pointAt(pts, playPos);
    const ll = pts.slice(0, p.i + 1).map((q) => [q.lat, q.lng]); ll.push([p.lat, p.lng]);
    const color = colorOf(selected);
    if (!s.done) s.done = s.L.polyline(ll, { color, weight: 7, opacity: 1, interactive: false, lineCap: 'round', className: 'sq-done' }).addTo(s.map);
    else s.done.setLatLngs(ll);
    if (!s.mover) {
      const t = tracks.find((x) => x.id === selected) || { mode: '' };
      s.mover = s.L.marker([p.lat, p.lng], {
        icon: s.L.divIcon({ className: '', iconSize: [34, 34], iconAnchor: [17, 17], html: `<span class="sq-mover" style="--c:${color}" aria-hidden="true">${isWalk(t) ? WALK : BIKE}</span>` }),
        interactive: false, keyboard: false, zIndexOffset: 1000,
      }).addTo(s.map);
    } else s.mover.setLatLng([p.lat, p.lng]);
    if (follow) s.map.panTo([p.lat, p.lng], { animate: false });
  }, [ready, playPos, selected, follow]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mi ubicación (solo en este navegador; no se guarda ni se envía).
  useEffect(() => {
    const s = st.current; if (!ready) return;
    s.me?.remove(); s.me = null;
    if (!user) return;
    s.me = s.L.layerGroup([
      s.L.circle([user.lat, user.lng], { radius: Math.min(user.acc || 30, 500), color: '#4FB3D9', weight: 1, fillOpacity: 0.12, interactive: false }),
      s.L.circleMarker([user.lat, user.lng], { radius: 7, color: '#FFFFFF', weight: 2.5, fillColor: '#2D8BD0', fillOpacity: 1 }).bindTooltip('Usted está aquí (aprox.)', { className: 'sq-tip' }),
    ]).addTo(s.map);
    s.map.setView([user.lat, user.lng], Math.max(s.map.getZoom(), 14), { animate: !reduced });
  }, [ready, user]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div ref={el} className="xmap" role="region" data-lenis-prevent
        aria-label="Mapa de los recorridos GPS. Elija un recorrido en la lista; los controles del mapa están junto a él." />
      {failed && <p className="xfail">El mapa no pudo cargarse. La lista y las fichas de los recorridos siguen disponibles.</p>}
    </>
  );
}

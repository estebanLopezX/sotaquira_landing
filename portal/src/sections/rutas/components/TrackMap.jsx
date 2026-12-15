import { useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { loadLeaflet, createMap, leafletSkin } from '../lib/leaflet';

const Box = styled.div`
  height: clamp(240px, 60vw, 340px); border-radius: 12px; overflow: hidden; border: 1px solid rgb(201 162 39 / .4);
  ${({ theme }) => leafletSkin(theme)}
`;

/** Mapa del sitio con el trazado de un GPX publicable (ficha del recorrido). */
export default function TrackMap({ gpx, name }) {
  const ref = useRef(null);
  useEffect(() => {
    let map; let alive = true;
    loadLeaflet().then((L) => {
      if (!alive || !ref.current) return;
      map = createMap(L, ref.current, { center: [gpx.points[0].lat, gpx.points[0].lng], zoom: 13 });
      const line = L.polyline(gpx.points.map((p) => [p.lat, p.lng]), { color: '#F0D77C', weight: 4 }).addTo(map);
      const a = gpx.points[0], b = gpx.points[gpx.points.length - 1];
      L.circleMarker([a.lat, a.lng], { radius: 6, color: '#14211F', weight: 2, fillColor: '#5FB37B', fillOpacity: 1 }).bindTooltip('Salida', { className: 'sq-tip' }).addTo(map);
      L.circleMarker([b.lat, b.lng], { radius: 6, color: '#14211F', weight: 2, fillColor: '#B4482D', fillOpacity: 1 }).bindTooltip('Llegada', { className: 'sq-tip' }).addTo(map);
      map.fitBounds(line.getBounds(), { padding: [18, 18] });
    });
    return () => { alive = false; map?.remove(); };
  }, [gpx]);
  return <Box ref={ref} role="region" aria-label={`Mapa del recorrido ${name}`} data-lenis-prevent />;
}

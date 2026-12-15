// Datos del explorador de recorridos: lo publicado por la fuente frente a lo calculado del GPX simplificado.
//
// Regla del portal: no se inventa nada. Cada valor que se muestra lleva su origen:
//   «fuente»    → tal como lo publica Strava o Wikiloc para ese registro (tracks.js)
//   «calculado» → obtenido aquí del GPX simplificado (altitudes máx./mín., desnivel −, pendientes); aproximado
//   «simulación»→ la reproducción animada (no representa el tiempo real ni el ritmo del recorrido)
import { TRACKS, kmNumber } from '../tracks';
import { haversine } from '../lib/gpx';

// Un color por recorrido (legibles sobre mapa claro, satélite y topográfico; borde oscuro en el mapa).
export const TRACK_COLORS = {
  'strava-824234977': '#F2B632',
  'strava-612037419': '#E8743B',
  'strava-771473394': '#E0577A',
  'wikiloc-chontales-ocusa': '#4FB3D9',
  'wikiloc-ecce-homo': '#7CC46B',
  'wikiloc-duitama-siome': '#A98BE0',
};
export const colorOf = (id) => TRACK_COLORS[id] || '#C9A227';

// '2 h 07 min' → 127 (minutos); null si la fuente no publica tiempo.
export const minutesOf = (t) => {
  if (!t.time) return null;
  const h = /(\d+)\s*h/.exec(t.time), m = /(\d+)\s*min/.exec(t.time);
  return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
};

export const MODE_SHORT = { Ciclismo: 'Bici', Senderismo: 'A pie', Ciclomontañismo: 'MTB' };
export const isWalk = (t) => t.mode === 'Senderismo';

// Filtros (todas las opciones salen de los datos reales; «Sin dato»/«Sin clasificar» cuando la fuente no lo publica).
export const DISTANCE_BUCKETS = [
  { id: 'corta', label: 'Hasta 10 km', test: (km) => km <= 10 },
  { id: 'media', label: '10 a 30 km', test: (km) => km > 10 && km <= 30 },
  { id: 'larga', label: 'Más de 30 km', test: (km) => km > 30 },
];
export const DURATION_BUCKETS = [
  { id: 'menos2', label: 'Menos de 2 h', test: (m) => m != null && m < 120 },
  { id: 'mas2', label: '2 h o más', test: (m) => m != null && m >= 120 },
  { id: 'sindato', label: 'Sin dato', test: (m) => m == null },
];
export const levelOf = (t) => (t.level ? t.level.replace(/\s*\(según la fuente\)/, '') : null);
export const difficultyOptions = () => {
  const named = [...new Set(TRACKS.map(levelOf).filter(Boolean))].map((l) => ({ id: l, label: l, test: (t) => levelOf(t) === l }));
  return [...named, { id: 'sin', label: 'Sin clasificar', test: (t) => !levelOf(t) }];
};
export const SORTS = [
  { id: 'orden', label: 'Orden del portal', fn: null },
  { id: 'km-asc', label: 'Distancia: menor a mayor', fn: (a, b) => kmNumber(a) - kmNumber(b) },
  { id: 'km-desc', label: 'Distancia: mayor a menor', fn: (a, b) => kmNumber(b) - kmNumber(a) },
  { id: 'gain-asc', label: 'Desnivel: menor a mayor', fn: (a, b) => a.gain - b.gain },
  { id: 'gain-desc', label: 'Desnivel: mayor a menor', fn: (a, b) => b.gain - a.gain },
];

/**
 * Estadísticas calculadas del GPX (ya leído con parseGpx): altitudes, desnivel − (con umbral de 5 m para no sumar
 * ruido), pendiente suavizada por punto y factor de escala a la distancia oficial de la fuente.
 */
export function computeStats(track, gpx) {
  const pts = gpx.points;
  const scale = (kmNumber(track) * 1000) / (gpx.distance || 1);
  const out = { scale, hasEle: gpx.hasEle, points: pts.length };
  if (!gpx.hasEle) return out;
  let max = -Infinity, min = Infinity, maxP = pts[0], minP = pts[0];
  pts.forEach((p) => { if (p.ele > max) { max = p.ele; maxP = p; } if (p.ele < min) { min = p.ele; minP = p; } });
  // Desnivel con histéresis: solo cuenta cambios de 5 m o más respecto del último punto de referencia.
  let ref = pts[0].ele, up = 0, down = 0;
  for (const p of pts) {
    const dz = p.ele - ref;
    if (dz >= 5) { up += dz; ref = p.ele; } else if (dz <= -5) { down -= dz; ref = p.ele; }
  }
  Object.assign(out, { max: Math.round(max), min: Math.round(min), maxP, minP, up: Math.round(up), down: Math.round(down), grades: gradesOf(pts) });
  return out;
}

// Pendiente (%) de cada punto en una ventana de ±120 m de trazado (los puntos están a 40–130 m entre sí).
function gradesOf(pts) {
  const W = 120;
  return pts.map((p, i) => {
    let a = i, b = i;
    while (a > 0 && p.d - pts[a].d < W) a -= 1;
    while (b < pts.length - 1 && pts[b].d - p.d < W) b += 1;
    const run = pts[b].d - pts[a].d;
    return run > 20 ? ((pts[b].ele - pts[a].ele) / run) * 100 : 0;
  });
}

// Tramo según la pendiente: subida, bajada o llano (±3 %).
export const GRADE_COLORS = { up: '#E8743B', down: '#4FB3D9', flat: '#F0D77C' };
export const gradeKind = (g) => (g > 3 ? 'up' : g < -3 ? 'down' : 'flat');

/** Punto interpolado a `d` metros del inicio del GPX (lat, lng, ele) y el índice del tramo. */
export function pointAt(pts, d) {
  if (d <= 0) return { ...pts[0], i: 0 };
  const last = pts[pts.length - 1];
  if (d >= last.d) return { ...last, i: pts.length - 1 };
  let lo = 0, hi = pts.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].d <= d) lo = mid; else hi = mid; }
  const a = pts[lo], b = pts[hi], f = (d - a.d) / (b.d - a.d || 1);
  return {
    lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f,
    ele: a.ele != null && b.ele != null ? a.ele + (b.ele - a.ele) * f : null, d, i: lo,
  };
}

/** Distancia a lo largo del trazado del punto más cercano a una coordenada (para pasar el ratón sobre la línea). */
export function nearestAlong(pts, lat, lng) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < pts.length; i += 1) {
    const dd = (pts[i].lat - lat) ** 2 + (pts[i].lng - lng) ** 2;
    if (dd < bd) { bd = dd; best = i; }
  }
  return pts[best].d;
}

/** Rumbo (grados desde el norte) entre dos puntos, para las flechas de sentido. */
export function bearing(a, b) {
  const r = Math.PI / 180;
  const y = Math.sin((b.lng - a.lng) * r) * Math.cos(b.lat * r);
  const x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lng - a.lng) * r);
  return (Math.atan2(y, x) / r + 360) % 360;
}

export { haversine };

// Formatos (es-CO). Las distancias del GPX se escalan a la distancia oficial de la fuente y se marcan «aprox.».
export const km1 = (m) => (m / 1000).toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const meters = (m) => `${Math.round(m).toLocaleString('es-CO')} m`;

// Favoritos y comparación: solo en este navegador (localStorage), sin cuentas ni envío de datos.
const FAV_KEY = 'sotaquira:recorridos-favoritos';
export const readFavs = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch { return []; } };
export const writeFavs = (ids) => { try { localStorage.setItem(FAV_KEY, JSON.stringify(ids)); } catch { /* modo privado */ } };

// Enlace directo a un recorrido: ?recorrido=<id>#rutas (la portada abre Rutas y el explorador lo elige).
export const linkTo = (id) => {
  const u = new URL(window.location.href);
  u.searchParams.set('recorrido', id); u.hash = 'rutas';
  return u.toString();
};

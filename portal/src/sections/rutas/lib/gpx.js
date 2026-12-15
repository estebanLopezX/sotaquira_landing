// Lectura de GPX en el navegador: puntos, distancia acumulada y altitudes (si el archivo las trae).
const R = 6371008.8;
const rad = (d) => (d * Math.PI) / 180;
export function haversine(a, b) {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function parseGpx(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error('GPX no válido');
  let nodes = [...doc.getElementsByTagNameNS('*', 'trkpt')];
  if (!nodes.length) nodes = [...doc.getElementsByTagNameNS('*', 'rtept')];
  let dist = 0;
  const points = [];
  for (const n of nodes) {
    const lat = parseFloat(n.getAttribute('lat')), lng = parseFloat(n.getAttribute('lon'));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const eleNode = n.getElementsByTagNameNS('*', 'ele')[0];
    const ele = eleNode ? parseFloat(eleNode.textContent) : null;
    const p = { lat, lng, ele: Number.isFinite(ele) ? ele : null, d: 0 };
    if (points.length) dist += haversine(points[points.length - 1], p);
    p.d = dist;
    points.push(p);
  }
  const hasEle = points.length > 1 && points.every((p) => p.ele != null);
  return { points, distance: dist, hasEle };
}

const cache = new Map();
export function loadGpx(url) {
  if (!cache.has(url)) {
    cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`GPX ${r.status}`); return r.text(); }).then(parseGpx)
      .catch((e) => { cache.delete(url); throw e; }));
  }
  return cache.get(url);
}

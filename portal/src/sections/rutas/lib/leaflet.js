import 'leaflet/dist/leaflet.css';

// Leaflet se carga aparte (import dinámico) para no pesar en la carga inicial del portal.
export const loadLeaflet = () => import('leaflet').then((m) => m.default || m);

// Cartografía: OpenStreetMap (datos abiertos ODbL). La atribución es obligatoria y queda visible en el mapa.
// Política de uso de teselas: https://operations.osmfoundation.org/policies/tiles/ — si el tráfico crece,
// cambiar TILE_URL por un proveedor con cuenta (y su atribución) sin tocar nada más.
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Colaboradores de OpenStreetMap</a>';

export function createMap(L, el, options = {}) {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const map = L.map(el, {
    // En pantallas táctiles un dedo desplaza la página; el mapa se mueve con dos dedos o con los botones.
    dragging: !coarse, scrollWheelZoom: false, zoomSnap: 0.5, ...options,
  });
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTRIBUTION, crossOrigin: true }).addTo(map);
  if (map.zoomControl) {
    map.zoomControl.getContainer().querySelector('.leaflet-control-zoom-in')?.setAttribute('title', 'Acercar');
    map.zoomControl.getContainer().querySelector('.leaflet-control-zoom-out')?.setAttribute('title', 'Alejar');
  }
  return map;
}

// Estilo común de los mapas Leaflet dentro de tarjetas oscuras (controles y atribución con la paleta del sitio).
export const leafletSkin = (t) => `
  .leaflet-container { background: #20302c; font: 500 .72rem ${t.font.sans}; }
  .leaflet-tile-pane { filter: saturate(.75) sepia(.12) brightness(.96); }
  .leaflet-control-attribution { background: rgb(20 33 31 / .82); color: ${t.color.mist}; font-size: .62rem; padding: 1px 6px; border-top-left-radius: 6px; }
  .leaflet-control-attribution a { color: ${t.color.goldLt}; }
  .leaflet-bar { border: 1px solid rgb(201 162 39 / .5); box-shadow: none; }
  .leaflet-bar a { background: rgb(20 33 31 / .9); color: ${t.color.goldLt}; border-bottom-color: rgb(201 162 39 / .35); width: 30px; height: 30px; line-height: 30px; }
  .leaflet-bar a:hover, .leaflet-bar a:focus-visible { background: ${t.color.paramo}; color: ${t.color.warm}; }
  .leaflet-tooltip.sq-tip { background: ${t.color.deep}; color: ${t.color.warm}; border: 1px solid ${t.color.gold}; border-radius: 8px; font: 600 .74rem ${t.font.sans}; box-shadow: 0 6px 16px rgb(0 0 0 / .35); }
  .leaflet-tooltip.sq-tip::before { display: none; }
`;

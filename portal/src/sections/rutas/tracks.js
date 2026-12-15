// Recorridos GPS (sección «Recorridos GPS» de Rutas y mapa general).
//
// Valores tal como los muestra la fuente (Strava o Wikiloc) para ese registro; no se redondean ni se estiman.
// `time`: tiempo registrado en la actividad (null → «Por confirmar»).
// `gpx`: ruta a un GPX propio o con permiso de publicación dentro de /public (p. ej. 'gpx/vuelta-manana.gpx').
//   Con GPX, el trazado se dibuja en el mapa del sitio (ficha y mapa general) y, si trae altitudes, se muestra
//   el perfil de elevación. Sin GPX, la ficha usa el mapa incrustable oficial de la fuente.
// `embed.url` (Strava): enlace de inserción oficial que entregó Esteban (2026-12-15).
// GPX de Strava (2026-12-15, sesión de Esteban en su Chrome): flujos latlng + altitud de cada actividad, simplificados,
// sin horas ni datos de sensores y sin los primeros y últimos 300 m (privacidad del punto de salida).
// GPX de Wikiloc: trazado de la ficha pública (2026-12-15, con autorización de Esteban), simplificado a 1 punto cada
// ~45–130 m, solo latitud, longitud y altitud (sin horas). Ver public/gpx/.
// Wikiloc: `embed.id` = número al final del enlace de la ficha (enlaces entregados por Esteban, 2026-12-15).
// `accessConfirmed`: false → la tarjeta dice «Acceso por confirmar» y no se presenta como itinerario recomendado.

export const STRAVA_TRACKS = [
  {
    id: 'strava-824234977', name: 'Vuelta ciclística por la mañana', mode: 'Ciclismo',
    km: '18,5', gain: 937, time: '2 h 07 min',
    source: { provider: 'Strava', author: 'Andres Sandoval', ref: '824234977', url: 'https://www.strava.com/activities/824234977' },
    embed: { kind: 'strava', id: '824234977', url: 'https://strava-embeds.com/activity/824234977' }, gpx: 'gpx/vuelta-ciclistica-manana.gpx',
    origin: 'Salida en bicicleta registrada en Strava. El trazado omite los primeros y últimos 300 m.',
  },
  {
    id: 'strava-612037419', name: 'Vuelta matutina', mode: 'Ciclismo',
    km: '16,0', gain: 546, time: '1 h 58 min',
    source: { provider: 'Strava', author: 'Andres Sandoval', ref: '612037419', url: 'https://www.strava.com/activities/612037419' },
    embed: { kind: 'strava', id: '612037419', url: 'https://strava-embeds.com/activity/612037419' }, gpx: 'gpx/vuelta-matutina.gpx',
    origin: 'Salida en bicicleta registrada en Strava. El trazado omite los primeros y últimos 300 m.',
  },
  {
    id: 'strava-771473394', name: 'Monte redondo, pueblo viejo, Amezquitas, el alto', mode: 'Ciclismo',
    km: '23,0', gain: 1034, time: '2 h 37 min',
    source: { provider: 'Strava', author: 'Andres Sandoval', ref: '771473394', url: 'https://www.strava.com/activities/771473394' },
    embed: { kind: 'strava', id: '771473394', url: 'https://strava-embeds.com/activity/771473394' }, gpx: 'gpx/monte-redondo-pueblo-viejo.gpx',
    origin: 'Salida en bicicleta registrada en Strava. El trazado omite los primeros y últimos 300 m.',
  },
];

export const COMMUNITY_TRACKS = [
  {
    id: 'wikiloc-chontales-ocusa', name: 'Sotaquirá – Cascada de Chontales – Ocusá', mode: 'Senderismo', shape: 'Circular',
    km: '20,09', gain: 760, time: null,
    source: { provider: 'Wikiloc', author: 'Alexander Haller', ref: '245233166', url: 'https://es.wikiloc.com/rutas-senderismo/sotaquira-cascada-de-chontales-ocusa-245233166' },
    embed: { kind: 'wikiloc', id: '245233166' }, gpx: 'gpx/chontales-ocusa.gpx', accessConfirmed: false,
    origin: 'Recorrido publicado por la comunidad en Wikiloc.',
  },
  {
    id: 'wikiloc-ecce-homo', name: 'Cerro Ecce Homo o Siome, desde el bus', mode: 'Senderismo', shape: 'Solo ida',
    km: '1,7', gain: 271, time: null,
    source: { provider: 'Wikiloc', author: 'Jolelace', ref: '166365605', url: 'https://es.wikiloc.com/rutas-senderismo/cerro-eccehommo-o-siome-166365605' },
    embed: { kind: 'wikiloc', id: '166365605' }, gpx: 'gpx/ecce-homo-siome.gpx', accessConfirmed: false,
    origin: 'Recorrido publicado por la comunidad en Wikiloc.',
  },
  {
    id: 'wikiloc-duitama-siome', name: 'Duitama – Sotaquirá – Siome', mode: 'Ciclomontañismo', shape: 'Ida y vuelta',
    km: '86,94', gain: 1433, time: null, level: 'Muy difícil (según la fuente)', start: 'Duitama',
    source: { provider: 'Wikiloc', author: 'victor Saenz', ref: '52251025', url: 'https://es.wikiloc.com/rutas-mountain-bike/siome-sotaquira-52251025' },
    embed: { kind: 'wikiloc', id: '52251025' }, gpx: 'gpx/duitama-sotaquira-siome.gpx', accessConfirmed: false,
    origin: 'Recorrido publicado por la comunidad en Wikiloc. Parte de Duitama.',
  },
];

export const TRACKS = [...STRAVA_TRACKS, ...COMMUNITY_TRACKS];

// `km` va como texto con los decimales que muestra la fuente ('16,0', '20,09'); `gain` en metros enteros.
export const fmtKm = (t) => `${t.km} km`;
export const fmtGain = (t) => `${t.gain.toLocaleString('es-CO')} m`;
export const fmtTime = (t) => t.time || 'Por confirmar';
export const kmNumber = (t) => parseFloat(String(t.km).replace(/\./g, '').replace(',', '.'));
// «Wikiloc · Alexander Haller» / «Strava · 824234977»
export const fmtSource = (t) => [t.source.provider, t.source.author || t.source.ref].filter(Boolean).join(' · ');

// Puntos del mapa de Sotaquirá (coordenadas reales WGS84: latitud, longitud).
// Solo se publican puntos con coordenadas verificadas. Los tres primeros los entregó la Alcaldía
// (Esteban, 2026-12-15). Para añadir un lugar: { id, name, lat, lng, category }.
// Campos opcionales de la ficha breve del mapa (se omiten si faltan; nada se inventa):
//   address: dirección verificada · photo: { src, alt } foto real y autorizada · ficha: id de la ficha del portal.
// Naturaleza, Gastronomía y Alojamientos aún no tienen coordenadas verificadas: ver PENDING_CATEGORIES.
export const MAP_CENTER = { lat: 5.76549, lng: -73.24783 }; // Plaza Principal

export const PLACES = [
  { id: 1, name: 'Plaza Principal', lat: 5.76549, lng: -73.24783, category: 'Patrimonio' },
  { id: 2, name: 'Parroquia Nuestra Señora del Rosario', short: 'Parroquia', lat: 5.76578, lng: -73.24833, category: 'Patrimonio' },
  { id: 3, name: 'Corceles de la Libertad', lat: 5.76545, lng: -73.24791, category: 'Patrimonio' },
];

// Categorías que tendrán pines cuando haya coordenadas verificadas de lugares concretos.
export const PENDING_CATEGORIES = ['Naturaleza', 'Gastronomía', 'Alojamientos'];

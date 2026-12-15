import { asset } from '@/lib/asset';

/**
 * Galería de la ficha de un establecimiento.
 * Las fotos viven en public/img/fichas/<id>/ (01.webp, 01-mini.webp, 02.webp…): son archivos sueltos,
 * así que el navegador solo las descarga cuando se abre la ficha (no pesan en la carga inicial del portal).
 * Se generan con scripts/fichas-imagenes.py a partir de las fotos del documento SITUR.
 *
 * @param id     carpeta del establecimiento
 * @param fotos  [{ alt, kind?: 'lugar' | 'plato', position? }] en el orden de la galería (la primera es la principal)
 */
export const gallery = (id, fotos) => fotos.map((f, i) => {
  const n = String(i + 1).padStart(2, '0');
  return { kind: 'lugar', ...f, src: asset(`img/fichas/${id}/${n}.webp`), thumb: asset(`img/fichas/${id}/${n}-mini.webp`) };
});

/** Teléfono colombiano para enlaces tel: (solo dígitos, con indicativo). */
export const telHref = (phone) => `tel:+57${String(phone).replace(/\D/g, '')}`;
/** «310 273 1813» */
export const formatPhone = (phone) => String(phone).replace(/\D/g, '').replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');

/** Coordenadas verificadas de la Plaza Principal (las mismas del mapa de Rutas). */
export const PLAZA = { lat: 5.76549, lng: -73.24783 };

/** Búsqueda del lugar en Google Maps por nombre (no supone coordenadas que no tenemos). */
export const mapsSearchHref = (name) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, Sotaquirá, Boyacá`)}`;
/** Trayecto desde la Plaza Principal hasta unas coordenadas verificadas. */
export const mapsDirectionsHref = ({ lat, lng }) => `https://www.google.com/maps/dir/?api=1&origin=${PLAZA.lat},${PLAZA.lng}&destination=${lat},${lng}`;

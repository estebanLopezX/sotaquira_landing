import { asset } from '@/lib/asset';

/**
 * FOTOS DE PRUEBA (Unsplash, licencia libre). NO son fotos de Sotaquirá ni de los establecimientos:
 * sirven solo para ver cómo luce el portal con fotos en alta resolución. Los textos y datos siguen siendo los reales.
 *
 * - Fuente, autor y licencia de cada foto: FOTOS-PRUEBA.md y scripts/fotos-prueba.json.
 * - Para volver a las fotos reales: compile con VITE_FOTOS_PRUEBA=no (p. ej. `VITE_FOTOS_PRUEBA=no npm run build`)
 *   o ponga FOTOS_PRUEBA en false. Los datos reales no se tocaron: cada data.js aplica estas fotos encima.
 * - Archivos: public/img/prueba/<nombre>-{480,960,1600,2400}.webp (scripts/fotos-prueba.py).
 */
export const FOTOS_PRUEBA = import.meta.env.VITE_FOTOS_PRUEBA !== 'no';

const ANCHOS = [960, 1600, 2400];
const MARCA = /\/img\/prueba\/([\w-]+)-1600\.webp$/;

/** URL principal (1600 px) de una foto de prueba. */
export const fp = (nombre) => asset(`img/prueba/${nombre}-1600.webp`);
/** Miniatura (480 px). */
export const fpMini = (nombre) => asset(`img/prueba/${nombre}-480.webp`);

/**
 * srcset para una URL: solo las fotos de prueba tienen varios tamaños; para cualquier otra devuelve undefined
 * (el <img> se queda con su src de siempre).
 */
export const srcSetDe = (src) => {
  const m = typeof src === 'string' && src.match(MARCA);
  if (!m) return undefined;
  return ANCHOS.map((w) => `${asset(`img/prueba/${m[1]}-${w}.webp`)} ${w}w`).join(', ');
};

/** Atributos responsivos para un <img>: {...imgResp(src, sizes)}. */
export const imgResp = (src, sizes = '100vw') => {
  const srcSet = srcSetDe(src);
  return srcSet ? { srcSet, sizes } : {};
};

/** Galería de ficha con fotos de prueba: [[nombre, alt, kind?], …]. */
export const galeriaPrueba = (lista) => lista.map(([nombre, alt, kind = 'lugar']) => ({ src: fp(nombre), thumb: fpMini(nombre), alt, kind }));

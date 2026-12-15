/**
 * AGENDA ANUAL (datos editables). La línea de tiempo siempre muestra los doce meses, de enero a diciembre.
 *
 * - Para publicar un evento, agréguelo en AGENDA con la clave del mes (en minúsculas, sin tildes).
 *   Meses sin entrada muestran «Agenda por publicar». Si falta `date`, se muestra «Fecha por confirmar».
 * - `photos`: la primera es el fondo; el resto aparece en las miniaturas junto al caballo.
 *   `src` acepta rutas de /public/img o URLs externas.
 * - `href: null` muestra la etiqueta "Próximamente" en lugar del botón.
 * - No se inventan actividades ni fechas.
 * - CONTENIDO DE EJEMPLO: toda la agenda es de ejemplo hasta que la Alcaldía confirme la programación.
 * - `href`: mientras no existan páginas de detalle, los botones apuntan a esta misma sección.
 */
import { asset } from '@/lib/asset';
import { MONTH_COUNT } from './layout';
import { FOTOS_PRUEBA, fp } from '@/lib/fotosPrueba';

// Con FOTOS_PRUEBA activas, cada foto se cambia por su equivalente de prueba en alta resolución (ver lib/fotosPrueba.js).
const P = (src, alt, position = '50% 50%') => (FOTOS_PRUEBA
  ? { src: fp(`ev-${src}`), alt, position: '50% 50%' }
  : { src: asset(`img/eventos/${src}.webp`), alt, position });

export const NO_AGENDA = 'Agenda por publicar';
export const NO_DATE = 'Fecha por confirmar';

const MONTHS = [
  ['enero', 'Enero', 'Ene'], ['febrero', 'Febrero', 'Feb'], ['marzo', 'Marzo', 'Mar'], ['abril', 'Abril', 'Abr'],
  ['mayo', 'Mayo', 'May'], ['junio', 'Junio', 'Jun'], ['julio', 'Julio', 'Jul'], ['agosto', 'Agosto', 'Ago'],
  ['septiembre', 'Septiembre', 'Sep'], ['octubre', 'Octubre', 'Oct'], ['noviembre', 'Noviembre', 'Nov'], ['diciembre', 'Diciembre', 'Dic'],
];

/** Eventos registrados (los mismos y con las mismas fechas que la versión anterior). */
const AGENDA = {
  junio: {
    name: 'Fiesta Patronal de Sotaquirá', date: '15 – 18 de junio',
    description: 'Tradición, cultura y devoción en honor a la Virgen del Rosario.', href: '#eventos',
    photos: [P('torrentismo', 'Torrentismo'), P('iglesia', 'Templo principal'), P('danzantes', 'Trajes tradicionales', '70% 50%'), P('danza-plaza', 'Danza en la plaza', '50% 60%')],
  },
  agosto: {
    name: 'Festival de la Cultura Campesina', date: null,
    description: 'Un encuentro para celebrar la cultura campesina de Sotaquirá.', href: '#eventos',
    photos: [P('colinas-atardecer', 'Colinas al atardecer', '50% 55%'), P('montanas', 'Montañas de Sotaquirá', '50% 40%'), P('danzantes', 'Trajes tradicionales', '70% 50%'),
      ...(FOTOS_PRUEBA ? [P('musicos', 'Músicos de festival')] : [])],
  },
};

/** Paisajes del municipio para los meses sin programación (el fondo cambia de un mes al siguiente). */
const LANDSCAPES = {
  enero: [P('montanas', 'Montañas de Sotaquirá', '50% 40%'), P('cielo', 'Cielos de Boyacá', '50% 60%'), P('estatua', 'Monumento de la plaza')],
  febrero: [P('colinas-atardecer', 'Colinas al atardecer', '50% 55%'), P('cielo', 'Cielos de Boyacá', '50% 60%'), P('iglesia', 'Templo principal')],
  marzo: [P('iglesia-sol', 'Iglesia de Sotaquirá al atardecer', '60% 50%'), P('iglesia', 'Templo principal'), P('estatua', 'Monumento de la plaza')],
  abril: [P('montanas', 'Montañas de Sotaquirá', '50% 40%'), P('colinas-atardecer', 'Colinas al atardecer', '50% 55%'), P('estatua', 'Monumento de la plaza')],
  mayo: [P('iglesia', 'Templo principal', '50% 45%'), P('cielo', 'Cielos de Boyacá', '50% 60%'), P('montanas', 'Montañas de Sotaquirá', '50% 40%')],
  julio: [P('cielo', 'Cielos de Boyacá', '50% 60%'), P('montanas', 'Montañas de Sotaquirá', '50% 40%'), P('colinas-atardecer', 'Colinas al atardecer', '50% 55%')],
  septiembre: [P('estatua', 'Monumento de la plaza'), P('iglesia-sol', 'Iglesia al atardecer', '60% 50%'), P('cielo', 'Cielos de Boyacá', '50% 60%')],
  octubre: [P('iglesia', 'Templo y plaza', '50% 45%'), P('colinas-atardecer', 'Colinas al atardecer', '50% 55%'), P('estatua', 'Monumento de la plaza')],
  noviembre: [P('colinas-atardecer', 'Colinas al atardecer', '50% 55%'), P('montanas', 'Montañas de Sotaquirá', '50% 40%'), P('iglesia-sol', 'Iglesia al atardecer', '60% 50%')],
  diciembre: [P('iglesia-sol', 'Iglesia al atardecer', '60% 50%'), P('cielo', 'Cielos de Boyacá', '50% 60%'), P('iglesia', 'Templo y plaza', '50% 45%')],
};

export const EVENTS = MONTHS.map(([id, month, short]) => {
  const e = AGENDA[id];
  if (e) return { id, month, short, registered: true, name: e.name, dateLabel: e.date || NO_DATE, description: e.description, href: e.href, photos: e.photos };
  return {
    id, month, short, registered: false, name: NO_AGENDA, dateLabel: null,
    description: 'La programación cultural de este mes se publicará próximamente.', href: null, photos: LANDSCAPES[id],
  };
});

if (EVENTS.length !== MONTH_COUNT) throw new Error('La agenda debe tener doce meses.');

/** Índice del siguiente mes con un evento registrado después de `i` (salta los meses vacíos), o -1. */
export const nextRegistered = (i) => EVENTS.findIndex((e, j) => j > i && e.registered);

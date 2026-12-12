/**
 * EVENTOS (datos editables). Se pueden añadir o quitar eventos libremente:
 * la línea de tiempo, el scroll y el "Próximo evento" se recalculan solos.
 *
 * - Ordene los eventos cronológicamente dentro del arreglo.
 * - `photos`: la primera es el fondo; el resto aparece en las miniaturas junto al caballo.
 *   `src` acepta rutas de /public/img o URLs externas.
 * - `href: null` muestra la etiqueta "Próximamente" en lugar del botón.
 * - No se inventan fechas: use "Fecha por confirmar" si no existe una oficial.
 * - CONTENIDO DE EJEMPLO: las agendas de enero, marzo y diciembre y la descripción de agosto son marcadores.
 * - `href`: mientras no existan páginas de detalle, los botones apuntan a esta misma sección.
 */
import { asset } from '@/lib/asset';

const P = (src, alt, position = '50% 50%') => ({ src: asset(`img/eventos/${src}.webp`), alt, position });

export const EVENTS = [
  {
    id: 'enero', month: 'Enero', name: 'Agenda de enero', dateLabel: 'Fecha por confirmar',
    description: 'La programación cultural de este mes se publicará próximamente.', href: null,
    photos: [P('montanas', 'Montañas de Sotaquirá', '50% 40%'), P('cielo', 'Cielos de Boyacá', '50% 60%'), P('estatua', 'Monumento de la plaza')],
  },
  {
    id: 'marzo', month: 'Marzo', name: 'Agenda de marzo', dateLabel: 'Fecha por confirmar',
    description: 'La programación cultural de este mes se publicará próximamente.', href: null,
    photos: [P('iglesia-sol', 'Iglesia de Sotaquirá al atardecer', '60% 50%'), P('iglesia', 'Templo principal'), P('estatua', 'Monumento de la plaza')],
  },
  {
    id: 'junio', month: 'Junio', name: 'Fiesta Patronal de Sotaquirá', dateLabel: '15 – 18 de junio',
    description: 'Tradición, cultura y devoción en honor a la Virgen del Rosario.', href: '#eventos',
    photos: [P('torrentismo', 'Torrentismo'), P('iglesia', 'Templo principal'), P('danzantes', 'Trajes tradicionales', '70% 50%'), P('danza-plaza', 'Danza en la plaza', '50% 60%')],
  },
  {
    id: 'agosto', month: 'Agosto', name: 'Festival de la Cultura Campesina', dateLabel: 'Fecha por confirmar',
    description: 'Un encuentro para celebrar la cultura campesina de Sotaquirá.', href: '#eventos',
    photos: [P('colinas-atardecer', 'Colinas al atardecer', '50% 55%'), P('montanas', 'Montañas de Sotaquirá', '50% 40%'), P('danzantes', 'Trajes tradicionales', '70% 50%')],
  },
  {
    id: 'diciembre', month: 'Diciembre', name: 'Agenda de diciembre', dateLabel: 'Fecha por confirmar',
    description: 'La programación cultural de este mes se publicará próximamente.', href: null,
    photos: [P('iglesia-sol', 'Iglesia al atardecer', '60% 50%'), P('cielo', 'Cielos de Boyacá', '50% 60%'), P('iglesia', 'Templo y plaza', '50% 45%')],
  },
];

/** Evento con el que arranca la página (como en el mockup). Los anteriores quedan accesibles desde la línea de tiempo. */
export const START_EVENT_ID = 'junio';
/** Destino del botón de la tarjeta cuando ya no hay "próximo evento". */
export const ALL_EVENTS_HREF = '#eventos';

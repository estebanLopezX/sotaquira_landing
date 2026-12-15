/*
 * RESTAURANTES (datos editables). Agregar o quitar objetos basta: el recorrido se alarga o se acorta solo.
 *
 * Los seis lugares, sus descripciones y sus fotos vienen del documento «SITUR Sotaquirá turística y cultural»
 * (fotos de los propios establecimientos). Las fotos se escalaron x4 con Real-ESRGAN y se retocaron levemente
 * (ver scripts/gastronomia-imagenes.py).
 * El documento no trae horarios, precios ni direcciones exactas: `hours: null` muestra «Horario por confirmar»
 * y `price: null` muestra «Precios por confirmar». Cuando haya datos reales, escríbalos aquí
 * (`price`: 1 económico, 2 moderado, 3 especial).
 * `short`: nombre corto para el título grande y las miniaturas; `kind`: tipo de establecimiento.
 * `featured: true`: aparece en el recorrido (máximo cuatro). Todos aparecen en «Ver todos los lugares para comer».
 */
import fondoNaty from './assets/fondo-naty.webp';
import fondoColonial from './assets/fondo-colonial.webp';
import fondoCasa from './assets/fondo-casa.webp';
import fondoViviana from './assets/fondo-viviana.webp';
import fondoPaulina from './assets/fondo-paulina.webp';
import fondoOrigen from './assets/fondo-origen.webp';
import fotoNaty from './assets/foto-naty.webp';
import fotoColonial from './assets/foto-colonial.webp';
import fotoCasa from './assets/foto-casa.webp';
import fotoViviana from './assets/foto-viviana.webp';
import fotoPaulina from './assets/foto-paulina.webp';
import fotoOrigen from './assets/foto-origen.webp';
import { gallery } from '@/components/place/placeLinks';

/**
 * FICHA DE DETALLE de cada restaurante («Ver restaurante» o una tarjeta de «Ver todos»).
 * - `tryList`: qué probar, tal como lo nombra la guía SITUR. `extras`: otros servicios que menciona la guía.
 * - `gallery`: fotos del lugar y de sus platos en la guía SITUR (public/img/fichas/<id>/, ver scripts/fichas-imagenes.py);
 *   `kind: 'plato'` marca las fotos de comida. Si la guía no trae fotos de platos, `dishPhotosNote` lo dice en la ficha.
 * - `phone`, `coords`: solo datos verificados (ver la ficha de alojamientos).
 */
const FICHAS = {
  naty: {
    tryList: ['Indios sotaquireños, receta ancestral con la que han representado a Sotaquirá en festivales gastronómicos'],
    extras: ['Guianza turística', 'Cabalgatas ecológicas', 'Apiturismo', 'Productos de consumo local'],
    gallery: [
      ...gallery('naty', [
        { alt: 'Fachada del Restaurante Naty junto a la iglesia, en la plaza' },
        { alt: 'Salón interior del Restaurante Naty con mesas de madera' },
      ]),
      { src: fotoNaty, thumb: fotoNaty, alt: 'Indios sotaquireños: envueltos en hoja con papa y presa, servidos en plato', kind: 'plato' },
    ],
  },
  colonial: {
    tryList: ['Trucha arcoíris en varias preparaciones', 'Trucha almendrada', 'Trucha con salsa de arándanos'],
    gallery: gallery('colonial', [
      { alt: 'Entrada del Restaurante El Parque Colonial con su aviso' },
      { alt: 'Salón del restaurante con manteles blancos y verdes' },
      { alt: 'Trucha rellena con verduras', kind: 'plato' },
      { alt: 'Trucha gratinada con papas fritas y plátano', kind: 'plato' },
    ]),
  },
  casa: {
    tryList: ['Gastronomía típica sotaquireña, con sabor casero'],
    extras: ['Espacios para eventos especiales', 'Cumpleaños', 'Cenas navideñas', 'Encuentros en familia'],
    gallery: gallery('casa', [
      { alt: 'Fachada del Restaurante Como en Casa en una calle del pueblo' },
      { alt: 'Patio cubierto con mesas largas de madera decoradas para una celebración' },
      { alt: 'Plato casero servido en un rincón con plantas', kind: 'plato' },
      { alt: 'Aviso colgante del Restaurante Como en Casa' },
    ]),
  },
  viviana: {
    tryList: ['Trucha arcoíris en todas sus presentaciones'],
    extras: ['Espacios naturales', 'Animales de granja', 'Caminatas al aire libre con amigos y familia'],
    dishPhotosNote: 'La guía SITUR solo trae fotos del lugar; las fotos de la trucha y otros platos están por conseguir.',
    gallery: gallery('viviana', [
      { alt: 'Letrero de madera pintado del Restaurante Campestre Villa Viviana' },
      { alt: 'Jardín del restaurante con mesas de mantel a cuadros' },
      { alt: 'Salón campestre con techo de madera y mesas de mantel a cuadros' },
      { alt: 'Terraza de madera con mesas y vista al campo' },
    ]),
  },
  paulina: {
    tryList: ['Cocina tradicional, en el restaurante más antiguo de Sotaquirá según la guía SITUR'],
    dishPhotosNote: 'La guía SITUR solo trae fotos del lugar; las de sus platos están por conseguir.',
    gallery: gallery('paulina', [
      { alt: 'Entrada del Restaurante Doña Paulina con su arco de ladrillo' },
      { alt: 'Salón del restaurante con mesas de mantel a cuadros' },
    ]),
  },
  origen: {
    tryList: ['Queso Paipa', 'Quesos y derivados lácteos de Sotaquirá y Boyacá'],
    extras: ['Experiencias gastronómicas y culturales'],
    gallery: gallery('origen', [
      { alt: 'Edificio de madera del Parador Turístico Sabor de Origen' },
      { alt: 'Aviso en forma de queso Paipa frente al parador' },
      { alt: 'Tienda del parador con dulces y productos regionales' },
      { alt: 'Quesos Paipa con su etiqueta', kind: 'plato' },
    ]),
  },
};

export const RESTAURANTS = [
  {
    id: 'naty', featured: true,
    short: 'Naty', kind: 'Restaurante',
    name: 'Restaurante Naty',
    category: 'Cocina tradicional',
    dish: 'Indios sotaquireños',
    description: 'Embajadores de la gastronomía del municipio: sus «indios sotaquireños» han representado a Sotaquirá en festivales gastronómicos. También ofrecen guianza turística, cabalgatas ecológicas, apiturismo y productos locales.',
    sector: 'Sotaquirá', hours: null, price: null,
    background: fondoNaty, photo: fotoNaty, photoAlt: 'Indios sotaquireños: envueltos en hoja con papa y presa, servidos en plato',
  },
  {
    id: 'colonial', featured: true,
    short: 'El Parque Colonial', kind: 'Restaurante',
    name: 'Restaurante El Parque Colonial',
    category: 'Trucha arcoíris',
    dish: 'Trucha almendrada',
    description: 'Un lugar emblemático de Sotaquirá. Su especialidad es la trucha arcoíris en varias preparaciones, como la trucha almendrada y la trucha con salsa de arándanos.',
    sector: 'Sotaquirá', hours: null, price: null,
    background: fondoColonial, photo: fotoColonial, photoAlt: 'Trucha rellena servida con verduras',
  },
  {
    id: 'casa', featured: true,
    short: 'Como en Casa', kind: 'Restaurante',
    name: 'Restaurante Como en Casa',
    category: 'Cocina típica sotaquireña',
    dish: 'Comida casera boyacense',
    description: 'Celebra la gastronomía tradicional del municipio con sabor casero. Abre sus espacios para cumpleaños, cenas navideñas y encuentros en familia.',
    sector: 'Sotaquirá', hours: null, price: null,
    background: fondoCasa, photo: fotoCasa, photoAlt: 'Plato de comida casera sobre una mesa de madera',
  },
  {
    id: 'viviana', featured: true,
    short: 'Villa Viviana', kind: 'Restaurante campestre',
    name: 'Restaurante Campestre Villa Viviana',
    category: 'Granja y naturaleza',
    dish: 'Trucha arcoíris',
    description: 'Espacios naturales, animales de granja y trucha arcoíris en todas sus presentaciones. Atiende fines de semana y eventos especiales, a 3 km de la Cascada Chontales.',
    sector: 'A 3 km de la Cascada Chontales', hours: 'Fines de semana y eventos especiales', price: null,
    background: fondoViviana, photo: fotoViviana, photoAlt: 'Letrero de madera del restaurante Villa Viviana en el jardín',
  },
  {
    id: 'paulina',
    short: 'Doña Paulina', kind: 'Restaurante',
    name: 'Restaurante Doña Paulina',
    category: 'Tradición de décadas',
    dish: 'Cocina tradicional',
    description: 'Más que un restaurante, un legado: durante décadas ha sido punto de encuentro de familias y visitantes que buscan buena comida en un ambiente cálido.',
    sector: 'Sotaquirá', hours: null, price: null,
    background: fondoPaulina, photo: fotoPaulina, photoAlt: 'Entrada del restaurante Doña Paulina con su arco de ladrillo',
  },
  {
    id: 'origen',
    short: 'Sabor de Origen', kind: 'Parador turístico',
    name: 'Parador Turístico Sabor de Origen',
    category: 'Quesos y lácteos',
    dish: 'Queso Paipa',
    description: 'Experiencias gastronómicas y culturales que rescatan los saberes de Sotaquirá y Boyacá, en especial los quesos y derivados lácteos.',
    sector: 'Sotaquirá', hours: null, price: null,
    background: fondoOrigen, photo: fotoOrigen, photoAlt: 'Quesos Paipa apilados con su etiqueta',
  },
].map((r) => ({ ...r, ...FICHAS[r.id] }));

/** Lugares del recorrido (carrusel): los marcados como destacados, hasta cuatro. */
export const FEATURED = RESTAURANTS.filter((r) => r.featured).slice(0, 4);
/** Tramo de scroll por restaurante y alto de la sección (lo usa config/sections.js para reservar su espacio).
 *  Igual que Dónde dormir: el mismo carrusel en anillo. */
export const GASTRO_STEP_SVH = 45;
export const GASTRO_RESERVE = `${100 + FEATURED.length * GASTRO_STEP_SVH}svh`;

export const PRICE_LABEL = ['Precios por confirmar', 'Económico', 'Moderado', 'Especial'];

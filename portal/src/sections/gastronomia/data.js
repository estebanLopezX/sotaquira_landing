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
];

/** Lugares del recorrido (carrusel): los marcados como destacados, hasta cuatro. */
export const FEATURED = RESTAURANTS.filter((r) => r.featured).slice(0, 4);
/** Tramo de scroll por restaurante y alto de la sección (lo usa config/sections.js para reservar su espacio).
 *  Igual que Dónde dormir: el mismo carrusel en anillo. */
export const GASTRO_STEP_SVH = 45;
export const GASTRO_RESERVE = `${100 + FEATURED.length * GASTRO_STEP_SVH}svh`;

export const PRICE_LABEL = ['Precios por confirmar', 'Económico', 'Moderado', 'Especial'];

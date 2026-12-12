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
 * `tip`: consejo del caballo; solo repite lo que dice el documento sobre cada lugar.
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
    id: 'naty',
    short: 'Naty', kind: 'Restaurante',
    name: 'Restaurante Naty',
    category: 'Cocina tradicional',
    dish: 'Indios sotaquireños',
    description: 'Embajadores de la gastronomía del municipio: sus «indios sotaquireños» han representado a Sotaquirá en festivales gastronómicos. También ofrecen guianza turística, cabalgatas ecológicas, apiturismo y productos locales.',
    sector: 'Sotaquirá', hours: null, price: null,
    tip: 'Pide los indios sotaquireños: un plato declarado patrimonio cultural del municipio.',
    background: fondoNaty, photo: fotoNaty, photoAlt: 'Indios sotaquireños: envueltos en hoja con papa y presa, servidos en plato',
  },
  {
    id: 'colonial',
    short: 'El Parque Colonial', kind: 'Restaurante',
    name: 'Restaurante El Parque Colonial',
    category: 'Trucha arcoíris',
    dish: 'Trucha almendrada',
    description: 'Un lugar emblemático de Sotaquirá. Su especialidad es la trucha arcoíris en varias preparaciones, como la trucha almendrada y la trucha con salsa de arándanos.',
    sector: 'Sotaquirá', hours: null, price: null,
    tip: 'Si te gusta probar cosas nuevas, la trucha con salsa de arándanos es la de la casa.',
    background: fondoColonial, photo: fotoColonial, photoAlt: 'Trucha rellena servida con verduras',
  },
  {
    id: 'casa',
    short: 'Como en Casa', kind: 'Restaurante',
    name: 'Restaurante Como en Casa',
    category: 'Cocina típica sotaquireña',
    dish: 'Comida casera boyacense',
    description: 'Celebra la gastronomía tradicional del municipio con sabor casero. Abre sus espacios para cumpleaños, cenas navideñas y encuentros en familia.',
    sector: 'Sotaquirá', hours: null, price: null,
    tip: '¿Celebras algo? Aquí reservan espacios para eventos y reuniones familiares.',
    background: fondoCasa, photo: fotoCasa, photoAlt: 'Plato de comida casera sobre una mesa de madera',
  },
  {
    id: 'viviana',
    short: 'Villa Viviana', kind: 'Restaurante campestre',
    name: 'Restaurante Campestre Villa Viviana',
    category: 'Granja y naturaleza',
    dish: 'Trucha arcoíris',
    description: 'Espacios naturales, animales de granja y trucha arcoíris en todas sus presentaciones. Atiende fines de semana y eventos especiales, a 3 km de la Cascada Chontales.',
    sector: 'A 3 km de la Cascada Chontales', hours: 'Fines de semana y eventos especiales', price: null,
    tip: 'Combínalo con la caminata a la Cascada Chontales: queda a solo 3 km.',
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
    tip: 'Es el restaurante más antiguo del pueblo. Pregunta por su historia.',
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
    tip: 'Para llevar de recuerdo: quesos y derivados lácteos de la región.',
    background: fondoOrigen, photo: fotoOrigen, photoAlt: 'Quesos Paipa apilados con su etiqueta',
  },
];

export const PRICE_LABEL = ['Precios por confirmar', 'Económico', 'Moderado', 'Especial'];

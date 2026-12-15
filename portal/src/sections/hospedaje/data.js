import { asset } from '@/lib/asset';
import { gallery } from '@/components/place/placeLinks';
import { FOTOS_PRUEBA, fp, galeriaPrueba } from '@/lib/fotosPrueba';

/**
 * ALOJAMIENTOS (datos editables). Agregue o quite objetos libremente: el carrusel,
 * el scroll, el riel lateral y el fondo de la sección se recalculan solos.
 *
 * Los seis establecimientos, sus descripciones y sus fotos vienen del documento
 * «SITUR Sotaquirá turística y cultural» (fotos de los propios establecimientos).
 * Las fotos se escalaron x4 con Real-ESRGAN y se retocaron levemente (ver scripts/hospedaje-imagenes.py).
 * El documento no trae tarifas: `price: null` muestra «Tarifa por confirmar». Cuando haya un precio real,
 * escríbalo en pesos (p. ej. 120000).
 * Los servicios salen solo de la descripción o de lo que se ve en las fotos (ver amenities.jsx).
 * `featured: true`: aparece en el carrusel (máximo cuatro). Todos aparecen en «Ver todos los alojamientos».
 *
 * `image`: foto de la tarjeta. `backdrop`: foto grande del fondo de la sección (si falta, se usa `image`).
 * `position` / `backdropPosition`: encuadre (object-position) de cada una.
 */
/**
 * FICHA DE DETALLE de cada alojamiento («Conocer alojamiento» o una tarjeta de «Ver todos»).
 * - `description`: texto de la guía SITUR (corregido solo en ortografía).
 * - `gallery`: fotos del establecimiento en la guía SITUR (public/img/fichas/<id>/, ver scripts/fichas-imagenes.py).
 * - `phone` / `contactName`: solo si la guía los trae. `booking`: URL de un canal de reserva VERIFICADO
 *   (muestra «Reservar»); sin él, con teléfono se muestra «Consultar disponibilidad».
 * - `coords`: { lat, lng } verificadas en sitio; con ellas la ficha carga el mapa y el trayecto desde la plaza.
 *   Mientras falten, se muestra «Ubicación exacta por confirmar» y una búsqueda por nombre en Google Maps.
 */
const FICHAS = {
  hosteria: {
    description: 'La Hostería Sutaquirá combina servicio de restaurante y alojamiento: una opción cómoda para pasar la noche y explorar el encanto de Sotaquirá durante varios días. En sus instalaciones funciona Quesos Kilo Alimentos, empresa que se destaca en la región por su tradicional queso Paipa D.O. Es un lugar para eventos especiales, y sus instalaciones permiten ver el majestuoso valle de Sotaquirá.',
    gallery: gallery('hosteria', [
      { alt: 'Fachada blanca de la Hostería Sutaquirá con balcones de madera' },
      { alt: 'Salón de la hostería con mesas largas preparadas para un evento' },
      { alt: 'Quesos Paipa en maduración en los estantes de Quesos Kilo Alimentos' },
    ]),
  },
  sotairaes: {
    description: 'La Posada Rural Sotairaes, ubicada a pocas cuadras del parque principal del Poblado del Soberano, ofrece experiencias de alojamiento y descanso, paisajismo, masajes, jacuzzi y sauna, en conexión con la historia y la naturaleza de Sotaquirá. Su nombre, inspirado en los indígenas sotairaes, evoca una inmersión en las raíces del municipio.',
    gallery: gallery('sotairaes', [
      { alt: 'Fachada de la Posada Rural Sotairaes con balcón y flores' },
      { alt: 'Corredor de madera de la posada con vista a las montañas' },
    ]),
  },
  macani: {
    description: 'Macani Finca Eco-glam ofrece el Taller Gastronómico del Queso Paipa, una experiencia culinaria y cultural alrededor de un producto con Denominación de Origen. Sus espacios son de bioconstrucción y ofrecen talleres de permacultura, actividades al aire libre, yoga, ciclopaseos y guianza turística con alojamiento incluido. Su cocina tradicional también ofrece el taller del indio sotaquireño, que comparte las historias y el legado de la receta de los indígenas sotairaes y la cultura campesina.',
    phone: '3143860978',
    gallery: gallery('macani', [
      { alt: 'Vista aérea de Macani Finca Eco-glam con sus cabañas en la ladera' },
      { alt: 'Quesos Paipa servidos en una terraza con vista a las montañas' },
      { alt: 'Taller del queso Paipa: una participante corta queso en la cocina' },
      { alt: 'Huerta en espiral de permacultura vista desde arriba' },
      { alt: 'Taller de cocina tradicional con niños y delantales' },
      { alt: 'Cocinera de Macani con una bandeja de platos típicos' },
      { alt: 'Olla de cocina tradicional en el fogón' },
    ]),
  },
  'san-diego': {
    description: 'Villa San Diego ofrece una experiencia «todo en uno» en Sotaquirá, ideal para familias y grupos que buscan comodidad, recreación y un entorno natural. Combina servicios de alojamiento con una amplia variedad de instalaciones para el entretenimiento y el descanso.',
    gallery: gallery('san-diego', [
      { alt: 'Vista aérea de Villa San Diego con la casa, la cancha y el estanque' },
      { alt: 'Piscina de Villa San Diego con la casa al fondo' },
      { alt: 'Comedor con sillas rojas y una mesa servida' },
      { alt: 'Trucha frita con patacones y arroz', kind: 'plato' },
    ]),
  },
  hirlanda: {
    description: 'El Glamping Hirlanda ofrece una experiencia que combina el encanto de la naturaleza con el confort y el lujo: una invitación a conectar con el entorno en un solo lugar, con todas las comodidades.',
    gallery: gallery('hirlanda', [
      { alt: 'Domo del Glamping Hirlanda con una mesa en la terraza' },
      { alt: 'Jacuzzi bajo una carpa con luces y vista al campo' },
      { alt: 'Fogata frente a las carpas del glamping' },
      { alt: 'Prado del glamping con vista al valle' },
    ]),
  },
  'la-cabana': {
    description: 'Las cabañas de Finca La Cabaña están en medio de paisajes andinos, con vistas a valles y montañas, ideales para desconectarse y disfrutar de la paz del campo. Cuentan con áreas verdes privadas, zonas de BBQ, juegos de mesa y fogatas; el senderismo y el ciclomontañismo son algunas de las actividades que ofrece. La administradora, la señora Nelcy, recibe a los visitantes.',
    phone: '3102731813', contactName: 'Nelcy, administradora',
    gallery: gallery('la-cabana', [
      { alt: 'Cabaña de ladrillo con techo a dos aguas y cielo azul' },
      { alt: 'Altillo de madera de la cabaña con camas' },
      { alt: 'Kiosco con luces al atardecer' },
      { alt: 'Mesa al aire libre con vista a las montañas' },
    ]),
  },
};

/**
 * FOTOS DE PRUEBA (Unsplash; no son de los establecimientos). Se aplican encima de los datos reales
 * solo si FOTOS_PRUEBA está activo (ver lib/fotosPrueba.js). Fuentes y licencias: FOTOS-PRUEBA.md.
 */
const PRUEBA = {
  hosteria: { image: 'al-casa-portal', backdrop: 'al-calle-blanca', gallery: [
    ['al-casa-portal', 'Casa colonial blanca con corredor y macetas'], ['al-salon-madera', 'Salón con paredes de madera y mesas'], ['al-quesos-mesa', 'Quesos madurados sobre una mesa de madera'],
  ] },
  sotairaes: { image: 'al-puerta-madera', backdrop: 'al-quebrada', gallery: [
    ['al-puerta-madera', 'Fachada blanca con puerta y ventana de madera'], ['al-tina-madera', 'Tina caliente de madera en el jardín'], ['al-quebrada', 'Quebrada entre casas blancas con vista a la montaña'],
  ] },
  macani: { image: 'al-casa-ladera', backdrop: 'al-valle-niebla', gallery: [
    ['al-casa-ladera', 'Casa campesina en una ladera verde'], ['al-tabla-quesos', 'Tabla de quesos servida en una mesa'], ['al-quesos-pan', 'Quesos, pan y frutas', 'plato'],
    ['al-montanas-casas', 'Montañas verdes con casas dispersas'], ['al-hamaca', 'Hamaca junto a una ventana en una cabaña de madera'], ['al-cama-vista', 'Habitación en A con vista al campo'], ['al-cuarto-rustico', 'Cuarto rústico de madera'],
  ] },
  'san-diego': { image: 'al-piscina-aerea', backdrop: 'al-piscina-colinas', gallery: [
    ['al-piscina-colinas', 'Casa campestre con piscina entre colinas'], ['al-piscina-casa', 'Piscina frente a una casa antigua'], ['al-comedor', 'Comedor de madera con la mesa servida'], ['al-pescado-papas', 'Pescado al horno con papas y tomates', 'plato'],
  ] },
  hirlanda: { image: 'al-domo-bosque', backdrop: 'al-domo-ladera', gallery: [
    ['al-domo-ladera', 'Domo blanco en una ladera con vista a las montañas'], ['al-burbuja-jacuzzi', 'Habitación burbuja con jacuzzi en la terraza'], ['al-fogata', 'Fogata bajo las estrellas'], ['al-domo-cama', 'Cama dentro del domo con vista al paisaje'],
  ] },
  'la-cabana': { image: 'al-cabana-noche', backdrop: 'al-chimenea', gallery: [
    ['al-cabana-noche', 'Cabaña iluminada de noche entre pinos'], ['al-cabana-ventanal', 'Ventanal con vista a las cabañas al atardecer'], ['al-chimenea', 'Sala con chimenea y vigas de madera'], ['al-carpas-estrellas', 'Carpas bajo el cielo estrellado'],
  ] },
};
const conPrueba = (l) => {
  const p = FOTOS_PRUEBA && PRUEBA[l.id];
  if (!p) return l;
  return { ...l, image: fp(p.image), position: '50% 50%', backdrop: fp(p.backdrop), backdropPosition: '50% 50%', gallery: galeriaPrueba(p.gallery) };
};

export const LODGINGS = [
  { id: 'hosteria', featured: true, name: 'Hostería Sutaquirá', type: 'Hostería', location: 'Sotaquirá, Boyacá', price: null,
    summary: 'Restaurante con alojamiento y vista al valle de Sotaquirá; en sus instalaciones funciona Quesos Kilo Alimentos, productora de queso Paipa D.O.',
    amenities: ['restaurant', 'view', 'events', 'cheese'],
    image: asset('img/hospedaje/hosteria-sutaquira.webp'), position: '50% 40%',
    backdrop: asset('img/hospedaje/fondo-hosteria-sutaquira.webp'), backdropPosition: '50% 40%' },
  { id: 'sotairaes', featured: true, name: 'Posada Rural Sotairaes', type: 'Posada rural', location: 'A pocas cuadras del parque principal', price: null,
    summary: 'Alojamiento y descanso con masajes, jacuzzi y sauna. Su nombre recuerda a los indígenas sotairaes, raíz del municipio.',
    amenities: ['spa', 'view'],
    image: asset('img/hospedaje/posada-sotairaes.webp'), position: '50% 45%',
    backdrop: asset('img/hospedaje/fondo-posada-sotairaes.webp'), backdropPosition: '50% 50%' },
  { id: 'macani', featured: true, name: 'Macani Finca Eco-glam', type: 'Finca eco-glamping', location: 'Sotaquirá, Boyacá', price: null,
    summary: 'Bioconstrucción, talleres de permacultura y del queso Paipa D.O., yoga, ciclopaseos y guianza, con alojamiento incluido.',
    amenities: ['workshops', 'nature', 'cheese'],
    image: asset('img/hospedaje/macani-eco-glam.webp'), position: '50% 50%',
    backdrop: asset('img/hospedaje/fondo-macani-eco-glam.webp'), backdropPosition: '50% 50%' },
  { id: 'san-diego', featured: true, name: 'Villa San Diego', type: 'Villa campestre', location: 'Sotaquirá, Boyacá', price: null,
    summary: 'Una experiencia «todo en uno» para familias y grupos: alojamiento con instalaciones de recreación y descanso en un entorno natural.',
    amenities: ['pool', 'recreation', 'nature'],
    image: asset('img/hospedaje/villa-san-diego.webp'), position: '50% 50%',
    backdrop: asset('img/hospedaje/fondo-villa-san-diego.webp'), backdropPosition: '50% 50%' },
  { id: 'hirlanda', name: 'Glamping Hirlanda', type: 'Glamping', location: 'Sotaquirá, Boyacá', price: null,
    summary: 'El encanto de la naturaleza con el confort de un glamping: domos, jacuzzi y fogata en medio del campo.',
    amenities: ['spa', 'fire', 'nature'],
    image: asset('img/hospedaje/glamping-hirlanda.webp'), position: '50% 45%',
    backdrop: asset('img/hospedaje/fondo-glamping-hirlanda.webp'), backdropPosition: '50% 50%' },
  { id: 'la-cabana', name: 'Finca La Cabaña', type: 'Cabañas', location: 'Sotaquirá, Boyacá', price: null,
    summary: 'Cabañas entre paisajes andinos con áreas verdes privadas, zona de BBQ, fogatas y juegos de mesa; ideal para senderismo y ciclomontañismo.',
    amenities: ['fire', 'view', 'nature'],
    image: asset('img/hospedaje/finca-la-cabana.webp'), position: '50% 50%',
    backdrop: asset('img/hospedaje/fondo-finca-la-cabana.webp'), backdropPosition: '50% 50%' },
].map((l) => ({ href: '#dormir', backdrop: l.image, backdropPosition: l.position, ...l, ...FICHAS[l.id] })).map(conPrueba);

/** Alojamientos del carrusel: los destacados, hasta cuatro. */
export const FEATURED_LODGINGS = LODGINGS.filter((l) => l.featured).slice(0, 4);

/** Tramo de scroll por alojamiento y alto total de la sección (lo usa también config/sections.js). */
export const STAY_STEP_SVH = 45;
export const HOSPEDAJE_RESERVE = `${100 + FEATURED_LODGINGS.length * STAY_STEP_SVH}svh`;

export const formatCop = (n) => new Intl.NumberFormat('es-CO').format(n);
/** Texto corto de la tarifa: precio real si existe; si no, «Tarifa por confirmar». */
export const priceLabel = (l) => (l.price ? `desde ${formatCop(l.price)} pesos por noche` : 'tarifa por confirmar');

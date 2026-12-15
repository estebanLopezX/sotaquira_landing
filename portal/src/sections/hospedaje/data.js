import { asset } from '@/lib/asset';
import { reserveFor } from '@/components/carousel/layout';

/**
 * ALOJAMIENTOS (datos editables). Agregue o quite objetos libremente: el carrusel,
 * el scroll, las miniaturas y el fondo de la sección se recalculan solos.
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
].map((l) => ({ href: '#dormir', backdrop: l.image, backdropPosition: l.position, ...l }));

/** Alojamientos del carrusel: los destacados, hasta cuatro. */
export const FEATURED_LODGINGS = LODGINGS.filter((l) => l.featured).slice(0, 4);

/** Alto total de la sección (lo usa también config/sections.js): el mismo tramo por parada que Gastronomía. */
export const HOSPEDAJE_RESERVE = reserveFor(FEATURED_LODGINGS.length);

export const formatCop = (n) => new Intl.NumberFormat('es-CO').format(n);
/** Texto corto de la tarifa: precio real si existe; si no, «Tarifa por confirmar». */
export const priceLabel = (l) => (l.price ? `desde ${formatCop(l.price)} pesos por noche` : 'tarifa por confirmar');

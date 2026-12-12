import { asset } from '@/lib/asset';

/**
 * ALOJAMIENTOS (datos editables). Agregue o quite objetos libremente: el carrusel,
 * el scroll y el riel lateral se recalculan solos.
 *
 * TODOS SON CONTENIDO DE EJEMPLO. Los 4 primeros provienen del mockup; los marcados `sample: true` son DATOS DE EJEMPLO
 * (nombres, precios y servicios inventados para completar el carrusel): reemplácelos por los reales.
 * Servicios disponibles: wifi, parking, restaurant, pool, breakfast, pets (ver amenities.jsx).
 * `image` acepta rutas de /public/img o URLs externas.
 */
export const LODGINGS = [
  { id: 'esperanza', name: 'Hotel Campestre La Esperanza', type: 'Hotel', location: 'Sotaquirá, Boyacá', price: 120000,
    amenities: ['wifi', 'parking', 'restaurant', 'pool'], image: asset('img/hospedaje/aloj-1.webp'), position: '50% 60%', href: '#dormir' },
  { id: 'corceles', name: 'Posada Los Corceles', type: 'Posada', location: 'Sotaquirá, Boyacá', price: 90000,
    amenities: ['wifi', 'breakfast', 'parking', 'pets'], image: asset('img/hospedaje/aloj-2.webp'), position: '50% 50%', href: '#dormir' },
  { id: 'mirador', name: 'Finca El Mirador', type: 'Finca', location: 'Sotaquirá, Boyacá', price: 150000,
    amenities: ['wifi', 'restaurant', 'pool', 'parking'], image: asset('img/hospedaje/aloj-3.webp'), position: '50% 55%', href: '#dormir' },
  { id: 'descanso', name: 'Hostal El Descanso', type: 'Hostal', location: 'Sotaquirá, Boyacá', price: 70000,
    amenities: ['wifi', 'breakfast', 'parking'], image: asset('img/hospedaje/aloj-4.webp'), position: '50% 55%', href: '#dormir' },
  { id: 'valle', sample: true, name: 'Cabaña Vista al Valle', type: 'Cabaña', location: 'Sotaquirá, Boyacá', price: 110000,
    amenities: ['wifi', 'parking', 'pets'], image: asset('img/hospedaje/aloj-5.webp'), position: '50% 50%', href: '#dormir' },
  { id: 'paramo', sample: true, name: 'Refugio del Páramo', type: 'Refugio', location: 'Sotaquirá, Boyacá', price: 180000,
    amenities: ['wifi', 'restaurant', 'breakfast', 'parking'], image: asset('img/hospedaje/aloj-6.webp'), position: '50% 55%', href: '#dormir' },
  { id: 'pinos', sample: true, name: 'Casa Rural Los Pinos', type: 'Casa rural', location: 'Sotaquirá, Boyacá', price: 95000,
    amenities: ['wifi', 'parking', 'pets', 'breakfast'], image: asset('img/hospedaje/aloj-7.webp'), position: '50% 50%', href: '#dormir' },
  { id: 'atardecer', sample: true, name: 'Posada El Atardecer', type: 'Posada', location: 'Sotaquirá, Boyacá', price: 130000,
    amenities: ['wifi', 'restaurant', 'pool', 'breakfast'], image: asset('img/hospedaje/aloj-8.webp'), position: '50% 50%', href: '#dormir' },
];

export const formatCop = (n) => new Intl.NumberFormat('es-CO').format(n);

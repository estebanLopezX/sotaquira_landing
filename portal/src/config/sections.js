import { asset } from '@/lib/asset';
import { EVENTOS_RESERVE } from '@/sections/eventos/layout';
import { HOSPEDAJE_RESERVE, LODGINGS } from '@/sections/hospedaje/data';
import fotoColonial from '@/sections/gastronomia/assets/foto-colonial.webp';
import { GASTRO_RESERVE, RESTAURANTS } from '@/sections/gastronomia/data';
import { FOTOS_PRUEBA, fp } from '@/lib/fotosPrueba';

/**
 * Registro único de las secciones de la página, en orden.
 * La barra de navegación, el riel de las transiciones y la carga diferida salen de aquí:
 * para agregar una sección basta con sumar una entrada.
 *
 * - `load`: import dinámico; cada sección es un archivo JavaScript aparte que se descarga al acercarse.
 * - `reserve`: alto que ocupa la sección antes de montarse (igual a su alto real), así el scroll no salta.
 * - `title` / `preview`: lo que muestra la postal de la transición que lleva a esta sección.
 */
export const SECTIONS = [
  {
    id: 'inicio', label: 'Inicio', number: '01',
    load: () => import('@/sections/plaza/PlazaSection'), eager: true,
  },
  {
    id: 'eventos', label: 'Eventos', number: '02', reserve: EVENTOS_RESERVE,
    title: 'Lo que está pasando', preview: FOTOS_PRUEBA ? fp('ev-torrentismo') : asset('img/eventos/torrentismo.webp'),
    load: () => import('@/sections/eventos/EventosSection'),
  },
  {
    id: 'dormir', label: 'Dónde dormir', number: '03', reserve: HOSPEDAJE_RESERVE,
    title: 'Quédate un poco más', preview: LODGINGS[0].backdrop,
    load: () => import('@/sections/hospedaje/HospedajeSection'),
  },
  {
    id: 'gastronomia', label: 'Gastronomía', number: '04', reserve: GASTRO_RESERVE,
    title: 'Sabores que cuentan nuestra historia', preview: FOTOS_PRUEBA ? RESTAURANTS.find((r) => r.id === 'colonial').photo : fotoColonial,
    load: () => import('@/sections/gastronomia/GastronomiaSection'),
  },
  {
    id: 'rutas', label: 'Rutas', number: '05', reserve: '200svh',
    title: 'Sigue las huellas', preview: asset('video/fondo-rutas-poster.webp'),
    load: () => import('@/sections/rutas/RutasSection'),
  },
];

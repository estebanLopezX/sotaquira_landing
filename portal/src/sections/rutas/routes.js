import historia480 from './assets/rutas/historia-480.webp';
import historia960 from './assets/rutas/historia-960.webp';
import naturaleza480 from './assets/rutas/naturaleza-480.webp';
import naturaleza960 from './assets/rutas/naturaleza-960.webp';
import sabores480 from './assets/rutas/sabores-480.webp';
import sabores960 from './assets/rutas/sabores-960.webp';
import cultura480 from './assets/rutas/cultura-480.webp';
import cultura960 from './assets/rutas/cultura-960.webp';

// Rutas temáticas. Distancia, duración y dificultad aún no están medidas: `km`, `hours` y `level` en null
// muestran «por confirmar». Cuando la Alcaldía las mida, escriba los valores (p. ej. km: 4.2, hours: 2, level: 'Media').
// Las paradas y recomendaciones son una propuesta para validar con la Alcaldía.
// `points`: ids de places.js (mapa real) que la ruta resalta. Solo hay puntos con coordenadas verificadas;
// al añadir lugares a places.js, agréguelos aquí.
export const ROUTES = [
  {
    id: 'historia',
    name: 'Ruta de la Historia',
    km: null, hours: null, level: null,
    summary: 'Camina por los lugares donde la historia de Sotaquirá todavía permanece viva.',
    intro: 'Un recorrido a pie por el casco urbano: la plaza, el templo y el monumento a los Corceles de la Libertad, con paradas para conocer las historias de la Campaña Libertadora que se cuentan en el pueblo.',
    img: { sm: historia480, lg: historia960, alt: 'Iglesia de Sotaquirá con el monumento de los corceles en la plaza' },
    points: [1, 2, 3],
    stops: [
      { name: 'Plaza Principal', note: 'Punto de partida y de encuentro con el guía.' },
      { name: 'Iglesia', note: 'Fachada blanca y roja, y la escalinata hacia la plaza.' },
      { name: 'Corceles de la Libertad', note: 'Monumento a la caballería de la Campaña Libertadora.' },
      { name: 'Casa de la Cultura', note: 'Fotografías antiguas y archivo del municipio.' },
    ],
    start: 'Plaza Principal', best: 'Mañanas, de 8:00 a 11:00', bring: ['Zapatos cómodos', 'Agua', 'Protector solar'],
  },
  {
    id: 'naturaleza',
    name: 'Ruta de la Naturaleza',
    km: null, hours: null, level: null,
    summary: 'Disfruta de paisajes, montañas y cascadas únicas.',
    intro: 'Sendero rural que sale del pueblo hacia las veredas altas, cruza bosque de niebla y termina en una cascada. Pendientes suaves; algunos tramos pueden estar húmedos.',
    img: { sm: naturaleza480, lg: naturaleza960, alt: 'Cascada entre vegetación de bosque andino' },
    points: [1],
    stops: [
      { name: 'Plaza Principal', note: 'Salida temprano, con hidratación.' },
      { name: 'Camino de la vereda', note: 'Cercas de piedra y cultivos de ladera.' },
      { name: 'Mirador del valle', note: 'Vista de todo el casco urbano.' },
      { name: 'Bosque de niebla', note: 'Frailejones y aves de montaña.' },
      { name: 'Cascada Chontales', note: 'Caída de agua de 60 metros; descanso y regreso por el mismo camino.' },
    ],
    start: 'Plaza Principal', best: 'Temporada seca (diciembre a marzo)', bring: ['Botas', 'Impermeable', 'Abrigo', 'Refrigerio'],
  },
  {
    id: 'sabores',
    name: 'Ruta de los Sabores',
    km: null, hours: null, level: null,
    summary: 'Una experiencia gastronómica que despierta los sentidos.',
    intro: 'Un paseo corto y sin afanes para probar la cocina boyacense: desayuno campesino, cocina tradicional, quesos de la región y algo dulce para cerrar.',
    img: { sm: sabores480, lg: sabores960, alt: 'Plato de cocido boyacense servido en loza de barro' },
    points: [1],
    stops: [
      { name: 'Plaza Principal', note: 'Chocolate con queso para empezar.' },
      { name: 'Cocina tradicional', note: 'Cocido boyacense y mazamorra chiquita.' },
      { name: 'Quesera de la vereda', note: 'Cómo se hacen los quesos de la región.' },
      { name: 'Café del pueblo', note: 'Postres caseros y aromáticas.' },
    ],
    start: 'Plaza Principal', best: 'Fines de semana, desde las 9:00', bring: ['Buen apetito', 'Efectivo'],
  },
  {
    id: 'cultura',
    name: 'Ruta de la Cultura',
    km: null, hours: null, level: null,
    summary: 'Tradición, arte y patrimonio en cada rincón.',
    intro: 'Danzas, música de cuerda y oficios tradicionales. La ruta visita talleres de artesanos y termina en la plaza, donde suelen presentarse los grupos de danza.',
    img: { sm: cultura480, lg: cultura960, alt: 'Grupo de danza folclórica con trajes típicos en la plaza' },
    points: [1, 2, 3],
    stops: [
      { name: 'Casa de la Cultura', note: 'Escuela de música y danza.' },
      { name: 'Taller de tejido', note: 'Ruanas y mochilas hechas a mano.' },
      { name: 'Iglesia', note: 'Arte religioso y retablos.' },
      { name: 'Corceles de la Libertad', note: 'Historia contada por los vecinos.' },
      { name: 'Plaza Principal', note: 'Presentación de danzas (según programación).' },
    ],
    start: 'Casa de la Cultura', best: 'Festividades y fines de semana', bring: ['Cámara', 'Abrigo para la tarde'],
  },
];

// Sección «Todas las rutas»: rutas adicionales. Vacía por ahora (la sección no se muestra);
// agregue aquí objetos con la misma forma que ROUTES cuando haya más rutas reales.
export const MORE_ROUTES = [];
export const ALL_ROUTES = [...ROUTES, ...MORE_ROUTES];

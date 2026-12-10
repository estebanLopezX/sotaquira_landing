/*
 * CONTENIDO DE EJEMPLO
 * Los cinco restaurantes, sus horarios, precios y ubicaciones son ficticios. Las fotos de los platos son ilustrativas.
 * Sirven para diseñar y probar la página mientras la Alcaldía confirma el directorio oficial.
 * Para publicar un restaurante real: cambie `example: true` por `false` y reemplace los datos y las fotos.
 * Agregar más restaurantes basta con sumar objetos al arreglo: el recorrido se alarga solo.
 */
import fondoCocido from '../assets/fondo-cocido.webp';
import fondoHojas from '../assets/fondo-hojas.webp';
import fondoTamal from '../assets/fondo-tamal.webp';
import fondoQueso from '../assets/fondo-queso.webp';
import fondoArepas from '../assets/fondo-arepas.webp';
import platoCocido from '../assets/plato-cocido.webp';
import platoHojas from '../assets/plato-hojas.webp';
import platoTamal from '../assets/plato-tamal.webp';
import platoQueso from '../assets/plato-queso.webp';
import platoArepas from '../assets/plato-arepas.webp';

export const RESTAURANTS = [
  {
    id: 'fogon',
    name: 'El Fogón Sotaquireño',
    category: 'Cocina tradicional',
    dish: 'Cocido boyacense',
    description: 'Cocina de leña y recetas de la abuela, servidas en loza de barro frente a la plaza. El cocido llega humeante, con papa, carne y hierbas de la huerta.',
    sector: 'Alrededores de la plaza',
    hours: 'Todos los días · 7:00 a 17:00',
    price: 2,
    tip: 'Pide el cocido con ají de la casa… ¡y guarda espacio para el postre!',
    background: fondoCocido, photo: platoCocido,
    example: true,
  },
  {
    id: 'huerta',
    name: 'La Huerta de Doña Inés',
    category: 'Almuerzos',
    dish: 'Caldo con envueltos de hoja',
    description: 'Almuerzo de olla grande con lo que da la vereda: envueltos de maíz en hoja, papa criolla, arveja y presa de gallina en un caldo espeso.',
    sector: 'Salida hacia la vereda',
    hours: 'Lun a sáb · 11:30 a 15:30',
    price: 1,
    tip: 'El menú cambia cada día. Llega temprano: a la una ya no queda caldo.',
    background: fondoHojas, photo: platoHojas,
    example: true,
  },
  {
    id: 'tamal',
    name: 'La Casa del Tamal',
    category: 'Gastronomía local',
    dish: 'Tamal boyacense',
    description: 'Tamales envueltos en hoja de plátano, con masa de maíz, verduras y carnes, cocinados a fuego lento desde la madrugada.',
    sector: 'Casco urbano',
    hours: 'Mar a dom · 6:30 a 14:00',
    price: 1,
    tip: 'Los domingos sale la tanda más grande. Acompáñalo con chocolate.',
    background: fondoTamal, photo: platoTamal,
    example: true,
  },
  {
    id: 'quesera',
    name: 'Quesera Los Corceles',
    category: 'Producto local',
    dish: 'Queso campesino madurado',
    description: 'Quesos artesanales de pequeños productores lecheros. Se pueden probar en la tienda y llevar para el camino.',
    sector: 'Zona rural (vereda de ejemplo)',
    hours: 'Lun a sáb · 8:00 a 16:00',
    price: 2,
    tip: 'Pregunta por la cata: te dejan probar tres quesos de distinta maduración.',
    background: fondoQueso, photo: platoQueso,
    example: true,
  },
  {
    id: 'cafe',
    name: 'Café del Parque',
    category: 'Desayunos',
    dish: 'Arepas boyacenses con chocolate',
    description: 'Arepas dulces asadas en tiesto, rellenas de cuajada, con chocolate de mesa batido con molinillo y vista a la iglesia.',
    sector: 'Frente al parque principal',
    hours: 'Todos los días · 6:00 a 12:00',
    price: 1,
    tip: 'Mi favorito para empezar el día antes de subir al mirador.',
    background: fondoArepas, photo: platoArepas,
    example: true,
  },
];

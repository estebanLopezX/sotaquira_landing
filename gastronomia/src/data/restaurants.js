/*
 * CONTENIDO DE EJEMPLO
 * Todos los restaurantes, direcciones, horarios y precios de este archivo son ficticios.
 * Sirven para diseñar y probar la página mientras la Alcaldía confirma el directorio oficial.
 * Cuando haya datos reales, cambie `example: true` por `false` (desaparece la etiqueta «Ejemplo»)
 * y, si hay foto, agregue `photo: 'https://…'` (si no hay foto se dibuja una ilustración).
 */
import { Pot, Sun, Plate, Cup, Wheat, Leaf, Grid } from '../components/Icons';

export const CATEGORIES = [
  { id: 'todos', label: 'Todos', icon: Grid },
  { id: 'tradicional', label: 'Cocina tradicional', icon: Pot },
  { id: 'desayunos', label: 'Desayunos', icon: Sun },
  { id: 'almuerzos', label: 'Almuerzos', icon: Plate },
  { id: 'cafes', label: 'Cafés', icon: Cup },
  { id: 'local', label: 'Gastronomía local', icon: Wheat },
  { id: 'rural', label: 'Experiencias rurales', icon: Leaf },
];
export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// [nombre, categoría, sector, horario, precio (1–3), plato destacado, descripción]
const RAW = [
  ['Restaurante El Fogón Sotaquireño', 'tradicional', 'Alrededores de la plaza', 'Todos los días · 7:00 a 17:00', 2, 'Cocido boyacense', 'Cocina de leña y recetas de la abuela, con mesas de madera frente a la plaza.'],
  ['La Casa del Tamal', 'local', 'Casco urbano', 'Mar a dom · 6:30 a 14:00', 1, 'Tamal boyacense con chocolate', 'Tamales envueltos en hoja de plátano y chocolate de mesa batido con molinillo.'],
  ['Café del Parque', 'cafes', 'Frente al parque principal', 'Todos los días · 7:00 a 20:00', 1, 'Tinto y almojábana', 'Café de origen colombiano, pan recién horneado y vista a la iglesia.'],
  ['Sabor Boyacense', 'almuerzos', 'Casco urbano', 'Lun a sáb · 11:30 a 15:30', 2, 'Corrientazo del día', 'Sopa, seco, jugo natural y postre: el almuerzo completo de la región.'],
  ['Desayunadero Doña Mercedes', 'desayunos', 'Salida hacia la vereda', 'Todos los días · 5:30 a 11:00', 1, 'Changua con calado', 'Para empezar temprano: changua, huevos al gusto y arepa de maíz pelado.'],
  ['Granja La Cumbre', 'rural', 'Zona rural (vereda de ejemplo)', 'Sáb y dom · con reserva', 3, 'Almuerzo de campo', 'Recorrido por la huerta, ordeño y almuerzo servido en la casa campesina.'],
  ['Asadero La Ruana', 'tradicional', 'Vía principal', 'Jue a dom · 11:00 a 19:00', 2, 'Gallina criolla asada', 'Asados al carbón con papa criolla, yuca y ají de la casa.'],
  ['Panadería El Trigal', 'cafes', 'Casco urbano', 'Todos los días · 6:00 a 19:00', 1, 'Almojábanas y mantecadas', 'Horno de ladrillo y panes de trigo y maíz que salen a toda hora.'],
  ['El Rincón del Cuchuco', 'tradicional', 'Calle del comercio', 'Mar a dom · 11:00 a 16:00', 2, 'Cuchuco de trigo con espinazo', 'Sopas espesas de cebada y trigo, como se preparan en el altiplano.'],
  ['Arepas La Molienda', 'desayunos', 'Plaza de mercado', 'Todos los días · 6:00 a 12:00', 1, 'Arepa boyacense rellena de queso', 'Arepas dulces asadas en tiesto, con cuajada fresca de la zona.'],
  ['Quesera Los Corceles', 'local', 'Zona rural (vereda de ejemplo)', 'Lun a sáb · 8:00 a 16:00', 1, 'Queso campesino y kumis', 'Lácteos artesanales de pequeños productores, para llevar o probar allí.'],
  ['Mesa de la Abuela', 'almuerzos', 'Alrededores de la plaza', 'Lun a vie · 12:00 a 15:00', 1, 'Sopa de mute', 'Comida casera de olla grande; el menú cambia cada día.'],
  ['Mirador del Valle', 'rural', 'Camino al mirador', 'Vie a dom · 9:00 a 17:00', 2, 'Trucha al ajillo', 'Almuerzo con vista al valle al terminar la caminata.'],
  ['Tienda de Don Aurelio', 'local', 'Casco urbano', 'Todos los días · 7:00 a 21:00', 1, 'Mazamorra chiquita', 'Tienda de barrio con mazamorra, envueltos y aguapanela con queso.'],
  ['Café La Campana', 'cafes', 'Junto a la iglesia', 'Mié a lun · 8:00 a 19:00', 2, 'Café filtrado y torta de cuajada', 'Métodos de filtrado, chocolate santafereño y postres de la casa.'],
  ['Comedor El Arriero', 'almuerzos', 'Vía principal', 'Todos los días · 11:00 a 17:00', 2, 'Sobrebarriga en salsa', 'Parada de viajeros con porciones generosas y jugos de fruta del día.'],
  ['Fonda La Floresta', 'tradicional', 'Salida hacia la vereda', 'Sáb y dom · 10:00 a 18:00', 2, 'Piquete boyacense', 'Papas, rellena, longaniza, mazorca y ají para compartir en familia.'],
  ['Huerta y Fogón', 'rural', 'Zona rural (vereda de ejemplo)', 'Dom · con reserva', 3, 'Cosecha y cocina', 'Se cosechan los ingredientes en la huerta y se cocinan juntos en fogón de leña.'],
  ['Desayunos El Madrugón', 'desayunos', 'Terminal de buses', 'Todos los días · 5:00 a 10:30', 1, 'Caldo de costilla', 'Caldo humeante, chocolate y pan para los que salen temprano.'],
  ['Postres La Cuajada', 'local', 'Calle del comercio', 'Mar a dom · 9:00 a 19:00', 1, 'Dulce de moras con cuajada', 'Postres tradicionales y conservas caseras de fruta de clima frío.'],
  ['Cafetería La Estación', 'cafes', 'Terminal de buses', 'Todos los días · 6:00 a 20:00', 1, 'Aromática y pandeyuca', 'Un alto en el camino con bebidas calientes y amasijos.'],
  ['Restaurante Los Arrayanes', 'almuerzos', 'Alrededores de la plaza', 'Mar a dom · 12:00 a 16:00', 2, 'Gallina sudada', 'Almuerzos con ingredientes de la región y un patio interior con flores.'],
  ['Casa Campesina El Ordeño', 'rural', 'Zona rural (vereda de ejemplo)', 'Sáb · 7:00 a 13:00', 2, 'Desayuno de finca', 'Desayuno de campo después de acompañar el ordeño de la mañana.'],
  ['El Tiesto', 'desayunos', 'Casco urbano', 'Mié a lun · 6:30 a 11:30', 1, 'Calentado con huevo', 'Calentado, arepa de tiesto y chocolate con queso derretido.'],
  ['La Olla de Barro', 'tradicional', 'Calle del comercio', 'Todos los días · 11:00 a 18:00', 2, 'Sancocho de tres carnes', 'Ollas de barro, cucharas de palo y sancocho los fines de semana.'],
  ['Envueltos Mamá Rosa', 'local', 'Plaza de mercado', 'Vie a dom · 7:00 a 14:00', 1, 'Envueltos de mazorca', 'Envueltos dulces y salados preparados con maíz de la vereda.'],
  ['Café Montaña Arriba', 'cafes', 'Camino al mirador', 'Vie a dom · 8:00 a 17:00', 2, 'Chocolate con queso', 'Pequeño café al pie del sendero para recargar antes de subir.'],
  ['Piqueteadero El Puente', 'almuerzos', 'Salida hacia la vereda', 'Sáb y dom · 11:00 a 18:00', 2, 'Picada para compartir', 'Fritanga, papa salada y ají, con música de carranga de fondo.'],
  ['Senderos del Sabor', 'rural', 'Zona rural (vereda de ejemplo)', 'Último domingo del mes', 3, 'Ruta gastronómica guiada', 'Caminata de un día visitando tres cocinas campesinas de la zona.'],
  ['Amasijos Doña Inés', 'desayunos', 'Alrededores de la plaza', 'Todos los días · 6:00 a 12:00', 1, 'Garullas y colaciones', 'Amasijos boyacenses recién salidos del horno para acompañar el café.'],
  ['Asadero San Isidro', 'tradicional', 'Vía principal', 'Vie a dom · 12:00 a 20:00', 3, 'Cordero al horno', 'Carnes al horno de leña para grupos grandes, con reserva previa.'],
  ['Mercado Campesino', 'local', 'Plaza principal (domingos)', 'Dom · 7:00 a 13:00', 1, 'Productos de la vereda', 'Puestos de productores: papas nativas, hortalizas, lácteos y amasijos.'],
];

export const RESTAURANTS = RAW.map(([name, category, sector, hours, price, dish, description], i) => ({
  id: `r${String(i + 1).padStart(2, '0')}`,
  name, category, sector, hours, price, dish, description,
  photo: null,
  example: true,
}));

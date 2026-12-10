# Sotaquirá · Gastronomía

Página «Sabores que cuentan nuestra historia»: portada con la cazuela de cocido y el caballo mascota,
y la sección «¿Dónde quieres comer?» con filtros y tarjetas que se cargan en scroll infinito.

Stack: React 18 · Vite · Emotion (los mismos tokens y la misma barra de navegación que la sección de Eventos).

```
npm install
npm run dev            # desarrollo
npm run build          # producción -> dist/ (para un servidor)
npm run build:archivo  # un solo index.html -> dist-archivo/ (abre con doble clic, sin servidor)
```

## Contenido de ejemplo
Todos los restaurantes de `src/data/restaurants.js` son **ficticios** y se muestran con la etiqueta «Ejemplo»
y un aviso visible en la sección. Para publicar datos reales:
- cambie `example: true` por `false` en cada restaurante confirmado;
- agregue `photo: 'https://…'` (si no hay foto, se dibuja una ilustración según la categoría);
- cuando exista un servicio web, reemplace el cuerpo de `fetchRestaurants` en `src/data/api.js` por un `fetch`
  que devuelva `{ items, total, nextCursor }`. El resto de la página no cambia.

## Cómo funciona el scroll infinito
- `hooks/useInfiniteList.js` pide páginas de 8 y se reinicia (cancelando la petición en curso) al cambiar el filtro.
- Un `IntersectionObserver` vigila un elemento al final de la lista y pide la siguiente página 500 px antes de llegar.
- La lista usa `role="feed"`; hay un botón «Cargar más restaurantes» para teclado y lectores de pantalla, que
  lleva el foco a la primera tarjeta nueva, y un aviso `role="status"` con el conteo.
- «Ver restaurante» abre una ficha en un `<dialog>` nativo (Esc cierra y el foco vuelve a la tarjeta).
- Con `prefers-reduced-motion` se apagan las animaciones de entrada y el vapor de la cazuela.

## Estructura
- `components/GastroHero.jsx` portada · `HeroDish.jsx` ilustración SVG de la cazuela (reemplazable por foto)
- `components/RestaurantsSection.jsx` filtros, lista, carga · `RestaurantCard.jsx` · `RestaurantDialog.jsx`
- `components/CardArt.jsx` ilustraciones de las tarjetas sin foto
- `assets/` caballo, escudo (rasterizado del SVG de Eventos, pendiente el oficial) y foto de la iglesia usada desenfocada de fondo

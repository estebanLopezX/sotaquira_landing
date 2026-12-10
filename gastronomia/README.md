# Sotaquirá · Gastronomía

Página «Sabores que cuentan nuestra historia» en **una sola sección interactiva**: al abrir se ve la parada 01 / 05
(foto del plato, restaurante, plato destacado, consejo del caballo) y esa misma composición pasa a la parada siguiente
al hacer scroll, al pulsar las flechas o al elegir una miniatura.

Stack: React 18 · Vite · Emotion (mismos tokens y barra de navegación que la sección de Eventos). Sin librerías de animación.

```
npm install
npm run dev            # desarrollo
npm run build          # producción -> dist/ (para un servidor)
npm run build:archivo  # un solo index.html -> dist-archivo/ (abre con doble clic, sin servidor)
```

## Contenido de ejemplo
Los cinco restaurantes de `src/data/restaurants.js` son **ficticios** y las fotos de los platos son ilustrativas.
Se marcan con la etiqueta «Ejemplo» en la ficha, en cada tarjeta y en el encabezado de la sección.
Para publicar uno real: cambie `example: true` por `false` y reemplace datos, `background` (foto horizontal grande)
y `photo` (recorte del plato para la tarjeta). Para sumar restaurantes basta con agregar objetos al arreglo:
el alto del recorrido, el contador y las barras se recalculan solos.

## Cómo funciona el recorrido
- Un único índice `active` (de `hooks/useScrollSteps.js`) alimenta fondo, nombre, plato, descripción, consejo, datos,
  ficha del diálogo, contador y miniatura resaltada.
- El contenedor mide varias pantallas de alto y el escenario queda fijo (sticky): el scroll vertical cambia de parada,
  con una pausa entre paradas. Subir al comienzo de la página vuelve a la parada 01.
- Flechas y miniaturas llaman a `goTo(i)`: cambian la parada al instante y mueven el scroll a la posición de esa parada,
  así al seguir haciendo scroll se continúa desde ahí (las paradas intermedias no parpadean durante el viaje).
- Teclado: todo se alcanza con Tab; ← → sobre las miniaturas cambian de parada. Aviso `aria-live` con la parada actual.
- La ficha se ancla abajo y el caballo y los controles tienen posición fija: el largo del texto no mueve la interfaz.
- En móvil las flechas siguen visibles y las miniaturas se recorren en horizontal (la activa se centra sola).
- Con `prefers-reduced-motion` no hay fundidos ni scroll suave.

## Estructura
- `components/GastroJourney.jsx` sección única (portada + recorrido) · `RestaurantDialog.jsx` ficha · `Navbar.jsx`
- `assets/fondo-*.webp` fondos (1902×827) · `plato-*.webp` recortes de tarjeta · `caballo-v2.webp` mascota
- `assets/escudo.webp` rasterizado del SVG de Eventos; pendiente el escudo oficial

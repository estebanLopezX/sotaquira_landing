# Sotaquirá · Gastronomía

Página «Sabores que cuentan nuestra historia».
1. **Portada**: foto del cocido a pantalla completa, caballo mascota, rasgos y botón «Ver restaurantes».
2. **«¿Dónde quieres comer?»**: la sección queda fija mientras se hace scroll. Las tarjetas avanzan en horizontal
   (cuatro a la vista en escritorio) y con cada una cambian la foto de fondo, la ficha del negocio y el consejo del caballo.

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
- `hooks/useScrollSteps.js` convierte el scroll vertical sobre la sección en un avance de 0 a N-1 y lo escribe en la
  variable CSS `--p` (sin re-render, 60 fps). Entre paso y paso hay una pausa para que cada restaurante se quede quieto.
- El carril usa `transform: translateX(calc(var(--p) * (var(--card) + var(--gap)) * -1))`; las tarjetas que ya pasaron
  se desvanecen con `--p - --i`.
- Tamaños: `--card` muestra 4 tarjetas y media en escritorio, 3 en tableta y una y media en celular.
- Accesibilidad: flechas anterior/siguiente, tarjetas como botones (clic, Enter o flechas ← → del teclado saltan a ese
  restaurante), aviso `aria-live` con el restaurante actual, ficha completa en `<dialog>` nativo y enlace para saltar a la sección.
- Con `prefers-reduced-motion` los fondos cambian sin zoom ni fundidos y los saltos son instantáneos.

## Estructura
- `components/GastroHero.jsx` portada · `FoodJourney.jsx` recorrido horizontal · `RestaurantDialog.jsx` ficha
- `assets/fondo-*.webp` fondos (1902×827) · `plato-*.webp` recortes de tarjeta · `caballo-v2.webp` mascota
- `assets/escudo.webp` rasterizado del SVG de Eventos; pendiente el escudo oficial

# Sotaquirá · Rutas — «Sigue las huellas»

Sección de rutas con el **video de dron en bucle como fondo**, mapa turístico (8 puntos) y cuatro rutas temáticas
(Historia, Naturaleza, Sabores, Cultura). Al hacer clic (o Enter) en una tarjeta se abre la ficha de la ruta.

Stack: React 18 · Vite · Emotion, con los mismos tokens y barra de navegación que Gastronomía y Eventos.

```
npm install
npm run dev            # desarrollo
npm run build          # producción -> dist/ (para un servidor)
npm run build:archivo  # un solo index.html -> dist-archivo/ (los videos van aparte, en dist-archivo/video/)
```

## Contenido de ejemplo
Las rutas de `src/data/routes.js` (distancias, tiempos, paradas, recomendaciones) son **ficticias** y llevan `example: true`,
que muestra la etiqueta «Ejemplo» en la tarjeta y una nota en la ficha. El mapa es **ilustrativo**: las coordenadas de
`src/data/places.js` no son ubicaciones reales. Las fotos de las tarjetas son ilustrativas.

## Video de fondo y rendimiento
- `public/video/` trae el **video de dron de 4 min** (3:59, ~39 MB MP4 / ~34 MB WebM en escritorio, ~23 MB en móvil). Para regenerarlo
  desde los originales use `scripts/preparar-video.ps1`, que deja los mismos nombres de archivo; no hay que tocar código.
- Lo primero que se pinta es el **póster** (WebP de ~100 KB, precargado desde `index.html`). El video no se pide hasta que
  la página terminó de cargar y el navegador está libre (`requestIdleCallback`), y entra con un fundido.
- Fuente según pantalla: **móvil** 540×960 H.264 (~1 Mbps); **escritorio** 1280×720 VP9 si el navegador lo soporta, si no H.264.
  Con el video de 4 min eso son unos 30–45 MB en escritorio y ~25 MB en móvil, pero se descarga de forma progresiva
  (`faststart`): el navegador solo trae lo que va reproduciendo.
- Se **pausa** cuando la sección sale de la pantalla o la pestaña queda oculta.
- **Sin video** (solo póster) con `prefers-reduced-motion`, con el panel de movimiento del sitio, con «Ahorro de datos» o en 2G.
- Botón «Pausar video de fondo» (WCAG 2.2.2); la elección se recuerda en `localStorage`.
- Los paneles usan fondos semiopacos en lugar de `backdrop-filter`: el desenfoque sobre un video se recalcula en cada fotograma.

### Panel de accesibilidad del prototipo
`hooks/useReducedMotion.js` observa `<html data-movimiento="reducido">` (o la clase `reduce-motion`). Cuando el panel
de movimiento del prototipo se integre, basta con que ponga ese atributo para que el video se detenga al instante.

## Accesibilidad
- Cada tarjeta es un solo botón (patrón de botón estirado) con `aria-haspopup="dialog"`.
- La ficha usa `<dialog>` nativo con `showModal()`: atrapa el foco, cierra con Esc o con clic fuera y devuelve el foco a la tarjeta.
- Pasar el mouse o el foco por una tarjeta resalta su recorrido en el mapa; «Ver en el mapa» lo deja fijo.
- Los puntos del mapa se eligen desde la lista (botones con `aria-pressed`).

## Estructura
- `components/RoutesHero.jsx` sección completa · `VideoBackground.jsx` fondo y botón de pausa · `TourMap.jsx` mapa
- `components/RouteCards.jsx` tarjetas · `RouteDialog.jsx` ficha · `Navbar.jsx` (compartida)
- `assets/rutas/*-480|960.webp` fotos de tarjetas · `public/video/` video y pósteres

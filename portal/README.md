# Sotaquirá · Portal en una sola página

React 18 · Vite · Emotion · GSAP + ScrollTrigger · Lenis · three.js.

    npm install
    npm run dev       # desarrollo
    npm run build          # producción -> dist/ (publicar la carpeta completa en un servidor)
    npm run build:archivo  # dist-archivo/: index.html que abre con doble clic (JS y modelo 3D incrustados; img/ y video/ al lado)

Orden: **Plaza 3D → Eventos → Dónde dormir → Gastronomía → Rutas**, con una transición de "viaje" entre cada par.

## Estructura
- `src/config/sections.js`: registro único de secciones (barra, sendero de las transiciones, carga diferida y postales salen de aquí).
- `src/components/layout/`: `SiteNav` (barra única, serif, sin fondo; se oscurece sobre el papel claro), `LazySection` (monta cada sección a dos pantallas de distancia y reserva su alto), `Footer`.
- `src/components/transitions/`: `RouteTransition` (telón con montañas → caballo viajero, número que rueda y sendero → postal que crece a pantalla completa → fundido a la sección real), `Trail`, `DigitRoll`.
- `src/sections/<sección>/`: cada sección con sus componentes, datos y hooks. Comparten `styles/theme.js`, `components/ui/*` y `lib/scroller.js` (un solo Lenis).
- `src/sections/plaza/scene/`: escena 3D sin React (`PlazaScene`, `CameraPath`, `EmbeddedTextures`).

## Rendimiento
- Cada sección es un archivo JS aparte; three.js (≈160 kB gzip) solo lo pide la plaza, en paralelo con el modelo.
- Modelo `public/modelo/plaza-sotaquira.glb`: v12 comprimido con meshopt + texturas WebP (53 MB → 15,5 MB; ≈9,4 MB con gzip del servidor). Fuente: work/3d-v12 en los archivos del proyecto (build_scene.py).
- Sombras calculadas una vez y rehechas solo cuando el sol o la luna se mueven de verdad. La plaza solo dibuja mientras está en pantalla, y quieta baja a 30 fps.
- En equipos modestos las texturas de 2K se reducen a 1K al decodificar (memoria de video 186 → 128 MB).

## Cielo según la hora
`src/sections/plaza/scene/SkyClock.js`: posición del sol y la luna con SunCalc para la Plaza Principal y hora de `America/Bogota`. Colores del cielo, nubes, luces, niebla y exposición cambian juntos según la altura del sol (noche, crepúsculo, hora dorada, mañana/tarde, día). De noche: estrellas, luna, faroles y vanos encendidos, luz cálida en la fachada y el monumento.
Pruebas: `?hora=06:15`, `?hora=21:00`, `?hora=ciclo` (un día en 48 s) o, con la escena abierta, `sotaquiraCielo.hora('19:30')`, `.ciclo()`, `.real()`.

## Texturas
Adoquín y teja: Poly Haven, CC0 (`scripts/texturas-pbr.mjs` las incrusta en el GLB; la escala real se fija en `TEXTURE_METERS`).
- Oclusión ambiental GTAO solo en equipos de escritorio; si el equipo no sostiene ~45 fps se apaga sola. `?calidad=alta|baja` para probar.
- Video de Rutas: póster primero, video al acercarse, pausa fuera de pantalla, sin video con ahorro de datos.
- Transiciones solo con transform/opacity. Con `prefers-reduced-motion` (o `<html data-movimiento="reducido">`) no hay Lenis ni escenas fijas: las transiciones quedan como una franja estática.

## Contenido de ejemplo
Eventos sin fecha oficial, alojamientos, restaurantes, rutas y los textos del recorrido 3D son ficticios y están marcados "Ejemplo". El modelo 3D es una reconstrucción artística.

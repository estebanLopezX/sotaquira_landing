import fs from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/*
 * `npm run build`          -> dist/          para publicar en un servidor (archivos separados, carga diferida).
 * `npm run build:archivo`  -> dist-archivo/  index.html que abre con doble clic (file://): el JavaScript y el
 *                             modelo 3D van dentro del HTML; imágenes y videos quedan en carpetas al lado.
 */
const MODEL = 'public/modelo/plaza-sotaquira.glb';

// Modo archivo: el navegador no deja usar fetch() con file://, así que el modelo viaja incrustado en base64.
const embedModel = () => ({
  name: 'sotaquira-modelo-incrustado',
  transformIndexHtml: (html) => html
    .replace(/\s*<link rel="preload" href="\.\/modelo[^>]*>/, '')
    .replace('<div id="root"></div>', () => `<div id="root"></div>\n    <script>window.__GLB_B64="${fs.readFileSync(MODEL).toString('base64')}";</script>`),
});

export default defineConfig(({ mode }) => {
  const archivo = mode === 'archivo';
  return {
    base: './',
    plugins: [react(), ...(archivo ? [viteSingleFile(), embedModel()] : [])],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    build: archivo
      ? { outDir: 'dist-archivo', target: 'es2020', assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 100_000 }
      : {
        target: 'es2020',
        rollupOptions: {
          output: {
            // three.js solo lo usa la plaza: queda en su propio archivo y se descarga en paralelo al modelo.
            manualChunks: (id) => (id.includes('node_modules/three') ? 'three' : id.includes('node_modules/gsap') || id.includes('node_modules/lenis') ? 'motion' : undefined),
          },
        },
      },
  };
});

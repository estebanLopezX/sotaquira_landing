import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './': el sitio funciona desde cualquier carpeta del servidor (Alcaldía, GitHub Pages, etc.).
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        // three.js solo lo usa la plaza: queda en su propio archivo y se descarga en paralelo al modelo.
        manualChunks: (id) => (id.includes('node_modules/three') ? 'three' : id.includes('node_modules/gsap') || id.includes('node_modules/lenis') ? 'motion' : undefined),
      },
    },
  },
});

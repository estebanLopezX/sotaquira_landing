import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build`          -> dist/          (para publicar en un servidor)
// `npm run build:archivo`  -> dist-archivo/  (un solo index.html que abre con doble clic)
export default defineConfig(({ mode }) => {
  const archivo = mode === 'archivo';
  return {
    base: './',
    plugins: [react(), ...(archivo ? [viteSingleFile()] : [])],
    build: archivo
      ? { outDir: 'dist-archivo', assetsInlineLimit: 100_000_000, cssCodeSplit: false }
      : { outDir: 'dist' },
  };
});

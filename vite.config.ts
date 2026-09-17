import { defineConfig } from 'vite';

// base relative : fonctionne quel que soit le nom du dépôt GitHub Pages
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2020' }
});

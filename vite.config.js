import { defineConfig } from 'vite';

// base: './' makes the build work from any folder (GitHub Pages, Netlify, a zip).
export default defineConfig({
  base: './',
  build: { target: 'es2022' },
});

import { defineConfig } from 'vite';

// Relative asset paths, so the build works from any folder (GitHub Pages serves it under /nail-paint-diy-game/).
// Only index.html is built; dev/art.html is a dev-server page for reviewing the art.
export default defineConfig({
  base: './',
});

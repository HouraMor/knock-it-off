import { defineConfig } from 'vite';

// Relative asset paths, so the build also works from a sub-folder (GitHub Pages, itch.io).
export default defineConfig({ base: './' });

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative paths, so the build also works in a sub-folder such as GitHub Pages.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] });

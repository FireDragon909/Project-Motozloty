import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Ścieżki względne: strona działa i w katalogu głównym, i pod /nazwa-repozytorium/ na GitHub Pages.
  base: './',
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
  },
});

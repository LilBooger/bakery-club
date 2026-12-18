import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import optimizeLocales from '@react-aria/optimize-locales-plugin';
import { fileURLToPath } from 'node:url';

// Single source of truth für das Sortiment ist das Backend (catalog.json).
// Das Frontend importiert die Datei nur im Demo-Modus bzw. als Fallback.
const catalog = fileURLToPath(new URL('../backend/src/main/resources/catalog.json', import.meta.url));
const src = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // React Aria (HeroUI) bringt Texte für ~30 Sprachen mit – wir brauchen nur Deutsch.
    { ...optimizeLocales.vite({ locales: ['de-DE'] }), enforce: 'pre' },
  ],
  base: './',
  resolve: { alias: { '@catalog': catalog, '@': src } },
  server: {
    fs: { allow: ['..'] },
    proxy: { '/api': 'http://localhost:8080' },
  },
  build: { sourcemap: false, assetsInlineLimit: 0 },
});

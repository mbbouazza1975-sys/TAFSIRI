import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    // Chemins relatifs : l'appli marche à la racine (Netlify, AI Studio) comme dans un sous-dossier (GitHub Pages /TAFSIRI/).
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'service-worker-header',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            res.setHeader('Service-Worker-Allowed', '/');
            next();
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      headers: {
        'Service-Worker-Allowed': '/',
      },
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

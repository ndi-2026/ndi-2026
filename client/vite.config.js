import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// En local, Vite (port 5173) redirige /api, /uploads (images) et /socket.io (temps réel) vers Express (port 3001).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // « @/ » = client/src/ (imports des composants shadcn : '@/components/ui/button')
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Animations (motion) + graphiques : ~200 kB gzip, acceptable pour une nuit. /composants est chargée à part.
  // Le couloir 3D (three.js, ~260 kB gzip) est un morceau à part, chargé à l'entrée dans le couloir.
  build: {
    rollupOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./404.html', import.meta.url)),
      ],
    },
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
      '/uploads': 'http://localhost:3001',
      '/socket.io': { target: 'http://localhost:3001', ws: true }, // temps réel
    },
  },
});

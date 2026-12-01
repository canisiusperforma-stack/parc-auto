import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // L'API Express tourne sur 5000 : le proxy évite les soucis de CORS en développement.
    // 127.0.0.1 évite les résolutions IPv6 (::1) qui peuvent refuser la connexion
    // quand l'API n'écoute que sur IPv4.
    proxy: { '/api': 'http://127.0.0.1:5000' },
  },
});

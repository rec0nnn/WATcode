import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In development the API runs separately; proxy /api so the browser sees one origin, just
    // like in production where nginx does the same.
    proxy: { '/api': 'http://localhost:3000' },
  },
});

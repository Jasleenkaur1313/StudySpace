import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy: the browser talks to :5173 and Vite forwards /api and /uploads to the backend on :5001.
// This avoids CORS problems and lets the login cookie work easily.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:5001', '/uploads': 'http://localhost:5001' } },
});

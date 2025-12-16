import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001', // Backend default port
        changeOrigin: true,
        secure: false,
      },
    },
  },
  // Ensure public files (including pdf.worker.min.mjs) are copied to dist
  publicDir: 'public',
});

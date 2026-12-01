import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    open: false,
    proxy: {
      '/api/clickastro-feed': {
        target: 'https://feeds.feedburner.com',
        changeOrigin: true,
        rewrite: (path) =>
          path.includes('period=weekly')
            ? '/clickastro/weekly-horoscope'
            : '/clickastro/daily-horoscope',
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('city-timezones') || id.includes('indianDistricts')) {
            return 'atlas-cities-data';
          }
          if (id.includes('celebrityTwins')) {
            return 'celebrity-twins-data';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
        },
      },
    },
  },
});

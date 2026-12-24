import { execSync } from 'node:child_process';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

function resolveBuildCommitSha(): string {
  const envSha = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || '';
  if (envSha) return envSha.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
      .slice(0, 7);
  } catch {
    return 'dev';
  }
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  define: {
    __BUILD_COMMIT_SHA__: JSON.stringify(resolveBuildCommitSha()),
  },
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
  test: {
    // Avoid spawning one worker per spec file on CI; bounded parallelism reduces
    // CPU contention for astronomy-heavy tests without weakening assertions.
    // Astronomy calculations are CPU-bound; serial file execution avoids
    // competing heavy specs tripping Vitest's per-test timeout on CI.
    fileParallelism: false,
    maxWorkers: 1,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('city-timezones') || id.includes('indianDistricts')) {
            return 'atlas-cities-data';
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

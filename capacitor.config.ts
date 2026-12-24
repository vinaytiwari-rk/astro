import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.avastrovibe.app',
  appName: 'AV Astro Vibe',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#fdf6e7',
  },
  plugins: {
    CapacitorUpdater: {
      // Self-hosted OTA via https://astrovibeav.vercel.app/app-version.json (no external Capgo cloud calls)
      autoUpdate: false,
    },
  },
};

export default config;

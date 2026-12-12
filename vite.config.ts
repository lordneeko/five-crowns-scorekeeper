import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['crown-icon.svg'],
      manifest: {
        name: 'Five Crowns Scorekeeper',
        short_name: 'Five Crowns',
        description:
          'Offline-first scorekeeper for Five Crowns with tap-to-score card entry, wild card tracking, and saved game history.',
        theme_color: '#2D1045',
        background_color: '#180926',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: 'crown-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
    }),
  ],
});

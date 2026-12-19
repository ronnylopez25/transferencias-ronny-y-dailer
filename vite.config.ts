import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.svg',
        'media/logo-corporativo.svg',
        'media/logo-diciembre-sm.webp',
        'media/bandera-venezuela-poster.webp',
        'media/bandera-brasil-poster.webp',
      ],
      manifest: {
        name: 'Transferencias Ronny y Dailer — Brasil ⇄ Venezuela',
        short_name: 'Ronny y Dailer',
        description: 'Transferencias rápidas, seguras y confiables entre Brasil (PIX) y Venezuela (Pago Móvil / Transferencia). Cotiza en vivo con tasa BCV.',
        theme_color: '#041f15',
        background_color: '#041f15',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        lang: 'es',
        icons: [
          {
            src: '/favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
          {
            src: '/media/logo-diciembre.jpg',
            sizes: '512x512',
            type: 'image/jpeg',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        // Reemplazo instantáneo del Service Worker viejo en teléfonos + excluir videos y audios del precache
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff2}'],
        globIgnores: ['**/media/*.mp4', '**/media/*.mp3', '**/media/logo-diciembre.jpg'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/media\//],
      },
    }),
  ],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
});

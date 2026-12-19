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
        'media/logo-diciembre.jpg',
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
        // Excluir videos y audios pesados del precache para ahorrar datos móviles
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp,woff2}'],
        globIgnores: ['**/media/*.mp4', '**/media/*.mp3'],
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

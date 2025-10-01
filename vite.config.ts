import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'robots.txt'],
      manifest: {
        name: 'LoadTime Lab',
        short_name: 'LoadLab',
        start_url: '/',
        display: 'standalone',
        background_color: '#0f172a',
        theme_color: '#0ea5e9',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' }
        ]
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'],
        runtimeCaching: [
          // Cache AGRESSIVO para data.json local (arquivo grande)
          {
            urlPattern: ({ url }) => url.pathname.endsWith('/data.json'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'runtime-data-heavy',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 7 }, // 7 dias
              cacheableResponse: { statuses: [0, 200] },
              plugins: [
                {
                  cacheWillUpdate: async ({ request, response }) => {
                    // Cache agressivo - sempre cachear
                    return response;
                  },
                },
              ],
            }
          },
          // Precache de TODAS as imagens locais
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/images/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'runtime-images-precache',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 }, // 30 dias
              cacheableResponse: { statuses: [0, 200] },
            }
          },
          // APIs externas com StaleWhileRevalidate para SEMPRE ter dados
          {
            urlPattern: ({ url }) => 
              url.origin === 'https://jsonplaceholder.typicode.com' ||
              url.origin === 'https://randomuser.me',
            handler: 'CacheFirst', // Mudado para CacheFirst para máximo impacto
            options: {
              cacheName: 'external-apis-aggressive',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 }, // 24 horas
              cacheableResponse: { statuses: [0, 200] },
              plugins: [
                {
                  cacheWillUpdate: async ({ request, response }) => {
                    // Cache tudo que vier das APIs
                    return response;
                  },
                },
              ],
            }
          },
          // Cache de fontes e assets externos (se houver)
          {
            urlPattern: ({ url }) => 
              url.origin === 'https://fonts.googleapis.com' ||
              url.origin === 'https://fonts.gstatic.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }, // 1 ano
              cacheableResponse: { statuses: [0, 200] },
            }
          },
          // Cache de todos os outros recursos estáticos
          {
            urlPattern: ({ request }) => 
              request.destination === 'image' ||
              request.destination === 'script' ||
              request.destination === 'style',
            handler: 'CacheFirst',
            options: {
              cacheName: 'static-resources',
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 }, // 30 dias
              cacheableResponse: { statuses: [0, 200] },
            }
          }
        ]
      }
    })
  ]
});


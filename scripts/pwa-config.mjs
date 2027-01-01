/**
 * Fonte única da verdade para a configuração PWA e cache Workbox do WikiWorldWeb.
 * Compartilhada entre `vite.config.ts` (dev/vite) e `scripts/build.mjs` (build de produção).
 */

export const PWA_INCLUDE_ASSETS = [
  'favicon.svg',
  'apple-touch-icon.png',
  'icon.svg',
  'pwa-192x192.png',
  'pwa-512x512.png',
];

export const PWA_MANIFEST = {
  id: '/',
  name: 'WikiWorldWeb - Enciclopédia Livre',
  short_name: 'WikiWorldWeb',
  description:
    'WikiWorldWeb - A Enciclopédia Livre, Rápida e Sem Anúncios. Aplicativo oficial para Google Chrome, Computadores (PC/Mac/Linux) e Dispositivos Móveis.',
  theme_color: '#2563eb',
  background_color: '#ffffff',
  display: /** @type {'standalone'} */ ('standalone'),
  orientation: /** @type {'any'} */ ('any'),
  start_url: '/',
  scope: '/',
  lang: 'pt-BR',
  categories: ['education', 'books', 'reference', 'entertainment', 'lifestyle'],
  shortcuts: [
    {
      name: 'Página Inicial',
      short_name: 'Início',
      description: 'Abrir a página principal da WikiWorldWeb',
      url: '/',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
    },
    {
      name: 'Pesquisar Artigos',
      short_name: 'Pesquisar',
      description: 'Buscar verbetes e documentos da enciclopédia',
      url: '/?uid=search',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
    },
    {
      name: 'Previsão do Tempo',
      short_name: 'Tempo',
      description: 'Previsão meteorológica global em tempo real',
      url: '/?uid=Special:Weather',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
    },
    {
      name: 'Google Acadêmico',
      short_name: 'Acadêmico',
      description: 'Pesquisa acadêmica e científica avançada',
      url: '/?uid=Special:Scholar',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
    },
    {
      name: 'Caderno IA Gemini',
      short_name: 'Caderno IA',
      description: 'Síntese de fontes com inteligência artificial',
      url: '/?view=notebook',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192' }],
    },
  ],
  icons: [
    {
      src: '/pwa-192x192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/pwa-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/pwa-maskable-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
};

export const PWA_NAVIGATE_FALLBACK_DENYLIST = [/^\/api/];

export const PWA_RUNTIME_CACHING = [
  {
    urlPattern: /\/assets\/.*(?:\.js|\.css)$/i,
    handler: /** @type {'StaleWhileRevalidate'} */ ('StaleWhileRevalidate'),
    options: {
      cacheName: 'wikiworldweb-chunks-cache',
      expiration: {
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      },
      cacheableResponse: {
        statuses: [0, 200],
      },
    },
  },
  {
    urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
    handler: /** @type {'CacheFirst'} */ ('CacheFirst'),
    options: {
      cacheName: 'google-fonts-cache',
      expiration: {
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      },
      cacheableResponse: {
        statuses: [0, 200],
      },
    },
  },
  {
    urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
    handler: /** @type {'CacheFirst'} */ ('CacheFirst'),
    options: {
      cacheName: 'gstatic-fonts-cache',
      expiration: {
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      },
      cacheableResponse: {
        statuses: [0, 200],
      },
    },
  },
];

import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import * as esbuild from 'esbuild';
import { compile as compileTailwind, optimize as optimizeCss } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import { generateSW } from 'workbox-build';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const ASSETS = path.join(DIST, 'assets');
const PUBLIC_DIR = path.join(ROOT, 'public');

const PWA_MANIFEST = {
  id: '/',
  name: 'WikiWorldWeb - Enciclopédia Livre',
  short_name: 'WikiWorldWeb',
  description:
    'WikiWorldWeb - A Enciclopédia Livre, Rápida e Sem Anúncios. Aplicativo oficial para Google Chrome, Computadores (PC/Mac/Linux) e Dispositivos Móveis.',
  theme_color: '#2563eb',
  background_color: '#ffffff',
  display: 'standalone',
  orientation: 'any',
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

function shortHash(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
}

async function copyDir(src, dest) {
  await fsp.mkdir(dest, { recursive: true });
  const entries = await fsp.readdir(src, { withFileTypes: true });
  await Promise.all(
    entries.map(async (entry) => {
      const s = path.join(src, entry.name);
      const d = path.join(dest, entry.name);
      if (entry.isDirectory()) {
        await copyDir(s, d);
      } else {
        await fsp.copyFile(s, d);
      }
    })
  );
}

async function writeHashedAsset(prefix, ext, content) {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content);
  const fileName = `${prefix}-${shortHash(buf)}${ext}`;
  await fsp.writeFile(path.join(ASSETS, fileName), buf);
  return `/assets/${fileName}`;
}

function createVirtualPwaPlugin() {
  const virtualId = 'virtual:pwa-register';
  const namespace = 'virtual-pwa-register';
  const shimSource = `
export function registerSW(options = {}) {
  const {
    immediate = false,
    onNeedRefresh,
    onOfflineReady,
    onRegistered,
    onRegisteredSW,
    onRegisterError,
  } = options;

  let registration;
  let wbUpdate;

  const updateServiceWorker = async (reloadPage = true) => {
    if (registration && registration.waiting) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
    if (reloadPage && typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  wbUpdate = updateServiceWorker;

  const register = () => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        registration = reg;
        if (onRegisteredSW) onRegisteredSW('/sw.js', reg);
        if (onRegistered) onRegistered(reg);

        if (reg.waiting && navigator.serviceWorker.controller) {
          if (onNeedRefresh) onNeedRefresh();
        } else if (reg.active && !navigator.serviceWorker.controller) {
          if (onOfflineReady) onOfflineReady();
        }

        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                if (onNeedRefresh) onNeedRefresh();
              } else if (onOfflineReady) {
                onOfflineReady();
              }
            }
          });
        });
      })
      .catch((error) => {
        if (onRegisterError) onRegisterError(error);
      });
  };

  if (typeof window !== 'undefined') {
    if (immediate || document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
    }
  }

  return wbUpdate;
}
`;

  return {
    name: 'virtual-pwa-register',
    setup(build) {
      build.onResolve({ filter: /^virtual:pwa-register$/ }, () => ({
        path: virtualId,
        namespace,
      }));
      build.onLoad({ filter: /.*/, namespace }, () => ({
        contents: shimSource,
        loader: 'js',
      }));
    },
  };
}

function createUrlAssetAndCssPlugin(emittedAssets) {
  return {
    name: 'vite-url-and-css',
    setup(build) {
      build.onResolve({ filter: /\?url$/ }, (args) => {
        const cleanSpec = args.path.replace(/\?url$/, '');
        const resolved = require.resolve(cleanSpec, { paths: [args.resolveDir, ROOT] });
        return { path: resolved, namespace: 'asset-url' };
      });

      build.onLoad({ filter: /.*/, namespace: 'asset-url' }, async (args) => {
        const buf = await fsp.readFile(args.path);
        const ext = path.extname(args.path);
        const base = path.basename(args.path, ext);
        const url = await writeHashedAsset(base, ext, buf);
        emittedAssets.push(url);
        return {
          contents: `export default ${JSON.stringify(url)};`,
          loader: 'js',
        };
      });

      build.onLoad({ filter: /\.css$/ }, () => ({
        contents: '',
        loader: 'js',
      }));
    },
  };
}

async function buildStylesheets() {
  const katexCssPath = require.resolve('katex/dist/katex.min.css', { paths: [ROOT] });
  const katexFontsDir = path.join(path.dirname(katexCssPath), 'fonts');

  const [indexRaw, printRaw, katexRaw] = await Promise.all([
    fsp.readFile(path.join(ROOT, 'src', 'index.css'), 'utf8'),
    fsp.readFile(path.join(ROOT, 'src', 'print.css'), 'utf8'),
    fsp.readFile(katexCssPath, 'utf8'),
    copyDir(katexFontsDir, path.join(ASSETS, 'fonts')),
  ]);

  const twCompiler = await compileTailwind(indexRaw, {
    base: path.join(ROOT, 'src'),
    onDependency: () => {},
  });
  const scanner = new Scanner({
    sources: [
      { base: path.join(ROOT, 'src'), pattern: '**/*', negated: false },
      { base: ROOT, pattern: 'index.html', negated: false },
    ],
  });
  const twBuilt = twCompiler.build(scanner.scan());
  const indexMin = optimizeCss(twBuilt, { file: 'index.css', minify: true }).code;
  const printMin = optimizeCss(printRaw, { file: 'print.css', minify: true }).code;

  const [indexCssUrl, printCssUrl, katexCssUrl] = await Promise.all([
    writeHashedAsset('index', '.css', indexMin),
    writeHashedAsset('print', '.css', printMin),
    writeHashedAsset('vendor-katex', '.css', katexRaw),
  ]);

  return { indexCssUrl, printCssUrl, katexCssUrl };
}

async function buildClient() {
  const emittedAssets = [];
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, 'src', 'main.tsx')],
    bundle: true,
    format: 'esm',
    splitting: true,
    minify: true,
    treeShaking: true,
    sourcemap: false,
    target: ['es2022'],
    jsx: 'automatic',
    outdir: ASSETS,
    entryNames: 'index-[hash]',
    chunkNames: 'chunk-[name]-[hash]',
    assetNames: '[name]-[hash]',
    metafile: true,
    logLevel: 'warning',
    alias: {
      '@': ROOT,
      react: path.join(ROOT, 'node_modules', 'react'),
      'react-dom': path.join(ROOT, 'node_modules', 'react-dom'),
    },
    define: {
      'process.env.NODE_ENV': '"production"',
      'import.meta.env.DEV': 'false',
      'import.meta.env.PROD': 'true',
      'import.meta.env.MODE': '"production"',
      'import.meta.env.SSR': 'false',
      'import.meta.env.BASE_URL': '"/"',
    },
    plugins: [createVirtualPwaPlugin(), createUrlAssetAndCssPlugin(emittedAssets)],
  });

  const entryOutput = Object.entries(result.metafile.outputs).find(([, meta]) => {
    if (!meta.entryPoint) return false;
    const norm = meta.entryPoint.replace(/\\/g, '/');
    return norm === 'src/main.tsx' || norm.endsWith('/src/main.tsx');
  });
  if (!entryOutput) {
    throw new Error('Could not locate src/main.tsx entry bundle in esbuild metafile.');
  }
  const entryFile = path.basename(entryOutput[0]);
  return { entryUrl: `/assets/${entryFile}`, emittedAssets };
}

async function buildServer() {
  await esbuild.build({
    entryPoints: [path.join(ROOT, 'server.ts')],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    sourcemap: false,
    outfile: path.join(DIST, 'server.cjs'),
    logLevel: 'warning',
  });
}

async function writeHtmlAndManifest({ entryUrl, indexCssUrl, printCssUrl, katexCssUrl }) {
  await fsp.writeFile(
    path.join(DIST, 'manifest.webmanifest'),
    JSON.stringify(PWA_MANIFEST),
    'utf8'
  );

  let html = await fsp.readFile(path.join(ROOT, 'index.html'), 'utf8');
  html = html.replace(
    /<link\s+rel="stylesheet"\s+href="\/src\/print\.css"\s+media="print"\s*\/?>/i,
    `<link rel="stylesheet" href="${printCssUrl}" media="print" />`
  );
  html = html.replace(
    /<script\s+type="module"\s+src="\/src\/main\.tsx"><\/script>/i,
    ''
  );

  const headInject = [
    `<link rel="stylesheet" crossorigin href="${katexCssUrl}" />`,
    `<link rel="stylesheet" crossorigin href="${indexCssUrl}" />`,
    `<link rel="manifest" href="/manifest.webmanifest" />`,
    `<script type="module" crossorigin src="${entryUrl}"></script>`,
  ].join('\n    ');

  html = html.replace('</head>', `    ${headInject}\n  </head>`);
  await fsp.writeFile(path.join(DIST, 'index.html'), html, 'utf8');
}

async function buildServiceWorker() {
  await generateSW({
    swDest: path.join(DIST, 'sw.js'),
    globDirectory: DIST,
    globPatterns: [
      'index.html',
      'manifest.webmanifest',
      'favicon.svg',
      'icon.svg',
      'apple-touch-icon.png',
      'pwa-192x192.png',
      'pwa-512x512.png',
      'pwa-maskable-512x512.png',
      'assets/index-*.css',
      'assets/print-*.css',
      'assets/vendor-katex-*.css',
      'assets/index-*.js',
    ],
    maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
    importScripts: ['/sw-push.js'],
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
    navigateFallback: '/index.html',
    navigateFallbackDenylist: [/^\/api/],
    mode: 'production',
    sourcemap: false,
    runtimeCaching: [
      {
        urlPattern: /\/assets\/.*(?:\.js|\.css)$/i,
        handler: 'StaleWhileRevalidate',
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
        handler: 'CacheFirst',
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
        handler: 'CacheFirst',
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
    ],
  });
}

async function main() {
  const start = performance.now();
  await fsp.rm(DIST, { recursive: true, force: true });
  await fsp.mkdir(ASSETS, { recursive: true });

  const copyPromise = fs.existsSync(PUBLIC_DIR) ? copyDir(PUBLIC_DIR, DIST) : Promise.resolve();
  const [cssResult, clientResult] = await Promise.all([
    buildStylesheets(),
    buildClient(),
    buildServer(),
    copyPromise,
  ]);

  await writeHtmlAndManifest({ ...cssResult, ...clientResult });
  await buildServiceWorker();

  const elapsed = ((performance.now() - start) / 1000).toFixed(2);
  const rssMb = Math.round(process.memoryUsage().rss / 1024 / 1024);
  console.log(`[build] Completed in ${elapsed}s (entry: ${clientResult.entryUrl}, rss: ${rssMb} MB)`);
}

main().catch((err) => {
  console.error('[build] Failed:', err);
  process.exit(1);
});

import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignora se não suportado na versão
}
import express, { Request, Response } from 'express';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createSecurityHeadersMiddlewares } from './src/server/securityHeaders';
import { DEFAULT_JSON_LIMIT, LARGE_JSON_LIMIT } from './src/server/httpSecurity';
import { verifyFirebaseIdToken, authenticateGeminiRequest } from './src/server/auth';
import { registerSecurityAndWaybackRoutes } from './src/server/routes/securityAndWayback';
import { registerHealthAndMediaRoutes } from './src/server/routes/healthAndMedia';
import { registerFirebaseRulesRoutes } from './src/server/routes/firebaseRules';
import { registerGeminiRoutes } from './src/server/routes/gemini';
import { registerAntiplagiarismRoutes } from './src/server/routes/antiplagiarism';
import { registerWz507Routes } from './src/server/routes/wz507';
import { registerAcademicRoutes } from './src/server/routes/academic';

export { verifyFirebaseIdToken, authenticateGeminiRequest };

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Confia apenas no primeiro salto de proxy reverso (Cloud Run / Vercel) para evitar spoofing de X-Forwarded-For
app.set('trust proxy', 1);

app.use(compression());
const largeJsonParser = express.json({ limit: LARGE_JSON_LIMIT });
for (const largeRoutePrefix of [
  '/api/antiplagiarism',
  '/api/gemini',
  '/api/wz507/gemini-adapt-article',
  '/api/firebase/rules',
]) {
  app.use(largeRoutePrefix, largeJsonParser);
}
app.use(express.json({ limit: DEFAULT_JSON_LIMIT }));

// Cabeçalhos HTTP de segurança via Helmet (preserva iframe do Google AI Studio e popups Firebase)
for (const middleware of createSecurityHeadersMiddlewares()) {
  app.use(middleware);
}

// Registro modular de rotas por domínio
registerSecurityAndWaybackRoutes(app);
registerHealthAndMediaRoutes(app);
registerFirebaseRulesRoutes(app);
registerGeminiRoutes(app);
registerAntiplagiarismRoutes(app);
registerWz507Routes(app);
registerAcademicRoutes(app);

// -------------------------------------------------------------
// Servidor Vite / Estático
// -------------------------------------------------------------
async function startServer() {
  const distPath = path.join(process.cwd(), 'dist');
  const isBundledServer =
    typeof __filename !== 'undefined' && __filename.endsWith(`${path.sep}server.cjs`);
  const useStaticBuild =
    process.env.NODE_ENV === 'production' ||
    (isBundledServer && fs.existsSync(path.join(distPath, 'index.html')) && process.env.VITE_DEV !== 'true');

  if (!useStaticBuild) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Provide clean Vite client without websocket errors in container sandbox
    app.get('/@vite/client', (req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(`
import "/node_modules/vite/dist/client/env.mjs";

const sheetsMap = new Map();
let lastInsertedStyle;
const cspNonce = typeof document !== 'undefined' ? document.querySelector('meta[property=csp-nonce]')?.nonce : undefined;

export function updateStyle(id, content) {
  if (typeof document === 'undefined') return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (cspNonce) {
      style.setAttribute('nonce', cspNonce);
    }
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => {
        lastInsertedStyle = void 0;
      }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}

export function removeStyle(id) {
  if (typeof document === 'undefined') return;
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}

class FakeHMRContext {
  constructor(ownerPath) {
    this.ownerPath = ownerPath;
    this.data = {};
  }
  accept() {}
  acceptDeps() {}
  acceptExports() {}
  dispose() {}
  prune() {}
  decline() {}
  invalidate() {}
  on() {}
  off() {}
  send() {}
}

export function createHotContext(ownerPath) {
  return new FakeHMRContext(ownerPath);
}

export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') {
    return url;
  }
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}

export class ErrorOverlay extends (typeof HTMLElement !== 'undefined' ? HTMLElement : Object) {}
if (typeof customElements !== 'undefined' && !customElements.get('vite-error-overlay')) {
  customElements.define('vite-error-overlay', ErrorOverlay);
}
      `);
    });

    app.use(vite.middlewares);
  } else {
    app.use(
      '/assets',
      express.static(path.join(distPath, 'assets'), {
        maxAge: '1y',
        immutable: true,
        setHeaders: (res) => {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        },
      })
    );
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html') || filePath.endsWith('sw.js') || filePath.endsWith('workbox-')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[WikiWorldWeb] Servidor rodando em http://0.0.0.0:${PORT} com suporte a Gemini API e AI Studio`);
  });
}

startServer();

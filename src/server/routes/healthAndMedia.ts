import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import { lookupExternalIdentifier } from '../../services/externalIdentifierService';
import type { IdentifierMode } from '../../utils/identifierLookup';
import { externalLookupRateLimit, networkCheckRateLimit } from '../auth';

const ALLOWED_IDENTIFIER_MODES = new Set<IdentifierMode>(['auto', 'isbn', 'issn', 'doi', 'cid']);
const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a)$/i;

function parseIdentifierMode(raw: unknown): IdentifierMode {
  if (typeof raw === 'string' && ALLOWED_IDENTIFIER_MODES.has(raw as IdentifierMode)) {
    return raw as IdentifierMode;
  }
  return 'auto';
}

/**
 * Registra rotas de saúde/diagnóstico, conectividade GitHub, busca por identificadores
 * externos (ISBN, ISSN, DOI, CID), biblioteca local de áudio e PDF institucional.
 */
export function registerHealthAndMediaRoutes(app: Express): void {
  // Documento oficial em PDF: "Irregularidades da Wikipédia e Wikimedia Foundation"
  app.get(
    [
      '/api/documents/irregularidades-wikipedia.pdf',
      '/api/documents/irregularidades-wikipedia',
      '/api/documents/irregularidades-pdf',
      '/documents/Irregularidades da Wikipédia e Wikimedia Foundation.pdf',
      '/documents/irregularidades-wikipedia-wikimedia-foundation.pdf',
      '/Irregularidades da Wikipédia e Wikimedia Foundation.pdf',
      '/irregularidades-wikipedia-wikimedia-foundation.pdf',
    ],
    (_req: Request, res: Response) => {
      const filePath = path.join(
        process.cwd(),
        'public',
        'Irregularidades da Wikipédia e Wikimedia Foundation.pdf'
      );
      if (fs.existsSync(filePath)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          'inline; filename="Irregularidades da Wikipédia e Wikimedia Foundation.pdf"'
        );
        return res.sendFile(filePath);
      }
      res.status(404).json({ error: 'Documento PDF não encontrado.' });
    }
  );

  // Health check endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
  });

  app.get('/api/ping', async (req: Request, res: Response) => {
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
    });

    const checkGitHub = req.query.github !== 'false';
    let githubTelemetry: {
      isReachable: boolean;
      latencyMs: number | null;
      target: string;
      checkedAt: number;
      statusCode?: number;
      error?: string;
    } | null = null;

    if (checkGitHub) {
      const ghTarget = 'https://api.github.com/repos/WazzimaGiygg/Wiki-alternative';
      const ghStart = performance.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);

        const ghRes = await fetch(ghTarget, {
          method: 'GET',
          headers: {
            'User-Agent': 'WikiWorldWeb-V4.1-OnlineStatusVerifier/1.0',
            Accept: 'application/vnd.github.v3+json',
          },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        const ghLatency = Math.max(1, Math.round(performance.now() - ghStart));
        // Mesmo com rate-limit HTTP 403 ou redirect 301, a rota para o GitHub está 100% online
        const isReachable = ghRes.status < 500;
        githubTelemetry = {
          isReachable,
          latencyMs: ghLatency,
          target: 'https://github.com/WazzimaGiygg/Wiki-alternative',
          checkedAt: Date.now(),
          statusCode: ghRes.status,
        };
      } catch (err: any) {
        githubTelemetry = {
          isReachable: false,
          latencyMs: null,
          target: 'https://github.com/WazzimaGiygg/Wiki-alternative',
          checkedAt: Date.now(),
          error:
            err?.name === 'AbortError'
              ? 'Timeout na conexão com o GitHub'
              : err?.message || 'Falha de rede ao contatar GitHub',
        };
      }
    }

    res.json({
      status: 'online',
      timestamp: Date.now(),
      serverTime: new Date().toISOString(),
      uptime: process.uptime(),
      github: githubTelemetry,
    });
  });

  app.get('/api/network/github', networkCheckRateLimit, async (_req: Request, res: Response) => {
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
    });
    const ghTarget = 'https://api.github.com/repos/WazzimaGiygg/Wiki-alternative';
    const start = performance.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const ghRes = await fetch(ghTarget, {
        method: 'GET',
        headers: {
          'User-Agent': 'WikiWorldWeb-V4.1-OnlineStatusVerifier/1.0',
          Accept: 'application/vnd.github.v3+json',
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const latency = Math.max(1, Math.round(performance.now() - start));
      res.json({
        isReachable: ghRes.status < 500,
        latencyMs: latency,
        target: 'https://github.com/WazzimaGiygg/Wiki-alternative',
        statusCode: ghRes.status,
        checkedAt: Date.now(),
      });
    } catch (err: any) {
      res.json({
        isReachable: false,
        latencyMs: null,
        target: 'https://github.com/WazzimaGiygg/Wiki-alternative',
        error: err?.message || 'Falha de conexão ao GitHub',
        checkedAt: Date.now(),
      });
    }
  });

  // Busca Externa por Identificador (ISBN, ISSN, DOI, CID)
  app.get(
    '/api/external/lookup-identifier',
    externalLookupRateLimit,
    async (req: Request, res: Response) => {
      try {
        const query =
          typeof req.query.q === 'string'
            ? req.query.q
            : typeof req.query.value === 'string'
              ? req.query.value
              : '';
        const mode = parseIdentifierMode(req.query.type ?? req.query.mode);
        const result = await lookupExternalIdentifier(query, mode);
        res.setHeader('Cache-Control', 'no-store');
        return res.status(result.status).json(result.body);
      } catch (err: any) {
        return res.status(502).json({
          error: err?.message || 'Erro ao consultar repositórios externos.',
        });
      }
    }
  );

  app.post(
    '/api/external/lookup-identifier',
    externalLookupRateLimit,
    async (req: Request, res: Response) => {
      try {
        const query =
          typeof req.body?.query === 'string'
            ? req.body.query
            : typeof req.body?.value === 'string'
              ? req.body.value
              : '';
        const mode = parseIdentifierMode(req.body?.mode ?? req.body?.type);
        const result = await lookupExternalIdentifier(query, mode);
        res.setHeader('Cache-Control', 'no-store');
        return res.status(result.status).json(result.body);
      } catch (err: any) {
        return res.status(502).json({
          error: err?.message || 'Erro ao consultar repositórios externos.',
        });
      }
    }
  );

  // Biblioteca de Músicas Locais (Editor de Vídeo Alpha Player V1)
  app.get('/api/music', (_req: Request, res: Response) => {
    try {
      const publicMusicDir = path.join(process.cwd(), 'public', 'music');
      const distMusicDir = path.join(process.cwd(), 'dist', 'music');
      const musicRoot = fs.existsSync(publicMusicDir)
        ? publicMusicDir
        : fs.existsSync(distMusicDir)
          ? distMusicDir
          : null;

      if (!musicRoot) {
        return res.json({ folder: 'public/music', total: 0, tracks: [] });
      }

      const resolvedRoot = path.resolve(musicRoot);
      const tracks: Array<{
        id: string;
        name: string;
        fileName: string;
        folder: string;
        url: string;
        sizeBytes: number;
        modifiedAt: string;
      }> = [];

      const walk = (dir: string, relDir: string) => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          if (entry.name.startsWith('.')) continue;
          const fullPath = path.resolve(dir, entry.name);
          if (!fullPath.startsWith(resolvedRoot + path.sep)) continue;
          const relPath = relDir ? `${relDir}/${entry.name}` : entry.name;
          if (entry.isDirectory()) {
            walk(fullPath, relPath);
          } else if (entry.isFile() && AUDIO_EXT_RE.test(entry.name)) {
            const stat = fs.statSync(fullPath);
            const baseName = entry.name.replace(AUDIO_EXT_RE, '').replace(/[_-]+/g, ' ').trim();
            const prettyName = baseName
              .split(/\s+/)
              .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
              .join(' ');
            const url = `/music/${relPath.split('/').map(encodeURIComponent).join('/')}`;
            const id = `repo-music-${relPath.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
            tracks.push({
              id,
              name: prettyName || entry.name,
              fileName: entry.name,
              folder: relDir || 'raiz',
              url,
              sizeBytes: stat.size,
              modifiedAt: stat.mtime.toISOString(),
            });
          }
        }
      };

      walk(resolvedRoot, '');
      tracks.sort((a, b) => a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name));
      res.setHeader('Cache-Control', 'no-store');
      return res.json({ folder: 'public/music', total: tracks.length, tracks });
    } catch (err: any) {
      return res.status(500).json({
        error: err?.message || 'Erro ao listar trilhas de public/music.',
        folder: 'public/music',
        total: 0,
        tracks: [],
      });
    }
  });
}

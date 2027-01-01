import dns from 'node:dns';
import net from 'node:net';
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { isSafePublicHttpUrl } from '../services/similarityEngine';

export const DEFAULT_JSON_LIMIT = '1mb';
export const LARGE_JSON_LIMIT = '10mb';

export interface RateLimitResult {
  allowed: boolean;
  retryAfter?: number;
  remaining: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/**
 * Limitador de taxa em memória com expiração por TTL e teto de entradas
 * para evitar crescimento indefinido de memória em processos de longa duração.
 * Compatível com execução stateless/serverless (Vercel) sem dependências externas pagas.
 */
export class TtlRateLimiter {
  private readonly entries = new Map<string, RateLimitEntry>();
  private readonly maxEntries: number;
  private lastPruneAt = 0;
  private readonly pruneIntervalMs: number;

  constructor(options?: { maxEntries?: number; pruneIntervalMs?: number }) {
    this.maxEntries = Math.max(100, options?.maxEntries ?? 5000);
    this.pruneIntervalMs = Math.max(1000, options?.pruneIntervalMs ?? 60_000);
  }

  get size(): number {
    return this.entries.size;
  }

  prune(now = Date.now()): number {
    let removed = 0;
    for (const [key, entry] of this.entries) {
      if (now > entry.resetAt) {
        this.entries.delete(key);
        removed += 1;
      }
    }
    if (this.entries.size > this.maxEntries) {
      const overflow = this.entries.size - this.maxEntries;
      let count = 0;
      for (const key of this.entries.keys()) {
        this.entries.delete(key);
        removed += 1;
        count += 1;
        if (count >= overflow) break;
      }
    }
    this.lastPruneAt = now;
    return removed;
  }

  check(key: string, maxRequests: number, windowMs: number, now = Date.now()): RateLimitResult {
    const safeKey = (key || 'unknown').slice(0, 128);
    if (now - this.lastPruneAt >= this.pruneIntervalMs || this.entries.size >= this.maxEntries) {
      this.prune(now);
    }

    const record = this.entries.get(safeKey);
    if (!record || now > record.resetAt) {
      this.entries.set(safeKey, { count: 1, resetAt: now + windowMs });
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - 1),
      };
    }

    if (record.count >= maxRequests) {
      const retryAfter = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      return {
        allowed: false,
        retryAfter,
        remaining: 0,
      };
    }

    record.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - record.count),
    };
  }
}

/**
 * Remove entradas expiradas e limita o tamanho de caches em memória com timestamp.
 */
export function pruneTtlCache<K, V extends { timestamp: number }>(
  cache: Map<K, V>,
  ttlMs: number,
  maxEntries = 1000,
  now = Date.now()
): number {
  let removed = 0;
  for (const [key, entry] of cache) {
    if (now - entry.timestamp >= ttlMs) {
      cache.delete(key);
      removed += 1;
    }
  }
  if (cache.size > maxEntries) {
    const overflow = cache.size - maxEntries;
    let count = 0;
    for (const key of cache.keys()) {
      cache.delete(key);
      removed += 1;
      count += 1;
      if (count >= overflow) break;
    }
  }
  return removed;
}

/**
 * Obtém o IP do cliente confiando no Express (`trust proxy = 1`) em vez de
 * confiar diretamente em cabeçalhos `X-Forwarded-For` potencialmente forjáveis.
 */
export function resolveClientIp(req: Pick<Request, 'ip' | 'socket'>): string {
  let raw = (req.ip || req.socket?.remoteAddress || 'unknown').trim();
  if (raw.startsWith('::ffff:')) raw = raw.slice(7);
  if (raw.startsWith('[') && raw.includes(']')) raw = raw.slice(1, raw.indexOf(']'));
  if (raw.includes(':') && raw.indexOf(':') === raw.lastIndexOf(':') && raw.includes('.')) {
    raw = raw.split(':')[0];
  }
  return raw.slice(0, 64) || 'unknown';
}

/**
 * Cria middleware Express de rate limit por IP utilizando TtlRateLimiter.
 */
export function createIpRateLimitMiddleware(
  limiter: TtlRateLimiter,
  options: {
    bucket: string;
    maxRequests: number;
    windowMs: number;
    message?: string;
  }
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const clientIp = resolveClientIp(req);
    const result = limiter.check(
      `${options.bucket}:${clientIp}`,
      options.maxRequests,
      options.windowMs
    );
    if (!result.allowed) {
      if (result.retryAfter) {
        res.setHeader('Retry-After', String(result.retryAfter));
      }
      return res.status(429).json({
        error:
          options.message ||
          `Limite temporário de requisições atingido. Aguarde ${result.retryAfter ?? 60} segundos e tente novamente.`,
        retryAfter: result.retryAfter,
      });
    }
    return next();
  };
}

/**
 * Verifica se um endereço IPv4 ou IPv6 pertence a faixa privada, loopback,
 * link-local, metadados de nuvem, CGNAT, documentação, multicast ou reservada.
 */
export function isPrivateResolvedIp(ip: string): boolean {
  const clean = ip.toLowerCase().trim().replace(/^\[|\]$/g, '');
  if (!clean) return true;

  const ipVersion = net.isIP(clean);
  if (ipVersion === 0) return true;

  if (ipVersion === 6) {
    const normalized = clean.split('%')[0];
    if (
      normalized === '::' ||
      normalized === '::1' ||
      normalized === '0:0:0:0:0:0:0:0' ||
      normalized === '0:0:0:0:0:0:0:1'
    ) {
      return true;
    }
    if (normalized.startsWith('::ffff:')) {
      const mapped = normalized.slice(7);
      if (net.isIP(mapped) === 4) {
        return isPrivateResolvedIp(mapped);
      }
      // Representação hexadecimal de IPv4-mapeado (ex.: ::ffff:7f00:1)
      const hexMatch = mapped.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
      if (hexMatch) {
        const hi = parseInt(hexMatch[1], 16);
        const lo = parseInt(hexMatch[2], 16);
        const v4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
        return isPrivateResolvedIp(v4);
      }
      return true;
    }
    // fe80::/10 link-local, fc00::/7 ULA, ff00::/8 multicast, 2001:db8::/32 doc
    if (
      /^fe[89ab][0-9a-f]:/i.test(normalized) ||
      /^f[cd][0-9a-f]{2}:/i.test(normalized) ||
      /^ff[0-9a-f]{2}:/i.test(normalized) ||
      normalized.startsWith('2001:db8:') ||
      normalized.startsWith('2001:0db8:') ||
      normalized.startsWith('100::')
    ) {
      return true;
    }
    return false;
  }

  const parts = clean.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [o1, o2, o3] = parts;

  if (o1 === 0 || o1 === 10 || o1 === 127) return true;
  if (o1 === 100 && o2 >= 64 && o2 <= 127) return true; // CGNAT 100.64.0.0/10
  if (o1 === 169 && o2 === 254) return true; // link-local / metadata 169.254.0.0/16
  if (o1 === 172 && o2 >= 16 && o2 <= 31) return true; // RFC1918
  if (o1 === 192 && o2 === 0 && (o3 === 0 || o3 === 2)) return true; // IETF / TEST-NET-1
  if (o1 === 192 && o2 === 168) return true; // RFC1918
  if (o1 === 198 && (o2 === 18 || o2 === 19)) return true; // benchmarking 198.18.0.0/15
  if (o1 === 198 && o2 === 51 && o3 === 100) return true; // TEST-NET-2
  if (o1 === 203 && o2 === 0 && o3 === 113) return true; // TEST-NET-3
  if (o1 >= 224) return true; // multicast & reservado (224.0.0.0/4+)

  return false;
}

/**
 * Lê corpo de resposta HTTP em streaming com limite rígido de bytes,
 * evitando consumo excessivo de memória em respostas remotas muito grandes.
 */
export async function readResponseTextWithLimit(
  response: globalThis.Response,
  maxBytes: number
): Promise<string> {
  if (!response.body || typeof response.body.getReader !== 'function') {
    const text = await response.text();
    return text.slice(0, maxBytes);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      const remaining = maxBytes - totalBytes;
      if (remaining <= 0) {
        await reader.cancel().catch(() => {});
        break;
      }
      if (value.byteLength > remaining) {
        chunks.push(value.subarray(0, remaining));
        totalBytes += remaining;
        await reader.cancel().catch(() => {});
        break;
      }
      chunks.push(value);
      totalBytes += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged);
}

export interface SafePublicFetchOptions {
  maxRedirects?: number;
  timeoutMs?: number;
  headers?: Record<string, string>;
  validateHopUrl?: (url: string) => string | null;
  dnsLookup?: (hostname: string) => Promise<Array<{ address: string }>>;
  fetchImpl?: typeof fetch;
}

export interface SafePublicFetchResult {
  finalUrl: string;
  response: globalThis.Response;
}

/**
 * Executa requisição GET pública validando esquema/host/IP em cada salto de redirecionamento.
 */
export async function safePublicFetch(
  initialUrl: string,
  options: SafePublicFetchOptions = {}
): Promise<SafePublicFetchResult> {
  const maxRedirects = options.maxRedirects ?? 3;
  const timeoutMs = options.timeoutMs ?? 8500;
  const doLookup =
    options.dnsLookup ??
    ((hostname: string) => dns.promises.lookup(hostname, { all: true }));
  const doFetch = options.fetchImpl ?? fetch;

  let currentUrl = initialUrl;

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    if (options.validateHopUrl) {
      const customErr = options.validateHopUrl(currentUrl);
      if (customErr) {
        throw new Error(customErr);
      }
    }

    if (!isSafePublicHttpUrl(currentUrl)) {
      throw new Error(
        'URL bloqueada pela política de segurança (apenas endereços públicos HTTP/HTTPS são permitidos).'
      );
    }

    const parsed = new URL(currentUrl);
    if (net.isIP(parsed.hostname.replace(/^\[|\]$/g, '')) !== 0) {
      if (isPrivateResolvedIp(parsed.hostname)) {
        throw new Error('Endereço de destino privado/interno bloqueado por segurança.');
      }
    } else {
      const records = await doLookup(parsed.hostname);
      if (!records || records.length === 0 || records.some((r) => isPrivateResolvedIp(r.address))) {
        throw new Error('Endereço de destino resolveu para rede privada/interna bloqueada por segurança.');
      }
    }

    const response = await doFetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: options.headers,
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        throw new Error(`Redirecionamento HTTP ${response.status} sem destino.`);
      }
      currentUrl = new URL(location, currentUrl).toString();
      continue;
    }

    return { finalUrl: currentUrl, response };
  }

  throw new Error('Limite de redirecionamentos excedido.');
}

/**
 * Decodifica entidades HTML básicas de texto extraído de páginas públicas.
 */
export function decodeHtmlEntitiesBasic(str: string): string {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code >= 32 && code <= 1114111
        ? String.fromCharCode(code)
        : ' ';
    });
}

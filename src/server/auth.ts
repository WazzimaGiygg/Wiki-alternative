import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response } from 'express';
import { TtlRateLimiter, createIpRateLimitMiddleware } from './httpSecurity';

export const SUPERADMIN_EMAIL = 'pedrohenriquecardonaperes@gmail.com';

export interface VerifiedFirebaseUser {
  uid: string;
  email?: string;
  emailVerified?: boolean;
}

let cachedFirebaseApiKey: string | null = null;

function getFirebaseApiKey(): string | null {
  if (cachedFirebaseApiKey) return cachedFirebaseApiKey;
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (cfg && cfg.apiKey) {
        cachedFirebaseApiKey = cfg.apiKey;
        return cachedFirebaseApiKey;
      }
    }
  } catch (err) {
    console.error('Erro ao ler firebase-applet-config.json:', err);
  }
  return process.env.VITE_FIREBASE_API_KEY || null;
}

/**
 * Extrai Bearer token do header `Authorization` (sem aceitar query strings).
 */
export function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization;
  return authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
}

export async function verifyFirebaseIdToken(
  token: string
): Promise<VerifiedFirebaseUser | null> {
  if (!token || typeof token !== 'string') return null;
  const apiKey = getFirebaseApiKey();
  if (!apiKey) {
    console.warn('[Auth] Firebase API Key não configurada para verificação de token.');
    return null;
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }),
      }
    );

    if (!res.ok) {
      console.warn(`[Auth] Falha na validação do token Firebase (status ${res.status}).`);
      return null;
    }

    const data = (await res.json()) as {
      users?: Array<{ localId: string; email?: string; emailVerified?: boolean }>;
    };
    if (data.users && data.users.length > 0 && data.users[0].localId) {
      return {
        uid: data.users[0].localId,
        email: data.users[0].email,
        emailVerified: Boolean(data.users[0].emailVerified),
      };
    }
    return null;
  } catch (err) {
    console.error(
      '[Auth] Erro ao verificar token Firebase:',
      err instanceof Error ? err.message : 'erro desconhecido'
    );
    return null;
  }
}

// Limitadores de taxa em memória com expiração TTL e teto de entradas
export const antiplagiarismRateLimiter = new TtlRateLimiter({ maxEntries: 3000 });
export const geminiRateLimiter = new TtlRateLimiter({ maxEntries: 3000 });
export const publicApiRateLimiter = new TtlRateLimiter({ maxEntries: 5000 });
export const searchGroundingRateLimiter = new TtlRateLimiter({ maxEntries: 3000 });

export function checkAntiplagiarismRateLimit(
  userUid: string,
  maxRequests = 10,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfter?: number } {
  const res = antiplagiarismRateLimiter.check(userUid, maxRequests, windowMs);
  return { allowed: res.allowed, retryAfter: res.retryAfter };
}

export function checkGeminiRateLimit(
  userUid: string,
  maxRequests = 25,
  windowMs = 5 * 60 * 1000
): { allowed: boolean; retryAfter?: number } {
  const res = geminiRateLimiter.check(userUid, maxRequests, windowMs);
  return { allowed: res.allowed, retryAfter: res.retryAfter };
}

export const securityCheckRateLimit = createIpRateLimitMiddleware(publicApiRateLimiter, {
  bucket: 'security-check',
  maxRequests: 30,
  windowMs: 60_000,
});
export const externalLookupRateLimit = createIpRateLimitMiddleware(publicApiRateLimiter, {
  bucket: 'external-lookup',
  maxRequests: 30,
  windowMs: 60_000,
});
export const academicProxyRateLimit = createIpRateLimitMiddleware(publicApiRateLimiter, {
  bucket: 'academic-proxy',
  maxRequests: 30,
  windowMs: 60_000,
});
export const academicFetchRateLimit = createIpRateLimitMiddleware(publicApiRateLimiter, {
  bucket: 'academic-fetch',
  maxRequests: 15,
  windowMs: 60_000,
});
export const networkCheckRateLimit = createIpRateLimitMiddleware(publicApiRateLimiter, {
  bucket: 'network-check',
  maxRequests: 20,
  windowMs: 60_000,
});

export async function authenticateGeminiRequest(
  req: Request,
  res: Response
): Promise<VerifiedFirebaseUser | null> {
  const token =
    extractBearerToken(req) ||
    (typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '');

  if (!token) {
    res.status(401).json({
      error:
        'Autenticação necessária. É obrigatório fornecer um token de autenticação válido do Firebase (Bearer token) para utilizar os recursos de IA Gemini.',
    });
    return null;
  }

  const verified = await verifyFirebaseIdToken(token);
  if (!verified) {
    res.status(403).json({
      error: 'Token de autenticação do Firebase inválido ou expirado.',
    });
    return null;
  }

  const rateCheck = checkGeminiRateLimit(verified.uid);
  if (!rateCheck.allowed) {
    if (rateCheck.retryAfter) res.setHeader('Retry-After', String(rateCheck.retryAfter));
    res.status(429).json({
      error: `Limite de requisições de IA atingido temporariamente. Por favor aguarde ${rateCheck.retryAfter} segundos antes de tentar novamente.`,
      retryAfter: rateCheck.retryAfter,
    });
    return null;
  }

  return verified;
}

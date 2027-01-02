import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Request, Response } from 'express';
import {
  SUPERADMIN_EMAIL,
  extractBearerToken,
  verifyFirebaseIdToken,
  checkAntiplagiarismRateLimit,
  checkGeminiRateLimit,
  authenticateGeminiRequest,
  securityCheckRateLimit,
} from '../src/server/auth';
import {
  resolveValidGeminiModel,
  sanitizeGeminiConfig,
  getHttpStatusFromGeminiError,
  formatGeminiErrorMessage,
  generateWithFallback,
} from '../src/server/geminiClient';

function createMockResponse() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown = undefined;

  const res = {
    setHeader: vi.fn((k: string, v: string) => {
      headers[k] = v;
    }),
    status: vi.fn((code: number) => {
      statusCode = code;
      return res;
    }),
    json: vi.fn((payload: unknown) => {
      body = payload;
      return res;
    }),
    getStatus: () => statusCode,
    getBody: () => body,
    getHeaders: () => headers,
  };

  return res as unknown as Response & {
    getStatus: () => number;
    getBody: () => any;
    getHeaders: () => Record<string, string>;
  };
}

describe('src/server/auth', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('expõe o email de superadmin esperado', () => {
    expect(SUPERADMIN_EMAIL).toContain('@');
  });

  it('extrai Bearer token apenas do cabeçalho Authorization', () => {
    const reqWithToken = {
      headers: { authorization: 'Bearer   abc.def.ghi  ' },
      query: { token: 'nao-deve-usar' },
    } as unknown as Request;
    expect(extractBearerToken(reqWithToken)).toBe('abc.def.ghi');

    const reqWithoutBearer = {
      headers: { authorization: 'Basic 12345' },
    } as unknown as Request;
    expect(extractBearerToken(reqWithoutBearer)).toBe('');

    const reqEmpty = { headers: {} } as unknown as Request;
    expect(extractBearerToken(reqEmpty)).toBe('');
  });

  it('retorna null para token vazio sem chamar fetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    expect(await verifyFirebaseIdToken('')).toBeNull();
    expect(await verifyFirebaseIdToken(null as unknown as string)).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('valida token Firebase com sucesso e trata erros da API', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        users: [{ localId: 'uid-123', email: 'user@example.com', emailVerified: true }],
      }),
    } as globalThis.Response);

    const user = await verifyFirebaseIdToken('valid-token');
    expect(user).toEqual({
      uid: 'uid-123',
      email: 'user@example.com',
      emailVerified: true,
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ users: [] }),
    } as globalThis.Response);
    expect(await verifyFirebaseIdToken('empty-users')).toBeNull();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 400,
    } as globalThis.Response);
    expect(await verifyFirebaseIdToken('bad-token')).toBeNull();

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('network down'));
    expect(await verifyFirebaseIdToken('net-fail')).toBeNull();
  });

  it('aplica rate limiting independente para antiplágio e Gemini', () => {
    const plagUid = `u-plag-${Date.now()}`;
    const gemUid = `u-gem-${Date.now()}`;
    expect(checkAntiplagiarismRateLimit(plagUid, 2, 60_000).allowed).toBe(true);
    expect(checkAntiplagiarismRateLimit(plagUid, 2, 60_000).allowed).toBe(true);
    const blockedPlag = checkAntiplagiarismRateLimit(plagUid, 2, 60_000);
    expect(blockedPlag.allowed).toBe(false);
    expect(blockedPlag.retryAfter).toBeGreaterThan(0);

    expect(checkGeminiRateLimit(gemUid, 1, 60_000).allowed).toBe(true);
    const blockedGem = checkGeminiRateLimit(gemUid, 1, 60_000);
    expect(blockedGem.allowed).toBe(false);
    expect(blockedGem.retryAfter).toBeGreaterThan(0);
  });

  it('authenticateGeminiRequest rejeita ausente (401), inválido (403) e excesso (429)', async () => {
    const res401 = createMockResponse();
    const out401 = await authenticateGeminiRequest({ headers: {}, body: {} } as Request, res401);
    expect(out401).toBeNull();
    expect(res401.getStatus()).toBe(401);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 400,
    } as globalThis.Response);
    const res403 = createMockResponse();
    const out403 = await authenticateGeminiRequest(
      { headers: { authorization: 'Bearer invalid' }, body: {} } as Request,
      res403
    );
    expect(out403).toBeNull();
    expect(res403.getStatus()).toBe(403);

    const rateUid = `rate-user-${Date.now()}`;
    // Aceita token no body como fallback legado e bloqueia após 25 chamadas
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () =>
        ({
          ok: true,
          json: async () => ({ users: [{ localId: rateUid, email: 'a@b.com', emailVerified: false }] }),
        }) as globalThis.Response
    );
    for (let i = 0; i < 25; i++) {
      const okRes = createMockResponse();
      const verified = await authenticateGeminiRequest(
        { headers: {}, body: { idToken: 'tok-body' } } as Request,
        okRes
      );
      expect(verified?.uid).toBe(rateUid);
    }

    const res429 = createMockResponse();
    const blocked = await authenticateGeminiRequest(
      { headers: { authorization: 'Bearer tok-body' }, body: {} } as Request,
      res429
    );
    expect(blocked).toBeNull();
    expect(res429.getStatus()).toBe(429);
    expect(res429.getHeaders()['Retry-After']).toBeDefined();
  });

  it('middleware de rate limit de segurança permite requisição normal', () => {
    const req = {
      ip: '203.0.113.10',
      headers: {},
      socket: { remoteAddress: '203.0.113.10' },
    } as unknown as Request;
    const res = createMockResponse();
    const next = vi.fn();
    securityCheckRateLimit(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe('src/server/geminiClient', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('resolve modelos válidos e faz fallback de modelos antigos/inválidos', () => {
    expect(resolveValidGeminiModel()).toBe('gemini-4-hydrogen');
    expect(resolveValidGeminiModel('  ')).toBe('gemini-4-hydrogen');
    expect(resolveValidGeminiModel('gemini-3.1-flash-lite')).toBe('gemini-3.1-flash-lite');
    expect(resolveValidGeminiModel('gemini-4-carbon')).toBe('gemini-4-carbon');
    expect(resolveValidGeminiModel('gemini-2.5-flash')).toBe('gemini-4-hydrogen');
  });

  it('remove parâmetros legados de amostragem em modelos gemini-4-*', () => {
    expect(sanitizeGeminiConfig('gemini-4-hydrogen', undefined)).toBeUndefined();

    const g4 = sanitizeGeminiConfig('gemini-4-hydrogen', {
      temperature: 0.5,
      topP: 0.9,
      topK: 40,
      candidateCount: 2,
      systemInstruction: 'Seja conciso',
    });
    expect(g4).toEqual({ systemInstruction: 'Seja conciso' });

    const g3 = sanitizeGeminiConfig('gemini-3.1-flash-lite', {
      temperature: 0.2,
      topP: 0.8,
    });
    expect(g3).toEqual({ temperature: 0.2, topP: 0.8 });
  });

  it('mapeia status HTTP e mensagens amigáveis para erros do Gemini', () => {
    expect(getHttpStatusFromGeminiError({ status: 503 })).toBe(503);
    expect(getHttpStatusFromGeminiError(new Error('RESOURCE_EXHAUSTED quota'))).toBe(429);
    expect(getHttpStatusFromGeminiError(new Error('PERMISSION_DENIED'))).toBe(403);
    expect(getHttpStatusFromGeminiError(new Error('API_KEY_INVALID'))).toBe(400);
    expect(getHttpStatusFromGeminiError(new Error('NOT_FOUND model'))).toBe(404);
    expect(getHttpStatusFromGeminiError(new Error('unexpected failure'))).toBe(500);

    expect(formatGeminiErrorMessage({ status: 429 }).status).toBe(429);
    expect(formatGeminiErrorMessage({ status: 403 }).message).toContain('GEMINI_API_KEY');
    expect(formatGeminiErrorMessage({ status: 404 }).status).toBe(404);
    expect(formatGeminiErrorMessage(new Error('boom')).message).toBe('boom');
  });

  it('generateWithFallback executa sucesso, pula 404 e interrompe em 403', async () => {
    const okAi = {
      models: {
        generateContent: vi.fn().mockResolvedValue({ text: 'ok' }),
      },
    } as any;
    const res = await generateWithFallback(okAi, 'gemini-4-hydrogen', {
      contents: 'hello',
      config: { temperature: 0.9 },
    });
    expect(res.usedModel).toBe('gemini-4-hydrogen');
    expect(res.response.text).toBe('ok');
    expect(okAi.models.generateContent.mock.calls[0][0].config).toEqual({});

    const fallbackAi = {
      models: {
        generateContent: vi
          .fn()
          .mockRejectedValueOnce(Object.assign(new Error('NOT_FOUND'), { status: 404 }))
          .mockResolvedValueOnce({ text: 'from-fallback' }),
      },
    } as any;
    const fallbackRes = await generateWithFallback(fallbackAi, 'gemini-4-neon', {
      contents: 'hello',
    });
    expect(fallbackRes.usedModel).toBe('gemini-4-hydrogen');
    expect(fallbackRes.response.text).toBe('from-fallback');

    const authErrAi = {
      models: {
        generateContent: vi.fn().mockRejectedValue(Object.assign(new Error('PERMISSION_DENIED'), { status: 403 })),
      },
    } as any;
    await expect(
      generateWithFallback(authErrAi, 'gemini-4-hydrogen', { contents: 'hello' })
    ).rejects.toThrow('PERMISSION_DENIED');
    expect(authErrAi.models.generateContent).toHaveBeenCalledTimes(1);
  });

  it('generateWithFallback ativa cooldown temporário após 429', async () => {
    const quotaAi = {
      models: {
        generateContent: vi
          .fn()
          .mockRejectedValueOnce(Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 }))
          .mockRejectedValueOnce(Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 })),
      },
    } as any;

    await expect(
      generateWithFallback(quotaAi, 'gemini-4-hydrogen', { contents: 'test' })
    ).rejects.toThrow('RESOURCE_EXHAUSTED');

    await expect(
      generateWithFallback(
        quotaAi,
        'gemini-4-hydrogen',
        { contents: 'test' },
        5000,
        { respectQuotaCooldown: true }
      )
    ).rejects.toMatchObject({ status: 429 });
  });
});

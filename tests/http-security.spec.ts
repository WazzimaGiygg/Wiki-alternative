import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  TtlRateLimiter,
  isPrivateResolvedIp,
  pruneTtlCache,
  readResponseTextWithLimit,
  resolveClientIp,
  safePublicFetch,
} from '../src/server/httpSecurity';
import {
  ALLOWED_FRAME_ANCESTORS,
  PERMISSIONS_POLICY_VALUE,
} from '../src/server/securityHeaders';

describe('httpSecurity — utilitários compartilhados de proteção do backend', () => {
  it('TtlRateLimiter aplica limite por janela, expira e poda entradas excedentes', () => {
    const limiter = new TtlRateLimiter({ maxEntries: 100, pruneIntervalMs: 1000 });
    const t0 = 1_000_000;

    expect(limiter.check('ip:1.2.3.4', 2, 10_000, t0)).toEqual({
      allowed: true,
      remaining: 1,
    });
    expect(limiter.check('ip:1.2.3.4', 2, 10_000, t0 + 100)).toEqual({
      allowed: true,
      remaining: 0,
    });

    const blocked = limiter.check('ip:1.2.3.4', 2, 10_000, t0 + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfter).toBeGreaterThanOrEqual(1);

    // Após expirar a janela, libera novamente
    expect(limiter.check('ip:1.2.3.4', 2, 10_000, t0 + 10_500)).toEqual({
      allowed: true,
      remaining: 1,
    });

    // Garante teto de entradas
    for (let i = 0; i < 150; i += 1) {
      limiter.check(`bulk:${i}`, 5, 60_000, t0 + 11_000);
    }
    expect(limiter.size).toBeLessThanOrEqual(101);
  });

  it('pruneTtlCache remove itens expirados e respeita limite máximo', () => {
    const cache = new Map<string, { data: string; timestamp: number }>();
    const now = 100_000;
    cache.set('old', { data: 'a', timestamp: now - 20_000 });
    cache.set('fresh1', { data: 'b', timestamp: now - 1_000 });
    cache.set('fresh2', { data: 'c', timestamp: now - 500 });
    cache.set('fresh3', { data: 'd', timestamp: now });

    const removed = pruneTtlCache(cache, 10_000, 2, now);
    expect(removed).toBe(2);
    expect(cache.has('old')).toBe(false);
    expect(cache.size).toBe(2);
  });

  it('resolveClientIp normaliza IPv4 mapeado em IPv6 e limita comprimento', () => {
    expect(resolveClientIp({ ip: '::ffff:203.0.113.10', socket: {} as any })).toBe('203.0.113.10');
    expect(resolveClientIp({ ip: '[2001:db8::1]', socket: {} as any })).toBe('2001:db8::1');
    expect(resolveClientIp({ ip: '198.51.100.7:443', socket: {} as any })).toBe('198.51.100.7');
    expect(resolveClientIp({ ip: undefined, socket: { remoteAddress: '::ffff:127.0.0.1' } as any })).toBe('127.0.0.1');
    expect(resolveClientIp({ ip: 'a'.repeat(200), socket: {} as any }).length).toBe(64);
  });

  it('isPrivateResolvedIp bloqueia endereços internos/reservados e libera públicos', () => {
    const blocked = [
      '',
      'not-an-ip',
      '0.0.0.0',
      '127.0.0.1',
      '10.0.0.1',
      '100.64.0.1',
      '169.254.169.254',
      '172.16.0.1',
      '172.31.255.255',
      '192.168.1.10',
      '192.0.2.1',
      '198.18.0.1',
      '224.0.0.1',
      '240.0.0.1',
      '::1',
      '::',
      '::ffff:127.0.0.1',
      '::ffff:169.254.169.254',
      '::ffff:7f00:1',
      'fe80::1',
      'fc00::1',
      'fd12:3456::1',
      'ff02::1',
    ];
    for (const ip of blocked) {
      expect(isPrivateResolvedIp(ip), `esperado bloqueado: ${ip}`).toBe(true);
    }

    const allowed = ['8.8.8.8', '1.1.1.1', '142.250.190.46', '2606:4700:4700::1111'];
    for (const ip of allowed) {
      expect(isPrivateResolvedIp(ip), `esperado liberado: ${ip}`).toBe(false);
    }
  });

  it('readResponseTextWithLimit trunca respostas streaming acima do limite', async () => {
    const payload = 'x'.repeat(2048);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(payload.slice(0, 1024)));
        controller.enqueue(new TextEncoder().encode(payload.slice(1024)));
        controller.close();
      },
    });
    const res = new Response(stream);
    const text = await readResponseTextWithLimit(res, 500);
    expect(text.length).toBe(500);
  });

  it('safePublicFetch bloqueia esquemas inválidos, IPs privados e redirecionamento para rede interna', async () => {
    await expect(safePublicFetch('file:///etc/passwd')).rejects.toThrow(/bloqueada|HTTP\/HTTPS/i);
    await expect(safePublicFetch('http://127.0.0.1/secret')).rejects.toThrow(/bloqueada|privado/i);
    await expect(safePublicFetch('http://169.254.169.254/latest/meta-data/')).rejects.toThrow(/bloqueada|privado/i);

    await expect(
      safePublicFetch('https://example.org/start', {
        dnsLookup: async (host) =>
          host === 'example.org' ? [{ address: '93.184.216.34' }] : [{ address: '127.0.0.1' }],
        fetchImpl: async () =>
          new Response(null, {
            status: 302,
            headers: { location: 'https://internal.example.org/admin' },
          }),
      })
    ).rejects.toThrow(/privad|interna|bloqueada/i);

    const ok = await safePublicFetch('https://example.org/ok', {
      dnsLookup: async () => [{ address: '93.184.216.34' }],
      fetchImpl: async () => new Response('conteudo ok', { status: 200 }),
    });
    expect(ok.finalUrl).toBe('https://example.org/ok');
    expect(await ok.response.text()).toBe('conteudo ok');
  });

  it('vercel.json alinha cabeçalhos de segurança com securityHeaders.ts', () => {
    const vercelPath = path.resolve(process.cwd(), 'vercel.json');
    const config = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
    const headers: Array<{ key: string; value: string }> = config.headers?.[0]?.headers ?? [];
    const byKey = new Map(headers.map((h) => [h.key.toLowerCase(), h.value]));

    expect(byKey.get('x-content-type-options')).toBe('nosniff');
    expect(byKey.get('x-dns-prefetch-control')).toBe('off');
    expect(byKey.get('x-permitted-cross-domain-policies')).toBe('none');
    expect(byKey.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(byKey.get('cross-origin-opener-policy')).toBe('same-origin-allow-popups');
    expect(byKey.get('cross-origin-resource-policy')).toBe('cross-origin');
    expect(byKey.get('permissions-policy')).toBe(PERMISSIONS_POLICY_VALUE);
    expect(byKey.get('x-robots-tag')).toBe('noarchive');

    const csp = byKey.get('content-security-policy') || '';
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self'");
    for (const origin of ALLOWED_FRAME_ANCESTORS) {
      expect(csp).toContain(origin);
    }
  });
});

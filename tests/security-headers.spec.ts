import { describe, it, expect, afterEach } from 'vitest';
import express from 'express';
import http from 'http';
import type { AddressInfo } from 'net';
import {
  ALLOWED_FRAME_ANCESTORS,
  PERMISSIONS_POLICY_VALUE,
  createSecurityHeadersMiddlewares,
} from '../src/server/securityHeaders';

const openServers: http.Server[] = [];

async function startTestServer(isProduction: boolean): Promise<string> {
  const app = express();
  for (const mw of createSecurityHeadersMiddlewares({ isProduction })) {
    app.use(mw);
  }
  app.get('/ping', (_req, res) => {
    res.json({ ok: true });
  });

  const server = http.createServer(app);
  openServers.push(server);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

afterEach(async () => {
  while (openServers.length > 0) {
    const server = openServers.pop()!;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

describe('Cabeçalhos HTTP de segurança (Helmet)', () => {
  it('aplica todas as proteções compatíveis com iframe AI Studio e Firebase Auth em desenvolvimento', async () => {
    const baseUrl = await startTestServer(false);
    const res = await fetch(`${baseUrl}/ping`);
    expect(res.status).toBe(200);

    // X-Powered-By e X-Frame-Options devem estar ausentes
    expect(res.headers.get('x-powered-by')).toBeNull();
    expect(res.headers.get('x-frame-options')).toBeNull();

    // Proteções padrão do Helmet
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-dns-prefetch-control')).toBe('off');
    expect(res.headers.get('x-download-options')).toBe('noopen');
    expect(res.headers.get('x-permitted-cross-domain-policies')).toBe('none');
    expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(res.headers.get('cross-origin-opener-policy')).toBe('same-origin-allow-popups');
    expect(res.headers.get('cross-origin-resource-policy')).toBe('cross-origin');
    expect(res.headers.get('origin-agent-cluster')).toBe('?1');
    expect(res.headers.get('permissions-policy')).toBe(PERMISSIONS_POLICY_VALUE);

    // HSTS desligado em desenvolvimento local HTTP
    expect(res.headers.get('strict-transport-security')).toBeNull();

    // CSP preserva frame-ancestors e endurece base-uri / object-src / form-action
    const csp = res.headers.get('content-security-policy') || '';
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self'");
    for (const origin of ALLOWED_FRAME_ANCESTORS) {
      expect(csp).toContain(origin);
    }
  });

  it('ativa Strict-Transport-Security (HSTS) apenas em produção', async () => {
    const baseUrl = await startTestServer(true);
    const res = await fetch(`${baseUrl}/ping`);
    expect(res.status).toBe(200);

    const hsts = res.headers.get('strict-transport-security');
    expect(hsts).toBe('max-age=31536000; includeSubDomains');
  });
});

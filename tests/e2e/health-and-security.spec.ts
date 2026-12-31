import { test, expect } from '@playwright/test';

test.describe('Saúde do servidor e cabeçalhos de segurança (Helmet)', () => {
  test('GET /api/health retorna ok com cabeçalhos protegidos', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(typeof body.uptime).toBe('number');

    const headers = res.headers();
    expect(headers['x-powered-by']).toBeUndefined();
    expect(headers['x-frame-options']).toBeUndefined();
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-dns-prefetch-control']).toBe('off');
    expect(headers['x-download-options']).toBe('noopen');
    expect(headers['x-permitted-cross-domain-policies']).toBe('none');
    expect(headers['cross-origin-opener-policy']).toBe('same-origin-allow-popups');
    expect(headers['cross-origin-resource-policy']).toBe('cross-origin');
    expect(headers['origin-agent-cluster']).toBe('?1');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['content-security-policy']).toContain('frame-ancestors');
    expect(headers['content-security-policy']).toContain("object-src 'none'");
  });

  test('GET /api/ping?github=false e /api/music respondem com sucesso', async ({ request }) => {
    const ping = await request.get('/api/ping?github=false');
    expect(ping.status()).toBe(200);

    const music = await request.get('/api/music');
    expect(music.status()).toBe(200);
    const musicData = await music.json();
    expect(Array.isArray(musicData.tracks)).toBe(true);
    expect(musicData.total).toBe(musicData.tracks.length);
  });

  test('GET /robots.txt e /manifest.webmanifest estão acessíveis', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    expect(robots.headers()['content-type']).toContain('text/plain');

    const manifest = await request.get('/manifest.webmanifest');
    expect([200, 304]).toContain(manifest.status());
  });
});

import { test, expect } from '@playwright/test';

const UPDATE_PDF_PATH = '/assets/aistudio/relatorio-updates-2026-12-30wikiworldweb_edb7e2fc.pdf';

test.describe('API de identificadores externos e PDF de updates', () => {
  test('valida identificador ausente sem expor stack trace', async ({ request }) => {
    const res = await request.get('/api/external/lookup-identifier?q=');
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);

    const body = await res.json();
    expect(JSON.stringify(body)).not.toContain('node_modules');
    expect(JSON.stringify(body)).not.toContain('at ');
  });

  test('POST /api/external/lookup-identifier trata payload inválido com segurança', async ({ request }) => {
    const res = await request.post('/api/external/lookup-identifier', {
      data: { query: 'invalid-id-!!!', mode: 'isbn' },
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
    expect(res.headers()['cache-control']).toBe('no-store');
  });

  test('serve o PDF oficial do update 30/12/2026 com content-type correto', async ({ request }) => {
    const res = await request.get(UPDATE_PDF_PATH);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    expect(res.headers()['x-content-type-options']).toBe('nosniff');
  });
});

import { test, expect } from '@playwright/test';

test.describe('Smoke E2E da interface principal', () => {
  test('carrega a página inicial sem erros não tratados e com título válido', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(/WikiWorldWeb/i);
    await expect(page.locator('#root')).toBeAttached();

    // Aguarda hidratação inicial do React sem depender de rede externa
    await page.waitForFunction(() => {
      const root = document.getElementById('root');
      return Boolean(root && root.children.length > 0);
    }, { timeout: 15_000 });

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('Arquivamento e Espelhamento Bloqueados');

    // Garante ausência de regressão do erro getter-only window.fetch
    const hasFetchGetterError = pageErrors.some((msg) =>
      msg.includes('Cannot set property fetch')
    );
    expect(hasFetchGetterError).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test('expõe meta description e lang pt-BR para SEO (Lighthouse)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const lang = await page.locator('html').getAttribute('lang');
    expect(lang).toBe('pt-BR');

    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(desc && desc.trim().length > 20).toBe(true);
  });
});

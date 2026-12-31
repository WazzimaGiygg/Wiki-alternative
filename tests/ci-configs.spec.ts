import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

describe('Configurações de Qualidade e CI (Lighthouse CI, Vitest, Playwright)', () => {
  it('valida .lighthouserc.cjs e lighthouserc.budgets.json', () => {
    const lhciPath = path.join(ROOT, '.lighthouserc.cjs');
    const budgetsPath = path.join(ROOT, 'lighthouserc.budgets.json');
    expect(fs.existsSync(lhciPath)).toBe(true);
    expect(fs.existsSync(budgetsPath)).toBe(true);

    const lhci = require(lhciPath);
    expect(lhci.ci?.collect?.url).toContain('http://127.0.0.1:3000/');
    expect(lhci.ci?.assert?.assertions?.['categories:seo']).toBeDefined();
    expect(lhci.ci?.assert?.assertions?.['cumulative-layout-shift']).toBeDefined();
    expect(lhci.ci?.upload?.target).toBe('filesystem');

    const budgets = JSON.parse(fs.readFileSync(budgetsPath, 'utf8'));
    expect(Array.isArray(budgets)).toBe(true);
    expect(budgets[0].resourceSizes.length).toBeGreaterThan(0);
    expect(budgets[0].timings.length).toBeGreaterThan(0);
  });

  it('valida presença de vitest.config.ts, playwright.config.ts e specs E2E', () => {
    expect(fs.existsSync(path.join(ROOT, 'vitest.config.ts'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'playwright.config.ts'))).toBe(true);

    const e2eDir = path.join(ROOT, 'tests', 'e2e');
    const specs = fs.readdirSync(e2eDir).filter((f) => f.endsWith('.spec.ts'));
    expect(specs).toContain('health-and-security.spec.ts');
    expect(specs).toContain('app-smoke.spec.ts');
    expect(specs).toContain('identifier-and-updates.spec.ts');
  });

  it('valida scripts do package.json para Helmet, Vitest, Playwright e Lighthouse CI', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.dependencies.helmet).toBeDefined();
    expect(pkg.scripts['test:coverage']).toContain('vitest run --coverage');
    expect(pkg.scripts['test:watch']).toBe('vitest');
    expect(pkg.scripts['test:e2e']).toContain('playwright test');
    expect(pkg.scripts['test:e2e:smoke']).toContain('--project=chromium');
    expect(pkg.scripts['lhci:autorun']).toContain('@lhci/cli');
  });
});

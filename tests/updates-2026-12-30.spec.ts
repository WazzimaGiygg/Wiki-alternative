import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  IMPLEMENTED_UPDATE_SPECS,
  UPDATE_2026_12_30_PDF_URL,
} from '../src/data/implementedUpdateSpecs';
import { INITIAL_SYSTEM_UPDATES } from '../src/data/seedData';
import {
  BACKGROUND_LOG_TXT_UPDATE_ID,
  BACKGROUND_LOG_UPDATE_ID,
  backgroundLogService,
  sanitizeLogValue,
} from '../src/services/backgroundLogService';

describe('Updates 30/12/2026 (WAL.1E.C.1311.7EA, WAL.1E.C.130426.7EA, WAL.1E.C.130416.7EA, WAL.1E.C.1304.7EA)', () => {
  beforeEach(() => {
    backgroundLogService.setEnabled(true);
    backgroundLogService.clear();
  });

  it('registers all four update IDs linked to the existing source PDF', () => {
    const expectedIds = [
      'WAL.1E.C.1311.7EA',
      'WAL.1E.C.130426.7EA',
      'WAL.1E.C.130416.7EA',
      'WAL.1E.C.1304.7EA',
    ];

    for (const id of expectedIds) {
      const spec = IMPLEMENTED_UPDATE_SPECS.find((s) => s.updateId === id);
      expect(spec).toBeDefined();
      expect(spec?.sourcePdfUrl).toBe(UPDATE_2026_12_30_PDF_URL);
      expect(spec?.status).toBe('Publicado');
    }

    const latestRelease = INITIAL_SYSTEM_UPDATES[0];
    expect(latestRelease.id).toBe('upd-wal-1e-c-2026-12-30');
    expect(latestRelease.isLatest).toBe(true);
    expect(latestRelease.sourcePdfUrl).toBe(UPDATE_2026_12_30_PDF_URL);
    expect(latestRelease.updateIds).toEqual(expectedIds);

    const diskPath = path.join(process.cwd(), 'public', UPDATE_2026_12_30_PDF_URL.replace(/^\//, ''));
    expect(fs.existsSync(diskPath)).toBe(true);
  });

  it('records background actions, masks secrets, and honors pause/resume (WAL.1E.C.1304.7EA)', () => {
    const masked = sanitizeLogValue({
      action: 'login',
      password: 'super-secret-password',
      apiKey: 'secret-value',
      note: 'Bearer eyJhbGciOiJIUzI1NiJ9.abcdef123456',
    }) as Record<string, unknown>;

    expect(masked.action).toBe('login');
    expect(masked.password).toBe('[REDACTADO]');
    expect(masked.apiKey).toBe('[REDACTADO]');
    expect(String(masked.note)).toContain('[REDACTADO]');

    const entry = backgroundLogService.record(
      'acao',
      'info',
      'Usuário abriu painel de updates',
      { view: 'site-updates', token: 'abc123hidden' },
      'WAL.1E.C.130426.7EA'
    );
    expect(entry).not.toBeNull();
    expect(entry?.details?.token).toBe('[REDACTADO]');

    backgroundLogService.setEnabled(false);
    const pausedEntry = backgroundLogService.record('acao', 'info', 'Não deve registrar');
    expect(pausedEntry).toBeNull();
    backgroundLogService.setEnabled(true);
  });

  it('formats background log cleanly as downloadable TXT (WAL.1E.C.130416.7EA)', () => {
    backgroundLogService.record(
      'navegacao',
      'info',
      'Navegou para Central de Updates',
      { view: 'site-updates' },
      'WAL.1E.C.1311.7EA'
    );

    const txt = backgroundLogService.formatAsText();
    expect(txt).toContain('WIKIWORLDWEB — LOG DE FUNDO');
    expect(txt).toContain(BACKGROUND_LOG_UPDATE_ID);
    expect(txt).toContain(BACKGROUND_LOG_TXT_UPDATE_ID);
    expect(txt).toContain('Navegou para Central de Updates');
    expect(txt).toContain('WAL.1E.C.1311.7EA');
    expect(txt).toContain('"view":"site-updates"');
  });

  it('does not throw when window.fetch is a getter-only property', () => {
    const origWindow = (globalThis as Record<string, unknown>).window;
    const origDocument = (globalThis as Record<string, unknown>).document;

    const fakeDocument = {
      referrer: '',
      visibilityState: 'visible',
      addEventListener: () => {},
      removeEventListener: () => {},
    };
    const fakeFetch = async () => ({ ok: true, status: 200 });

    const makeWindow = (configurable: boolean) => {
      const win: Record<string, unknown> = {
        innerWidth: 1280,
        innerHeight: 720,
        location: { origin: 'https://example.com', pathname: '/', search: '', hash: '' },
        addEventListener: () => {},
        removeEventListener: () => {},
      };
      Object.defineProperty(win, 'fetch', {
        get: () => fakeFetch,
        configurable,
        enumerable: true,
      });
      return win;
    };

    try {
      (globalThis as Record<string, unknown>).document = fakeDocument;

      // Case 1: non-configurable getter-only window.fetch
      const nonCfgWin = makeWindow(false);
      (globalThis as Record<string, unknown>).window = nonCfgWin;
      backgroundLogService.uninstall();
      expect(() => backgroundLogService.install()).not.toThrow();
      expect(nonCfgWin.fetch).toBe(fakeFetch);
      backgroundLogService.uninstall();

      // Case 2: configurable getter-only window.fetch
      const cfgWin = makeWindow(true);
      (globalThis as Record<string, unknown>).window = cfgWin;
      expect(() => backgroundLogService.install()).not.toThrow();
      expect(typeof cfgWin.fetch).toBe('function');
      expect(cfgWin.fetch).not.toBe(fakeFetch);
      backgroundLogService.uninstall();
      expect(cfgWin.fetch).toBe(fakeFetch);
    } finally {
      backgroundLogService.uninstall();
      if (origWindow === undefined) {
        delete (globalThis as Record<string, unknown>).window;
      } else {
        (globalThis as Record<string, unknown>).window = origWindow;
      }
      if (origDocument === undefined) {
        delete (globalThis as Record<string, unknown>).document;
      } else {
        (globalThis as Record<string, unknown>).document = origDocument;
      }
    }
  });
});


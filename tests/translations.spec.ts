import { describe, it, expect } from 'vitest';
import { TRANSLATIONS, getTranslation, type TranslationKey } from '../src/utils/translations';

describe('src/utils/translations', () => {
  it('contém dicionários base para pt, en e outros idiomas suportados', () => {
    const langs = Object.keys(TRANSLATIONS);
    expect(langs).toContain('pt');
    expect(langs).toContain('en');
    expect(langs.length).toBeGreaterThanOrEqual(5);
    expect(TRANSLATIONS.pt['header.login']).toBe('Entrar');
  });

  it('retorna tradução exata para idioma existente', () => {
    expect(getTranslation('header.login', 'pt')).toBe('Entrar');
    expect(getTranslation('header.search_btn', 'pt')).toBe('Buscar');
    expect(getTranslation('header.login', 'en')).not.toBe('');
  });

  it('normaliza maiúsculas/minúsculas e faz fallback de variação regional (pt-BR -> pt)', () => {
    expect(getTranslation('header.login', 'PT-BR')).toBe(getTranslation('header.login', 'pt'));
    expect(getTranslation('sidebar.home', 'pt-PT')).toBe(getTranslation('sidebar.home', 'pt'));
    expect(getTranslation('header.login', 'en-US')).toBe(getTranslation('header.login', 'en'));
  });

  it('faz fallback para inglês ou português quando o idioma não existe', () => {
    const resolved = getTranslation('header.login', 'zz-UNKNOWN');
    expect([TRANSLATIONS.en?.['header.login'], TRANSLATIONS.pt?.['header.login']]).toContain(resolved);
  });

  it('retorna a própria chave quando ela não existe em nenhum dicionário', () => {
    const missingKey = 'nonexistent.missing_key' as TranslationKey;
    expect(getTranslation(missingKey, 'pt')).toBe('nonexistent.missing_key');
    expect(getTranslation(missingKey, 'en')).toBe('nonexistent.missing_key');
  });

  it('mantém chaves principais preenchidas em português e inglês', () => {
    const criticalKeys: TranslationKey[] = [
      'header.tagline',
      'header.search_placeholder',
      'sidebar.home',
      'sidebar.recent_changes',
      'article.edit_btn',
      'editor.save_publish',
      'footer.copyright',
    ];
    for (const key of criticalKeys) {
      expect(TRANSLATIONS.pt[key]?.trim().length).toBeGreaterThan(0);
      expect(getTranslation(key, 'en').trim().length).toBeGreaterThan(0);
    }
  });
});

import { describe, it, expect } from 'vitest';
import {
  DEFAULT_LANGUAGE,
  getDocumentLangTag,
  getLanguageByCode,
} from '../src/utils/languages';

describe('src/utils/languages — atributo HTML lang e variantes regionais', () => {
  it('mapeia código interno pt e pt-BR para pt-BR sem perder pt-PT', () => {
    expect(DEFAULT_LANGUAGE.code).toBe('pt');
    expect(DEFAULT_LANGUAGE.speechLang).toBe('pt-BR');

    expect(getDocumentLangTag('pt')).toBe('pt-BR');
    expect(getDocumentLangTag('pt-br')).toBe('pt-BR');
    expect(getDocumentLangTag('pt-BR')).toBe('pt-BR');
    expect(getDocumentLangTag(DEFAULT_LANGUAGE)).toBe('pt-BR');

    const ptPT = getLanguageByCode('pt-PT');
    expect(ptPT.code).toBe('pt-PT');
    expect(getDocumentLangTag(ptPT)).toBe('pt-PT');
  });

  it('preserva demais idiomas e variantes regionais ao calcular tag HTML lang', () => {
    expect(getDocumentLangTag(getLanguageByCode('en'))).toBe('en');
    expect(getDocumentLangTag(getLanguageByCode('en-US'))).toBe('en');
    expect(getDocumentLangTag(getLanguageByCode('en-GB'))).toBe('en-GB');
    expect(getDocumentLangTag(getLanguageByCode('es'))).toBe('es');
    expect(getDocumentLangTag(getLanguageByCode('es-MX'))).toBe('es-MX');
    expect(getDocumentLangTag(getLanguageByCode('fr'))).toBe('fr');
  });

  it('resolve getLanguageByCode por match exato, speechLang e idioma base', () => {
    expect(getLanguageByCode('pt-BR').code).toBe('pt');
    expect(getLanguageByCode('pt-PT').code).toBe('pt-PT');
    expect(getLanguageByCode('pt-AO').code).toBe('pt');
    expect(getLanguageByCode('en-US').code).toBe('en');
    expect(getLanguageByCode('en-GB').code).toBe('en-GB');
    expect(getLanguageByCode('fr-CA').code).toBe('fr');
    expect(getLanguageByCode('').code).toBe('pt');
    expect(getLanguageByCode('zz-UNKNOWN').code).toBe('pt');
  });
});

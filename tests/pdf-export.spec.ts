import { describe, it, expect } from 'vitest';
import {
  cleanWikitextForPdf,
  preprocessArticleWikitextForPdf,
  parseArticleIntoStructuredSections,
} from '../src/utils/pdfExport';

describe('src/utils/pdfExport', () => {
  it('cleanWikitextForPdf limpa formatações, links, refs, imagens e preserva nowiki', () => {
    expect(cleanWikitextForPdf('')).toBe('');

    const raw = [
      '__TOC__',
      "'''Negrito''' e ''itálico'' com [[Artigo Alvo|texto visível]].",
      'Link externo [https://example.org Example].',
      '[[Arquivo:Mapa.png|thumb|Legenda]]',
      '![Diagrama](https://example.org/d.png)',
      'Afirmação{{carece de fontes}}<ref>Fonte 1</ref>.',
      'Fórmula <math>E = mc^2</math>.',
      'Literal <nowiki>[[NaoConverter]]</nowiki>.',
      '[[Categoria:Testes]]',
    ].join(' ');

    const cleaned = cleanWikitextForPdf(raw);
    expect(cleaned).toContain('Negrito');
    expect(cleaned).toContain('itálico');
    expect(cleaned).toContain('texto visível');
    expect(cleaned).toContain('Example (https://example.org)');
    expect(cleaned).toContain('[Imagem: Mapa.png]');
    expect(cleaned).toContain('[Figura: Diagrama]');
    expect(cleaned).toContain('[carece de fontes]');
    expect(cleaned).toContain('E = mc^2');
    expect(cleaned).toContain('[[NaoConverter]]');
    expect(cleaned).not.toContain('Categoria:Testes');
    expect(cleaned).not.toContain('Fonte 1');
    expect(cleaned).not.toContain('__TOC__');
  });

  it('cleanWikitextForPdf formata predefinições de citação legíveis', () => {
    const cited = cleanWikitextForPdf(
      '{{Citar livro|autor=Silva, J.|titulo=Enciclopédias|editora=Ed. Livre|ano=2025|paginas=10-20|isbn=978-0-000|url=https://example.org|acessodata=01/01/2026}}'
    );
    expect(cited).toContain('Silva, J.');
    expect(cited).toContain('"Enciclopédias"');
    expect(cited).toContain('Ed. Livre');
    expect(cited).toContain('ISBN 978-0-000');
  });

  it('preprocessArticleWikitextForPdf expande variáveis e preserva blocos literais', () => {
    expect(preprocessArticleWikitextForPdf('', 'Teste')).toBe('');

    const source = [
      'Título: {{PAGENAME}}',
      '<nowiki>{{PAGENAME}}</nowiki>',
      '```txt',
      '{{PAGENAME}}',
      '```',
      '<pre>{{PAGENAME}}</pre>',
    ].join('\n');

    const result = preprocessArticleWikitextForPdf(source, 'Artigo Alpha');
    expect(result).toContain('Título: Artigo Alpha');
    expect(result).toContain('<nowiki>{{PAGENAME}}</nowiki>');
    expect(result).toContain('<pre>{{PAGENAME}}</pre>');
  });

  it('parseArticleIntoStructuredSections organiza seções, listas, citações, código, tabela e infobox', () => {
    const wikitext = [
      'Parágrafo inicial de introdução.',
      '{{Infobox Cidade',
      '| nome = São Paulo',
      '| populacao = 11 milhões',
      '}}',
      '== História ==',
      '* Marco um',
      '* Marco dois',
      '> Citação importante sobre o tema.',
      '```js',
      'const x = 1;',
      '```',
      '{| class="wikitable"',
      '|+ Dados',
      '! Ano !! Valor',
      '|-',
      '| 2025 || 100',
      '|}',
      '== Referências ==',
      '1. Fonte histórica verificada.',
    ].join('\n');

    const sections = parseArticleIntoStructuredSections(wikitext, 'São Paulo');
    expect(sections.length).toBeGreaterThanOrEqual(3);

    const intro = sections[0];
    expect(intro.categoryGroup).toBe('intro');
    expect(intro.elements.some((el) => el.type === 'paragraph')).toBe(true);
    expect(intro.elements.some((el) => el.type === 'infobox')).toBe(true);

    const historia = sections.find((s) => s.title.includes('História'));
    expect(historia).toBeDefined();
    expect(historia!.elements.some((el) => el.type === 'bullet')).toBe(true);
    expect(historia!.elements.some((el) => el.type === 'quote')).toBe(true);
    expect(historia!.elements.some((el) => el.type === 'code')).toBe(true);
    expect(historia!.elements.some((el) => el.type === 'table')).toBe(true);
    expect(historia!.wordCount).toBeGreaterThan(0);

    const refs = sections.find((s) => s.title.includes('Referências'));
    expect(refs).toBeDefined();
    expect(refs!.categoryGroup).toBe('references');
  });
});

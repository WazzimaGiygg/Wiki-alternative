import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CANONICAL_BASE_URL, updateSEO } from '../src/utils/seoManager';
import type { WikiArticle, ViewMode } from '../src/types';

function createFakeDom() {
  const headChildren: FakeElement[] = [];

  class FakeElement {
    tagName: string;
    id = '';
    type = '';
    textContent = '';
    attrs: Record<string, string> = {};

    constructor(tagName: string) {
      this.tagName = tagName.toLowerCase();
    }

    setAttribute(name: string, value: string) {
      this.attrs[name] = value;
      if (name === 'id') this.id = value;
    }

    getAttribute(name: string) {
      return this.attrs[name] ?? null;
    }

    remove() {
      const idx = headChildren.indexOf(this);
      if (idx >= 0) headChildren.splice(idx, 1);
    }
  }

  const head = {
    appendChild(el: FakeElement) {
      headChildren.push(el);
      return el;
    },
  };

  const doc = {
    title: '',
    head,
    createElement(tag: string) {
      return new FakeElement(tag);
    },
    getElementById(id: string) {
      return headChildren.find((el) => el.id === id) || null;
    },
    querySelector(selector: string) {
      const propMatch = selector.match(/^meta\[property="([^"]+)"\]$/);
      if (propMatch) {
        return headChildren.find((el) => el.tagName === 'meta' && el.attrs.property === propMatch[1]) || null;
      }
      const nameMatch = selector.match(/^meta\[name="([^"]+)"\]$/);
      if (nameMatch) {
        return headChildren.find((el) => el.tagName === 'meta' && el.attrs.name === nameMatch[1]) || null;
      }
      if (selector === 'link[rel="canonical"]') {
        return headChildren.find((el) => el.tagName === 'link' && el.attrs.rel === 'canonical') || null;
      }
      const hreflangMatch = selector.match(/^link\[rel="alternate"\]\[hreflang="([^"]+)"\]$/);
      if (hreflangMatch) {
        return (
          headChildren.find(
            (el) =>
              el.tagName === 'link' &&
              el.attrs.rel === 'alternate' &&
              el.attrs.hreflang === hreflangMatch[1]
          ) || null
        );
      }
      return null;
    },
  };

  return { doc, headChildren };
}

describe('src/utils/seoManager', () => {
  const originalDocument = (globalThis as any).document;
  const originalWindow = (globalThis as any).window;
  let fakeDoc: ReturnType<typeof createFakeDom>['doc'];

  beforeEach(() => {
    const created = createFakeDom();
    fakeDoc = created.doc;
    (globalThis as any).document = fakeDoc;
    (globalThis as any).window = { location: { href: `${CANONICAL_BASE_URL}/` } };
  });

  afterEach(() => {
    (globalThis as any).document = originalDocument;
    (globalThis as any).window = originalWindow;
  });

  it('não lança erro fora do ambiente de browser', () => {
    delete (globalThis as any).document;
    expect(() => updateSEO({ title: 'Teste' })).not.toThrow();
  });

  it('atualiza metadados, canonical, hreflang, OpenGraph e JSON-LD para artigo', () => {
    const article = {
      id: 'art-teste-1',
      titulo: 'Física Quântica',
      resumo: 'Introdução à mecânica quântica.',
      descricao: '=== Conteúdo ===',
      categoria: 'Ciência',
      autor: 'Editor Teste',
      idioma: 'pt-BR',
      dataCriacao: '2026-01-01T00:00:00.000Z',
      dataEdicao: '2026-02-01T00:00:00.000Z',
    } as WikiArticle;

    updateSEO({
      article,
      keywords: ['quântica'],
      breadcrumbs: [
        { name: 'Início', url: '/' },
        { name: 'Ciência', url: 'https://wikizero.wazzimagiygg.com/?uid=Categoria:Ciencia' },
      ],
    });

    expect(fakeDoc.title).toBe('Física Quântica - WikiWorldWeb');
    expect(fakeDoc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${CANONICAL_BASE_URL}/?uid=art-teste-1`
    );
    expect(fakeDoc.querySelector('link[rel="alternate"][hreflang="pt-BR"]')?.getAttribute('href')).toBe(
      `${CANONICAL_BASE_URL}/?uid=art-teste-1`
    );
    expect(fakeDoc.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe(
      'Física Quântica - WikiWorldWeb'
    );
    expect(fakeDoc.querySelector('meta[name="keywords"]')?.getAttribute('content')).toContain('quântica');

    const articleLd = JSON.parse(fakeDoc.getElementById('dynamic-article-jsonld')!.textContent);
    expect(articleLd['@type']).toBe('Article');
    expect(articleLd.headline).toBe('Física Quântica');

    const bcLd = JSON.parse(fakeDoc.getElementById('dynamic-breadcrumbs-jsonld')!.textContent);
    expect(bcLd['@type']).toBe('BreadcrumbList');
    expect(bcLd.itemListElement).toHaveLength(2);
    expect(bcLd.itemListElement[0].item).toBe(`${CANONICAL_BASE_URL}/`);
  });

  it('usa fallback de descrição a partir de wikitexto quando resumo não está presente', () => {
    updateSEO({
      article: {
        id: 'art-sem-resumo',
        titulo: 'Botânica',
        descricao: '== Botânica == Texto inicial sobre plantas.',
      } as WikiArticle,
    });

    const desc = fakeDoc.querySelector('meta[name="description"]')?.getAttribute('content');
    expect(desc).toContain('Botânica');
    expect(desc?.startsWith('=')).toBe(false);
  });

  it('gera Schema.org específico para view wazzimagiygg e remove ao sair', () => {
    updateSEO({ view: 'wazzimagiygg' });
    expect(fakeDoc.getElementById('dynamic-wazzima-jsonld')).not.toBeNull();
    expect(fakeDoc.title).toContain('WazzimaGiygg');

    updateSEO({ view: 'search' });
    expect(fakeDoc.getElementById('dynamic-wazzima-jsonld')).toBeNull();
    expect(fakeDoc.title).toContain('Pesquisa Enciclopédica');
  });

  it('atualiza corretamente SEO para múltiplas views especiais e título customizado', () => {
    const views: Array<[ViewMode, string]> = [
      ['comparison', 'Comparativo'],
      ['editor', 'Editor Wikitexto'],
      ['recent-changes', 'Mudanças Recentes'],
      ['ucoc', 'UCoC'],
      ['editing-ethics', 'Ética de Edição'],
      ['ai-ethics', 'Inteligência Artificial'],
      ['firebase-ethics', 'Firebase'],
      ['terms', 'Termos de Uso'],
      ['real-names-lgpd', 'LGPD'],
      ['about-wikiworldweb', 'Conheça a WikiWorldWeb'],
      ['not-found', '404'],
      ['tools', 'Ferramentas'],
    ];

    for (const [view, expectedSubstring] of views) {
      updateSEO({ view });
      expect(fakeDoc.title).toContain(expectedSubstring);
      expect(fakeDoc.getElementById('dynamic-article-jsonld')).toBeNull();
      expect(fakeDoc.getElementById('dynamic-breadcrumbs-jsonld')).toBeNull();
    }

    updateSEO({ title: 'Página Custom', description: 'Descrição customizada.' });
    expect(fakeDoc.title).toBe('Página Custom - WikiWorldWeb');
    expect(fakeDoc.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      'Descrição customizada.'
    );
  });
});

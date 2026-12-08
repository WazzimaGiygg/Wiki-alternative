import {
  AllReferenceFormats,
  generateAllReferenceFormats,
  ReferenceSourceInput,
} from './citationFormatter';

/**
 * Padronizador oficial Wiki Markdown / Wikitext (WZ5.07.LY.00),
 * Bloqueador Estrito de Wikipédia (WZ5.07.PA.00) e
 * Gerador Completo de Seção de Referências Multi-Formato (WZ5.07.MH.00).
 */

const BLOCKED_WIKIPEDIA_HOSTS = [
  'wikipedia.org',
  'wikimedia.org',
  'wikidata.org',
  'wiktionary.org',
  'wikiquote.org',
  'wikibooks.org',
  'wikinews.org',
  'wikiversity.org',
  'wikisource.org',
];

export function isBlockedWikipediaUrl(rawUrl: string): boolean {
  const clean = (rawUrl || '').trim();
  if (!clean) return false;
  try {
    const withProto = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
    const parsed = new URL(withProto);
    const host = parsed.hostname.toLowerCase();
    return BLOCKED_WIKIPEDIA_HOSTS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    const lower = clean.toLowerCase();
    return BLOCKED_WIKIPEDIA_HOSTS.some((d) => lower.includes(d));
  }
}

function stripUtmParams(urlStr: string): string {
  try {
    const u = new URL(urlStr);
    const keysToDelete: string[] = [];
    u.searchParams.forEach((_v, k) => {
      if (/^(utm_|fbclid|gclid|mc_cid|mc_eid|ref_src)/i.test(k)) {
        keysToDelete.push(k);
      }
    });
    keysToDelete.forEach((k) => u.searchParams.delete(k));
    return u.toString();
  } catch {
    return urlStr;
  }
}

export function buildMultiFormatReferencesWikiSection(
  formats: AllReferenceFormats,
  sourceUrl?: string
): string {
  const cleanUrl = sourceUrl ? stripUtmParams(sourceUrl) : '';
  return [
    '== Referências ==',
    '{{Reflist}}',
    '',
    '=== Formatos Bibliográficos Padronizados (WZ5.07.MH.00) ===',
    `* '''ABNT (NBR 6023):''' ${formats.abnt}`,
    `* '''APA (7ª Ed.):''' ${formats.apa}`,
    `* '''Vancouver:''' ${formats.vancouver}`,
    `* '''IEEE:''' ${formats.ieee}`,
    `* '''MLA (9ª Ed.):''' ${formats.mla}`,
    `* '''Chicago:''' ${formats.chicago}`,
    `* '''Harvard:''' ${formats.harvard}`,
    `* '''WikiWorldWeb:''' <nowiki>${formats.wikiMarkup}</nowiki>`,
    cleanUrl ? `* '''Fonte Primária:''' [${cleanUrl} Acessar documento original]` : '',
    '',
    '==== Exportação Acadêmica (BibTeX & RIS) ====',
    '```bibtex',
    formats.bibtex,
    '```',
    '',
    '```ris',
    formats.ris,
    '```',
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export interface StandardizeWikiMarkdownOptions {
  rawContent: string;
  title: string;
  category?: string;
  sourceMeta?: ReferenceSourceInput;
  references?: AllReferenceFormats;
  extraCategories?: string[];
  updateTag?: string;
}

/**
 * Padroniza qualquer conteúdo importado (científico, wiki externa ou gerado por Gemini)
 * para a sintaxe Wiki Markdown compatível com `parseWikitext` (ArticleViewer / WikitextEditor),
 * garantindo hierarquia de seções, remoção de ruídos externos, infobox/nota e referências completas.
 */
export function standardizeToWikiMarkdown(options: StandardizeWikiMarkdownOptions): {
  wikitext: string;
  references: AllReferenceFormats;
  categories: string[];
} {
  const cleanTitle = (options.title || 'Artigo Importado').trim();
  const refs =
    options.references ||
    generateAllReferenceFormats(
      options.sourceMeta || {
        title: cleanTitle,
        venue: 'WikiWorldWeb',
      }
    );

  // 1. Protege blocos ```...``` existentes antes de normalizar marcações inline/blocos
  const codeBlocks: string[] = [];
  let text = (options.rawContent || '')
    .replace(/\r\n/g, '\n')
    .replace(/^```(?:wikitext|markdown|md)?\s*\n/i, '')
    .replace(/\n```\s*$/i, '')
    .replace(/```[a-zA-Z0-9_-]*\n[\s\S]*?```/g, (block) => {
      const idx = codeBlocks.length;
      codeBlocks.push(block);
      return `___WZ_CODE_${idx}___`;
    });

  // 2. Limpeza de artefatos de wikis externos e HTML residual
  text = text
    .replace(/\[\s*editar(?:\s*\|\s*editar\s*c[óo]digo-fonte)?\s*\]/gi, '')
    .replace(/\[\s*edit(?:\s*source)?\s*\]/gi, '')
    .replace(/<(script|style|noscript|iframe)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\{\{\s*#?tag:ref\|([\s\S]*?)\}\}/gi, '<ref>$1</ref>');

  // 3. Converte cabeçalhos Markdown (#..######) para cabeçalhos Wiki padronizados (=..======)
  // Nota crítica: em parseWikitext, `# texto` único vira lista numerada! Converter `#` garante headings reais.
  text = text
    .replace(/^######\s+(.+)$/gm, '====== $1 ======')
    .replace(/^#####\s+(.+)$/gm, '===== $1 =====')
    .replace(/^####\s+(.+)$/gm, '==== $1 ====')
    .replace(/^###\s+(.+)$/gm, '=== $1 ===')
    .replace(/^##\s+(.+)$/gm, '== $1 ==')
    .replace(/^#\s+(.+)$/gm, '= $1 =');

  // 4. Normaliza listas Markdown (`- item` ou `+ item`) e negrito/links Markdown
  text = text
    .replace(/^[ \t]*[-+]\s+/gm, '* ')
    .replace(/\*\*([^*\n]+)\*\*/g, "'''$1'''")
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, label, url) => `[${stripUtmParams(url)} ${label.trim()}]`);

  // 5. Extrai categorias existentes para consolidar ao final sem duplicatas
  const catSet = new Set<string>();
  const addCategory = (c?: string) => {
    const clean = (c || '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean) catSet.add(clean);
  };
  text = text.replace(/\[\[\s*(?:Categoria|Category)\s*:\s*([^\]\r\n|]+)(?:\|[^\]]*)?\s*\]\]/gi, (_m, c) => {
    addCategory(c);
    return '';
  });
  addCategory(options.category);
  (options.extraCategories || []).forEach(addCategory);
  if (catSet.size === 0) addCategory('Artigos Importados');

  // Remove seções duplicadas de referências preexistentes mal formatadas se formos injetar o bloco completo WZ5.07.MH.00
  text = text.replace(/\n==\s*Refer[êe]ncias(?:\s+Bibliogr[áa]ficas)?\s*==[\s\S]*$/i, '').trim();

  // Garante título H1 no topo no padrão WikiWorldWeb
  if (!/^=\s+[^=\n]+=\s*$/m.test(text)) {
    text = `= ${cleanTitle} =\n\n${text}`;
  }

  // Garante ao menos uma citação <ref> com o markup da fonte para {{Reflist}} funcionar de forma interativa
  if (!/<ref\b/i.test(text) && refs.wikiMarkup) {
    const firstParaEnd = text.indexOf('\n\n', text.indexOf('\n') + 1);
    const refTag = `<ref>${refs.wikiMarkup}</ref>`;
    if (firstParaEnd !== -1) {
      text = `${text.slice(0, firstParaEnd).trimEnd()}${refTag}${text.slice(firstParaEnd)}`;
    } else {
      text = `${text.trimEnd()}${refTag}`;
    }
  }

  // Insere nota de proveniência padronizada WZ5.07 se houver origem explícita
  const updateNote = options.updateTag || 'WZ5.07.LY.00';
  const venueLabel = options.sourceMeta?.venue || 'Fonte Externa';
  if (!/\{\{\s*(?:Infobox|Nota|Aviso)\|/i.test(text)) {
    const banner = `{{Nota|Artigo adaptado para o padrão Wiki Markdown (${updateNote}) a partir de '''${venueLabel}''' com referências multi-formato (WZ5.07.MH.00).}}`;
    text = text.replace(/^(=\s+[^\n]+=\s*\n+)/, `$1${banner}\n\n`);
  }

  // Anexa bloco de referências em todos os formatos (WZ5.07.MH.00) e categorias padronizadas
  const refsSection = buildMultiFormatReferencesWikiSection(refs, options.sourceMeta?.url);
  const categories = Array.from(catSet);
  const categoryTags = categories.map((c) => `[[Categoria:${c}]]`).join('\n');

  let finalWikitext = `${text.trim()}\n\n${refsSection}\n\n${categoryTags}`.trim();

  // Restaura blocos de código protegidos
  if (codeBlocks.length > 0) {
    codeBlocks.forEach((b, idx) => {
      finalWikitext = finalWikitext.split(`___WZ_CODE_${idx}___`).join(b);
    });
  }

  finalWikitext = finalWikitext.replace(/\n{3,}/g, '\n\n').trim();

  return {
    wikitext: finalWikitext,
    references: refs,
    categories,
  };
}

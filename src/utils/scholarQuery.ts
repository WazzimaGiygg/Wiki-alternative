import type { AcademicPublication } from '../types/academic';

export type ScholarSearchField = 'all' | 'title' | 'author' | 'abstract';
export type ScholarSortOrder = 'relevance' | 'citations' | 'recent' | 'oldest';

export interface ParsedScholarQuery {
  raw: string;
  cleanFreeText: string;
  mustTerms: string[];
  exactPhrases: string[];
  anyTerms: string[];
  excludeTerms: string[];
  authorTerms: string[];
  titleTerms: string[];
  sourceTerms: string[];
}

export interface AdvancedScholarQueryFields {
  allWords: string;
  exactPhrase: string;
  anyWords: string;
  withoutWords: string;
  occurrence: 'anywhere' | 'title';
  author: string;
  publication: string;
}

export function stripHtmlTags(input: string): string {
  if (!input) return '';
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeExternalAcademicUrl(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '#';
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // fallback if relative or incomplete
  }
  return '#';
}

/**
 * Faz parsing de operadores do Google Acadêmico:
 * - "frase exata"
 * - -exclusão ou -"frase excluída"
 * - termo1 OR termo2
 * - author:"Nome" / author:Nome
 * - intitle:"Palavra" / intitle:Palavra
 * - source:"Periódico" / source:Periódico
 */
export function parseScholarQuery(rawInput: string): ParsedScholarQuery {
  const raw = rawInput.trim();
  const mustTerms: string[] = [];
  const exactPhrases: string[] = [];
  const anyTerms: string[] = [];
  const excludeTerms: string[] = [];
  const authorTerms: string[] = [];
  const titleTerms: string[] = [];
  const sourceTerms: string[] = [];

  if (!raw) {
    return {
      raw,
      cleanFreeText: '',
      mustTerms,
      exactPhrases,
      anyTerms,
      excludeTerms,
      authorTerms,
      titleTerms,
      sourceTerms,
    };
  }

  const tokenRegex =
    /(?:-?(?:author|intitle|source):(?:"[^"]+"|[^\s]+))|(?:-?"[^"]+")|(?:[^\s]+)/gi;
  const rawTokens = raw.match(tokenRegex) || [];

  for (let i = 0; i < rawTokens.length; i += 1) {
    const token = rawTokens[i];
    const upper = token.toUpperCase();

    if (upper === 'OR') {
      const prev = mustTerms.pop();
      if (prev) anyTerms.push(prev);
      const next = rawTokens[i + 1];
      if (next && next.toUpperCase() !== 'OR') {
        anyTerms.push(next.replace(/^"|"$/g, '').toLowerCase());
        i += 1;
      }
      continue;
    }

    const lower = token.toLowerCase();
    if (lower.startsWith('author:')) {
      const val = token.slice(7).replace(/^"|"$/g, '').trim().toLowerCase();
      if (val) authorTerms.push(val);
      continue;
    }

    if (lower.startsWith('intitle:')) {
      const val = token.slice(8).replace(/^"|"$/g, '').trim().toLowerCase();
      if (val) titleTerms.push(val);
      continue;
    }

    if (lower.startsWith('source:')) {
      const val = token.slice(7).replace(/^"|"$/g, '').trim().toLowerCase();
      if (val) sourceTerms.push(val);
      continue;
    }

    if (token.startsWith('-') && token.length > 1) {
      const val = token.slice(1).replace(/^"|"$/g, '').trim().toLowerCase();
      if (val) excludeTerms.push(val);
      continue;
    }

    if (token.startsWith('"') && token.endsWith('"') && token.length > 2) {
      const phrase = token.slice(1, -1).trim().toLowerCase();
      if (phrase) exactPhrases.push(phrase);
      continue;
    }

    const clean = token.replace(/^"|"$/g, '').trim().toLowerCase();
    if (clean) mustTerms.push(clean);
  }

  const freeParts = [...exactPhrases.map((p) => `"${p}"`), ...mustTerms, ...anyTerms];
  const cleanFreeText = freeParts.join(' ').trim();

  return {
    raw,
    cleanFreeText,
    mustTerms,
    exactPhrases,
    anyTerms,
    excludeTerms,
    authorTerms,
    titleTerms,
    sourceTerms,
  };
}

export function buildQueryFromAdvanced(fields: AdvancedScholarQueryFields): {
  queryString: string;
  searchField: ScholarSearchField;
} {
  const parts: string[] = [];

  if (fields.allWords.trim()) {
    parts.push(fields.allWords.trim());
  }
  if (fields.exactPhrase.trim()) {
    parts.push(`"${fields.exactPhrase.trim()}"`);
  }
  if (fields.anyWords.trim()) {
    const words = fields.anyWords.trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) {
      parts.push(words[0]);
    } else if (words.length > 1) {
      parts.push(words.join(' OR '));
    }
  }
  if (fields.withoutWords.trim()) {
    const excluded = fields.withoutWords
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => (w.startsWith('-') ? w : `-${w}`));
    parts.push(...excluded);
  }
  if (fields.author.trim()) {
    const val = fields.author.trim();
    parts.push(val.includes(' ') ? `author:"${val}"` : `author:${val}`);
  }
  if (fields.publication.trim()) {
    const val = fields.publication.trim();
    parts.push(val.includes(' ') ? `source:"${val}"` : `source:${val}`);
  }

  return {
    queryString: parts.join(' '),
    searchField: fields.occurrence === 'title' ? 'title' : 'all',
  };
}

/**
 * Pontuação de relevância inspirada em BM25 + pesos do Google Acadêmico
 */
export function scorePublicationWithScholarQuery(
  pub: AcademicPublication,
  parsed: ParsedScholarQuery,
  searchField: ScholarSearchField = 'all'
): number | null {
  const titleLower = `${pub.titulo} ${pub.subtitulo || ''} ${pub.tituloIngles || ''}`.toLowerCase();
  const authorsLower = [
    ...pub.autores.map((a) => `${a.nome} ${a.filiacao || ''}`),
    ...(pub.orientadores || []).map((o) => o.nome),
  ]
    .join(' ')
    .toLowerCase();
  const abstractLower = `${pub.resumo} ${pub.resumoIngles || ''}`.toLowerCase();
  const journalLower = `${pub.periodicoOuEvento || ''} ${pub.universidadeOuInstituicao || ''} ${pub.fonteRepositorio || ''}`.toLowerCase();
  const contentLower = stripHtmlTags(pub.conteudoCompletoHtml || '').toLowerCase();
  const keywordsLower = [...pub.palavrasChave, ...(pub.palavrasChaveIngles || [])].join(' ').toLowerCase();
  const doiLower = (pub.doi || '').toLowerCase();

  const searchableByScope =
    searchField === 'title'
      ? titleLower
      : searchField === 'author'
        ? authorsLower
        : searchField === 'abstract'
          ? `${abstractLower} ${contentLower}`
          : `${titleLower} ${authorsLower} ${abstractLower} ${contentLower} ${keywordsLower} ${journalLower} ${doiLower}`;

  const fullDocument = `${titleLower} ${authorsLower} ${abstractLower} ${contentLower} ${keywordsLower} ${journalLower} ${doiLower}`;

  for (const excluded of parsed.excludeTerms) {
    if (fullDocument.includes(excluded)) return null;
  }
  for (const authorTerm of parsed.authorTerms) {
    if (!authorsLower.includes(authorTerm)) return null;
  }
  for (const titleTerm of parsed.titleTerms) {
    if (!titleLower.includes(titleTerm)) return null;
  }
  for (const sourceTerm of parsed.sourceTerms) {
    if (!journalLower.includes(sourceTerm)) return null;
  }
  for (const phrase of parsed.exactPhrases) {
    if (!searchableByScope.includes(phrase)) return null;
  }
  for (const term of parsed.mustTerms) {
    if (!searchableByScope.includes(term)) return null;
  }
  if (parsed.anyTerms.length > 0) {
    const hasAny = parsed.anyTerms.some((term) => searchableByScope.includes(term));
    if (!hasAny) return null;
  }

  let score = 1;
  const allPositiveTerms = [
    ...parsed.exactPhrases,
    ...parsed.mustTerms,
    ...parsed.anyTerms,
    ...parsed.titleTerms,
  ];
  for (const term of allPositiveTerms) {
    if (titleLower.includes(term)) score += 12;
    if (keywordsLower.includes(term)) score += 6;
    if (authorsLower.includes(term)) score += 5;
    if (abstractLower.includes(term)) score += 4;
    if (contentLower.includes(term)) score += 2;
    if (doiLower.includes(term)) score += 8;
  }
  if (parsed.authorTerms.length > 0) score += 8;
  score += Math.log10((pub.totalCitacoes || 0) + (pub.visualizacoes || 0) + 1) * 2.5;
  return score;
}

export function buildScieloExternalSearchUrl(
  queryText: string,
  languageFilter = 'pt-BR'
): string {
  const url = new URL('https://search.scielo.org/');
  const clean = queryText.trim();
  if (clean) url.searchParams.set('q', clean);
  url.searchParams.set(
    'lang',
    languageFilter === 'en-US' ? 'en' : languageFilter === 'es-ES' ? 'es' : 'pt'
  );
  return url.toString();
}

export function buildGoogleScholarExternalSearchUrl(
  queryText: string,
  scope: ScholarSearchField = 'all',
  yearStart = '',
  yearEnd = '',
  languageFilter = 'pt-BR'
): string {
  const url = new URL('https://scholar.google.com/scholar');
  let q = queryText.trim() || 'ciência pesquisa acadêmica';
  if (scope === 'title' && !/intitle:/i.test(q)) {
    q = `intitle:${q}`;
  } else if (scope === 'author' && !/author:/i.test(q)) {
    q = `author:"${q.replace(/"/g, '')}"`;
  }
  url.searchParams.set('q', q);
  url.searchParams.set(
    'hl',
    languageFilter === 'en-US' ? 'en' : languageFilter === 'es-ES' ? 'es' : 'pt-BR'
  );
  if (yearStart) url.searchParams.set('as_ylo', yearStart);
  if (yearEnd) url.searchParams.set('as_yhi', yearEnd);
  return url.toString();
}

export function buildGoogleScholarAlertUrl(queryText: string, languageFilter = 'pt-BR'): string {
  const url = new URL('https://scholar.google.com/scholar_alerts');
  url.searchParams.set('view_op', 'create_alert_options');
  url.searchParams.set('hl', languageFilter === 'en-US' ? 'en' : languageFilter === 'es-ES' ? 'es' : 'pt-BR');
  url.searchParams.set('alert_query', queryText.trim());
  return url.toString();
}

export function estimateReadingMetrics(textOrHtml: string): {
  words: number;
  minutes: number;
} {
  const plain = stripHtmlTags(textOrHtml);
  const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return { words, minutes };
}

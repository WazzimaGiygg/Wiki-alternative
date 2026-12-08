import { getFirebaseIdTokenSafe } from './firebase';
import {
  AllReferenceFormats,
  ReferenceSourceInput,
  generateAllReferenceFormats,
} from '../utils/citationFormatter';
import {
  isBlockedWikipediaUrl,
  standardizeToWikiMarkdown,
} from '../utils/wikiMarkdownStandardizer';

export type ScientificRepositoryId = 'all' | 'scielo' | 'openalex' | 'crossref' | 'europe_pmc' | 'doaj';
export type TrendingSortMode = 'cited_by_count' | 'recency';

export interface TrendingScientificWork {
  id: string;
  repository: 'scielo' | 'openalex' | 'crossref' | 'europe_pmc' | 'doaj';
  repositoryLabel: string;
  title: string;
  authors: string[];
  year: number;
  journal?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  url: string;
  pdfUrl?: string;
  abstract: string;
  citedByCount: number;
  isOpenAccess: boolean;
  language?: string;
  concepts?: string[];
}

export interface TrendingSearchResponse {
  query: string;
  repository: ScientificRepositoryId;
  sortBy: TrendingSortMode;
  total: number;
  fetchedAt: string;
  sourcesChecked: string[];
  mirrorOrigin: string;
  works: TrendingScientificWork[];
}

export interface ExternalWikiFetchResult {
  url: string;
  canonicalUrl: string;
  host: string;
  siteName: string;
  engineGuess: 'mediawiki' | 'dokuwiki' | 'fandom' | 'wikidot' | 'html-wiki';
  title: string;
  summary: string;
  headings: Array<{ level: number; text: string }>;
  categories: string[];
  textContent: string;
  wordCount: number;
  language?: string;
  retrievedAt: string;
}

export interface GeminiAdaptedArticleResult {
  engine: 'gemini-ai-studio';
  modelUsed: string;
  sourceKind: 'scientific' | 'external_wiki';
  title: string;
  summary: string;
  category: string;
  language: string;
  tags: string[];
  wikiMarkdown: string;
  references: AllReferenceFormats;
  normalizedCheck: {
    hasMarkdownHeading: boolean;
    hasReferencesSection: boolean;
    wikipediaBlocked: boolean;
    wordCount: number;
  };
  generatedAt: string;
}

export interface ScholarTopicPack {
  id: string;
  label: string;
  description: string;
  query: string;
  repository: ScientificRepositoryId;
  category: string;
}

/**
 * Pacotes temáticos inspirados no repositório
 * https://github.com/WazzimaGiygg/Biblioteca-Cient-fica---WazzimaGiygg-Acad-mico
 */
export const CORE_SCHOLAR_PACKS: ScholarTopicPack[] = [
  {
    id: 'scielo-saude',
    label: 'SciELO Saúde & Medicina',
    description: 'Periódicos brasileiros e latino-americanos de saúde pública e clínica',
    query: 'saude publica epidemiologia brasil',
    repository: 'scielo',
    category: 'Ciências da Saúde',
  },
  {
    id: 'computacao-ia',
    label: 'Computação & IA',
    description: 'Aprendizado de máquina, modelos de linguagem e segurança computacional',
    query: 'artificial intelligence machine learning architecture',
    repository: 'openalex',
    category: 'Tecnologia & Computação',
  },
  {
    id: 'educacao-scielo',
    label: 'Educação & Metodologia',
    description: 'Pesquisas educacionais, ensino superior e alfabetização científica no SciELO',
    query: 'educacao ensino superior metodologia cientifica',
    repository: 'scielo',
    category: 'Educação & Pedagogia',
  },
  {
    id: 'engenharia-energia',
    label: 'Engenharia & Sustentabilidade',
    description: 'Energias renováveis, redes elétricas inteligentes e engenharia ambiental',
    query: 'renewable energy smart grid sustainability engineering',
    repository: 'crossref',
    category: 'Engenharias',
  },
  {
    id: 'biomedicina-pmc',
    label: 'Biomedicina (Europe PMC)',
    description: 'Artigos biomédicos abertos indexados no Europe PMC',
    query: 'genomics immunology translational medicine',
    repository: 'europe_pmc',
    category: 'Ciências Biológicas',
  },
  {
    id: 'acesso-aberto-doaj',
    label: 'Ciência Aberta (DOAJ)',
    description: 'Revistas revisadas por pares de acesso aberto diamante e ouro',
    query: 'open science open access scholarly publishing',
    repository: 'doaj',
    category: 'Wiki Universitário',
  },
];

async function getOptionalAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  try {
    const token = await getFirebaseIdTokenSafe();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Segue sem header se usuário ainda não autenticado no Firebase Auth
  }
  return headers;
}

const REPO_LABELS: Record<string, string> = {
  scielo: 'SciELO',
  openalex: 'OpenAlex',
  crossref: 'Crossref',
  europe_pmc: 'Europe PMC',
  doaj: 'DOAJ',
};

export async function fetchTrendingScientificArticles(params: {
  query?: string;
  repository?: ScientificRepositoryId;
  sortBy?: TrendingSortMode;
  limit?: number;
}): Promise<TrendingSearchResponse> {
  const headers = await getOptionalAuthHeaders();
  const requestedRepo = params.repository || 'all';
  const requestedSort = params.sortBy || 'cited_by_count';

  const resp = await fetch('/api/wz507/scientific/trending', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      query: params.query || '',
      repo: requestedRepo,
      sort: requestedSort === 'recency' ? 'recent' : 'most_accessed',
      limit: params.limit || 18,
    }),
  });

  const payload = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(payload?.error || `Falha na consulta aos repositórios científicos (HTTP ${resp.status}).`);
  }

  const rawItems: any[] = Array.isArray(payload?.items) ? payload.items : [];
  const works: TrendingScientificWork[] = rawItems.map((it) => {
    const repoKey = (it.sourceRepo || 'openalex') as TrendingScientificWork['repository'];
    return {
      id: String(it.id || Math.random()),
      repository: repoKey,
      repositoryLabel: REPO_LABELS[repoKey] || String(repoKey).toUpperCase(),
      title: String(it.title || 'Artigo sem título'),
      authors: Array.isArray(it.authors) ? it.authors : [],
      year: Number(it.year) || new Date().getFullYear(),
      journal: it.journal,
      volume: it.volume,
      issue: it.issue,
      pages: it.pages,
      doi: it.doi,
      url: String(it.url || ''),
      pdfUrl: it.pdfUrl,
      abstract: String(it.abstract || ''),
      citedByCount: Number(it.citedByCount) || 0,
      isOpenAccess: Boolean(
        it.pdfUrl || repoKey === 'scielo' || repoKey === 'doaj' || repoKey === 'europe_pmc'
      ),
      language: it.language || 'pt',
      concepts: Array.isArray(it.keywords) ? it.keywords : [],
    };
  });

  const sourcesStatus: Array<{ repo: string; ok: boolean; count: number }> = Array.isArray(
    payload?.sourcesStatus
  )
    ? payload.sourcesStatus
    : [];

  return {
    query: String(payload?.query || params.query || ''),
    repository: requestedRepo,
    sortBy: requestedSort,
    total: Number(payload?.totalReturned ?? works.length),
    fetchedAt: String(payload?.fetchedAt || new Date().toISOString()),
    sourcesChecked: sourcesStatus
      .filter((s) => s.ok)
      .map((s) => `${REPO_LABELS[s.repo] || s.repo} (${s.count})`),
    mirrorOrigin: 'Biblioteca Científica — WazzimaGiygg Acadêmico',
    works,
  };
}

export async function fetchExternalWikiArticle(url: string): Promise<ExternalWikiFetchResult> {
  const trimmed = (url || '').trim();
  if (!trimmed) {
    throw new Error('Informe a URL de um artigo de wiki externa.');
  }
  if (isBlockedWikipediaUrl(trimmed)) {
    throw new Error(
      'Regra WZ5.07.PA.00: Artigos da Wikipédia e projetos Wikimedia (wikipedia.org, wikimedia.org, wikidata.org, etc.) são estritamente bloqueados na importação.'
    );
  }

  const headers = await getOptionalAuthHeaders();
  const resp = await fetch('/api/wz507/external-wiki/fetch', {
    method: 'POST',
    headers,
    body: JSON.stringify({ url: trimmed }),
  });

  const payload = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(payload?.error || `Erro ao extrair wiki externa (HTTP ${resp.status}).`);
  }

  const canonicalUrl = String(payload?.sourceUrl || trimmed);
  let parsedHost = '';
  try {
    parsedHost = new URL(canonicalUrl).hostname;
  } catch {
    parsedHost = canonicalUrl;
  }
  const rawWikiContent = String(payload?.rawWikiContent || '');
  const sectionsList: string[] = Array.isArray(payload?.sections) ? payload.sections : [];

  return {
    url: trimmed,
    canonicalUrl,
    host: parsedHost,
    siteName: String(payload?.siteName || parsedHost),
    engineGuess: payload?.isMediaWiki ? 'mediawiki' : 'html-wiki',
    title: String(payload?.title || parsedHost),
    summary: rawWikiContent
      .replace(/^={1,6}[^=\n]+={1,6}$/gm, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 260),
    headings: sectionsList.map((text) => ({ level: 2, text })),
    categories: Array.isArray(payload?.categories) ? payload.categories : [],
    textContent: rawWikiContent,
    wordCount: Number(payload?.wordCount) || 0,
    language: 'pt',
    retrievedAt: String(payload?.fetchedAt || new Date().toISOString()),
  };
}

export async function adaptArticleWithGemini(params: {
  sourceKind: 'scientific' | 'external_wiki';
  title: string;
  rawContent: string;
  sourceMeta: ReferenceSourceInput;
  targetCategory?: string;
  targetLanguage?: string;
}): Promise<GeminiAdaptedArticleResult> {
  const headers = await getOptionalAuthHeaders();
  if (!headers.Authorization) {
    throw new Error(
      'Autenticação obrigatória para usar o motor Gemini (WZ5.07.22H.00). Faça login com sua conta antes de adaptar artigos com IA.'
    );
  }

  if (params.sourceMeta?.url && isBlockedWikipediaUrl(params.sourceMeta.url)) {
    throw new Error('Regra WZ5.07.PA.00: Fontes da Wikipédia/Wikimedia são estritamente recusadas.');
  }

  const resp = await fetch('/api/wz507/gemini-adapt-article', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      mode: params.sourceKind,
      title: params.title,
      authors: params.sourceMeta?.authors || [],
      venue:
        params.sourceMeta?.venue ||
        params.sourceMeta?.journal ||
        params.sourceMeta?.repository ||
        params.sourceMeta?.publisher ||
        'WikiWorldWeb',
      year: params.sourceMeta?.year || new Date().getFullYear(),
      volume: params.sourceMeta?.volume,
      issue: params.sourceMeta?.issue,
      pages: params.sourceMeta?.pages,
      doi: params.sourceMeta?.doi,
      url: params.sourceMeta?.url,
      abstractOrContent: params.rawContent,
      targetCategory: params.targetCategory || 'Ciência & Academia',
      language: params.targetLanguage || 'Português',
    }),
  });

  const payload = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(payload?.error || `Falha na adaptação com Gemini (HTTP ${resp.status}).`);
  }

  const wikitext = String(payload?.wikitext || '');
  const categories = Array.isArray(payload?.categories) ? payload.categories : [];
  const plainSnippet = wikitext
    .replace(/^={1,6}[^=\n]+={1,6}$/gm, '')
    .replace(/\{\{[\s\S]*?\}\}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 220);

  return {
    engine: 'gemini-ai-studio',
    modelUsed: String(payload?.usedModel || 'gemini-4-hydrogen'),
    sourceKind: params.sourceKind,
    title: String(payload?.title || params.title),
    summary: plainSnippet,
    category: categories[0] || params.targetCategory || 'Ciência & Academia',
    language: params.targetLanguage || 'Português',
    tags: Array.from(new Set([...categories, 'WZ5.07'])),
    wikiMarkdown: wikitext,
    references: payload?.references || generateAllReferenceFormats(params.sourceMeta),
    normalizedCheck: {
      hasMarkdownHeading: /^={1,6}\s*[^=\n]+\s*={1,6}$/m.test(wikitext),
      hasReferencesSection: /\{\{Reflist\}\}/i.test(wikitext),
      wikipediaBlocked: true,
      wordCount: wikitext.split(/\s+/).filter(Boolean).length,
    },
    generatedAt: String(payload?.generatedAt || new Date().toISOString()),
  };
}

/**
 * Padronização local determinística (sem Gemini) para pré-visualização imediata
 * ou operação offline, aplicando integralmente WZ5.07.LY.00 e WZ5.07.MH.00.
 */
export function adaptArticleLocallyStandardized(params: {
  title: string;
  bodyText: string;
  summary?: string;
  category?: string;
  language?: string;
  repositoryTag?: string;
  sourceMeta: ReferenceSourceInput;
}): {
  title: string;
  summary: string;
  category: string;
  language: string;
  tags: string[];
  wikitext: string;
  wikiMarkdown: string;
  references: AllReferenceFormats;
  categories: string[];
} {
  const references = generateAllReferenceFormats(params.sourceMeta);
  const standardized = standardizeToWikiMarkdown({
    rawContent: params.bodyText,
    title: params.title,
    category: params.category || 'Ciência & Academia',
    sourceMeta: params.sourceMeta,
    references,
    extraCategories: params.repositoryTag ? [params.repositoryTag] : [],
  });

  const cleanTags = Array.from(
    new Set([
      ...standardized.categories,
      ...(params.repositoryTag ? [params.repositoryTag] : []),
      'WZ5.07',
    ])
  );

  return {
    title: params.title,
    summary: params.summary || params.bodyText.slice(0, 200),
    category: params.category || standardized.categories[0] || 'Ciência & Academia',
    language: params.language || 'Português',
    tags: cleanTags,
    wikitext: standardized.wikitext,
    wikiMarkdown: standardized.wikitext,
    references: standardized.references,
    categories: standardized.categories,
  };
}

export function scientificWorkToSourceInput(work: TrendingScientificWork): ReferenceSourceInput {
  return {
    title: work.title,
    authors: work.authors,
    year: work.year,
    venue: work.journal || work.repositoryLabel,
    journal: work.journal,
    volume: work.volume,
    issue: work.issue,
    pages: work.pages,
    doi: work.doi,
    url: work.url,
    publisher: work.repositoryLabel,
    repository: work.repositoryLabel,
    language: work.language,
    type: 'article',
    accessDateIso: new Date().toISOString().split('T')[0],
  };
}

export function externalWikiToSourceInput(wiki: ExternalWikiFetchResult): ReferenceSourceInput {
  return {
    title: wiki.title,
    authors: [`Comunidade ${wiki.siteName}`],
    year: new Date().getFullYear(),
    venue: wiki.siteName,
    journal: wiki.siteName,
    url: wiki.canonicalUrl || wiki.url,
    publisher: wiki.host,
    repository: `Wiki Externa (${wiki.siteName})`,
    language: wiki.language,
    type: 'wiki',
    accessDateIso: new Date().toISOString().split('T')[0],
  };
}

export function downloadCitationFile(content: string, filename: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

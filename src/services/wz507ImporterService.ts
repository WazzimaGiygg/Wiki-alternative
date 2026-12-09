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
import type { AcademicPublication } from '../types/academic';
import {
  searchScieloArticles,
  searchOpenAlexWorks,
  searchCrossrefWorks,
  searchEuropePmc,
  searchDoajArticles,
  normalizeTitleForDedupe,
} from './academicRepoService';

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

function academicPubToTrendingWork(
  pub: AcademicPublication,
  repoKey: TrendingScientificWork['repository']
): TrendingScientificWork {
  return {
    id: pub.id,
    repository: repoKey,
    repositoryLabel: REPO_LABELS[repoKey] || pub.fonteRepositorio || repoKey.toUpperCase(),
    title: pub.titulo || 'Artigo sem título',
    authors: (pub.autores || []).map((a) => a.nome).filter(Boolean),
    year: Number(pub.anoPublicacao) || new Date().getFullYear(),
    journal: pub.periodicoOuEvento,
    volume: pub.volume,
    issue: pub.fasciculo,
    pages: pub.paginas,
    doi: pub.doi,
    url: pub.repositorioUrl || (pub.doi ? `https://doi.org/${pub.doi}` : ''),
    pdfUrl: pub.pdfUrl,
    abstract: pub.resumo || '',
    citedByCount: Number(pub.totalCitacoes) || 0,
    isOpenAccess: pub.statusAcesso === 'open_access' || Boolean(pub.pdfUrl),
    language: pub.idioma?.startsWith('es') ? 'es' : pub.idioma?.startsWith('en') ? 'en' : 'pt',
    concepts: Array.isArray(pub.palavrasChave) ? pub.palavrasChave : [],
  };
}

async function fetchTrendingViaClientApis(params: {
  query: string;
  repository: ScientificRepositoryId;
  sortBy: TrendingSortMode;
  limit: number;
}): Promise<TrendingSearchResponse> {
  const effectiveQuery = (params.query || '').trim() || 'ciencia aberta educacao brasil';
  const repoSort = params.sortBy === 'recency' ? 'recent' : 'citations';
  const perRepo = params.repository === 'all' ? Math.max(5, Math.ceil(params.limit / 3)) : params.limit;

  const repoTasks: Array<{
    key: TrendingScientificWork['repository'];
    run: () => Promise<AcademicPublication[]>;
  }> = [];

  if (params.repository === 'all' || params.repository === 'scielo') {
    repoTasks.push({
      key: 'scielo',
      run: async () =>
        (await searchScieloArticles({ queryText: effectiveQuery, sortBy: repoSort, perPage: perRepo })).items,
    });
  }
  if (params.repository === 'all' || params.repository === 'openalex') {
    repoTasks.push({
      key: 'openalex',
      run: async () =>
        (await searchOpenAlexWorks({ queryText: effectiveQuery, sortBy: repoSort, perPage: perRepo })).items,
    });
  }
  if (params.repository === 'all' || params.repository === 'crossref') {
    repoTasks.push({
      key: 'crossref',
      run: async () =>
        (await searchCrossrefWorks({ queryText: effectiveQuery, sortBy: repoSort, perPage: perRepo })).items,
    });
  }
  if (params.repository === 'all' || params.repository === 'europe_pmc') {
    repoTasks.push({
      key: 'europe_pmc',
      run: async () =>
        (await searchEuropePmc({ queryText: effectiveQuery, sortBy: repoSort, perPage: perRepo })).items,
    });
  }
  if (params.repository === 'all' || params.repository === 'doaj') {
    repoTasks.push({
      key: 'doaj',
      run: async () =>
        (await searchDoajArticles({ queryText: effectiveQuery, sortBy: repoSort, perPage: Math.min(perRepo, 8) })).items,
    });
  }

  const settled = await Promise.allSettled(repoTasks.map((t) => t.run()));
  const collected: TrendingScientificWork[] = [];
  const sourcesChecked: string[] = [];

  settled.forEach((outcome, idx) => {
    const repoKey = repoTasks[idx].key;
    if (outcome.status === 'fulfilled') {
      const mapped = outcome.value.map((pub) => academicPubToTrendingWork(pub, repoKey));
      collected.push(...mapped);
      if (mapped.length > 0) {
        sourcesChecked.push(`${REPO_LABELS[repoKey]} (${mapped.length})`);
      }
    }
  });

  // Deduplica por DOI ou título normalizado
  const seenDois = new Set<string>();
  const seenTitles = new Set<string>();
  const deduped: TrendingScientificWork[] = [];
  for (const w of collected) {
    const doiKey = w.doi?.toLowerCase().trim();
    const titleKey = normalizeTitleForDedupe(w.title);
    if ((doiKey && seenDois.has(doiKey)) || (titleKey && seenTitles.has(titleKey))) {
      continue;
    }
    if (doiKey) seenDois.add(doiKey);
    if (titleKey) seenTitles.add(titleKey);
    deduped.push(w);
  }

  deduped.sort((a, b) => {
    if (params.sortBy === 'recency') {
      return (b.year || 0) - (a.year || 0) || (b.citedByCount || 0) - (a.citedByCount || 0);
    }
    return (b.citedByCount || 0) - (a.citedByCount || 0) || (b.year || 0) - (a.year || 0);
  });

  const finalWorks = deduped.slice(0, params.limit);
  if (finalWorks.length === 0 && sourcesChecked.length === 0) {
    throw new Error('Nenhum repositório científico respondeu no momento. Verifique sua conexão com a internet e tente novamente.');
  }

  return {
    query: effectiveQuery,
    repository: params.repository,
    sortBy: params.sortBy,
    total: finalWorks.length,
    fetchedAt: new Date().toISOString(),
    sourcesChecked,
    mirrorOrigin: 'Biblioteca Científica — WazzimaGiygg Acadêmico (API Direta CORS)',
    works: finalWorks,
  };
}

export async function fetchTrendingScientificArticles(params: {
  query?: string;
  repository?: ScientificRepositoryId;
  sortBy?: TrendingSortMode;
  limit?: number;
}): Promise<TrendingSearchResponse> {
  const requestedRepo = params.repository || 'all';
  const requestedSort = params.sortBy || 'cited_by_count';
  const limit = params.limit || 18;
  const queryText = params.query || '';

  // 1. Tenta endpoint de backend Express quando disponível (/api/wz507/scientific/trending)
  try {
    const headers = await getOptionalAuthHeaders();
    const resp = await fetch('/api/wz507/scientific/trending', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        query: queryText,
        repo: requestedRepo,
        sort: requestedSort === 'recency' ? 'recent' : 'most_accessed',
        limit,
      }),
    });

    const contentType = resp.headers.get('content-type') || '';
    if (resp.ok && contentType.includes('application/json')) {
      const payload = await resp.json().catch(() => null);
      if (payload && Array.isArray(payload.items)) {
        const works: TrendingScientificWork[] = payload.items.map((it: any) => {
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
          payload.sourcesStatus
        )
          ? payload.sourcesStatus
          : [];

        return {
          query: String(payload.query || queryText),
          repository: requestedRepo,
          sortBy: requestedSort,
          total: Number(payload.totalReturned ?? works.length),
          fetchedAt: String(payload.fetchedAt || new Date().toISOString()),
          sourcesChecked: sourcesStatus
            .filter((s) => s.ok)
            .map((s) => `${REPO_LABELS[s.repo] || s.repo} (${s.count})`),
          mirrorOrigin: 'Biblioteca Científica — WazzimaGiygg Acadêmico',
          works,
        };
      }
    }
  } catch {
    // Segue para fallback direto CORS em ambiente estático/serverless
  }

  // 2. Fallback direto client-side (CORS nativo para hospedagem estática sem Node backend)
  return fetchTrendingViaClientApis({
    query: queryText,
    repository: requestedRepo,
    sortBy: requestedSort,
    limit,
  });
}

async function fetchExternalWikiViaClientCors(trimmedUrl: string): Promise<ExternalWikiFetchResult> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmedUrl);
  } catch {
    throw new Error('URL inválida. Informe uma URL completa começando com https://');
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error('Protocolo inválido. Apenas URLs HTTP/HTTPS são aceitas.');
  }

  // Extrai possível título de URL MediaWiki (/wiki/Titulo, /title/Titulo, ?title=Titulo)
  const titleFromQuery = parsedUrl.searchParams.get('title');
  const pathMatch = parsedUrl.pathname.match(/\/(?:wiki|title)\/(.+)$/i);
  const rawTitleSegment = titleFromQuery || (pathMatch ? decodeURIComponent(pathMatch[1]) : '');
  const cleanTitleGuess = rawTitleSegment.replace(/_/g, ' ').trim();

  const apiCandidates: string[] = [];
  const origin = parsedUrl.origin;
  if (cleanTitleGuess) {
    const encodedTitle = encodeURIComponent(cleanTitleGuess);
    const params = `action=query&prop=extracts|categories|info&explaintext=1&redirects=1&inprop=url&cllimit=12&titles=${encodedTitle}&format=json&origin=*`;
    apiCandidates.push(`${origin}/w/api.php?${params}`);
    apiCandidates.push(`${origin}/api.php?${params}`);
    if (parsedUrl.hostname.includes('fandom.com')) {
      apiCandidates.push(`${origin}/api.php?${params}`);
    }
  }

  for (const apiUrl of apiCandidates) {
    try {
      const resp = await fetch(apiUrl);
      if (!resp.ok) continue;
      const json = await resp.json().catch(() => null);
      const pagesObj = json?.query?.pages;
      if (!pagesObj || typeof pagesObj !== 'object') continue;
      const firstKey = Object.keys(pagesObj)[0];
      const pageData = firstKey ? pagesObj[firstKey] : null;
      if (!pageData || pageData.missing !== undefined || !pageData.extract) continue;

      const canonicalUrl = String(pageData.fullurl || trimmedUrl);
      if (isBlockedWikipediaUrl(canonicalUrl)) {
        throw new Error(
          'Regra WZ5.07.PA.00: A URL redirecionada pertence à Wikipédia/Wikimedia e foi bloqueada.'
        );
      }

      const rawExtract = String(pageData.extract || '').trim();
      const headingMatches = Array.from(rawExtract.matchAll(/^(={2,4})\s*([^=\n]+?)\s*\1$/gm)).map((m) => ({
        level: m[1].length,
        text: m[2].trim(),
      }));
      const categories = Array.isArray(pageData.categories)
        ? pageData.categories
            .map((c: any) => String(c.title || '').replace(/^(?:Category|Categoria):/i, '').trim())
            .filter(Boolean)
        : [];
      const siteHost = parsedUrl.hostname;
      const words = rawExtract.split(/\s+/).filter(Boolean).length;

      return {
        url: trimmedUrl,
        canonicalUrl,
        host: siteHost,
        siteName: siteHost,
        engineGuess: siteHost.includes('fandom.com') ? 'fandom' : 'mediawiki',
        title: String(pageData.title || cleanTitleGuess || siteHost),
        summary: rawExtract
          .replace(/^={1,6}[^=\n]+={1,6}$/gm, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 260),
        headings: headingMatches,
        categories,
        textContent: rawExtract,
        wordCount: words,
        language: 'pt',
        retrievedAt: new Date().toISOString(),
      };
    } catch (err: any) {
      if (err?.message?.includes('WZ5.07.PA.00')) throw err;
    }
  }

  throw new Error(
    'Este site de wiki externa bloqueou a leitura direta pelo navegador (CORS) e o servidor proxy não está ativo neste domínio estático. Experimente wikis MediaWiki/Fandom com suporte a API pública CORS ou copie o texto diretamente para o Estúdio Wiki Markdown.'
  );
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

  try {
    const headers = await getOptionalAuthHeaders();
    const resp = await fetch('/api/wz507/external-wiki/fetch', {
      method: 'POST',
      headers,
      body: JSON.stringify({ url: trimmed }),
    });

    const contentType = resp.headers.get('content-type') || '';
    if (resp.ok && contentType.includes('application/json')) {
      const payload = await resp.json().catch(() => null);
      if (payload && payload.title) {
        const canonicalUrl = String(payload.sourceUrl || trimmed);
        let parsedHost = '';
        try {
          parsedHost = new URL(canonicalUrl).hostname;
        } catch {
          parsedHost = canonicalUrl;
        }
        const rawWikiContent = String(payload.rawWikiContent || '');
        const sectionsList: string[] = Array.isArray(payload.sections) ? payload.sections : [];

        return {
          url: trimmed,
          canonicalUrl,
          host: parsedHost,
          siteName: String(payload.siteName || parsedHost),
          engineGuess: payload.isMediaWiki ? 'mediawiki' : 'html-wiki',
          title: String(payload.title || parsedHost),
          summary: rawWikiContent
            .replace(/^={1,6}[^=\n]+={1,6}$/gm, '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 260),
          headings: sectionsList.map((text) => ({ level: 2, text })),
          categories: Array.isArray(payload.categories) ? payload.categories : [],
          textContent: rawWikiContent,
          wordCount: Number(payload.wordCount) || 0,
          language: 'pt',
          retrievedAt: String(payload.fetchedAt || new Date().toISOString()),
        };
      }
    } else if (resp.status !== 404 && resp.status !== 405 && contentType.includes('application/json')) {
      const errPayload = await resp.json().catch(() => ({}));
      if (errPayload?.error) {
        throw new Error(errPayload.error);
      }
    }
  } catch (err: any) {
    if (err?.message?.includes('WZ5.07.PA.00')) throw err;
  }

  // Fallback direto via MediaWiki CORS API quando em ambiente estático
  return fetchExternalWikiViaClientCors(trimmed);
}

export async function adaptArticleWithGemini(params: {
  sourceKind: 'scientific' | 'external_wiki';
  title: string;
  rawContent: string;
  sourceMeta: ReferenceSourceInput;
  targetCategory?: string;
  targetLanguage?: string;
}): Promise<GeminiAdaptedArticleResult> {
  if (params.sourceMeta?.url && isBlockedWikipediaUrl(params.sourceMeta.url)) {
    throw new Error('Regra WZ5.07.PA.00: Fontes da Wikipédia/Wikimedia são estritamente recusadas.');
  }

  const headers = await getOptionalAuthHeaders();
  if (headers.Authorization) {
    try {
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

      const contentType = resp.headers.get('content-type') || '';
      if (resp.ok && contentType.includes('application/json')) {
        const payload = await resp.json().catch(() => null);
        if (payload && payload.wikitext) {
          const wikitext = String(payload.wikitext || '');
          const categories = Array.isArray(payload.categories) ? payload.categories : [];
          const plainSnippet = wikitext
            .replace(/^={1,6}[^=\n]+={1,6}$/gm, '')
            .replace(/\{\{[\s\S]*?\}\}/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 220);

          return {
            engine: 'gemini-ai-studio',
            modelUsed: String(payload.usedModel || 'gemini-4-hydrogen'),
            sourceKind: params.sourceKind,
            title: String(payload.title || params.title),
            summary: plainSnippet,
            category: categories[0] || params.targetCategory || 'Ciência & Academia',
            language: params.targetLanguage || 'Português',
            tags: Array.from(new Set([...categories, 'WZ5.07'])),
            wikiMarkdown: wikitext,
            references: payload.references || generateAllReferenceFormats(params.sourceMeta),
            normalizedCheck: {
              hasMarkdownHeading: /^={1,6}\s*[^=\n]+\s*={1,6}$/m.test(wikitext),
              hasReferencesSection: /\{\{Reflist\}\}/i.test(wikitext),
              wikipediaBlocked: true,
              wordCount: wikitext.split(/\s+/).filter(Boolean).length,
            },
            generatedAt: String(payload.generatedAt || new Date().toISOString()),
          };
        }
      }
    } catch {
      // Segue para padronização determinística automática se /api/* estiver indisponível ou sem cota
    }
  }

  // Fallback automático e gratuito para padronizador determinístico WZ5.07 quando sem backend Gemini / sem login / sem cota
  const localAdapted = adaptArticleLocallyStandardized({
    title: params.title,
    bodyText: params.rawContent,
    category: params.targetCategory || 'Ciência & Academia',
    language: params.targetLanguage || 'Português',
    repositoryTag: params.sourceMeta?.repository || params.sourceMeta?.publisher,
    sourceMeta: params.sourceMeta,
  });

  return {
    engine: 'gemini-ai-studio',
    modelUsed: 'padronizador-local-wz507 (fallback)',
    sourceKind: params.sourceKind,
    title: localAdapted.title,
    summary: localAdapted.summary,
    category: localAdapted.category,
    language: localAdapted.language,
    tags: localAdapted.tags,
    wikiMarkdown: localAdapted.wikiMarkdown,
    references: localAdapted.references,
    normalizedCheck: {
      hasMarkdownHeading: /^={1,6}\s*[^=\n]+\s*={1,6}$/m.test(localAdapted.wikiMarkdown),
      hasReferencesSection: /\{\{Reflist\}\}/i.test(localAdapted.wikiMarkdown),
      wikipediaBlocked: true,
      wordCount: localAdapted.wikiMarkdown.split(/\s+/).filter(Boolean).length,
    },
    generatedAt: new Date().toISOString(),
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

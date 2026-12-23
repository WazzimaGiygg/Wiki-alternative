import type {
  AcademicPublication,
  AcademicPublicationType,
  AcademicScholarReferenceItem,
} from '../types/academic';
import {
  ScholarSearchField,
  ScholarSortOrder,
  parseScholarQuery,
  stripHtmlTags,
  buildScieloExternalSearchUrl,
  buildGoogleScholarExternalSearchUrl,
} from '../utils/scholarQuery';

import {
  WAZZIMA_ACADEMIC_SOURCES,
  WAZZIMA_SOURCES_BY_ID,
  WAZZIMA_CATEGORY_LABELS,
  WAZZIMA_SOURCE_REPO_URL,
  WAZZIMA_CORE_SOURCE_IDS,
  type WazzimaAcademicSource,
  type WazzimaSourceCategory,
  type WazzimaSourceProtocol,
} from '../data/wazzimaAcademicSources';

export {
  WAZZIMA_ACADEMIC_SOURCES,
  WAZZIMA_SOURCES_BY_ID,
  WAZZIMA_CATEGORY_LABELS,
  WAZZIMA_SOURCE_REPO_URL,
  WAZZIMA_CORE_SOURCE_IDS,
  type WazzimaAcademicSource,
  type WazzimaSourceCategory,
  type WazzimaSourceProtocol,
};

const OPENALEX_BASE = 'https://api.openalex.org';
const MAILTO = 'academico@wikiworldweb.org';

export type ExternalRepoId =
  | 'scielo'
  | 'scholar'
  | 'openalex'
  | 'epmc'
  | 'doaj'
  | 'crossref'
  | 'arxiv'
  | 'zenodo'
  | 'plos'
  | 'hal';

export interface RepoSearchParams {
  queryText: string;
  scope?: ScholarSearchField;
  languageFilter?: string;
  yearStart?: string;
  yearEnd?: string;
  openAccessOnly?: boolean;
  sortBy?: ScholarSortOrder;
  page?: number;
  perPage?: number;
  citedByOpenAlexId?: string;
  relatedToOpenAlexId?: string;
}

export interface RepoSearchResult {
  items: AcademicPublication[];
  totalCount: number;
  externalPortalUrl?: string;
  usedFederatedFallback?: boolean;
}

export interface ExternalScholarAuthorProfile {
  name: string;
  openAlexId?: string;
  orcid?: string;
  affiliation?: string;
  countryCode?: string;
  worksCount: number;
  citedByCount: number;
  hIndex: number;
  i10Index: number;
  topics: Array<{ name: string; count?: number }>;
  countsByYear: Array<{ year: number; worksCount: number; citedByCount: number }>;
  localWorks: AcademicPublication[];
  globalWorks: AcademicPublication[];
  coauthors: string[];
}

export interface ScholarVenueMetric {
  id: string;
  displayName: string;
  publisher: string;
  issn?: string;
  countryCode?: string;
  homepageUrl?: string;
  isOa: boolean;
  worksCount: number;
  citedByCount: number;
  hIndex: number;
  i10Index: number;
  impactFactor2yr: number;
}

export interface CoreScholarPack {
  id: string;
  label: string;
  description: string;
  query: string;
  languageFilter: string;
  preferredRepo?: 'scielo' | 'openalex';
}

export const CORE_SCHOLAR_PACKS: CoreScholarPack[] = [
  {
    id: 'brasil-scielo',
    label: 'Acervo Científico SciELO / Lusófono',
    description: 'Artigos brasileiros e ibero-americanos altamente citados em acesso aberto.',
    query: 'ciência pesquisa metodologia brasil',
    languageFilter: 'pt-BR',
    preferredRepo: 'scielo',
  },
  {
    id: 'ai-computing',
    label: 'Inteligência Artificial & Computação',
    description: 'Artigos seminais de Machine Learning, Deep Learning e Transformers.',
    query: 'deep learning neural networks transformer attention',
    languageFilter: 'all',
  },
  {
    id: 'medicine-health',
    label: 'Ciências da Saúde & Medicina',
    description: 'Revisões sistemáticas, epidemiologia clínica e saúde pública.',
    query: 'systematic review clinical epidemiology public health',
    languageFilter: 'all',
  },
  {
    id: 'education-humanities',
    label: 'Educação & Metodologia Científica',
    description: 'Estudos sobre pedagogia, metodologia científica e educação aberta.',
    query: 'educação metodologia científica ensino superior',
    languageFilter: 'pt-BR',
  },
  {
    id: 'physics-math',
    label: 'Física, Matemática & Engenharias',
    description: 'Obras de alto impacto em modelagem computacional, energia e física.',
    query: 'quantum computing mathematical modeling optimization',
    languageFilter: 'all',
  },
];

function buildEffectiveQuery(queryText: string, scope: ScholarSearchField = 'all'): string {
  const parsed = parseScholarQuery(queryText);
  const terms = [
    ...parsed.exactPhrases,
    ...parsed.mustTerms,
    ...parsed.anyTerms,
    ...parsed.titleTerms,
    ...parsed.authorTerms,
  ];
  const base = terms.join(' ').trim() || queryText.trim();
  if (!base) return 'science open access';
  if (scope === 'author' && !parsed.authorTerms.length) return base;
  return base;
}

function normalizeOpenAlexId(idUrl: string): string {
  return idUrl.replace(/^https?:\/\/openalex\.org\//i, '').trim();
}

function reconstructAbstract(inverted?: Record<string, number[]> | null): string {
  if (!inverted || typeof inverted !== 'object') return '';
  const wordsByIndex: string[] = [];
  for (const [word, positions] of Object.entries(inverted)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (typeof pos === 'number') wordsByIndex[pos] = word;
    }
  }
  return wordsByIndex.filter(Boolean).join(' ').trim();
}

function mapOpenAlexType(oaType?: string | null): AcademicPublicationType {
  switch (oaType) {
    case 'dissertation':
      return 'tese_doutorado';
    case 'book-chapter':
      return 'capitulo_livro';
    case 'book':
      return 'livro_academico';
    case 'preprint':
      return 'preprint';
    case 'proceedings-article':
      return 'conferencia';
    case 'dataset':
      return 'dataset_pesquisa';
    case 'report':
      return 'relatorio_tecnico';
    default:
      return 'artigo_periodico';
  }
}

function mapLang(lang?: string | null): 'pt-BR' | 'en-US' | 'es-ES' {
  if (!lang) return 'en-US';
  const low = lang.toLowerCase();
  if (low.startsWith('pt') || low === 'por') return 'pt-BR';
  if (low.startsWith('es') || low === 'spa') return 'es-ES';
  return 'en-US';
}

export function normalizeTitleForDedupe(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

export function deduplicatePublicationBatch(items: AcademicPublication[]): {
  uniqueItems: AcademicPublication[];
  removedCount: number;
} {
  const seenDoi = new Set<string>();
  const seenTitles = new Set<string>();
  const uniqueItems: AcademicPublication[] = [];
  let removedCount = 0;

  for (const item of items) {
    const doiKey = item.doi?.toLowerCase().trim();
    const titleKey = normalizeTitleForDedupe(item.titulo);
    if ((doiKey && seenDoi.has(doiKey)) || (titleKey && seenTitles.has(titleKey))) {
      removedCount += 1;
      continue;
    }
    if (doiKey) seenDoi.add(doiKey);
    if (titleKey) seenTitles.add(titleKey);
    uniqueItems.push(item);
  }

  return { uniqueItems, removedCount };
}

function makeSlugId(prefix: string, seed: string): string {
  const safe = normalizeTitleForDedupe(seed).slice(0, 40) || Math.random().toString(36).slice(2, 10);
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return `${prefix}-${safe}-${hash.toString(36)}`;
}

interface OpenAlexWorkRaw {
  id: string;
  doi?: string | null;
  title?: string | null;
  display_name?: string | null;
  publication_year?: number | null;
  publication_date?: string | null;
  language?: string | null;
  type?: string | null;
  cited_by_count?: number;
  referenced_works_count?: number;
  abstract_inverted_index?: Record<string, number[]> | null;
  open_access?: {
    is_oa?: boolean;
    oa_url?: string | null;
  };
  primary_location?: {
    landing_page_url?: string | null;
    pdf_url?: string | null;
    source?: {
      display_name?: string | null;
      issn_l?: string | null;
    } | null;
  } | null;
  biblio?: {
    volume?: string | null;
    issue?: string | null;
    first_page?: string | null;
    last_page?: string | null;
  } | null;
  authorships?: Array<{
    author?: {
      id?: string;
      display_name?: string;
      orcid?: string;
    };
    institutions?: Array<{
      display_name?: string;
    }>;
  }>;
  concepts?: Array<{ display_name?: string }>;
  topics?: Array<{ display_name?: string }>;
}

export function mapOpenAlexWorkToAcademicPublication(
  work: OpenAlexWorkRaw,
  repoLabel = 'OpenAlex'
): AcademicPublication {
  const shortId = normalizeOpenAlexId(work.id || `oa-${Math.random().toString(36).slice(2, 9)}`);
  const titulo = stripHtmlTags(work.display_name || work.title || 'Trabalho Científico Sem Título');
  const resumo =
    reconstructAbstract(work.abstract_inverted_index) ||
    `Publicação indexada no repositório ${repoLabel} (${work.publication_year || new Date().getFullYear()}).`;
  const cleanDoi = work.doi ? work.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim() : undefined;
  const pdfUrl = work.open_access?.oa_url || work.primary_location?.pdf_url || undefined;
  const landingUrl =
    work.primary_location?.landing_page_url ||
    (cleanDoi ? `https://doi.org/${cleanDoi}` : undefined) ||
    pdfUrl ||
    work.id;

  const autores = (work.authorships || [])
    .map((a) => ({
      nome: a.author?.display_name?.trim() || '',
      filiacao: a.institutions?.[0]?.display_name || undefined,
      orcid: a.author?.orcid ? a.author.orcid.replace(/^https?:\/\/orcid\.org\//i, '') : undefined,
    }))
    .filter((a) => Boolean(a.nome));

  const pages =
    work.biblio?.first_page && work.biblio?.last_page
      ? `${work.biblio.first_page}-${work.biblio.last_page}`
      : work.biblio?.first_page || undefined;

  const keywords = (work.topics || work.concepts || [])
    .map((c) => c.display_name || '')
    .filter(Boolean)
    .slice(0, 6);

  const year = work.publication_year || new Date().getFullYear();
  const journal = work.primary_location?.source?.display_name || repoLabel;
  const firstInst = autores.find((a) => a.filiacao)?.filiacao || journal || 'Repositório Aberto';
  const idioma = mapLang(work.language);

  return {
    id: makeSlugId('oa', cleanDoi || shortId || titulo),
    tipo: mapOpenAlexType(work.type),
    titulo,
    autores: autores.length > 0 ? autores : [{ nome: 'Pesquisador(a) OpenAlex' }],
    universidadeOuInstituicao: firstInst,
    periodicoOuEvento: journal,
    volume: work.biblio?.volume || undefined,
    fasciculo: work.biblio?.issue || undefined,
    paginas: pages,
    anoPublicacao: year,
    dataPublicacao: work.publication_date || `${year}-01-01`,
    doi: cleanDoi,
    issn: work.primary_location?.source?.issn_l || undefined,
    resumo,
    palavrasChave: keywords,
    areaConhecimentoCnpq: keywords[0] || 'Multidisciplinar',
    statusAcesso: work.open_access?.is_oa || pdfUrl ? 'open_access' : 'restricted',
    licenca: work.open_access?.is_oa ? 'Open Access' : 'Editorial / DOI',
    pdfUrl,
    repositorioUrl: landingUrl,
    totalCitacoes: typeof work.cited_by_count === 'number' ? work.cited_by_count : 0,
    visualizacoes: 0,
    downloads: 0,
    statusRevisao: 'peer_reviewed',
    fonteRepositorio: repoLabel,
    openAlexId: shortId,
    citadoPorUrl: `https://scholar.google.com/scholar?q=${encodeURIComponent(`"${titulo}"`)}`,
    referenciasDoiContagem: work.referenced_works_count,
    idioma,
    conteudoCompletoHtml: `<p>${resumo}</p>`,
    dataCriacao: work.publication_date ? new Date(work.publication_date).toISOString() : `${year}-01-01T00:00:00.000Z`,
  };
}

/**
 * Busca no SciELO usando os membros oficiais da Crossref (530 FapUNIFESP/SciELO Brasil, 2516 ANID Chile, 2868 SciELO España)
 */
export async function searchScieloArticles(params: RepoSearchParams): Promise<RepoSearchResult> {
  const {
    queryText,
    scope = 'all',
    languageFilter = 'all',
    yearStart = '',
    yearEnd = '',
    sortBy = 'relevance',
    page = 1,
    perPage = 10,
  } = params;

  const trimmed = queryText.trim();
  const q = trimmed ? buildEffectiveQuery(trimmed, scope) : '';
  const offset = Math.max(0, (page - 1) * perPage);

  const url = new URL('https://api.crossref.org/works');
  url.searchParams.set('rows', String(perPage));
  url.searchParams.set('offset', String(offset));
  url.searchParams.set('mailto', MAILTO);

  if (q) {
    if (scope === 'title') url.searchParams.set('query.title', q);
    else if (scope === 'author') url.searchParams.set('query.author', q);
    else url.searchParams.set('query', q);
  }

  const filters: string[] = ['member:530', 'member:2516', 'member:2868'];
  if (yearStart) filters.push(`from-pub-date:${yearStart}-01-01`);
  if (yearEnd) filters.push(`until-pub-date:${yearEnd}-12-31`);
  url.searchParams.set('filter', filters.join(','));

  if (sortBy === 'citations' || (!q && sortBy === 'relevance')) {
    url.searchParams.set('sort', 'is-referenced-by-count');
    url.searchParams.set('order', 'desc');
  } else if (sortBy === 'recent') {
    url.searchParams.set('sort', 'published');
    url.searchParams.set('order', 'desc');
  } else if (sortBy === 'oldest') {
    url.searchParams.set('sort', 'published');
    url.searchParams.set('order', 'asc');
  }

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Erro no índice SciELO/Crossref (${res.status})`);

  const data = (await res.json()) as {
    message?: {
      'total-results'?: number;
      items?: Array<{
        DOI: string;
        title?: string[];
        abstract?: string;
        author?: Array<{ given?: string; family?: string; affiliation?: Array<{ name?: string }>; ORCID?: string }>;
        'container-title'?: string[];
        volume?: string;
        issue?: string;
        page?: string;
        ISSN?: string[];
        URL?: string;
        language?: string;
        'is-referenced-by-count'?: number;
        'references-count'?: number;
        published?: { 'date-parts'?: number[][] };
        resource?: { primary?: { URL?: string } };
        link?: Array<{ URL?: string; 'content-type'?: string }>;
        subject?: string[];
      }>;
    };
  };

  const rawItems = data.message?.items || [];
  const items: AcademicPublication[] = rawItems.map((c) => {
    const parts = c.published?.['date-parts']?.[0] || [];
    const yr = parts[0] || new Date().getFullYear();
    const mo = parts[1] ? String(parts[1]).padStart(2, '0') : '01';
    const dy = parts[2] ? String(parts[2]).padStart(2, '0') : '01';
    const isoDate = `${yr}-${mo}-${dy}`;

    const autores = (c.author || [])
      .map((a) => ({
        nome: [a.given, a.family].filter(Boolean).join(' ').trim(),
        filiacao: a.affiliation?.[0]?.name || undefined,
        orcid: a.ORCID ? a.ORCID.replace(/^https?:\/\/orcid\.org\//i, '') : undefined,
      }))
      .filter((a) => Boolean(a.nome));

    const desc = c.abstract
      ? stripHtmlTags(c.abstract)
          .replace(/^(?:RESUMO|ABSTRACT|RESUMEN)\s*[:.-]?\s*/i, '')
          .trim()
      : '';

    const primaryUrl = c.resource?.primary?.URL;
    const pdfLink = (c.link || []).find(
      (l) => l['content-type']?.toLowerCase().includes('pdf') || l.URL?.toLowerCase().includes('.pdf')
    );

    const isSpanishPrefix =
      c.DOI.startsWith('10.4067/') ||
      c.DOI.startsWith('10.4321/') ||
      (primaryUrl || '').includes('scielo.cl') ||
      (primaryUrl || '').includes('scielo.isciii.es');

    const inferredLang =
      c.language === 'en' ? 'en-US' : c.language === 'es' || isSpanishPrefix ? 'es-ES' : 'pt-BR';

    const titulo = stripHtmlTags(c.title?.[0] || c.DOI);
    const journal = stripHtmlTags(c['container-title']?.[0] || 'SciELO');
    const resumoFinal = desc || `Artigo científico indexado na rede oficial SciELO (${journal}, ${yr}).`;

    return {
      id: makeSlugId('scielo', c.DOI || titulo),
      tipo: c.DOI.startsWith('10.7476/') ? 'livro_academico' : 'artigo_periodico',
      titulo,
      autores: autores.length > 0 ? autores : [{ nome: 'Pesquisador(a) SciELO' }],
      universidadeOuInstituicao: autores.find((a) => a.filiacao)?.filiacao || journal || 'SciELO',
      periodicoOuEvento: journal,
      volume: c.volume,
      fasciculo: c.issue,
      paginas: c.page,
      anoPublicacao: yr,
      dataPublicacao: isoDate,
      doi: c.DOI,
      issn: c.ISSN?.[0],
      resumo: resumoFinal,
      palavrasChave: (c.subject || []).slice(0, 6),
      areaConhecimentoCnpq: c.subject?.[0] || 'Multidisciplinar',
      statusAcesso: 'open_access',
      licenca: 'Creative Commons CC-BY 4.0 (SciELO)',
      pdfUrl: pdfLink?.URL,
      repositorioUrl: primaryUrl || c.URL || `https://doi.org/${c.DOI}`,
      totalCitacoes: c['is-referenced-by-count'] || 0,
      referenciasDoiContagem: c['references-count'],
      visualizacoes: 0,
      downloads: 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'SciELO',
      citadoPorUrl: `https://scholar.google.com/scholar?q=${encodeURIComponent(`"${titulo}"`)}`,
      idioma: inferredLang,
      conteudoCompletoHtml: `<p>${resumoFinal}</p>`,
      dataCriacao: new Date(isoDate).toISOString(),
    };
  });

  return {
    items,
    totalCount: data.message?.['total-results'] || items.length,
    externalPortalUrl: buildScieloExternalSearchUrl(
      trimmed,
      languageFilter === 'all' ? 'pt-BR' : languageFilter
    ),
  };
}

/**
 * Busca no OpenAlex Global
 */
export async function searchOpenAlexWorks(params: RepoSearchParams): Promise<RepoSearchResult> {
  const {
    queryText,
    scope = 'all',
    languageFilter = 'all',
    yearStart = '',
    yearEnd = '',
    openAccessOnly = false,
    sortBy = 'relevance',
    page = 1,
    perPage = 10,
    citedByOpenAlexId,
    relatedToOpenAlexId,
  } = params;

  const url = new URL(`${OPENALEX_BASE}/works`);
  url.searchParams.set('per-page', String(perPage));
  url.searchParams.set('page', String(page));
  url.searchParams.set('mailto', MAILTO);

  const filters: string[] = [];
  if (citedByOpenAlexId) {
    filters.push(`cites:${normalizeOpenAlexId(citedByOpenAlexId)}`);
  } else if (relatedToOpenAlexId) {
    filters.push(`related_to:${normalizeOpenAlexId(relatedToOpenAlexId)}`);
  }

  const parsed = parseScholarQuery(queryText);

  if (yearStart && yearEnd) filters.push(`publication_year:${yearStart}-${yearEnd}`);
  else if (yearStart) filters.push(`publication_year:>=${yearStart}`);
  else if (yearEnd) filters.push(`publication_year:<=${yearEnd}`);

  if (languageFilter !== 'all') {
    const langCode = languageFilter.split('-')[0];
    if (langCode) filters.push(`language:${langCode}`);
  }

  if (openAccessOnly) filters.push('is_oa:true');

  const searchTerms = parsed.cleanFreeText || parsed.raw;
  if (searchTerms && !citedByOpenAlexId && !relatedToOpenAlexId) {
    if (scope === 'title' || parsed.titleTerms.length > 0) {
      filters.push(`title.search:${parsed.titleTerms.join(' ') || searchTerms}`);
    } else if (scope === 'abstract') {
      filters.push(`abstract.search:${searchTerms}`);
    } else if (scope === 'author' || parsed.authorTerms.length > 0) {
      url.searchParams.set('search', parsed.authorTerms.join(' ') || searchTerms);
    } else {
      url.searchParams.set('search', searchTerms);
    }
  }

  if (filters.length > 0) url.searchParams.set('filter', filters.join(','));

  if (sortBy === 'citations') url.searchParams.set('sort', 'cited_by_count:desc');
  else if (sortBy === 'recent') url.searchParams.set('sort', 'publication_date:desc');
  else if (sortBy === 'oldest') url.searchParams.set('sort', 'publication_date:asc');

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`OpenAlex API error (${res.status})`);

  const data = (await res.json()) as {
    meta?: { count?: number };
    results?: OpenAlexWorkRaw[];
  };

  return {
    items: (data.results || []).map((w) => mapOpenAlexWorkToAcademicPublication(w, 'OpenAlex')),
    totalCount: data.meta?.count || 0,
  };
}

/**
 * Busca Europe PMC (PubMed, PMC, bioRxiv, medRxiv)
 */
export async function searchEuropePmc(params: RepoSearchParams): Promise<RepoSearchResult> {
  const {
    queryText,
    scope = 'all',
    yearStart = '',
    yearEnd = '',
    openAccessOnly = false,
    sortBy = 'relevance',
    page = 1,
    perPage = 10,
  } = params;

  const baseQ = buildEffectiveQuery(queryText, scope);
  const clauses: string[] = [];

  if (scope === 'title') clauses.push(`TITLE:"${baseQ}"`);
  else if (scope === 'author') clauses.push(`AUTH:"${baseQ}"`);
  else if (scope === 'abstract') clauses.push(`ABSTRACT:"${baseQ}"`);
  else clauses.push(baseQ);

  if (yearStart || yearEnd) {
    clauses.push(`PUB_YEAR:[${yearStart || '1900'} TO ${yearEnd || String(new Date().getFullYear())}]`);
  }
  if (openAccessOnly) clauses.push('OPEN_ACCESS:y');

  const sortParam =
    sortBy === 'citations'
      ? 'CITED desc'
      : sortBy === 'recent'
        ? 'P_PDATE_D desc'
        : sortBy === 'oldest'
          ? 'P_PDATE_D asc'
          : '';

  const url = new URL('https://www.ebi.ac.uk/europepmc/webservices/rest/search');
  url.searchParams.set('query', clauses.join(' AND '));
  url.searchParams.set('format', 'json');
  url.searchParams.set('resultType', 'core');
  url.searchParams.set('pageSize', String(perPage));
  url.searchParams.set('page', String(page));
  if (sortParam) url.searchParams.set('sort', sortParam);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Europe PMC error (${res.status})`);

  const data = (await res.json()) as {
    hitCount?: number;
    resultList?: {
      result?: Array<{
        id?: string;
        source?: string;
        pmid?: string;
        pmcid?: string;
        doi?: string;
        title?: string;
        authorString?: string;
        journalTitle?: string;
        pubYear?: string;
        firstPublicationDate?: string;
        journalVolume?: string;
        issue?: string;
        pageInfo?: string;
        abstractText?: string;
        citedByCount?: number;
        isOpenAccess?: string;
        language?: string;
        fullTextUrlList?: {
          fullTextUrl?: Array<{ url?: string; documentStyle?: string; availabilityCode?: string }>;
        };
        meshHeadingList?: { meshHeading?: Array<{ descriptorName?: string }> };
      }>;
    };
  };

  const results = data.resultList?.result || [];
  const items: AcademicPublication[] = results.map((r) => {
    const yearNum = r.pubYear ? parseInt(r.pubYear, 10) : new Date().getFullYear();
    const isoDate = r.firstPublicationDate || `${yearNum}-01-01`;
    const autores = r.authorString
      ? r.authorString.split(',').map((a) => ({ nome: a.trim() })).filter((a) => Boolean(a.nome))
      : [{ nome: 'Pesquisador(a) Europe PMC' }];
    const resumo = r.abstractText ? stripHtmlTags(r.abstractText) : 'Artigo indexado no Europe PMC / PubMed.';
    const fullUrls = r.fullTextUrlList?.fullTextUrl || [];
    const pdfEntry = fullUrls.find((u) => u.documentStyle?.toLowerCase() === 'pdf');
    const htmlEntry = fullUrls.find((u) => u.availabilityCode === 'OA') || fullUrls[0];
    const cleanDoi = r.doi ? r.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '') : undefined;
    const landing =
      htmlEntry?.url ||
      (cleanDoi ? `https://doi.org/${cleanDoi}` : undefined) ||
      (r.id ? `https://europepmc.org/article/${r.source || 'MED'}/${r.id}` : undefined);
    const pdfUrl = pdfEntry?.url || (r.pmcid ? `https://europepmc.org/articles/${r.pmcid}?pdf=render` : undefined);
    const titulo = stripHtmlTags(r.title || 'Sem título');

    return {
      id: makeSlugId('epmc', r.id || cleanDoi || titulo),
      tipo: 'artigo_periodico',
      titulo,
      autores,
      universidadeOuInstituicao: r.journalTitle || 'Europe PMC / PubMed',
      periodicoOuEvento: r.journalTitle || 'Europe PMC',
      volume: r.journalVolume || undefined,
      fasciculo: r.issue || undefined,
      paginas: r.pageInfo || undefined,
      anoPublicacao: yearNum,
      dataPublicacao: isoDate,
      doi: cleanDoi,
      pubmedId: r.pmid,
      resumo,
      palavrasChave: (r.meshHeadingList?.meshHeading || []).map((m) => m.descriptorName || '').filter(Boolean).slice(0, 6),
      areaConhecimentoCnpq: 'Ciências da Saúde',
      statusAcesso: r.isOpenAccess === 'Y' || pdfUrl ? 'open_access' : 'restricted',
      licenca: 'Europe PMC',
      pdfUrl,
      repositorioUrl: landing,
      totalCitacoes: typeof r.citedByCount === 'number' ? r.citedByCount : 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'Europe PMC / PubMed',
      idioma: mapLang(r.language),
      conteudoCompletoHtml: `<p>${resumo}</p>`,
      dataCriacao: new Date(isoDate).toISOString(),
    };
  });

  return { items, totalCount: data.hitCount || items.length };
}

/**
 * Busca DOAJ (Directory of Open Access Journals)
 */
export async function searchDoajArticles(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const queryPrefix =
    scope === 'title' ? `bibjson.title:"${q}"` : scope === 'author' ? `bibjson.author.name:"${q}"` : q;

  const url = `https://doaj.org/api/search/articles/${encodeURIComponent(queryPrefix)}?page=${page}&pageSize=${perPage}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`DOAJ API error (${res.status})`);

  const data = (await res.json()) as {
    total?: number;
    results?: Array<{
      id: string;
      bibjson?: {
        title?: string;
        abstract?: string;
        year?: string;
        author?: Array<{ name?: string; affiliation?: string }>;
        journal?: {
          title?: string;
          volume?: string;
          number?: string;
          language?: string[];
          license?: Array<{ type?: string }>;
        };
        identifier?: Array<{ type?: string; id?: string }>;
        link?: Array<{ url?: string; type?: string; content_type?: string }>;
        keywords?: string[];
        start_page?: string;
        end_page?: string;
      };
    }>;
  };

  const items: AcademicPublication[] = (data.results || []).map((r) => {
    const b = r.bibjson || {};
    const yr = b.year ? parseInt(b.year, 10) : new Date().getFullYear();
    const doiObj = (b.identifier || []).find((i) => i.type?.toLowerCase() === 'doi');
    const cleanDoi = doiObj?.id?.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
    const fullLink = (b.link || []).find((l) => l.type === 'fulltext') || b.link?.[0];
    const pdfLink = (b.link || []).find(
      (l) => l.content_type?.toLowerCase().includes('pdf') || l.url?.toLowerCase().includes('.pdf')
    );
    const pages = b.start_page && b.end_page ? `${b.start_page}-${b.end_page}` : b.start_page || undefined;
    const titulo = stripHtmlTags(b.title || 'Sem título');
    const resumo = b.abstract ? stripHtmlTags(b.abstract) : 'Artigo em acesso aberto indexado no DOAJ.';
    const autores = (b.author || [])
      .map((a) => ({ nome: a.name?.trim() || '', filiacao: a.affiliation }))
      .filter((a) => Boolean(a.nome));

    return {
      id: makeSlugId('doaj', r.id || titulo),
      tipo: 'artigo_periodico',
      titulo,
      autores: autores.length > 0 ? autores : [{ nome: 'Autor(a) DOAJ' }],
      universidadeOuInstituicao: b.journal?.title || 'DOAJ Open Access',
      periodicoOuEvento: b.journal?.title || 'DOAJ Open Access',
      volume: b.journal?.volume,
      fasciculo: b.journal?.number,
      paginas: pages,
      anoPublicacao: Number.isFinite(yr) ? yr : new Date().getFullYear(),
      doi: cleanDoi,
      resumo,
      palavrasChave: (b.keywords || []).slice(0, 6),
      areaConhecimentoCnpq: 'Multidisciplinar',
      statusAcesso: 'open_access',
      licenca: b.journal?.license?.[0]?.type || 'Creative Commons (DOAJ)',
      pdfUrl: pdfLink?.url || fullLink?.url,
      repositorioUrl: fullLink?.url || (cleanDoi ? `https://doi.org/${cleanDoi}` : undefined),
      totalCitacoes: 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'DOAJ Open Access',
      idioma: mapLang(b.journal?.language?.[0]),
      conteudoCompletoHtml: `<p>${resumo}</p>`,
      dataCriacao: `${yr || new Date().getFullYear()}-01-01T00:00:00.000Z`,
    };
  });

  return { items, totalCount: data.total || items.length };
}

/**
 * Busca Crossref DOI Registry
 */
export async function searchCrossrefWorks(params: RepoSearchParams): Promise<RepoSearchResult> {
  const {
    queryText,
    scope = 'all',
    yearStart = '',
    yearEnd = '',
    sortBy = 'relevance',
    page = 1,
    perPage = 10,
  } = params;

  const q = buildEffectiveQuery(queryText, scope);
  const offset = Math.max(0, (page - 1) * perPage);

  const url = new URL('https://api.crossref.org/works');
  url.searchParams.set('rows', String(perPage));
  url.searchParams.set('offset', String(offset));
  url.searchParams.set('mailto', MAILTO);

  if (scope === 'title') url.searchParams.set('query.title', q);
  else if (scope === 'author') url.searchParams.set('query.author', q);
  else url.searchParams.set('query', q);

  const filters: string[] = [];
  if (yearStart) filters.push(`from-pub-date:${yearStart}-01-01`);
  if (yearEnd) filters.push(`until-pub-date:${yearEnd}-12-31`);
  if (filters.length > 0) url.searchParams.set('filter', filters.join(','));

  if (sortBy === 'citations') {
    url.searchParams.set('sort', 'is-referenced-by-count');
    url.searchParams.set('order', 'desc');
  } else if (sortBy === 'recent') {
    url.searchParams.set('sort', 'published');
    url.searchParams.set('order', 'desc');
  } else if (sortBy === 'oldest') {
    url.searchParams.set('sort', 'published');
    url.searchParams.set('order', 'asc');
  }

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Crossref API error (${res.status})`);

  const data = (await res.json()) as {
    message?: {
      'total-results'?: number;
      items?: Array<{
        DOI: string;
        title?: string[];
        abstract?: string;
        author?: Array<{ given?: string; family?: string; affiliation?: Array<{ name?: string }> }>;
        'container-title'?: string[];
        volume?: string;
        issue?: string;
        page?: string;
        URL?: string;
        language?: string;
        'is-referenced-by-count'?: number;
        'references-count'?: number;
        published?: { 'date-parts'?: number[][] };
        link?: Array<{ URL?: string; 'content-type'?: string }>;
        subject?: string[];
      }>;
    };
  };

  const items: AcademicPublication[] = (data.message?.items || []).map((c) => {
    const parts = c.published?.['date-parts']?.[0] || [];
    const yr = parts[0] || new Date().getFullYear();
    const mo = parts[1] ? String(parts[1]).padStart(2, '0') : '01';
    const dy = parts[2] ? String(parts[2]).padStart(2, '0') : '01';
    const isoDate = `${yr}-${mo}-${dy}`;

    const autores = (c.author || [])
      .map((a) => ({
        nome: [a.given, a.family].filter(Boolean).join(' ').trim(),
        filiacao: a.affiliation?.[0]?.name || undefined,
      }))
      .filter((a) => Boolean(a.nome));

    const resumo = c.abstract ? stripHtmlTags(c.abstract) : `Registro oficial Crossref DOI ${c.DOI}.`;
    const pdfLink = (c.link || []).find((l) => l['content-type']?.includes('pdf'));
    const titulo = stripHtmlTags(c.title?.[0] || c.DOI);

    return {
      id: makeSlugId('cr', c.DOI),
      tipo: 'artigo_periodico',
      titulo,
      autores: autores.length > 0 ? autores : [{ nome: 'Autor(a) Crossref' }],
      universidadeOuInstituicao: c['container-title']?.[0] || 'Crossref DOI',
      periodicoOuEvento: c['container-title']?.[0] || 'Crossref DOI',
      volume: c.volume,
      fasciculo: c.issue,
      paginas: c.page,
      anoPublicacao: yr,
      dataPublicacao: isoDate,
      doi: c.DOI,
      resumo,
      palavrasChave: (c.subject || []).slice(0, 6),
      areaConhecimentoCnpq: c.subject?.[0] || 'Multidisciplinar',
      statusAcesso: pdfLink?.URL ? 'open_access' : 'restricted',
      licenca: 'Crossref Registry',
      pdfUrl: pdfLink?.URL,
      repositorioUrl: c.URL || `https://doi.org/${c.DOI}`,
      totalCitacoes: c['is-referenced-by-count'] || 0,
      referenciasDoiContagem: c['references-count'],
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'Crossref DOI',
      idioma: mapLang(c.language),
      conteudoCompletoHtml: `<p>${resumo}</p>`,
      dataCriacao: new Date(isoDate).toISOString(),
    };
  });

  return { items, totalCount: data.message?.['total-results'] || items.length };
}

/**
 * Busca bibliografia citada dentro de qualquer DOI via Crossref
 */
export async function fetchReferencesByDoi(doi: string): Promise<AcademicScholarReferenceItem[]> {
  const clean = doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').trim();
  if (!clean) return [];

  const res = await fetch(
    `https://api.crossref.org/works/${encodeURIComponent(clean)}?mailto=${MAILTO}`
  );
  if (!res.ok) return [];

  const data = (await res.json()) as {
    message?: {
      reference?: Array<{
        'article-title'?: string;
        unstructured?: string;
        DOI?: string;
        author?: string;
        year?: string;
        'journal-title'?: string;
      }>;
    };
  };

  return (data.message?.reference || [])
    .map((ref) => ({
      title: ref['article-title'] || ref.unstructured || ref.DOI || 'Referência bibliográfica',
      doi: ref.DOI,
      author: ref.author,
      year: ref.year,
      journal: ref['journal-title'],
    }))
    .slice(0, 30);
}

/**
 * Busca integrada no Google Acadêmico com fallback automático para bases federadas (OpenAlex + SciELO + Crossref + Europe PMC + DOAJ)
 */
export async function searchGoogleScholarIntegrated(
  params: RepoSearchParams
): Promise<RepoSearchResult> {
  const {
    queryText,
    scope = 'all',
    languageFilter = 'all',
    yearStart = '',
    yearEnd = '',
    openAccessOnly = false,
    sortBy = 'relevance',
    page = 1,
    perPage = 10,
  } = params;

  const trimmed = queryText.trim();
  const effectiveQuery = trimmed || 'pesquisa científica metodologia';
  const scholarPortalUrl = buildGoogleScholarExternalSearchUrl(
    effectiveQuery,
    scope,
    yearStart,
    yearEnd,
    languageFilter === 'all' ? 'pt-BR' : languageFilter
  );

  // 1. Tenta consulta direta via endpoint do servidor (/api/academic/scholar/search)
  try {
    const resp = await fetch('/api/academic/scholar/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        queryText: effectiveQuery,
        scope,
        languageFilter,
        yearStart,
        yearEnd,
        sortBy: sortBy === 'recent' ? 'recent' : 'relevance',
        page,
      }),
    });

    if (resp.ok) {
      const payload = (await resp.json()) as {
        blockedByCaptcha?: boolean;
        scholarSearchUrl?: string;
        items?: Array<{
          title: string;
          description: string;
          authors: string[];
          journal?: string;
          doi?: string;
          pdfUrl?: string;
          originalUrl: string;
          year?: string;
          citedByCount?: number;
        }>;
      };

      if (!payload.blockedByCaptcha && payload.items && payload.items.length > 0) {
        const directItems: AcademicPublication[] = payload.items.map((item) => {
          const yr = item.year && /^\d{4}$/.test(item.year) ? Number(item.year) : new Date().getFullYear();
          const resumo = item.description || `Registro indexado no Google Acadêmico (${item.journal || yr}).`;
          return {
            id: makeSlugId('gs', item.doi || item.title),
            tipo: 'artigo_periodico',
            titulo: item.title,
            autores: item.authors.map((nome) => ({ nome })),
            universidadeOuInstituicao: item.journal || 'Google Acadêmico',
            periodicoOuEvento: item.journal || 'Google Acadêmico',
            anoPublicacao: yr,
            dataPublicacao: `${yr}-01-01`,
            doi: item.doi,
            resumo,
            palavrasChave: [],
            areaConhecimentoCnpq: 'Multidisciplinar',
            statusAcesso: item.pdfUrl ? 'open_access' : 'restricted',
            pdfUrl: item.pdfUrl,
            repositorioUrl: item.originalUrl,
            totalCitacoes: item.citedByCount || 0,
            statusRevisao: 'peer_reviewed',
            fonteRepositorio: 'Google Acadêmico',
            citadoPorUrl: payload.scholarSearchUrl || scholarPortalUrl,
            idioma: languageFilter === 'all' ? 'pt-BR' : languageFilter,
            conteudoCompletoHtml: `<p>${resumo}</p>`,
            dataCriacao: `${yr}-01-01T00:00:00.000Z`,
          };
        });

        return {
          items: directItems,
          totalCount: directItems.length * 10,
          externalPortalUrl: payload.scholarSearchUrl || scholarPortalUrl,
          usedFederatedFallback: false,
        };
      }
    }
  } catch {
    // Segue para bases científicas federadas sem falha bloqueante
  }

  // 2. Fallback federado (OpenAlex + SciELO + Crossref + Europe PMC + DOAJ)
  const settled = await Promise.allSettled([
    searchOpenAlexWorks({
      queryText: effectiveQuery,
      scope,
      languageFilter,
      yearStart,
      yearEnd,
      openAccessOnly,
      sortBy,
      page,
      perPage: Math.max(4, Math.ceil(perPage / 2)),
    }),
    searchScieloArticles({
      queryText: effectiveQuery,
      scope,
      languageFilter,
      yearStart,
      yearEnd,
      sortBy,
      page,
      perPage: 4,
    }),
    searchCrossrefWorks({
      queryText: effectiveQuery,
      scope,
      yearStart,
      yearEnd,
      sortBy,
      page,
      perPage: 4,
    }),
    searchEuropePmc({
      queryText: effectiveQuery,
      scope,
      yearStart,
      yearEnd,
      openAccessOnly,
      sortBy,
      page,
      perPage: 4,
    }),
    searchDoajArticles({
      queryText: effectiveQuery,
      scope,
      page,
      perPage: 3,
    }),
  ]);

  const rawMerged: AcademicPublication[] = [];
  let total = 0;

  for (const outcome of settled) {
    if (outcome.status === 'fulfilled') {
      total += outcome.value.totalCount || 0;
      for (const item of outcome.value.items) {
        rawMerged.push({
          ...item,
          fonteRepositorio: `Google Acadêmico · ${item.fonteRepositorio || 'Indexado'}`,
        });
      }
    }
  }

  const { uniqueItems } = deduplicatePublicationBatch(rawMerged);
  return {
    items: uniqueItems.slice(0, Math.max(perPage, 14)),
    totalCount: total || uniqueItems.length,
    externalPortalUrl: scholarPortalUrl,
    usedFederatedFallback: true,
  };
}

/**
 * Busca arXiv via proxy XML no servidor (/api/academic/repos/arxiv)
 */
export async function searchArxivPapers(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const resp = await fetch('/api/academic/repos/arxiv', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      queryText: q,
      scope,
      sortBy: sortBy === 'recent' ? 'recent' : 'relevance',
      page,
      perPage,
    }),
  });
  if (!resp.ok) throw new Error(`arXiv error (${resp.status})`);

  const data = (await resp.json()) as {
    totalCount?: number;
    items?: Array<{
      id: string;
      title: string;
      summary: string;
      authors: string[];
      published: string;
      landingUrl: string;
      pdfUrl?: string;
      doi?: string;
      category?: string;
    }>;
  };

  const items: AcademicPublication[] = (data.items || []).map((entry) => {
    const pubDate = entry.published ? new Date(entry.published) : new Date();
    const cleanDoi = entry.doi ? entry.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '') : undefined;
    const resumo = entry.summary || 'Pré-publicação aberta indexada no arXiv.';
    return {
      id: makeSlugId('arxiv', entry.id || entry.title),
      tipo: 'preprint',
      titulo: entry.title,
      autores: entry.authors.map((nome) => ({ nome })),
      universidadeOuInstituicao: entry.category ? `arXiv (${entry.category})` : 'arXiv Pre-prints',
      periodicoOuEvento: entry.category ? `arXiv (${entry.category})` : 'arXiv Pre-prints',
      anoPublicacao: pubDate.getFullYear(),
      dataPublicacao: pubDate.toISOString().slice(0, 10),
      arxivId: entry.id,
      doi: cleanDoi,
      resumo,
      palavrasChave: entry.category ? [entry.category] : [],
      areaConhecimentoCnpq: 'Ciências Exatas e da Terra',
      statusAcesso: 'open_access',
      licenca: 'arXiv Open Preprint',
      pdfUrl: entry.pdfUrl,
      repositorioUrl: entry.landingUrl,
      totalCitacoes: 0,
      statusRevisao: 'preprint_open',
      fonteRepositorio: 'arXiv Pre-prints',
      idioma: 'en-US',
      conteudoCompletoHtml: `<p>${resumo}</p>`,
      dataCriacao: pubDate.toISOString(),
    };
  });

  return {
    items,
    totalCount: data.totalCount || items.length,
    externalPortalUrl: `https://arxiv.org/search/?query=${encodeURIComponent(q)}&searchtype=all`,
  };
}

/**
 * Busca Zenodo / CERN OpenAIRE
 */
export async function searchZenodoRecords(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://zenodo.org/api/records');
  url.searchParams.set('q', q);
  url.searchParams.set('type', 'publication');
  url.searchParams.set('page', String(page));
  url.searchParams.set('size', String(perPage));
  url.searchParams.set('sort', sortBy === 'recent' ? 'mostrecent' : 'bestmatch');

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Zenodo API error (${res.status})`);

  const data = (await res.json()) as {
    hits?: {
      total?: number;
      hits?: Array<{
        id: number;
        doi?: string;
        links?: { self_html?: string; html?: string };
        files?: Array<{ links?: { self?: string }; key?: string }>;
        metadata?: {
          title?: string;
          description?: string;
          publication_date?: string;
          creators?: Array<{ name?: string; affiliation?: string }>;
          keywords?: string[];
          license?: { id?: string };
          language?: string;
          journal?: { title?: string; volume?: string; issue?: string; pages?: string };
        };
      }>;
    };
  };

  const items: AcademicPublication[] = (data.hits?.hits || []).map((h) => {
    const m = h.metadata || {};
    const pubDate = m.publication_date ? new Date(m.publication_date) : new Date();
    const cleanDoi = h.doi ? h.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '') : undefined;
    const pdfFile = (h.files || []).find((f) => f.key?.toLowerCase().endsWith('.pdf'));
    const resumo = m.description ? stripHtmlTags(m.description) : 'Publicação aberta no Zenodo / CERN.';

    return {
      id: makeSlugId('zenodo', String(h.id)),
      tipo: 'artigo_periodico',
      titulo: stripHtmlTags(m.title || `Zenodo #${h.id}`),
      autores: (m.creators || []).map((c) => ({ nome: c.name?.trim() || '', filiacao: c.affiliation })).filter((c) => Boolean(c.nome)),
      universidadeOuInstituicao: m.journal?.title || 'Zenodo / CERN OpenAIRE',
      periodicoOuEvento: m.journal?.title || 'Zenodo / CERN OpenAIRE',
      volume: m.journal?.volume,
      fasciculo: m.journal?.issue,
      paginas: m.journal?.pages,
      anoPublicacao: pubDate.getFullYear(),
      dataPublicacao: m.publication_date,
      doi: cleanDoi,
      resumo,
      palavrasChave: (m.keywords || []).slice(0, 6),
      areaConhecimentoCnpq: 'Multidisciplinar',
      statusAcesso: 'open_access',
      licenca: m.license?.id || 'CC-BY 4.0',
      pdfUrl: pdfFile?.links?.self,
      repositorioUrl: h.links?.self_html || h.links?.html || `https://zenodo.org/records/${h.id}`,
      totalCitacoes: 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'Zenodo / CERN',
      idioma: mapLang(m.language),
      conteudoCompletoHtml: `<p>${resumo}</p>`,
      dataCriacao: pubDate.toISOString(),
    };
  });

  return {
    items,
    totalCount: data.hits?.total || items.length,
    externalPortalUrl: `https://zenodo.org/search?q=${encodeURIComponent(q)}`,
  };
}

/**
 * Busca PLOS Open Science
 */
export async function searchPlosArticles(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const start = Math.max(0, (page - 1) * perPage);
  const solrQ =
    scope === 'title'
      ? `title:${JSON.stringify(q)}`
      : scope === 'author'
        ? `author:${JSON.stringify(q)}`
        : scope === 'abstract'
          ? `abstract:${JSON.stringify(q)}`
          : `everything:${JSON.stringify(q)}`;

  const url = new URL('https://api.plos.org/search');
  url.searchParams.set('q', solrQ);
  url.searchParams.set('wt', 'json');
  url.searchParams.set('rows', String(perPage));
  url.searchParams.set('start', String(start));
  url.searchParams.set('fl', 'id,title_display,author_display,journal,publication_date,abstract,article_type');
  if (sortBy === 'recent') url.searchParams.set('sort', 'publication_date desc');
  else if (sortBy === 'oldest') url.searchParams.set('sort', 'publication_date asc');

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`PLOS API error (${res.status})`);

  const data = (await res.json()) as {
    response?: {
      numFound?: number;
      docs?: Array<{
        id: string;
        title_display?: string;
        author_display?: string[];
        journal?: string;
        publication_date?: string;
        abstract?: string[];
      }>;
    };
  };

  const items: AcademicPublication[] = (data.response?.docs || []).map((d) => {
    const pubDate = d.publication_date ? new Date(d.publication_date) : new Date();
    const resumo = d.abstract?.[0] ? stripHtmlTags(d.abstract[0]) : 'Artigo aberto PLOS.';
    const doi = d.id.startsWith('10.') ? d.id : undefined;

    return {
      id: makeSlugId('plos', d.id),
      tipo: 'artigo_periodico',
      titulo: stripHtmlTags(d.title_display || d.id),
      autores: (d.author_display || []).map((nome) => ({ nome })),
      universidadeOuInstituicao: d.journal || 'PLOS Open Science',
      periodicoOuEvento: d.journal || 'PLOS Open Science',
      anoPublicacao: pubDate.getFullYear(),
      dataPublicacao: d.publication_date?.slice(0, 10),
      doi,
      resumo,
      palavrasChave: [],
      areaConhecimentoCnpq: 'Ciências Biológicas',
      statusAcesso: 'open_access',
      licenca: 'CC-BY 4.0',
      pdfUrl: doi ? `https://journals.plos.org/plosone/article/file?id=${encodeURIComponent(doi)}&type=printable` : undefined,
      repositorioUrl: doi ? `https://doi.org/${doi}` : `https://journals.plos.org/plosone/article?id=${encodeURIComponent(d.id)}`,
      totalCitacoes: 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'PLOS Open Science',
      idioma: 'en-US',
      conteudoCompletoHtml: `<p>${resumo}</p>`,
      dataCriacao: pubDate.toISOString(),
    };
  });

  return { items, totalCount: data.response?.numFound || items.length };
}

/**
 * Busca HAL Science Ouverte
 */
export async function searchHalArchives(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const start = Math.max(0, (page - 1) * perPage);
  const halQ = scope === 'title' ? `title_t:(${q})` : scope === 'author' ? `authFullName_t:(${q})` : q;

  const url = new URL('https://api.archives-ouvertes.fr/search/');
  url.searchParams.set('q', halQ);
  url.searchParams.set('wt', 'json');
  url.searchParams.set('rows', String(perPage));
  url.searchParams.set('start', String(start));
  url.searchParams.set(
    'fl',
    'docid,title_s,authFullName_s,abstract_s,journalTitle_s,doiId_s,uri_s,publicationDateY_i,fileMain_s,language_s,docType_s'
  );
  if (sortBy === 'recent') url.searchParams.set('sort', 'publicationDate_tdate desc');
  else if (sortBy === 'oldest') url.searchParams.set('sort', 'publicationDate_tdate asc');

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`HAL API error (${res.status})`);

  const data = (await res.json()) as {
    response?: {
      numFound?: number;
      docs?: Array<{
        docid: string | number;
        title_s?: string[];
        authFullName_s?: string[];
        abstract_s?: string[];
        journalTitle_s?: string;
        doiId_s?: string;
        uri_s?: string;
        publicationDateY_i?: number;
        fileMain_s?: string;
        language_s?: string[];
        docType_s?: string;
      }>;
    };
  };

  const items: AcademicPublication[] = (data.response?.docs || []).map((d) => {
    const yr = d.publicationDateY_i || new Date().getFullYear();
    const resumo = d.abstract_s?.[0] ? stripHtmlTags(d.abstract_s[0]) : 'Obra indexada no repositório aberto HAL.';
    const titulo = stripHtmlTags(d.title_s?.[0] || `HAL #${d.docid}`);
    return {
      id: makeSlugId('hal', String(d.docid)),
      tipo: d.docType_s === 'THESE' ? 'tese_doutorado' : 'artigo_periodico',
      titulo,
      autores: (d.authFullName_s || []).map((nome) => ({ nome })),
      universidadeOuInstituicao: d.journalTitle_s || 'HAL Science Ouverte',
      periodicoOuEvento: d.journalTitle_s || 'HAL Science Ouverte',
      anoPublicacao: yr,
      doi: d.doiId_s,
      resumo,
      palavrasChave: [],
      areaConhecimentoCnpq: 'Multidisciplinar',
      statusAcesso: 'open_access',
      pdfUrl: d.fileMain_s,
      repositorioUrl: d.uri_s || (d.doiId_s ? `https://doi.org/${d.doiId_s}` : undefined),
      totalCitacoes: 0,
      statusRevisao: 'peer_reviewed',
      fonteRepositorio: 'HAL Science Ouverte',
      idioma: mapLang(d.language_s?.[0]),
      conteudoCompletoHtml: `<p>${resumo}</p>`,
      dataCriacao: `${yr}-01-01T00:00:00.000Z`,
    };
  });

  return { items, totalCount: data.response?.numFound || items.length };
}

function mapWazzimaTypeToAcademicType(raw?: string): AcademicPublicationType {
  if (!raw) return 'artigo_periodico';
  const low = raw.toLowerCase();
  if (low.includes('tese') || low.includes('dissert')) return 'tese_doutorado';
  if (low.includes('livro')) return 'livro_academico';
  if (low.includes('preprint')) return 'preprint';
  if (low.includes('dataset')) return 'dataset_pesquisa';
  return 'artigo_periodico';
}

function buildSourcePortalUrl(source: WazzimaAcademicSource | undefined, queryText: string): string | undefined {
  if (!source) return undefined;
  const q = encodeURIComponent(queryText.trim() || source.defaultTerm || 'science');
  if (source.portalUrl) {
    return source.portalUrl.endsWith('=') || source.portalUrl.endsWith('/')
      ? `${source.portalUrl}${q}`
      : source.portalUrl;
  }
  if (source.fallbackHandleOrigin) {
    return source.fallbackHandleOrigin;
  }
  if (source.baseUrl) {
    return source.baseUrl.replace(/\/api\/?$/i, '');
  }
  return undefined;
}

function makeNormalizedPublication(input: {
  idPrefix: string;
  idSeed: string;
  title: string;
  summary?: string;
  authors?: string[];
  published?: string;
  journal?: string;
  doi?: string;
  landingUrl?: string;
  pdfUrl?: string;
  keywords?: string[];
  language?: string;
  repoLabel: string;
  type?: AcademicPublicationType;
  openAccess?: boolean;
}): AcademicPublication {
  const cleanTitle = stripHtmlTags(input.title || 'Trabalho Científico').trim();
  const rawDate = (input.published || '').trim();
  let yr = new Date().getFullYear();
  let isoDate = `${yr}-01-01`;
  const yearMatch = rawDate.match(/\b(18|19|20)\d{2}\b/);
  if (yearMatch) {
    yr = Number(yearMatch[0]);
    const fullMatch = rawDate.match(/^(\d{4}-\d{2}-\d{2})/);
    isoDate = fullMatch ? fullMatch[1] : `${yr}-01-01`;
  }
  const cleanDoi = input.doi
    ? input.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '').trim()
    : undefined;
  const resumo = stripHtmlTags(input.summary || '').trim() || `Publicação indexada em ${input.repoLabel} (${yr}).`;
  const authorsList = (input.authors || []).map((n) => stripHtmlTags(n).trim()).filter(Boolean);
  return {
    id: makeSlugId(input.idPrefix, cleanDoi || input.idSeed || cleanTitle),
    tipo: input.type || 'artigo_periodico',
    titulo: cleanTitle,
    autores: authorsList.length > 0 ? authorsList.map((nome) => ({ nome })) : [{ nome: input.repoLabel }],
    universidadeOuInstituicao: input.journal || input.repoLabel,
    periodicoOuEvento: input.journal || input.repoLabel,
    anoPublicacao: yr,
    dataPublicacao: isoDate,
    doi: cleanDoi || undefined,
    resumo,
    palavrasChave: (input.keywords || []).map((k) => stripHtmlTags(k).trim()).filter(Boolean).slice(0, 6),
    areaConhecimentoCnpq: 'Multidisciplinar',
    statusAcesso: input.openAccess === false ? 'restricted' : 'open_access',
    licenca: input.openAccess === false ? 'Editorial' : 'Open Access',
    pdfUrl: input.pdfUrl,
    repositorioUrl: input.landingUrl || (cleanDoi ? `https://doi.org/${cleanDoi}` : undefined),
    totalCitacoes: 0,
    statusRevisao: input.type === 'preprint' ? 'preprint_open' : 'peer_reviewed',
    fonteRepositorio: input.repoLabel,
    idioma: mapLang(input.language),
    conteudoCompletoHtml: `<p>${resumo}</p>`,
    dataCriacao: `${isoDate}T00:00:00.000Z`,
  };
}

/**
 * Helper compartilhado para NCBI E-utilities (PubMed, PMC, NCBI Bookshelf)
 */
async function searchNcbiEutils(
  db: 'pubmed' | 'pmc' | 'books',
  params: RepoSearchParams,
  repoLabel: string,
  portalPrefix: string,
  defaultType: AcademicPublicationType = 'artigo_periodico'
): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', yearStart = '', yearEnd = '', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const baseQ = buildEffectiveQuery(queryText, scope);
  const termParts = [
    scope === 'title'
      ? `(${baseQ})[Title]`
      : scope === 'author'
        ? `(${baseQ})[Author]`
        : scope === 'abstract' && db !== 'books'
          ? `(${baseQ})[Abstract]`
          : db === 'books'
            ? `(${baseQ}) AND (book[rtype] OR chapter[rtype])`
            : baseQ,
  ];
  if (db !== 'books' && (yearStart.trim() || yearEnd.trim())) {
    termParts.push(`("${yearStart.trim() || '1800'}"[Date - Publication] : "${yearEnd.trim() || '3000'}"[Date - Publication])`);
  }
  const fullTerm = termParts.join(' AND ');
  const retstart = Math.max(0, (page - 1) * perPage);

  const searchUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi');
  searchUrl.searchParams.set('db', db);
  searchUrl.searchParams.set('term', fullTerm);
  searchUrl.searchParams.set('retstart', String(retstart));
  searchUrl.searchParams.set('retmax', String(perPage));
  searchUrl.searchParams.set('retmode', 'json');
  if (db !== 'books') {
    searchUrl.searchParams.set('sort', sortBy === 'recent' ? 'pub_date' : 'relevance');
  }

  const sRes = await fetch(searchUrl.toString());
  if (!sRes.ok) throw new Error(`${repoLabel} error (${sRes.status})`);
  const sData = (await sRes.json()) as { esearchresult?: { count?: string; idlist?: string[] } };
  const ids = sData.esearchresult?.idlist || [];
  const totalCount = Number(sData.esearchresult?.count || 0) || ids.length;
  const portalUrl = `${portalPrefix}${encodeURIComponent(baseQ)}`;
  if (!ids.length) return { items: [], totalCount: 0, externalPortalUrl: portalUrl };

  const sumUrl = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi');
  sumUrl.searchParams.set('db', db);
  sumUrl.searchParams.set('id', ids.join(','));
  sumUrl.searchParams.set('retmode', 'json');
  const sumRes = await fetch(sumUrl.toString());
  if (!sumRes.ok) throw new Error(`${repoLabel} summary error (${sumRes.status})`);
  const sumData = (await sumRes.json()) as { result?: Record<string, any> };
  const resMap = sumData.result || {};

  const items: AcademicPublication[] = ids
    .map((id) => resMap[id])
    .filter(Boolean)
    .map((r: any) => {
      const aidList = Array.isArray(r.articleids) ? r.articleids : [];
      const doiEntry = aidList.find((a: any) => a.idtype === 'doi');
      const pmcEntry = aidList.find((a: any) => a.idtype === 'pmc');
      const authors = Array.isArray(r.authors) ? r.authors.map((a: any) => a.name || '').filter(Boolean) : [];
      const landing =
        db === 'pubmed'
          ? `https://pubmed.ncbi.nlm.nih.gov/${r.uid}/`
          : db === 'pmc'
            ? `https://pmc.ncbi.nlm.nih.gov/articles/PMC${String(r.uid).replace(/^PMC/i, '')}/`
            : `https://www.ncbi.nlm.nih.gov/books/${r.accessionid || r.uid}/`;
      const pdfUrl =
        db === 'pmc'
          ? `https://pmc.ncbi.nlm.nih.gov/articles/PMC${String(r.uid).replace(/^PMC/i, '')}/pdf/`
          : pmcEntry?.value
            ? `https://pmc.ncbi.nlm.nih.gov/articles/${pmcEntry.value}/pdf/`
            : undefined;
      return makeNormalizedPublication({
        idPrefix: db,
        idSeed: String(r.uid || r.title),
        title: r.title || r.booktitle || `${repoLabel} #${r.uid}`,
        summary: r.source || r.fulljournalname || r.publishername || '',
        authors,
        published: r.pubdate || r.epubdate || r.sortpubdate || '',
        journal: r.fulljournalname || r.source || r.publishername || repoLabel,
        doi: doiEntry?.value,
        landingUrl: landing,
        pdfUrl,
        language: Array.isArray(r.lang) ? r.lang[0] : 'en',
        repoLabel,
        type: defaultType,
        openAccess: db !== 'pubmed' || Boolean(pdfUrl),
      });
    });

  return { items, totalCount, externalPortalUrl: portalUrl };
}

/**
 * Helper compartilhado para API VuFind (BDTD Brasil e LA Referencia)
 */
async function searchVufindRepository(
  apiUrl: string,
  params: RepoSearchParams,
  repoLabel: string,
  portalUrl: string,
  defaultLanguage: string,
  defaultType: AcademicPublicationType
): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL(apiUrl);
  url.searchParams.set('lookfor', q);
  url.searchParams.set('type', scope === 'title' ? 'Title' : scope === 'author' ? 'Author' : 'AllFields');
  url.searchParams.set('page', String(page));
  url.searchParams.set('limit', String(perPage));
  if (sortBy === 'recent') url.searchParams.set('sort', 'year');
  else if (sortBy === 'oldest') url.searchParams.set('sort', 'year asc');
  ['id', 'title', 'authors', 'publicationDates', 'summary', 'urls', 'languages', 'institutions', 'subjects'].forEach((f) =>
    url.searchParams.append('field[]', f)
  );

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`${repoLabel} error (${res.status})`);
  const data = (await res.json()) as { resultCount?: number; records?: Array<any> };
  const items = (data.records || []).map((rec: any, idx: number) => {
    const primaryAuthors = rec.authors?.primary ? Object.keys(rec.authors.primary) : [];
    const secondaryAuthors = rec.authors?.secondary ? Object.keys(rec.authors.secondary) : [];
    const subjects = (rec.subjects || []).flatMap((s: any) => (Array.isArray(s) ? s : [String(s)])).slice(0, 6);
    const firstUrl = rec.urls?.[0]?.url;
    return makeNormalizedPublication({
      idPrefix: normalizeTitleForDedupe(repoLabel).slice(0, 8) || 'vf',
      idSeed: rec.id || `${page}-${idx}-${rec.title}`,
      title: rec.title || `${repoLabel} #${idx + 1}`,
      summary: Array.isArray(rec.summary) ? rec.summary.join(' ') : '',
      authors: [...primaryAuthors, ...secondaryAuthors].slice(0, 10),
      published: rec.publicationDates?.[0] || '',
      journal: rec.institutions?.[0] || repoLabel,
      landingUrl: firstUrl,
      keywords: subjects,
      language: rec.languages?.[0] || defaultLanguage,
      repoLabel,
      type: defaultType,
      openAccess: true,
    });
  });

  return { items, totalCount: data.resultCount || items.length, externalPortalUrl: portalUrl };
}

export async function searchPubMedArticles(params: RepoSearchParams): Promise<RepoSearchResult> {
  return searchNcbiEutils('pubmed', params, 'PubMed (NCBI/NLM)', 'https://pubmed.ncbi.nlm.nih.gov/?term=');
}

export async function searchPmcFullText(params: RepoSearchParams): Promise<RepoSearchResult> {
  return searchNcbiEutils('pmc', params, 'PubMed Central (PMC)', 'https://pmc.ncbi.nlm.nih.gov/search/?term=');
}

export async function searchNcbiBookshelf(params: RepoSearchParams): Promise<RepoSearchResult> {
  return searchNcbiEutils('books', params, 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/?term=', 'livro_academico');
}

export async function searchBdtdTheses(params: RepoSearchParams): Promise<RepoSearchResult> {
  const q = encodeURIComponent(buildEffectiveQuery(params.queryText, params.scope));
  return searchVufindRepository(
    'https://bdtd.ibict.br/vufind/api/v1/search',
    params,
    'BDTD Brasil (IBICT)',
    `https://bdtd.ibict.br/vufind/Search/Results?lookfor=${q}`,
    'pt-BR',
    'tese_doutorado'
  );
}

export async function searchLaReferenciaWorks(params: RepoSearchParams): Promise<RepoSearchResult> {
  const q = encodeURIComponent(buildEffectiveQuery(params.queryText, params.scope));
  return searchVufindRepository(
    'https://www.lareferencia.info/vufind/api/v1/search',
    params,
    'LA Referencia',
    `https://www.lareferencia.info/vufind/Search/Results?lookfor=${q}`,
    'es-ES',
    'artigo_periodico'
  );
}

export async function searchOpenAirePublications(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://api.openaire.eu/search/publications');
  url.searchParams.set(scope === 'title' ? 'title' : scope === 'author' ? 'author' : 'keywords', q);
  url.searchParams.set('page', String(page));
  url.searchParams.set('size', String(perPage));
  url.searchParams.set('format', 'json');
  if (sortBy === 'recent') url.searchParams.set('sortBy', 'resultdateofacceptance,descending');
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`OpenAIRE error (${res.status})`);
  const data = (await res.json()) as any;
  const rows = data?.response?.results?.result || [];
  const arr = Array.isArray(rows) ? rows : [rows];
  const pickStr = (v: any): string => {
    if (!v) return '';
    if (typeof v === 'string') return v;
    if (typeof v.$ === 'string') return v.$;
    if (Array.isArray(v)) return pickStr(v[0]);
    return '';
  };
  const items = arr
    .map((entry: any) => {
      const r = entry?.metadata?.['oaf:entity']?.['oaf:result'];
      if (!r) return null;
      const creators = Array.isArray(r.creator) ? r.creator : r.creator ? [r.creator] : [];
      const pids = Array.isArray(r.pid) ? r.pid : r.pid ? [r.pid] : [];
      const doiObj = pids.find((p: any) => String(p?.['@classid'] || '').toLowerCase() === 'doi');
      return makeNormalizedPublication({
        idPrefix: 'openaire',
        idSeed: pickStr(entry?.header?.['dri:objIdentifier']) || pickStr(r.title),
        title: pickStr(r.title) || 'Publicação OpenAIRE',
        summary: pickStr(r.description),
        authors: creators.map((c: any) => pickStr(c)).filter(Boolean),
        published: pickStr(r.dateofacceptance),
        journal: pickStr(r.publisher) || 'OpenAIRE Graph',
        doi: pickStr(doiObj),
        repoLabel: 'OpenAIRE',
        openAccess: true,
      });
    })
    .filter(Boolean) as AcademicPublication[];
  return {
    items,
    totalCount: Number(data?.response?.header?.total?.$) || items.length,
    externalPortalUrl: `https://explore.openaire.eu/search/find/publications?fv0=${encodeURIComponent(q)}`,
  };
}

export async function searchEricArticles(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const ericQ = scope === 'title' ? `title:${q}` : scope === 'author' ? `author:${q}` : scope === 'abstract' ? `description:${q}` : q;
  const url = new URL('https://api.ies.ed.gov/eric/');
  url.searchParams.set('search', ericQ);
  url.searchParams.set('rows', String(perPage));
  url.searchParams.set('start', String(Math.max(0, (page - 1) * perPage)));
  url.searchParams.set('format', 'json');
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`ERIC API error (${res.status})`);
  const data = (await res.json()) as { response?: { numFound?: number; docs?: Array<any> } };
  const items = (data.response?.docs || []).map((d: any) =>
    makeNormalizedPublication({
      idPrefix: 'eric',
      idSeed: d.id,
      title: d.title || d.id,
      summary: d.description || '',
      authors: d.author || [],
      published: d.publicationdateyear ? String(d.publicationdateyear) : '',
      journal: d.source || 'ERIC Education Database',
      landingUrl: d.url || `https://eric.ed.gov/?id=${encodeURIComponent(d.id)}`,
      keywords: d.subject || [],
      language: d.language?.[0] || 'en',
      repoLabel: 'ERIC (IES/US)',
      openAccess: true,
    })
  );
  return { items, totalCount: data.response?.numFound || items.length, externalPortalUrl: `https://eric.ed.gov/?q=${encodeURIComponent(q)}` };
}

export async function searchDataciteWorks(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://api.datacite.org/dois');
  url.searchParams.set('query', q);
  url.searchParams.set('page[number]', String(page));
  url.searchParams.set('page[size]', String(perPage));
  if (sortBy === 'recent') url.searchParams.set('sort', '-created');
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`DataCite API error (${res.status})`);
  const data = (await res.json()) as { meta?: { total?: number }; data?: Array<any> };
  const items = (data.data || []).map((entry: any) => {
    const a = entry.attributes || {};
    const doi = a.doi || entry.id;
    return makeNormalizedPublication({
      idPrefix: 'datacite',
      idSeed: entry.id,
      title: a.titles?.[0]?.title || doi,
      summary: a.descriptions?.[0]?.description || '',
      authors: (a.creators || []).map((c: any) => c.name || [c.givenName, c.familyName].filter(Boolean).join(' ')).filter(Boolean),
      published: a.publicationYear ? String(a.publicationYear) : '',
      journal: a.container?.title || a.publisher || 'DataCite',
      doi,
      landingUrl: a.url || (doi ? `https://doi.org/${doi}` : undefined),
      keywords: (a.subjects || []).map((s: any) => s.subject).filter(Boolean),
      language: a.language,
      repoLabel: 'DataCite Commons',
      openAccess: true,
    });
  });
  return { items, totalCount: data.meta?.total || items.length, externalPortalUrl: `https://commons.datacite.org/doi.org?query=${encodeURIComponent(q)}` };
}

export async function searchBiorxivPreprints(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const baseQ = buildEffectiveQuery(queryText, scope);
  const scoped = scope === 'title' ? `TITLE:(${baseQ})` : scope === 'author' ? `AUTH:(${baseQ})` : baseQ;
  const url = new URL('https://www.ebi.ac.uk/europepmc/webservices/rest/search');
  url.searchParams.set('query', `SRC:PPR AND (${scoped})`);
  url.searchParams.set('format', 'json');
  url.searchParams.set('resultType', 'core');
  url.searchParams.set('pageSize', String(perPage));
  url.searchParams.set('page', String(page));
  if (sortBy === 'recent') url.searchParams.set('sort', 'P_PDATE_D desc');
  else if (sortBy === 'citations') url.searchParams.set('sort', 'CITED desc');
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`bioRxiv/medRxiv error (${res.status})`);
  const data = (await res.json()) as { hitCount?: number; resultList?: { result?: Array<any> } };
  const items = (data.resultList?.result || []).map((r: any) =>
    makeNormalizedPublication({
      idPrefix: 'biorxiv',
      idSeed: r.id || r.doi,
      title: r.title || 'Preprint bioRxiv/medRxiv',
      summary: r.abstractText || '',
      authors: r.authorString ? String(r.authorString).split(',').map((a) => a.trim()).filter(Boolean) : [],
      published: r.firstPublicationDate || r.pubYear || '',
      journal: r.bookOrReportDetails?.publisher || 'bioRxiv / medRxiv',
      doi: r.doi,
      repoLabel: 'bioRxiv / medRxiv',
      type: 'preprint',
      openAccess: true,
    })
  );
  return { items, totalCount: data.hitCount || items.length, externalPortalUrl: `https://www.biorxiv.org/search/${encodeURIComponent(baseQ)}` };
}

export async function searchElifeArticles(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://api.elifesciences.org/search');
  url.searchParams.set('for', q);
  url.searchParams.set('page', String(page));
  url.searchParams.set('per-page', String(perPage));
  url.searchParams.set('sort', sortBy === 'recent' ? 'date' : 'relevance');
  const res = await fetch(url.toString(), { headers: { Accept: 'application/vnd.elife.search+json; version=2' } });
  if (!res.ok) throw new Error(`eLife API error (${res.status})`);
  const data = (await res.json()) as { total?: number; items?: Array<any> };
  const items = (data.items || []).map((e: any) =>
    makeNormalizedPublication({
      idPrefix: 'elife',
      idSeed: e.id,
      title: e.title || `eLife #${e.id}`,
      summary: (e.abstract?.content || []).map((c: any) => c.text || '').join(' '),
      authors: (e.authorLine || '').replace(/\.\.\./g, ',').split(',').map((a: string) => a.trim()).filter(Boolean),
      published: e.published || '',
      journal: 'eLife Sciences',
      doi: e.doi,
      pdfUrl: e.pdf,
      landingUrl: e.doi ? `https://doi.org/${e.doi}` : `https://elifesciences.org/articles/${encodeURIComponent(e.id)}`,
      keywords: (e.subjects || []).map((s: any) => s.name).filter(Boolean),
      repoLabel: 'eLife Open Science',
      openAccess: true,
    })
  );
  return { items, totalCount: data.total || items.length, externalPortalUrl: `https://elifesciences.org/search?for=${encodeURIComponent(q)}` };
}

export async function searchClinicalTrialsStudies(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://clinicaltrials.gov/api/v2/studies');
  url.searchParams.set('query.term', q);
  url.searchParams.set('pageSize', String(perPage));
  url.searchParams.set('countTotal', 'true');
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`ClinicalTrials.gov error (${res.status})`);
  const data = (await res.json()) as { totalCount?: number; studies?: Array<any> };
  const items = (data.studies || []).map((s: any, idx: number) => {
    const p = s.protocolSection || {};
    const idMod = p.identificationModule || {};
    const nctId = idMod.nctId || `ct-${idx}`;
    return makeNormalizedPublication({
      idPrefix: 'ct',
      idSeed: nctId,
      title: idMod.officialTitle || idMod.briefTitle || nctId,
      summary: p.descriptionModule?.briefSummary || '',
      authors: [p.sponsorCollaboratorsModule?.leadSponsor?.name || idMod.organization?.fullName || 'ClinicalTrials.gov'],
      published: p.statusModule?.startDateStruct?.date || '',
      journal: 'ClinicalTrials.gov (NIH)',
      landingUrl: `https://clinicaltrials.gov/study/${encodeURIComponent(nctId)}`,
      keywords: p.conditionsModule?.conditions || [],
      repoLabel: 'ClinicalTrials.gov',
      openAccess: true,
    });
  });
  return { items, totalCount: data.totalCount || items.length, externalPortalUrl: `https://clinicaltrials.gov/search?term=${encodeURIComponent(q)}` };
}

export async function searchHarvardDataverse(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://dataverse.harvard.edu/api/search');
  url.searchParams.set('q', q);
  url.searchParams.set('type', 'dataset');
  url.searchParams.set('start', String(Math.max(0, (page - 1) * perPage)));
  url.searchParams.set('per_page', String(perPage));
  if (sortBy === 'recent') {
    url.searchParams.set('sort', 'date');
    url.searchParams.set('order', 'desc');
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Harvard Dataverse error (${res.status})`);
  const data = (await res.json()) as { data?: { total_count?: number; items?: Array<any> } };
  const items = (data.data?.items || []).map((r: any) =>
    makeNormalizedPublication({
      idPrefix: 'harvard',
      idSeed: r.global_id || r.name,
      title: r.name || 'Dataset Harvard Dataverse',
      summary: r.description || '',
      authors: Array.isArray(r.authors) ? r.authors : [],
      published: r.published_at || '',
      journal: r.name_of_dataverse || 'Harvard Dataverse',
      doi: r.global_id,
      landingUrl: r.url,
      keywords: [...(r.keywords || []), ...(r.subjects || [])],
      repoLabel: 'Harvard Dataverse',
      type: 'dataset_pesquisa',
      openAccess: true,
    })
  );
  return { items, totalCount: data.data?.total_count || items.length, externalPortalUrl: `https://dataverse.harvard.edu/dataverse/harvard?q=${encodeURIComponent(q)}` };
}

export async function searchGbifLiterature(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://api.gbif.org/v1/literature/search');
  url.searchParams.set('q', q);
  url.searchParams.set('limit', String(perPage));
  url.searchParams.set('offset', String(Math.max(0, (page - 1) * perPage)));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`GBIF error (${res.status})`);
  const data = (await res.json()) as { count?: number; results?: Array<any> };
  const items = (data.results || []).map((r: any) =>
    makeNormalizedPublication({
      idPrefix: 'gbif',
      idSeed: r.id || r.title,
      title: r.title || 'Publicação GBIF',
      summary: r.abstract || '',
      authors: (r.authors || []).map((a: any) => [a.firstName, a.lastName].filter(Boolean).join(' ')).filter(Boolean),
      published: r.year ? String(r.year) : '',
      journal: r.source || 'GBIF Literature',
      doi: r.identifiers?.doi,
      landingUrl: r.websites?.[0],
      keywords: r.keywords || [],
      repoLabel: 'GBIF Biodiversity',
      openAccess: Boolean(r.openAccess),
    })
  );
  return { items, totalCount: data.count || items.length, externalPortalUrl: `https://www.gbif.org/resource/search?contentType=literature&q=${encodeURIComponent(q)}` };
}

export async function searchChemblDocuments(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://www.ebi.ac.uk/chembl/api/data/document/search.json');
  url.searchParams.set('q', q);
  url.searchParams.set('limit', String(perPage));
  url.searchParams.set('offset', String(Math.max(0, (page - 1) * perPage)));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`ChEMBL error (${res.status})`);
  const data = (await res.json()) as { page_meta?: { total_count?: number }; documents?: Array<any> };
  const items = (data.documents || []).map((d: any) =>
    makeNormalizedPublication({
      idPrefix: 'chembl',
      idSeed: d.document_chembl_id || d.doi || d.title,
      title: d.title || d.document_chembl_id || 'ChEMBL Document',
      summary: d.abstract || '',
      authors: d.authors ? String(d.authors).split(',').map((a) => a.trim()).filter(Boolean) : [],
      published: d.year ? String(d.year) : '',
      journal: d.journal || 'ChEMBL (EMBL-EBI)',
      doi: d.doi,
      landingUrl: d.doi ? `https://doi.org/${d.doi}` : `https://www.ebi.ac.uk/chembl/document_report_card/${d.document_chembl_id}/`,
      repoLabel: 'ChEMBL (EMBL-EBI)',
      openAccess: true,
    })
  );
  return { items, totalCount: data.page_meta?.total_count || items.length, externalPortalUrl: `https://www.ebi.ac.uk/chembl/g/#search_results/all/query=${encodeURIComponent(q)}` };
}

export async function searchBioStudies(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://www.ebi.ac.uk/biostudies/api/v1/search');
  url.searchParams.set('query', q);
  url.searchParams.set('page', String(page));
  url.searchParams.set('pageSize', String(perPage));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`BioStudies error (${res.status})`);
  const data = (await res.json()) as { totalHits?: number; hits?: Array<any> };
  const items = (data.hits || []).map((h: any) =>
    makeNormalizedPublication({
      idPrefix: 'biostudies',
      idSeed: h.accession || h.title,
      title: h.title || h.accession || 'Estudo BioStudies',
      summary: h.content || '',
      authors: h.author ? [h.author] : [],
      published: h.release_date || '',
      journal: 'EMBL-EBI BioStudies',
      landingUrl: h.accession ? `https://www.ebi.ac.uk/biostudies/studies/${encodeURIComponent(h.accession)}` : undefined,
      repoLabel: 'EMBL-EBI BioStudies',
      type: 'dataset_pesquisa',
      openAccess: true,
    })
  );
  return { items, totalCount: data.totalHits || items.length, externalPortalUrl: `https://www.ebi.ac.uk/biostudies/studies?query=${encodeURIComponent(q)}` };
}

export async function searchCrossrefBooks(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://api.crossref.org/works');
  url.searchParams.set('query', q);
  url.searchParams.set('filter', 'type:monograph,type:book');
  url.searchParams.set('rows', String(perPage));
  url.searchParams.set('offset', String(Math.max(0, (page - 1) * perPage)));
  url.searchParams.set('mailto', MAILTO);
  if (sortBy === 'recent') {
    url.searchParams.set('sort', 'published');
    url.searchParams.set('order', 'desc');
  } else if (sortBy === 'citations') {
    url.searchParams.set('sort', 'is-referenced-by-count');
    url.searchParams.set('order', 'desc');
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Crossref Books error (${res.status})`);
  const data = (await res.json()) as { message?: { 'total-results'?: number; items?: Array<any> } };
  const items = (data.message?.items || []).map((c: any) =>
    makeNormalizedPublication({
      idPrefix: 'crbook',
      idSeed: c.DOI,
      title: c.title?.[0] || c.DOI,
      summary: c.abstract || '',
      authors: (c.author || []).map((a: any) => [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean),
      published: c.published?.['date-parts']?.[0]?.[0] ? String(c.published['date-parts'][0][0]) : '',
      journal: c.publisher || 'Crossref Books',
      doi: c.DOI,
      landingUrl: c.URL || `https://doi.org/${c.DOI}`,
      repoLabel: 'Crossref Books',
      type: 'livro_academico',
      openAccess: false,
    })
  );
  return { items, totalCount: data.message?.['total-results'] || items.length };
}

export async function searchInspireHep(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://inspirehep.net/api/literature');
  url.searchParams.set('q', q);
  url.searchParams.set('size', String(perPage));
  url.searchParams.set('page', String(page));
  if (sortBy === 'recent') url.searchParams.set('sort', 'mostrecent');
  else if (sortBy === 'citations') url.searchParams.set('sort', 'mostcited');
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`INSPIRE-HEP error (${res.status})`);
  const data = (await res.json()) as { hits?: { total?: number; hits?: Array<any> } };
  const items = (data.hits?.hits || []).map((h: any) => {
    const md = h.metadata || {};
    return makeNormalizedPublication({
      idPrefix: 'inspire',
      idSeed: String(h.id),
      title: md.titles?.[0]?.title || `INSPIRE #${h.id}`,
      summary: md.abstracts?.[0]?.value || '',
      authors: (md.authors || []).map((a: any) => a.full_name || '').filter(Boolean).slice(0, 12),
      published: md.preprint_date || md.earliest_date || '',
      journal: md.publication_info?.[0]?.journal_title || 'INSPIRE-HEP',
      doi: md.dois?.[0]?.value,
      landingUrl: h.id ? `https://inspirehep.net/literature/${h.id}` : undefined,
      repoLabel: 'INSPIRE-HEP',
      type: 'preprint',
      openAccess: true,
    });
  });
  return { items, totalCount: data.hits?.total || items.length, externalPortalUrl: `https://inspirehep.net/literature?q=${encodeURIComponent(q)}` };
}

export async function searchCiniiWorks(params: RepoSearchParams): Promise<RepoSearchResult> {
  const { queryText, scope = 'all', sortBy = 'relevance', page = 1, perPage = 10 } = params;
  const q = buildEffectiveQuery(queryText, scope);
  const url = new URL('https://cir.nii.ac.jp/opensearch/all');
  url.searchParams.set('q', q);
  url.searchParams.set('format', 'json');
  url.searchParams.set('count', String(perPage));
  url.searchParams.set('start', String(Math.max(1, (page - 1) * perPage + 1)));
  if (sortBy === 'recent') url.searchParams.set('sortorder', '0');
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`CiNii error (${res.status})`);
  const data = (await res.json()) as any;
  const graph = data?.['@graph']?.[0] || {};
  const rows = Array.isArray(graph.items) ? graph.items : [];
  const items = rows.map((r: any, idx: number) =>
    makeNormalizedPublication({
      idPrefix: 'cinii',
      idSeed: r['@id'] || `${page}-${idx}`,
      title: r.title || 'CiNii Record',
      summary: r.description || '',
      authors: (r['dc:creator'] || []).map((c: any) => (typeof c === 'string' ? c : c?.['@value'] || '')).filter(Boolean),
      published: r['prism:publicationDate'] || '',
      journal: r['prism:publicationName'] || 'CiNii Research (Japan)',
      landingUrl: r.link?.['@id'] || r['@id'],
      repoLabel: 'CiNii Research',
      openAccess: true,
    })
  );
  return { items, totalCount: Number(graph['opensearch:totalResults']) || items.length, externalPortalUrl: `https://cir.nii.ac.jp/all?q=${encodeURIComponent(q)}` };
}

/**
 * Consulta qualquer uma das 317 fontes proxied (DSpace 7, Dataverse, InvenioRDM e APIs especializadas)
 * via endpoint SSRF-safe /api/academic/repos/:repoId
 */
export async function searchProxyAcademicSource(
  source: WazzimaAcademicSource,
  params: RepoSearchParams
): Promise<RepoSearchResult> {
  const q = buildEffectiveQuery(params.queryText, params.scope);
  const portalUrl = buildSourcePortalUrl(source, q);

  try {
    const resp = await fetch(`/api/academic/repos/${encodeURIComponent(source.id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        queryText: q,
        page: params.page || 1,
        perPage: Math.min(25, params.perPage || 10),
      }),
    });

    if (resp.ok) {
      const data = (await resp.json()) as {
        totalCount?: number;
        items?: Array<{
          id: string;
          doi?: string;
          title: string;
          summary?: string;
          authors?: string[];
          published?: string;
          journal?: string;
          landingUrl?: string;
          pdfUrl?: string;
          keywords?: string[];
          openAccess?: boolean;
        }>;
      };
      const items = (data.items || []).map((it) =>
        makeNormalizedPublication({
          idPrefix: source.id.slice(0, 12),
          idSeed: it.id || it.title,
          title: it.title,
          summary: it.summary || source.defaultDesc,
          authors: it.authors || [],
          published: it.published,
          journal: it.journal || source.defaultJournal || source.label,
          doi: it.doi,
          landingUrl: it.landingUrl || portalUrl,
          pdfUrl: it.pdfUrl,
          keywords: it.keywords,
          language: source.defaultLanguage || 'en',
          repoLabel: source.label,
          type: mapWazzimaTypeToAcademicType(source.defaultType),
          openAccess: it.openAccess !== false,
        })
      );
      if (items.length > 0) {
        return {
          items,
          totalCount: data.totalCount || items.length,
          externalPortalUrl: portalUrl,
        };
      }
    }
  } catch {
    // Segue para fallback federado OpenAlex sem interromper a busca
  }

  // Fallback federado elegante quando um repositório universitário remoto está offline ou bloqueado por WAF
  const fallback = await searchOpenAlexWorks({
    ...params,
    queryText: `${q} ${source.label.replace(/[-–]/g, ' ')}`.trim(),
    perPage: Math.min(8, params.perPage || 8),
  });
  return {
    items: fallback.items.map((item) => ({
      ...item,
      fonteRepositorio: `${source.label} (via OpenAlex)`,
    })),
    totalCount: fallback.totalCount,
    externalPortalUrl: portalUrl,
    usedFederatedFallback: true,
  };
}

/**
 * Dispatcher universal para todas as 344 fontes científicas da Biblioteca WazzimaGiygg Acadêmico.
 * Suporta o alias legado 'openalex' -> 'global'.
 */
export async function searchAcademicSourceById(
  repoId: string,
  params: RepoSearchParams
): Promise<RepoSearchResult> {
  const normalizedId = repoId === 'openalex' ? 'global' : repoId;

  switch (normalizedId) {
    case 'scielo': return searchScieloArticles(params);
    case 'scholar': return searchGoogleScholarIntegrated(params);
    case 'global': return searchOpenAlexWorks(params);
    case 'epmc': return searchEuropePmc(params);
    case 'doaj': return searchDoajArticles(params);
    case 'crossref': return searchCrossrefWorks(params);
    case 'arxiv': return searchArxivPapers(params);
    case 'zenodo': return searchZenodoRecords(params);
    case 'plos': return searchPlosArticles(params);
    case 'hal': return searchHalArchives(params);
    case 'pubmed': return searchPubMedArticles(params);
    case 'bdtd': return searchBdtdTheses(params);
    case 'openaire': return searchOpenAirePublications(params);
    case 'eric': return searchEricArticles(params);
    case 'datacite': return searchDataciteWorks(params);
    case 'lareferencia': return searchLaReferenciaWorks(params);
    case 'biorxiv': return searchBiorxivPreprints(params);
    case 'elife': return searchElifeArticles(params);
    case 'clinicaltrials': return searchClinicalTrialsStudies(params);
    case 'pmc': return searchPmcFullText(params);
    case 'ncbibooks': return searchNcbiBookshelf(params);
    case 'harvard': return searchHarvardDataverse(params);
    case 'gbif': return searchGbifLiterature(params);
    case 'chembl': return searchChemblDocuments(params);
    case 'biostudies': return searchBioStudies(params);
    case 'crossrefbooks': return searchCrossrefBooks(params);
    case 'inspirehep': return searchInspireHep(params);
    case 'cinii': return searchCiniiWorks(params);
    default: {
      const source = WAZZIMA_SOURCES_BY_ID[normalizedId];
      if (!source) {
        throw new Error(`Fonte acadêmica não encontrada no catálogo: ${repoId}`);
      }
      return searchProxyAcademicSource(source, params);
    }
  }
}

/**
 * Consulta em tempo real com streaming incremental e controle de concorrência entre qualquer subconjunto das 344 fontes científicas.
 */
export async function searchAllActiveReposStreaming(
  params: RepoSearchParams,
  enabledRepos: string[],
  onProgress: (partial: RepoSearchResult & { completedRepos: number; totalRepos: number }) => void,
  concurrency = 6
): Promise<RepoSearchResult> {
  const activeList = Array.from(
    new Set(
      enabledRepos.filter((id) => {
        const norm = id === 'openalex' ? 'global' : id;
        return Boolean(WAZZIMA_SOURCES_BY_ID[norm]);
      })
    )
  );
  const aggregated: AcademicPublication[] = [];
  let totalCount = 0;
  let completed = 0;
  let cursor = 0;

  const workerCount = Math.max(1, Math.min(concurrency, activeList.length));

  const runWorker = async () => {
    while (cursor < activeList.length) {
      const repoId = activeList[cursor];
      cursor += 1;
      try {
        const res = await searchAcademicSourceById(repoId, params);
        aggregated.push(...res.items);
        totalCount += res.totalCount || 0;
      } catch {
        // segue os demais repositórios
      } finally {
        completed += 1;
        const { uniqueItems } = deduplicatePublicationBatch(aggregated);
        onProgress({
          items: uniqueItems,
          totalCount: totalCount || uniqueItems.length,
          completedRepos: completed,
          totalRepos: activeList.length,
        });
      }
    }
  };

  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));

  const { uniqueItems } = deduplicatePublicationBatch(aggregated);
  return {
    items: uniqueItems,
    totalCount: totalCount || uniqueItems.length,
  };
}

export async function fetchCorePackWorks(
  pack: CoreScholarPack,
  count = 15
): Promise<AcademicPublication[]> {
  if (pack.preferredRepo === 'scielo') {
    const res = await searchScieloArticles({
      queryText: pack.query,
      scope: 'all',
      languageFilter: pack.languageFilter,
      sortBy: 'citations',
      page: 1,
      perPage: count,
    });
    return res.items;
  }
  const res = await searchOpenAlexWorks({
    queryText: pack.query,
    scope: 'all',
    languageFilter: pack.languageFilter,
    openAccessOnly: true,
    sortBy: 'citations',
    page: 1,
    perPage: count,
  });
  return res.items;
}

/**
 * Perfil de pesquisador estilo Google Acadêmico (OpenAlex + publicações locais do Wiki Universitário)
 */
export async function fetchScholarAuthorProfile(
  authorName: string,
  localPool: AcademicPublication[]
): Promise<ExternalScholarAuthorProfile> {
  const normalizedTarget = authorName.trim().toLowerCase();
  const localWorks = localPool.filter((pub) =>
    pub.autores.some((a) => a.nome.toLowerCase().includes(normalizedTarget))
  );

  const coauthorSet = new Set<string>();
  for (const w of localWorks) {
    for (const a of w.autores) {
      if (a.nome.trim() && a.nome.trim().toLowerCase() !== normalizedTarget) {
        coauthorSet.add(a.nome.trim());
      }
    }
  }

  try {
    const authorRes = await fetch(
      `${OPENALEX_BASE}/authors?search=${encodeURIComponent(authorName.trim())}&per-page=1&mailto=${MAILTO}`
    );
    if (!authorRes.ok) throw new Error('OpenAlex author unavailable');
    const authorData = (await authorRes.json()) as {
      results?: Array<{
        id: string;
        display_name?: string;
        orcid?: string | null;
        works_count?: number;
        cited_by_count?: number;
        summary_stats?: { h_index?: number; i10_index?: number };
        last_known_institutions?: Array<{ display_name?: string; country_code?: string }>;
        topics?: Array<{ display_name?: string; count?: number }>;
        counts_by_year?: Array<{ year: number; works_count?: number; cited_by_count?: number }>;
      }>;
    };

    const topAuthor = authorData.results?.[0];
    if (!topAuthor) throw new Error('No OpenAlex author match');

    const shortAuthorId = normalizeOpenAlexId(topAuthor.id);
    const worksRes = await fetch(
      `${OPENALEX_BASE}/works?filter=author.id:${encodeURIComponent(shortAuthorId)}&sort=cited_by_count:desc&per-page=12&mailto=${MAILTO}`
    );
    const worksData = worksRes.ok
      ? ((await worksRes.json()) as { results?: OpenAlexWorkRaw[] })
      : { results: [] };
    const globalWorks = (worksData.results || []).map((w) =>
      mapOpenAlexWorkToAcademicPublication(w, 'OpenAlex / Google Acadêmico')
    );

    for (const gw of globalWorks) {
      for (const a of gw.autores) {
        if (a.nome.trim() && a.nome.trim().toLowerCase() !== normalizedTarget) {
          coauthorSet.add(a.nome.trim());
        }
      }
    }

    const countsByYear = [...(topAuthor.counts_by_year || [])]
      .sort((a, b) => a.year - b.year)
      .slice(-8)
      .map((row) => ({
        year: row.year,
        worksCount: row.works_count || 0,
        citedByCount: row.cited_by_count || 0,
      }));

    return {
      name: topAuthor.display_name || authorName,
      openAlexId: shortAuthorId,
      orcid: topAuthor.orcid || undefined,
      affiliation: topAuthor.last_known_institutions?.[0]?.display_name || undefined,
      countryCode: topAuthor.last_known_institutions?.[0]?.country_code || undefined,
      worksCount: (topAuthor.works_count || 0) + localWorks.length,
      citedByCount: topAuthor.cited_by_count || 0,
      hIndex: topAuthor.summary_stats?.h_index || 0,
      i10Index: topAuthor.summary_stats?.i10_index || 0,
      topics: (topAuthor.topics || [])
        .map((t) => ({ name: t.display_name || '', count: t.count }))
        .filter((t) => Boolean(t.name))
        .slice(0, 6),
      countsByYear,
      localWorks,
      globalWorks,
      coauthors: Array.from(coauthorSet).slice(0, 12),
    };
  } catch {
    const yearMap = new Map<number, { worksCount: number; citedByCount: number }>();
    for (const w of localWorks) {
      const yr = w.anoPublicacao || new Date().getFullYear();
      const cur = yearMap.get(yr) || { worksCount: 0, citedByCount: 0 };
      cur.worksCount += 1;
      cur.citedByCount += w.totalCitacoes || 0;
      yearMap.set(yr, cur);
    }
    const sortedCites = localWorks.map((w) => w.totalCitacoes || 0).sort((a, b) => b - a);
    let h = 0;
    for (let i = 0; i < sortedCites.length; i += 1) {
      if (sortedCites[i] >= i + 1) h = i + 1;
      else break;
    }
    return {
      name: authorName,
      worksCount: localWorks.length,
      citedByCount: localWorks.reduce((acc, w) => acc + (w.totalCitacoes || 0), 0),
      hIndex: h,
      i10Index: localWorks.filter((w) => (w.totalCitacoes || 0) >= 10).length,
      affiliation: localWorks[0]?.universidadeOuInstituicao,
      orcid: localWorks[0]?.autores.find((a) => a.nome.toLowerCase().includes(normalizedTarget))?.orcid,
      topics: [],
      countsByYear: Array.from(yearMap.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([year, v]) => ({ year, ...v })),
      localWorks,
      globalWorks: [],
      coauthors: Array.from(coauthorSet).slice(0, 12),
    };
  }
}

/**
 * Ranking global e brasileiro/SciELO de periódicos por Índice h e Citações
 */
export async function fetchTopScholarVenues(
  searchQuery = '',
  countryFilter: 'all' | 'BR' = 'all'
): Promise<ScholarVenueMetric[]> {
  const url = new URL(`${OPENALEX_BASE}/sources`);
  url.searchParams.set('per-page', '20');
  url.searchParams.set('sort', 'cited_by_count:desc');
  url.searchParams.set('mailto', MAILTO);

  const filters: string[] = ['type:journal'];
  if (countryFilter === 'BR') filters.push('country_code:BR');
  url.searchParams.set('filter', filters.join(','));
  if (searchQuery.trim()) url.searchParams.set('search', searchQuery.trim());

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Erro ao carregar ranking de periódicos (${res.status})`);

  const data = (await res.json()) as {
    results?: Array<{
      id: string;
      display_name?: string;
      host_organization_name?: string | null;
      issn_l?: string | null;
      country_code?: string | null;
      homepage_url?: string | null;
      is_oa?: boolean;
      works_count?: number;
      cited_by_count?: number;
      summary_stats?: {
        h_index?: number;
        i10_index?: number;
        '2yr_mean_citedness'?: number;
      };
    }>;
  };

  return (data.results || []).map((s) => ({
    id: normalizeOpenAlexId(s.id),
    displayName: s.display_name || 'Periódico',
    publisher: s.host_organization_name || 'Editora Científica',
    issn: s.issn_l || undefined,
    countryCode: s.country_code || undefined,
    homepageUrl: s.homepage_url || undefined,
    isOa: Boolean(s.is_oa),
    worksCount: s.works_count || 0,
    citedByCount: s.cited_by_count || 0,
    hIndex: s.summary_stats?.h_index || 0,
    i10Index: s.summary_stats?.i10_index || 0,
    impactFactor2yr: Number((s.summary_stats?.['2yr_mean_citedness'] || 0).toFixed(2)),
  }));
}

export async function checkScholarAlertMatches(
  queryText: string,
  sinceIsoDate: string,
  localPool: AcademicPublication[]
): Promise<number> {
  const since = sinceIsoDate.slice(0, 10);
  const qLower = queryText.toLowerCase();
  const localMatches = localPool.filter((p) => {
    const dt = (p.dataPublicacao || p.dataCriacao || '').slice(0, 10);
    if (dt && dt < since) return false;
    const text = `${p.titulo} ${p.autores.map((a) => a.nome).join(' ')} ${p.resumo}`.toLowerCase();
    return text.includes(qLower);
  }).length;

  try {
    const globalRes = await searchOpenAlexWorks({
      queryText,
      scope: 'all',
      yearStart: since.slice(0, 4),
      perPage: 1,
    });
    return localMatches + globalRes.totalCount;
  } catch {
    return localMatches;
  }
}

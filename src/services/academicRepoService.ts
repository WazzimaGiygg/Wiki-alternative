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

/**
 * Consulta em tempo real com streaming incremental entre SciELO, Google Acadêmico, OpenAlex, Europe PMC, DOAJ, Crossref, arXiv, Zenodo, PLOS e HAL
 */
export async function searchAllActiveReposStreaming(
  params: RepoSearchParams,
  enabledRepos: ExternalRepoId[],
  onProgress: (partial: RepoSearchResult & { completedRepos: number; totalRepos: number }) => void
): Promise<RepoSearchResult> {
  const mapSearch: Record<ExternalRepoId, () => Promise<RepoSearchResult>> = {
    scielo: () => searchScieloArticles(params),
    scholar: () => searchGoogleScholarIntegrated(params),
    openalex: () => searchOpenAlexWorks(params),
    epmc: () => searchEuropePmc(params),
    doaj: () => searchDoajArticles(params),
    crossref: () => searchCrossrefWorks(params),
    arxiv: () => searchArxivPapers(params),
    zenodo: () => searchZenodoRecords(params),
    plos: () => searchPlosArticles(params),
    hal: () => searchHalArchives(params),
  };

  const activeList = enabledRepos.filter((id) => Boolean(mapSearch[id]));
  const aggregated: AcademicPublication[] = [];
  let totalCount = 0;
  let completed = 0;

  await Promise.allSettled(
    activeList.map(async (repoId) => {
      try {
        const res = await mapSearch[repoId]();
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
    })
  );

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

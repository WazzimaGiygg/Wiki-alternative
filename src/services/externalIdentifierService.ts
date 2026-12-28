import {
  ExternalLinkItem,
  ExternalSourceStatus,
  Icd10MatchItem,
  IdentifierLookupResponse,
  IdentifierLookupResult,
  IdentifierMode,
  ParsedIdentifier,
  parseIdentifier,
} from '../utils/identifierLookup';
import { isSafePublicHttpUrl } from './similarityEngine';

const REQUEST_TIMEOUT_MS = 8500;
const MAX_ABSTRACT_LEN = 2200;
const USER_AGENT = 'WikiWorldWeb-IdentifierLookup/1.0 (https://wikiworldweb.wazzimagiygg.com)';

function safeUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return isSafePublicHttpUrl(trimmed) ? trimmed : undefined;
}

function stripTagsAndTrim(raw: unknown, maxLen = MAX_ABSTRACT_LEN): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const text = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return undefined;
  return text.length > maxLen ? `${text.slice(0, maxLen).trim()}…` : text;
}

function reconstructOpenAlexAbstract(index: Record<string, number[]> | null | undefined): string | undefined {
  if (!index || typeof index !== 'object') return undefined;
  const pairs: Array<[number, string]> = [];
  for (const [word, positions] of Object.entries(index)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (typeof pos === 'number' && Number.isFinite(pos) && pos >= 0 && pos < 1500) {
        pairs.push([pos, word]);
      }
    }
  }
  if (pairs.length === 0) return undefined;
  pairs.sort((a, b) => a[0] - b[0]);
  const text = pairs.map((p) => p[1]).join(' ').replace(/\s+/g, ' ').trim();
  return text.length > MAX_ABSTRACT_LEN ? `${text.slice(0, MAX_ABSTRACT_LEN).trim()}…` : text;
}

async function fetchJsonWithTimeout(
  url: string,
  extraHeaders?: Record<string, string>
): Promise<{ ok: boolean; status: number; data: any; latencyMs: number; error?: string }> {
  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': USER_AGENT,
        ...extraHeaders,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const latencyMs = Date.now() - started;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        latencyMs,
        error: res.status === 404 ? undefined : `HTTP ${res.status}`,
      };
    }
    const data = await res.json().catch(() => null);
    return { ok: true, status: res.status, data, latencyMs };
  } catch (err: any) {
    const latencyMs = Date.now() - started;
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    return {
      ok: false,
      status: 0,
      data: null,
      latencyMs,
      error: isTimeout ? 'Tempo limite esgotado' : err?.message || 'Falha de rede',
    };
  }
}

function mergeStrings(a?: string[], b?: string[]): string[] | undefined {
  const set = new Set<string>();
  for (const item of [...(a || []), ...(b || [])]) {
    const clean = typeof item === 'string' ? item.trim() : '';
    if (clean) set.add(clean);
  }
  return set.size > 0 ? Array.from(set) : undefined;
}

// ---------------------------------------------------------------------------
// ISBN Lookup (BrasilAPI + Open Library + Google Books)
// ---------------------------------------------------------------------------
async function lookupIsbn(parsed: ParsedIdentifier): Promise<{
  primaryResult: IdentifierLookupResult | null;
  secondaryResults: IdentifierLookupResult[];
  sources: ExternalSourceStatus[];
  externalLinks: ExternalLinkItem[];
}> {
  const primaryIsbn = parsed.isbn13 || parsed.normalized;
  const fallbackIsbn10 = parsed.isbn10;
  const olKey = `ISBN:${primaryIsbn}`;

  const brasilApiUrl = `https://brasilapi.com.br/api/isbn/v1/${encodeURIComponent(primaryIsbn)}`;
  const openLibraryUrl = `https://openlibrary.org/api/books?bibkeys=${encodeURIComponent(olKey)}&format=json&jscmd=data`;
  const googleBooksUrl = `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(primaryIsbn)}&maxResults=3`;

  const [brRes, olRes, gbRes] = await Promise.all([
    fetchJsonWithTimeout(brasilApiUrl),
    fetchJsonWithTimeout(openLibraryUrl),
    fetchJsonWithTimeout(googleBooksUrl),
  ]);

  const sources: ExternalSourceStatus[] = [];
  const merged: Partial<IdentifierLookupResult> = {
    kind: 'isbn',
    identifier: parsed.isbn13 || parsed.normalized,
    secondaryIdentifier: parsed.isbn10,
    isbn: parsed.isbn13 || parsed.normalized,
    type: 'book',
    matchedBy: [],
  };

  // BrasilAPI (CBL / Mercado Editorial / Open Library / Google Books)
  if (brRes.ok && brRes.data && brRes.data.title) {
    const d = brRes.data;
    merged.matchedBy!.push('BrasilAPI (ISBN BR)');
    merged.title = d.title;
    merged.subtitle = d.subtitle || undefined;
    merged.authors = mergeStrings(merged.authors, Array.isArray(d.authors) ? d.authors : undefined);
    merged.publisher = d.publisher || undefined;
    merged.year = d.year || undefined;
    merged.pages = d.page_count ? String(d.page_count) : undefined;
    merged.abstract = stripTagsAndTrim(d.synopsis);
    merged.subjects = mergeStrings(merged.subjects, Array.isArray(d.subjects) ? d.subjects.slice(0, 12) : undefined);
    merged.coverUrl = safeUrl(d.cover_url);
    merged.landingUrl = safeUrl(`https://openlibrary.org/isbn/${encodeURIComponent(primaryIsbn)}`);
    sources.push({
      id: 'brasilapi',
      label: 'BrasilAPI ISBN (CBL)',
      url: `https://brasilapi.com.br/api/isbn/v1/${encodeURIComponent(primaryIsbn)}`,
      status: 'found',
      count: 1,
      latencyMs: brRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'brasilapi',
      label: 'BrasilAPI ISBN (CBL)',
      url: `https://brasilapi.com.br/api/isbn/v1/${encodeURIComponent(primaryIsbn)}`,
      status: brRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: brRes.latencyMs,
      error: brRes.error,
    });
  }

  // Open Library
  const olData = olRes.ok && olRes.data ? olRes.data[olKey] : null;
  if (olData && olData.title) {
    merged.matchedBy!.push('Open Library');
    if (!merged.title) merged.title = olData.title;
    if (!merged.subtitle && olData.subtitle) merged.subtitle = olData.subtitle;
    const olAuthors = Array.isArray(olData.authors) ? olData.authors.map((a: any) => a?.name).filter(Boolean) : [];
    merged.authors = mergeStrings(merged.authors, olAuthors);
    if (!merged.publisher && Array.isArray(olData.publishers) && olData.publishers[0]?.name) {
      merged.publisher = olData.publishers[0].name;
    }
    if (!merged.year && olData.publish_date) {
      const m = String(olData.publish_date).match(/\b(1[5-9]\d{2}|20\d{2})\b/);
      if (m) merged.year = Number(m[1]);
    }
    if (!merged.pages && olData.number_of_pages) merged.pages = String(olData.number_of_pages);
    if (!merged.abstract) merged.abstract = stripTagsAndTrim(olData.notes || olData.excerpts?.[0]?.text);
    const olSubjects = Array.isArray(olData.subjects) ? olData.subjects.map((s: any) => s?.name).filter(Boolean).slice(0, 12) : [];
    merged.subjects = mergeStrings(merged.subjects, olSubjects);
    if (!merged.coverUrl) merged.coverUrl = safeUrl(olData.cover?.large || olData.cover?.medium || olData.cover?.small);
    if (!merged.landingUrl) merged.landingUrl = safeUrl(olData.url);
    sources.push({
      id: 'openlibrary',
      label: 'Open Library',
      url: `https://openlibrary.org/isbn/${encodeURIComponent(primaryIsbn)}`,
      status: 'found',
      count: 1,
      latencyMs: olRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'openlibrary',
      label: 'Open Library',
      url: `https://openlibrary.org/isbn/${encodeURIComponent(primaryIsbn)}`,
      status: olRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: olRes.latencyMs,
      error: olRes.error,
    });
  }

  // Google Books
  const gbItem = gbRes.ok && Array.isArray(gbRes.data?.items) ? gbRes.data.items[0] : null;
  if (gbItem?.volumeInfo?.title) {
    const v = gbItem.volumeInfo;
    merged.matchedBy!.push('Google Books');
    if (!merged.title) merged.title = v.title;
    if (!merged.subtitle && v.subtitle) merged.subtitle = v.subtitle;
    merged.authors = mergeStrings(merged.authors, Array.isArray(v.authors) ? v.authors : undefined);
    if (!merged.publisher && v.publisher) merged.publisher = v.publisher;
    if (!merged.year && v.publishedDate) {
      const m = String(v.publishedDate).match(/\b(1[5-9]\d{2}|20\d{2})\b/);
      if (m) merged.year = Number(m[1]);
    }
    if (!merged.pages && v.pageCount) merged.pages = String(v.pageCount);
    if (!merged.language && v.language) merged.language = String(v.language).toUpperCase();
    if (!merged.abstract) merged.abstract = stripTagsAndTrim(v.description);
    merged.subjects = mergeStrings(merged.subjects, Array.isArray(v.categories) ? v.categories : undefined);
    const rawThumb = v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail;
    if (!merged.coverUrl && typeof rawThumb === 'string') {
      merged.coverUrl = safeUrl(rawThumb.replace(/^http:\/\//i, 'https://'));
    }
    if (!merged.landingUrl) merged.landingUrl = safeUrl(v.infoLink || v.canonicalVolumeLink);
    sources.push({
      id: 'google-books',
      label: 'Google Books',
      url: safeUrl(v.infoLink) || `https://books.google.com/books?vid=ISBN${encodeURIComponent(primaryIsbn)}`,
      status: 'found',
      count: gbRes.data.items.length,
      latencyMs: gbRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'google-books',
      label: 'Google Books',
      url: `https://books.google.com/books?vid=ISBN${encodeURIComponent(primaryIsbn)}`,
      status: gbRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: gbRes.latencyMs,
      error: gbRes.error,
    });
  }

  const externalLinks: ExternalLinkItem[] = [
    { label: 'WorldCat', url: `https://search.worldcat.org/search?q=bn:${encodeURIComponent(primaryIsbn)}`, description: 'Catálogo mundial de bibliotecas' },
    { label: 'Open Library', url: `https://openlibrary.org/isbn/${encodeURIComponent(primaryIsbn)}`, description: 'Registro aberto Internet Archive' },
    { label: 'Google Books', url: `https://books.google.com/books?vid=ISBN${encodeURIComponent(primaryIsbn)}`, description: 'Pré-visualização e ficha' },
  ];
  if (fallbackIsbn10) {
    externalLinks.push({
      label: 'Amazon / ISBN-10',
      url: `https://openlibrary.org/isbn/${encodeURIComponent(fallbackIsbn10)}`,
      description: `ISBN-10 equivalente: ${fallbackIsbn10}`,
    });
  }

  return {
    primaryResult: merged.title ? (merged as IdentifierLookupResult) : null,
    secondaryResults: [],
    sources,
    externalLinks,
  };
}

// ---------------------------------------------------------------------------
// ISSN Lookup (OpenAlex Sources + Crossref Journals + DOAJ)
// ---------------------------------------------------------------------------
async function lookupIssn(parsed: ParsedIdentifier): Promise<{
  primaryResult: IdentifierLookupResult | null;
  secondaryResults: IdentifierLookupResult[];
  sources: ExternalSourceStatus[];
  externalLinks: ExternalLinkItem[];
}> {
  const issn = parsed.normalized;
  const openAlexUrl = `https://api.openalex.org/sources/issn:${encodeURIComponent(issn)}`;
  const crossrefUrl = `https://api.crossref.org/journals/${encodeURIComponent(issn)}`;
  const doajUrl = `https://doaj.org/api/search/journals/issn:${encodeURIComponent(issn)}`;

  const [oaRes, crRes, doajRes] = await Promise.all([
    fetchJsonWithTimeout(openAlexUrl),
    fetchJsonWithTimeout(crossrefUrl),
    fetchJsonWithTimeout(doajUrl),
  ]);

  const sources: ExternalSourceStatus[] = [];
  const merged: Partial<IdentifierLookupResult> = {
    kind: 'issn',
    identifier: issn,
    issn: [issn],
    type: 'journal',
    matchedBy: [],
  };

  // OpenAlex Sources
  if (oaRes.ok && oaRes.data?.display_name) {
    const s = oaRes.data;
    merged.matchedBy!.push('OpenAlex Sources');
    merged.title = s.display_name;
    merged.publisher = s.host_organization_name || undefined;
    merged.country = s.country_code || undefined;
    merged.isOpenAccess = Boolean(s.is_oa);
    merged.worksCount = typeof s.works_count === 'number' ? s.works_count : undefined;
    merged.citedByCount = typeof s.cited_by_count === 'number' ? s.cited_by_count : undefined;
    merged.issn = mergeStrings(merged.issn, Array.isArray(s.issn) ? s.issn : undefined);
    const oaTopics = Array.isArray(s.topics) ? s.topics.map((t: any) => t?.display_name).filter(Boolean).slice(0, 8) : [];
    merged.subjects = mergeStrings(merged.subjects, oaTopics);
    merged.landingUrl = safeUrl(s.homepage_url || s.id);
    sources.push({
      id: 'openalex-sources',
      label: 'OpenAlex Sources',
      url: safeUrl(s.id) || `https://openalex.org/sources/issn:${encodeURIComponent(issn)}`,
      status: 'found',
      count: 1,
      latencyMs: oaRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'openalex-sources',
      label: 'OpenAlex Sources',
      url: `https://api.openalex.org/sources/issn:${encodeURIComponent(issn)}`,
      status: oaRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: oaRes.latencyMs,
      error: oaRes.error,
    });
  }

  // Crossref Journals
  const crMsg = crRes.ok ? crRes.data?.message : null;
  if (crMsg?.title) {
    merged.matchedBy!.push('Crossref Journals');
    if (!merged.title) merged.title = crMsg.title;
    if (!merged.publisher && crMsg.publisher) merged.publisher = crMsg.publisher;
    merged.issn = mergeStrings(merged.issn, Array.isArray(crMsg.ISSN) ? crMsg.ISSN : undefined);
    if (!merged.worksCount && typeof crMsg.counts?.['total-dois'] === 'number') {
      merged.worksCount = crMsg.counts['total-dois'];
    }
    const crSubjects = Array.isArray(crMsg.subjects) ? crMsg.subjects.map((s: any) => s?.name).filter(Boolean).slice(0, 8) : [];
    merged.subjects = mergeStrings(merged.subjects, crSubjects);
    sources.push({
      id: 'crossref-journals',
      label: 'Crossref Journals',
      url: `https://api.crossref.org/journals/${encodeURIComponent(issn)}`,
      status: 'found',
      count: 1,
      latencyMs: crRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'crossref-journals',
      label: 'Crossref Journals',
      url: `https://api.crossref.org/journals/${encodeURIComponent(issn)}`,
      status: crRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: crRes.latencyMs,
      error: crRes.error,
    });
  }

  // DOAJ
  const doajItem = doajRes.ok && Array.isArray(doajRes.data?.results) ? doajRes.data.results[0] : null;
  const doajBib = doajItem?.bibjson;
  if (doajBib?.title) {
    merged.matchedBy!.push('DOAJ');
    if (!merged.title) merged.title = doajBib.title;
    if (!merged.publisher && doajBib.publisher?.name) merged.publisher = doajBib.publisher.name;
    if (!merged.country && doajBib.publisher?.country) merged.country = doajBib.publisher.country;
    merged.isOpenAccess = true;
    const doajLangs = Array.isArray(doajBib.language) ? doajBib.language.join(', ') : undefined;
    if (!merged.language && doajLangs) merged.language = doajLangs;
    const doajSubjects = Array.isArray(doajBib.subject) ? doajBib.subject.map((s: any) => s?.term).filter(Boolean).slice(0, 8) : [];
    merged.subjects = mergeStrings(merged.subjects, doajSubjects);
    const homeLink = Array.isArray(doajBib.link) ? doajBib.link.find((l: any) => l?.type === 'homepage')?.url : undefined;
    if (!merged.landingUrl) merged.landingUrl = safeUrl(homeLink);
    sources.push({
      id: 'doaj',
      label: 'DOAJ (Acesso Aberto)',
      url: `https://doaj.org/toc/${encodeURIComponent(issn)}`,
      status: 'found',
      count: doajRes.data.results.length,
      latencyMs: doajRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'doaj',
      label: 'DOAJ (Acesso Aberto)',
      url: `https://doaj.org/toc/${encodeURIComponent(issn)}`,
      status: doajRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: doajRes.latencyMs,
      error: doajRes.error,
    });
  }

  const externalLinks: ExternalLinkItem[] = [
    { label: 'Portal ISSN', url: `https://portal.issn.org/resource/ISSN/${encodeURIComponent(issn)}`, description: 'Registro internacional oficial ISSN' },
    { label: 'OpenAlex', url: `https://openalex.org/sources/issn:${encodeURIComponent(issn)}`, description: 'Métricas e artigos indexados' },
    { label: 'DOAJ', url: `https://doaj.org/toc/${encodeURIComponent(issn)}`, description: 'Diretório de periódicos abertos' },
    { label: 'SciELO Busca', url: `https://search.scielo.org/?q=${encodeURIComponent(issn)}`, description: 'Verificar presença na SciELO' },
  ];

  return {
    primaryResult: merged.title ? (merged as IdentifierLookupResult) : null,
    secondaryResults: [],
    sources,
    externalLinks,
  };
}

// ---------------------------------------------------------------------------
// DOI Lookup (Crossref + OpenAlex + DataCite + Europe PMC)
// ---------------------------------------------------------------------------
async function lookupDoi(parsed: ParsedIdentifier): Promise<{
  primaryResult: IdentifierLookupResult | null;
  secondaryResults: IdentifierLookupResult[];
  sources: ExternalSourceStatus[];
  externalLinks: ExternalLinkItem[];
}> {
  const doi = parsed.normalized;
  const crossrefUrl = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
  const openAlexUrl = `https://api.openalex.org/works/${encodeURIComponent(`https://doi.org/${doi}`)}`;
  const dataciteUrl = `https://api.datacite.org/dois/${encodeURIComponent(doi)}`;
  const epmcUrl = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(`DOI:"${doi}"`)}&format=json&resultType=core&pageSize=1`;

  const [crRes, oaRes, dcRes, epmcRes] = await Promise.all([
    fetchJsonWithTimeout(crossrefUrl),
    fetchJsonWithTimeout(openAlexUrl),
    fetchJsonWithTimeout(dataciteUrl),
    fetchJsonWithTimeout(epmcUrl),
  ]);

  const sources: ExternalSourceStatus[] = [];
  const merged: Partial<IdentifierLookupResult> = {
    kind: 'doi',
    identifier: doi,
    doi,
    type: 'article',
    matchedBy: [],
  };

  // Crossref
  const cr = crRes.ok ? crRes.data?.message : null;
  if (cr && Array.isArray(cr.title) && cr.title[0]) {
    merged.matchedBy!.push('Crossref');
    merged.title = stripTagsAndTrim(cr.title[0], 500) || cr.title[0];
    if (Array.isArray(cr.subtitle) && cr.subtitle[0]) {
      merged.subtitle = stripTagsAndTrim(cr.subtitle[0], 300);
    }
    const crAuthors = Array.isArray(cr.author)
      ? cr.author.map((a: any) => [a?.given, a?.family].filter(Boolean).join(' ') || a?.name).filter(Boolean)
      : [];
    merged.authors = mergeStrings(merged.authors, crAuthors);
    merged.venue = Array.isArray(cr['container-title']) ? cr['container-title'][0] : undefined;
    merged.publisher = cr.publisher || undefined;
    const yearParts =
      cr['published-print']?.['date-parts']?.[0] ||
      cr['published-online']?.['date-parts']?.[0] ||
      cr.issued?.['date-parts']?.[0];
    if (Array.isArray(yearParts) && yearParts[0]) merged.year = yearParts[0];
    merged.volume = cr.volume || undefined;
    merged.issue = cr.issue || undefined;
    merged.pages = cr.page || undefined;
    merged.issn = mergeStrings(merged.issn, Array.isArray(cr.ISSN) ? cr.ISSN : undefined);
    merged.citedByCount = typeof cr['is-referenced-by-count'] === 'number' ? cr['is-referenced-by-count'] : undefined;
    merged.abstract = stripTagsAndTrim(cr.abstract);
    merged.landingUrl = safeUrl(cr.URL || `https://doi.org/${doi}`);
    if (Array.isArray(cr.link)) {
      const pdfLink = cr.link.find((l: any) => /pdf/i.test(l?.['content-type'] || ''));
      if (pdfLink?.URL) merged.pdfUrl = safeUrl(pdfLink.URL);
    }
    sources.push({
      id: 'crossref',
      label: 'Crossref',
      url: `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
      status: 'found',
      count: 1,
      latencyMs: crRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'crossref',
      label: 'Crossref',
      url: `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
      status: crRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: crRes.latencyMs,
      error: crRes.error,
    });
  }

  // OpenAlex
  const oa = oaRes.ok ? oaRes.data : null;
  if (oa && oa.title) {
    merged.matchedBy!.push('OpenAlex');
    if (!merged.title) merged.title = oa.title;
    const oaAuthors = Array.isArray(oa.authorships)
      ? oa.authorships.map((a: any) => a?.author?.display_name).filter(Boolean)
      : [];
    merged.authors = mergeStrings(merged.authors, oaAuthors);
    if (!merged.venue && oa.primary_location?.source?.display_name) {
      merged.venue = oa.primary_location.source.display_name;
    }
    if (!merged.year && oa.publication_year) merged.year = oa.publication_year;
    if (!merged.volume && oa.biblio?.volume) merged.volume = oa.biblio.volume;
    if (!merged.issue && oa.biblio?.issue) merged.issue = oa.biblio.issue;
    if (!merged.pages && oa.biblio?.first_page) {
      merged.pages = oa.biblio.last_page
        ? `${oa.biblio.first_page}-${oa.biblio.last_page}`
        : oa.biblio.first_page;
    }
    if (typeof oa.cited_by_count === 'number') {
      merged.citedByCount = Math.max(merged.citedByCount || 0, oa.cited_by_count);
    }
    merged.isOpenAccess = Boolean(oa.open_access?.is_oa);
    if (!merged.pdfUrl) merged.pdfUrl = safeUrl(oa.open_access?.oa_url || oa.best_oa_location?.pdf_url);
    if (!merged.landingUrl) merged.landingUrl = safeUrl(oa.primary_location?.landing_page_url || oa.doi);
    if (!merged.abstract) merged.abstract = reconstructOpenAlexAbstract(oa.abstract_inverted_index);
    const oaTopics = Array.isArray(oa.topics) ? oa.topics.map((t: any) => t?.display_name).filter(Boolean).slice(0, 8) : [];
    merged.subjects = mergeStrings(merged.subjects, oaTopics);
    sources.push({
      id: 'openalex',
      label: 'OpenAlex',
      url: safeUrl(oa.id) || `https://openalex.org/works/https://doi.org/${encodeURIComponent(doi)}`,
      status: 'found',
      count: 1,
      latencyMs: oaRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'openalex',
      label: 'OpenAlex',
      url: `https://openalex.org/works/https://doi.org/${encodeURIComponent(doi)}`,
      status: oaRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: oaRes.latencyMs,
      error: oaRes.error,
    });
  }

  // DataCite (datasets / software / preprints)
  const dcAttr = dcRes.ok ? dcRes.data?.data?.attributes : null;
  if (dcAttr && Array.isArray(dcAttr.titles) && dcAttr.titles[0]?.title) {
    merged.matchedBy!.push('DataCite');
    if (!merged.title) merged.title = dcAttr.titles[0].title;
    if (!merged.publisher && dcAttr.publisher) merged.publisher = dcAttr.publisher;
    if (!merged.year && dcAttr.publicationYear) merged.year = dcAttr.publicationYear;
    const dcAuthors = Array.isArray(dcAttr.creators)
      ? dcAttr.creators.map((c: any) => c?.name || [c?.givenName, c?.familyName].filter(Boolean).join(' ')).filter(Boolean)
      : [];
    merged.authors = mergeStrings(merged.authors, dcAuthors);
    if (!merged.abstract && Array.isArray(dcAttr.descriptions) && dcAttr.descriptions[0]?.description) {
      merged.abstract = stripTagsAndTrim(dcAttr.descriptions[0].description);
    }
    if (!merged.landingUrl) merged.landingUrl = safeUrl(dcAttr.url);
    sources.push({
      id: 'datacite',
      label: 'DataCite',
      url: `https://commons.datacite.org/doi.org/${encodeURIComponent(doi)}`,
      status: 'found',
      count: 1,
      latencyMs: dcRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'datacite',
      label: 'DataCite',
      url: `https://commons.datacite.org/doi.org/${encodeURIComponent(doi)}`,
      status: dcRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: dcRes.latencyMs,
      error: dcRes.error,
    });
  }

  // Europe PMC
  const epmcHit = epmcRes.ok ? epmcRes.data?.resultList?.result?.[0] : null;
  if (epmcHit?.title) {
    merged.matchedBy!.push('Europe PMC');
    if (!merged.title) merged.title = stripTagsAndTrim(epmcHit.title, 500) || epmcHit.title;
    if (!merged.abstract && epmcHit.abstractText) merged.abstract = stripTagsAndTrim(epmcHit.abstractText);
    if (!merged.venue && epmcHit.journalTitle) merged.venue = epmcHit.journalTitle;
    if (!merged.year && epmcHit.pubYear) merged.year = Number(epmcHit.pubYear);
    if (epmcHit.isOpenAccess === 'Y') merged.isOpenAccess = true;
    sources.push({
      id: 'europepmc',
      label: 'Europe PMC',
      url: `https://europepmc.org/search?query=DOI:${encodeURIComponent(doi)}`,
      status: 'found',
      count: 1,
      latencyMs: epmcRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'europepmc',
      label: 'Europe PMC',
      url: `https://europepmc.org/search?query=DOI:${encodeURIComponent(doi)}`,
      status: epmcRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: epmcRes.latencyMs,
      error: epmcRes.error,
    });
  }

  const externalLinks: ExternalLinkItem[] = [
    { label: 'DOI.org', url: `https://doi.org/${encodeURIComponent(doi).replace(/%2F/gi, '/')}`, description: 'Resolvedor oficial DOI' },
    { label: 'Semantic Scholar', url: `https://api.semanticscholar.org/DOI:${encodeURIComponent(doi)}`, description: 'Grafo de citações' },
    { label: 'OpenAlex', url: `https://openalex.org/works/https://doi.org/${encodeURIComponent(doi)}`, description: 'Metadados abertos e impacto' },
    { label: 'Google Acadêmico', url: `https://scholar.google.com/scholar?q=${encodeURIComponent(doi)}`, description: 'Buscar citações relacionadas' },
  ];

  return {
    primaryResult: merged.title ? (merged as IdentifierLookupResult) : null,
    secondaryResults: [],
    sources,
    externalLinks,
  };
}

// ---------------------------------------------------------------------------
// CID Lookup: PubChem Compound ID
// ---------------------------------------------------------------------------
async function lookupPubChemCid(parsed: ParsedIdentifier): Promise<{
  primaryResult: IdentifierLookupResult | null;
  secondaryResults: IdentifierLookupResult[];
  sources: ExternalSourceStatus[];
  externalLinks: ExternalLinkItem[];
}> {
  const cid = parsed.normalized;
  const propsUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${encodeURIComponent(cid)}/property/Title,MolecularFormula,MolecularWeight,IUPACName,CanonicalSMILES,InChIKey/JSON`;
  const descUrl = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${encodeURIComponent(cid)}/description/JSON`;

  const [propsRes, descRes] = await Promise.all([
    fetchJsonWithTimeout(propsUrl),
    fetchJsonWithTimeout(descUrl),
  ]);

  const sources: ExternalSourceStatus[] = [];
  const prop = propsRes.ok ? propsRes.data?.PropertyTable?.Properties?.[0] : null;
  let primaryResult: IdentifierLookupResult | null = null;

  if (prop) {
    const infoList: any[] = descRes.ok && Array.isArray(descRes.data?.InformationList?.Information)
      ? descRes.data.InformationList.Information
      : [];
    const descEntry = infoList.find((it) => typeof it?.Description === 'string' && it.Description.trim().length > 20);
    const title = prop.Title || prop.IUPACName || `PubChem CID ${cid}`;
    primaryResult = {
      kind: 'cid-pubchem',
      identifier: `CID ${cid}`,
      cid,
      title,
      iupacName: prop.IUPACName || undefined,
      molecularFormula: prop.MolecularFormula || undefined,
      molecularWeight: prop.MolecularWeight ? `${prop.MolecularWeight} g/mol` : undefined,
      canonicalSmiles: prop.CanonicalSMILES || undefined,
      inChIKey: prop.InChIKey || undefined,
      abstract: stripTagsAndTrim(descEntry?.Description),
      publisher: 'NCBI PubChem (NIH)',
      coverUrl: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${encodeURIComponent(cid)}/PNG?image_size=320x320`,
      landingUrl: `https://pubchem.ncbi.nlm.nih.gov/compound/${encodeURIComponent(cid)}`,
      matchedBy: ['NCBI PubChem'],
      type: 'compound',
    };
    sources.push({
      id: 'pubchem',
      label: 'NCBI PubChem',
      url: `https://pubchem.ncbi.nlm.nih.gov/compound/${encodeURIComponent(cid)}`,
      status: 'found',
      count: 1,
      latencyMs: propsRes.latencyMs,
    });
  } else {
    sources.push({
      id: 'pubchem',
      label: 'NCBI PubChem',
      url: `https://pubchem.ncbi.nlm.nih.gov/compound/${encodeURIComponent(cid)}`,
      status: propsRes.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: propsRes.latencyMs,
      error: propsRes.error,
    });
  }

  const externalLinks: ExternalLinkItem[] = [
    { label: 'PubChem', url: `https://pubchem.ncbi.nlm.nih.gov/compound/${encodeURIComponent(cid)}`, description: 'Ficha química completa (NIH)' },
    { label: 'Europe PMC', url: `https://europepmc.org/search?query=${encodeURIComponent(`"CID ${cid}"`)}`, description: 'Artigos mencionando este CID' },
    { label: 'ChEMBL', url: `https://www.ebi.ac.uk/chembl/g/#search_results/all/query=${encodeURIComponent(primaryResult?.inChIKey || primaryResult?.title || cid)}`, description: 'Bioatividade e farmacologia' },
  ];

  return { primaryResult, secondaryResults: [], sources, externalLinks };
}

// ---------------------------------------------------------------------------
// CID Lookup: CID-10 / ICD-10 (NLM ClinicalTables)
// ---------------------------------------------------------------------------
async function lookupIcd10Cid(parsed: ParsedIdentifier): Promise<{
  primaryResult: IdentifierLookupResult | null;
  secondaryResults: IdentifierLookupResult[];
  sources: ExternalSourceStatus[];
  externalLinks: ExternalLinkItem[];
}> {
  const code = parsed.normalized;
  const nlmUrl = `https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(code)}&maxList=8`;
  const res = await fetchJsonWithTimeout(nlmUrl);

  const sources: ExternalSourceStatus[] = [];
  const rows: any[] = res.ok && Array.isArray(res.data?.[3]) ? res.data[3] : [];
  const matches: Icd10MatchItem[] = rows
    .filter((r) => Array.isArray(r) && typeof r[0] === 'string' && typeof r[1] === 'string')
    .map((r) => ({ code: String(r[0]), name: String(r[1]) }));

  const exact = matches.find((m) => m.code.toUpperCase() === code.toUpperCase()) || matches[0];
  let primaryResult: IdentifierLookupResult | null = null;

  if (exact) {
    primaryResult = {
      kind: 'cid-icd10',
      identifier: exact.code,
      cid: exact.code,
      title: `${exact.code} — ${exact.name}`,
      publisher: 'NLM / OMS (ICD-10-CM)',
      abstract: 'Classificação Estatística Internacional de Doenças e Problemas Relacionados à Saúde (ICD-10-CM / CID-10).',
      icdMatches: matches,
      landingUrl: `https://icd.who.int/browse10/2019/en#/${encodeURIComponent(code.split('.')[0])}`,
      matchedBy: ['NLM ClinicalTables (ICD-10-CM)'],
      type: 'disease',
    };
    sources.push({
      id: 'nlm-icd10',
      label: 'NLM ClinicalTables (ICD-10-CM)',
      url: `https://icd.who.int/browse10/2019/en#/${encodeURIComponent(code.split('.')[0])}`,
      status: 'found',
      count: matches.length,
      latencyMs: res.latencyMs,
    });
  } else {
    sources.push({
      id: 'nlm-icd10',
      label: 'NLM ClinicalTables (ICD-10-CM)',
      url: `https://icd.who.int/browse10/2019/en#/${encodeURIComponent(code.split('.')[0])}`,
      status: res.error ? 'error' : 'not_found',
      count: 0,
      latencyMs: res.latencyMs,
      error: res.error,
    });
  }

  const externalLinks: ExternalLinkItem[] = [
    { label: 'OMS ICD-10', url: `https://icd.who.int/browse10/2019/en#/${encodeURIComponent(code.split('.')[0])}`, description: 'Navegador oficial da OMS' },
    { label: 'OMS ICD-11', url: `https://icd.who.int/browse/2024-01/mms/en#search=${encodeURIComponent(code)}`, description: 'Correspondência na CID-11' },
    { label: 'PubMed', url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(exact?.name || code)}`, description: 'Artigos clínicos no PubMed' },
  ];

  return { primaryResult, secondaryResults: [], sources, externalLinks };
}

// ---------------------------------------------------------------------------
// CID Lookup: IPFS Content Identifier
// ---------------------------------------------------------------------------
async function lookupIpfsCid(parsed: ParsedIdentifier): Promise<{
  primaryResult: IdentifierLookupResult | null;
  secondaryResults: IdentifierLookupResult[];
  sources: ExternalSourceStatus[];
  externalLinks: ExternalLinkItem[];
}> {
  const cid = parsed.normalized;
  const version = cid.startsWith('Qm') ? 'CIDv0 (Base58btc · SHA-256)' : 'CIDv1 (Multibase / Multihash)';
  const primaryResult: IdentifierLookupResult = {
    kind: 'cid-ipfs',
    identifier: cid,
    cid,
    title: `Conteúdo IPFS (${cid.slice(0, 12)}…${cid.slice(-6)})`,
    ipfsVersion: version,
    publisher: 'IPFS (InterPlanetary File System)',
    abstract:
      'Identificador endereçado por conteúdo (IPFS). Para segurança, a WikiWorldWeb não baixa arquivos arbitrários automaticamente; utilize um gateway público abaixo para inspecionar.',
    landingUrl: `https://ipfs.io/ipfs/${encodeURIComponent(cid)}`,
    matchedBy: ['Validador IPFS Multihash'],
    type: 'content',
  };

  return {
    primaryResult,
    secondaryResults: [],
    sources: [
      {
        id: 'ipfs-format',
        label: 'Validador IPFS CID',
        url: `https://cid.ipfs.tech/#${encodeURIComponent(cid)}`,
        status: 'found',
        count: 1,
        latencyMs: 1,
      },
    ],
    externalLinks: [
      { label: 'CID Inspector', url: `https://cid.ipfs.tech/#${encodeURIComponent(cid)}`, description: 'Decodificar estrutura do CID' },
      { label: 'Gateway ipfs.io', url: `https://ipfs.io/ipfs/${encodeURIComponent(cid)}`, description: 'Abrir via gateway público' },
      { label: 'Gateway dweb.link', url: `https://dweb.link/ipfs/${encodeURIComponent(cid)}`, description: 'Gateway com isolamento por subdomínio' },
    ],
  };
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------
export async function lookupExternalIdentifier(
  rawQuery: string,
  mode: IdentifierMode = 'auto'
): Promise<{ status: number; body: IdentifierLookupResponse | { error: string } }> {
  if (typeof rawQuery !== 'string' || !rawQuery.trim()) {
    return {
      status: 400,
      body: { error: 'Informe um identificador ISBN, ISSN, DOI ou CID válido.' },
    };
  }
  if (rawQuery.trim().length > 256) {
    return {
      status: 400,
      body: { error: 'Identificador excede o tamanho máximo permitido (256 caracteres).' },
    };
  }

  const parsed = parseIdentifier(rawQuery, mode);
  if (!parsed) {
    return {
      status: 400,
      body: {
        error:
          'Formato não reconhecido. Exemplos: ISBN (978-0-13-468599-1), ISSN (0028-0836), DOI (10.1038/nature12373), CID PubChem (2244), CID-10 (E11) ou CID IPFS.',
      },
    };
  }

  let result: {
    primaryResult: IdentifierLookupResult | null;
    secondaryResults: IdentifierLookupResult[];
    sources: ExternalSourceStatus[];
    externalLinks: ExternalLinkItem[];
  };

  switch (parsed.kind) {
    case 'isbn':
      result = await lookupIsbn(parsed);
      break;
    case 'issn':
      result = await lookupIssn(parsed);
      break;
    case 'doi':
      result = await lookupDoi(parsed);
      break;
    case 'cid-pubchem':
      result = await lookupPubChemCid(parsed);
      break;
    case 'cid-icd10':
      result = await lookupIcd10Cid(parsed);
      break;
    case 'cid-ipfs':
      result = await lookupIpfsCid(parsed);
      break;
  }

  return {
    status: 200,
    body: {
      query: rawQuery.trim(),
      kind: parsed.kind,
      label: parsed.label,
      normalized: parsed.normalized,
      isbn10: parsed.isbn10,
      isbn13: parsed.isbn13,
      isChecksumValid: parsed.isChecksumValid,
      found: Boolean(result.primaryResult),
      primaryResult: result.primaryResult,
      secondaryResults: result.secondaryResults,
      sources: result.sources,
      externalLinks: result.externalLinks.filter((l) => Boolean(safeUrl(l.url))),
      searchedAt: new Date().toISOString(),
    },
  };
}

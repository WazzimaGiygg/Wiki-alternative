import type { Express, Request, Response } from 'express';
import { WAZZIMA_SOURCES_BY_ID } from '../../data/wazzimaAcademicSources';
import { academicFetchRateLimit, academicProxyRateLimit } from '../auth';
import {
  decodeHtmlEntitiesBasic,
  readResponseTextWithLimit,
  safePublicFetch,
} from '../httpSecurity';

export function registerAcademicRoutes(app: Express): void {
// =============================================================
// 7. Rotas Update WZ6.09 — Google Acadêmico, Detecção citation_* & arXiv
// Portado da Biblioteca Científica WazzimaGiygg Acadêmico
// =============================================================
interface AcademicDetectedMetaItem {
  title: string;
  description: string;
  authors: string[];
  journal?: string;
  doi?: string;
  pdfUrl?: string;
  originalUrl: string;
  year?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  language?: string;
  keywords?: string[];
  citedByCount?: number;
  sourceKind: string;
}

async function fetchPublicAcademicHtml(
  initialUrl: string
): Promise<{ finalUrl: string; html: string; status: number }> {
  const { finalUrl, response } = await safePublicFetch(initialUrl, {
    maxRedirects: 3,
    timeoutMs: 8500,
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; WikiWorldWeb-Academico/6.09)',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
    },
  });

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType && !contentType.includes('html') && !contentType.includes('xml') && !contentType.includes('text')) {
    return { finalUrl, html: '', status: response.status };
  }

  const html = await readResponseTextWithLimit(response, 1_200_000);
  return { finalUrl, html, status: response.status };
}

function stripAcademicTags(html: string): string {
  return decodeHtmlEntitiesBasic(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function extractAcademicMetaTags(html: string): Map<string, string[]> {
  const map = new Map<string, string[]>();
  const metaRegex = /<meta\s+([^>]{1,600})>/gi;
  let match: RegExpExecArray | null;
  while ((match = metaRegex.exec(html)) !== null) {
    const attrs = match[1];
    const nameMatch = /(?:name|property)\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const contentMatch = /content\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const rawKey = (nameMatch?.[1] || nameMatch?.[2] || '').trim().toLowerCase();
    const rawVal = decodeHtmlEntitiesBasic(contentMatch?.[1] || contentMatch?.[2] || '').trim();
    if (rawKey && rawVal) {
      const list = map.get(rawKey) || [];
      list.push(rawVal);
      map.set(rawKey, list);
    }
  }
  return map;
}

function parseScholarProfileRowsHtml(html: string, baseUrl: string): AcademicDetectedMetaItem[] {
  const items: AcademicDetectedMetaItem[] = [];
  const rowRegex = /<tr[^>]*class="[^"]*gsc_a_tr[^"]*"[^>]*>([\s\S]*?)<\/tr>/gi;
  let match: RegExpExecArray | null;
  while ((match = rowRegex.exec(html)) !== null && items.length < 30) {
    const rowHtml = match[1];
    const titleLinkMatch =
      /<a[^>]*href="([^"]*)"[^>]*class="[^"]*gsc_a_at[^"]*"[^>]*>([\s\S]*?)<\/a>/i.exec(rowHtml) ||
      /<a[^>]*class="[^"]*gsc_a_at[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i.exec(rowHtml);
    if (!titleLinkMatch) continue;
    const href = decodeHtmlEntitiesBasic(titleLinkMatch[1]);
    const title = stripAcademicTags(titleLinkMatch[2]);
    if (!title) continue;

    const grayMatches = Array.from(
      rowHtml.matchAll(/<div[^>]*class="[^"]*gs_gray[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)
    );
    const authorsRaw = grayMatches[0] ? stripAcademicTags(grayMatches[0][1]) : '';
    const journalRaw = grayMatches[1] ? stripAcademicTags(grayMatches[1][1]) : '';
    const authors = authorsRaw ? authorsRaw.split(',').map((a) => a.trim()).filter(Boolean) : [];
    const citesMatch = /<a[^>]*class="[^"]*gsc_a_ac[^"]*"[^>]*>(\d+)<\/a>/i.exec(rowHtml);
    const yearMatch = /<span[^>]*class="[^"]*gsc_a_h[^"]*"[^>]*>(\d{4})<\/span>/i.exec(rowHtml);

    let fullLink = baseUrl;
    try {
      fullLink = new URL(href, baseUrl).toString();
    } catch {
      fullLink = baseUrl;
    }

    items.push({
      title,
      description: journalRaw
        ? `Publicação listada no perfil do Google Acadêmico (${journalRaw}).`
        : 'Artigo detectado em perfil do Google Acadêmico.',
      authors,
      journal: journalRaw || 'Google Acadêmico',
      originalUrl: fullLink,
      year: yearMatch?.[1],
      citedByCount: citesMatch ? Number(citesMatch[1]) : undefined,
      sourceKind: 'Google Acadêmico (Perfil)',
    });
  }
  return items;
}

function parseScholarSearchCardsHtml(html: string, baseUrl: string): AcademicDetectedMetaItem[] {
  const items: AcademicDetectedMetaItem[] = [];
  const cardRegex =
    /<div[^>]*class="[^"]*gs_r\b[^"]*gs_or\b[^"]*"[^>]*>([\s\S]*?)(?=<div[^>]*class="[^"]*gs_r\b[^"]*gs_or\b|<div[^>]*id="gs_res_ccl_bot"|<\/body>)/gi;
  let match: RegExpExecArray | null;
  while ((match = cardRegex.exec(html)) !== null && items.length < 20) {
    const outerBlock = match[1];
    const titleMatch = /<h3[^>]*class="[^"]*gs_rt[^"]*"[^>]*>([\s\S]*?)<\/h3>/i.exec(outerBlock);
    if (!titleMatch) continue;
    const hrefMatch = /href="([^"]+)"/i.exec(titleMatch[1]);
    const title = stripAcademicTags(titleMatch[1]).replace(/^\[(?:PDF|HTML|BOOK|LIVRO|CITATION|CITAÇÃO)\]\s*/i, '');
    if (!title) continue;

    const authorMetaMatch = /<div[^>]*class="[^"]*gs_a[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(outerBlock);
    const snippetMatch = /<div[^>]*class="[^"]*gs_rs[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(outerBlock);
    const pdfHrefMatch = /<div[^>]*class="[^"]*gs_or_ggsm[^"]*"[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"/i.exec(outerBlock);
    const citedByMatch = /(?:Citado por|Cited by)\s+(\d+)/i.exec(stripAcademicTags(outerBlock));

    const metaText = authorMetaMatch ? stripAcademicTags(authorMetaMatch[1]) : '';
    const segments = metaText.split(' - ');
    const authors = (segments[0] || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && s !== '...' && s !== '…');
    const yearMatch = /\b(18\d{2}|19\d{2}|20\d{2})\b/.exec(metaText);

    let fullUrl = baseUrl;
    if (hrefMatch?.[1]) {
      try {
        fullUrl = new URL(decodeHtmlEntitiesBasic(hrefMatch[1]), baseUrl).toString();
      } catch {
        fullUrl = baseUrl;
      }
    }

    let pdfUrl: string | undefined;
    if (pdfHrefMatch?.[1]) {
      try {
        pdfUrl = new URL(decodeHtmlEntitiesBasic(pdfHrefMatch[1]), baseUrl).toString();
      } catch {
        pdfUrl = undefined;
      }
    }

    items.push({
      title,
      description: snippetMatch ? stripAcademicTags(snippetMatch[1]) : '',
      authors,
      journal: segments[1]?.trim() || 'Google Acadêmico',
      originalUrl: fullUrl,
      pdfUrl,
      year: yearMatch?.[1],
      citedByCount: citedByMatch ? Number(citedByMatch[1]) : undefined,
      sourceKind: 'Google Acadêmico',
    });
  }
  return items;
}

function buildAcademicMetaItem(
  meta: Map<string, string[]>,
  html: string,
  finalUrl: string
): AcademicDetectedMetaItem | null {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const rawTitle =
    meta.get('citation_title')?.[0] ||
    meta.get('dc.title')?.[0] ||
    meta.get('og:title')?.[0] ||
    (titleMatch ? stripAcademicTags(titleMatch[1]) : '');
  const title = rawTitle.trim();
  if (!title || /sorry|captcha|robot|just a moment/i.test(title)) return null;

  const authors = [
    ...(meta.get('citation_author') || []),
    ...(meta.get('dc.creator') || []),
    ...(meta.get('author') || []),
  ]
    .map((a) => a.trim())
    .filter((a, idx, arr) => Boolean(a) && arr.indexOf(a) === idx);

  const description =
    meta.get('citation_abstract')?.[0] ||
    meta.get('dc.description')?.[0] ||
    meta.get('description')?.[0] ||
    meta.get('og:description')?.[0] ||
    '';

  const rawDate =
    meta.get('citation_publication_date')?.[0] ||
    meta.get('citation_date')?.[0] ||
    meta.get('dc.date')?.[0] ||
    '';
  const yearMatch = /\b(19\d{2}|20\d{2})\b/.exec(rawDate);

  const rawDoi =
    meta.get('citation_doi')?.[0] ||
    meta.get('dc.identifier')?.find((v) => /10\.\d{4,9}\//.test(v)) ||
    '';
  const doiMatch = /(10\.\d{4,9}\/[^\s"<>]+)/i.exec(rawDoi || html.slice(0, 40000));
  const firstPage = meta.get('citation_firstpage')?.[0];
  const lastPage = meta.get('citation_lastpage')?.[0];
  const pages = firstPage && lastPage ? `${firstPage}-${lastPage}` : firstPage || undefined;
  const keywordsRaw = (meta.get('citation_keywords') || meta.get('keywords') || []).join(',');
  const keywords = keywordsRaw.split(/[;,]/).map((k) => k.trim()).filter(Boolean).slice(0, 8);
  const hasCitationTags = Boolean(meta.get('citation_title')?.[0] || meta.get('dc.title')?.[0]);

  return {
    title,
    description,
    authors,
    journal:
      meta.get('citation_journal_title')?.[0] ||
      meta.get('citation_conference_title')?.[0] ||
      meta.get('dc.publisher')?.[0] ||
      meta.get('og:site_name')?.[0],
    doi: doiMatch?.[1]?.replace(/[.,;)\]]+$/, ''),
    pdfUrl: meta.get('citation_pdf_url')?.[0],
    originalUrl: finalUrl,
    year: yearMatch?.[1],
    volume: meta.get('citation_volume')?.[0],
    issue: meta.get('citation_issue')?.[0],
    pages,
    language: meta.get('citation_language')?.[0] || meta.get('dc.language')?.[0],
    keywords,
    sourceKind: hasCitationTags
      ? 'Google Acadêmico (Metadados citation_*)'
      : 'Página Científica Detectada',
  };
}

app.post('/api/academic/scholar/detect-url', academicFetchRateLimit, async (req: Request, res: Response) => {
  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  if (!rawUrl || rawUrl.length > 2048) {
    return res.status(400).json({ error: 'URL inválida para detecção.' });
  }

  let parsedInput: URL;
  try {
    parsedInput = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: 'Formato de URL inválido.' });
  }

  const isScholarHost = /(^|\.)scholar\.google\./i.test(parsedInput.hostname);
  const extractedParams = {
    query:
      parsedInput.searchParams.get('q') ||
      parsedInput.searchParams.get('as_q') ||
      parsedInput.searchParams.get('as_epq') ||
      '',
    author: parsedInput.searchParams.get('as_sauthors') || '',
    yearStart: parsedInput.searchParams.get('as_ylo') || '',
    yearEnd: parsedInput.searchParams.get('as_yhi') || '',
  };

  try {
    const { finalUrl, html, status } = await fetchPublicAcademicHtml(rawUrl);
    const blockedByCaptcha =
      status === 429 ||
      status === 403 ||
      /sorry\/index|not a robot|gs_captcha_ccl|recaptcha/i.test(html);

    if (!html || blockedByCaptcha) {
      return res.json({
        finalUrl,
        isScholarHost,
        blockedByCaptcha: true,
        extractedParams,
        items: [],
      });
    }

    const items: AcademicDetectedMetaItem[] = [];
    if (isScholarHost) {
      if (parsedInput.pathname.includes('/citations')) {
        items.push(...parseScholarProfileRowsHtml(html, finalUrl));
      }
      if (items.length === 0) {
        items.push(...parseScholarSearchCardsHtml(html, finalUrl));
      }
    }

    if (items.length === 0) {
      const meta = extractAcademicMetaTags(html);
      const single = buildAcademicMetaItem(meta, html, finalUrl);
      if (single) items.push(single);
    }

    return res.json({
      finalUrl,
      isScholarHost,
      blockedByCaptcha: false,
      extractedParams,
      items,
    });
  } catch (err: any) {
    return res.status(422).json({
      error: err?.message || 'Falha ao consultar URL informada.',
      isScholarHost,
      extractedParams,
      items: [],
    });
  }
});

app.post('/api/academic/scholar/search', academicProxyRateLimit, async (req: Request, res: Response) => {
  const rawQuery = typeof req.body?.queryText === 'string' ? req.body.queryText.trim().slice(0, 300) : '';
  const scope =
    req.body?.scope === 'title' || req.body?.scope === 'author' || req.body?.scope === 'abstract'
      ? req.body.scope
      : 'all';
  const languageFilter =
    req.body?.languageFilter === 'pt-BR' ||
    req.body?.languageFilter === 'en-US' ||
    req.body?.languageFilter === 'es-ES'
      ? req.body.languageFilter
      : 'all';
  const yearStart = typeof req.body?.yearStart === 'string' && /^\d{4}$/.test(req.body.yearStart.trim()) ? req.body.yearStart.trim() : '';
  const yearEnd = typeof req.body?.yearEnd === 'string' && /^\d{4}$/.test(req.body.yearEnd.trim()) ? req.body.yearEnd.trim() : '';
  const sortBy = req.body?.sortBy === 'recent' ? 'recent' : 'relevance';
  const rawPage = Number(req.body?.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 20 ? rawPage : 1;

  const effectiveTerm = rawQuery || 'ciência pesquisa acadêmica';
  let scopedTerm = effectiveTerm;
  if (scope === 'title' && !/intitle:/i.test(scopedTerm)) {
    scopedTerm = `intitle:${scopedTerm}`;
  } else if (scope === 'author' && !/author:/i.test(scopedTerm)) {
    scopedTerm = `author:"${scopedTerm.replace(/"/g, '')}"`;
  }

  const scholarUrl = new URL('https://scholar.google.com/scholar');
  scholarUrl.searchParams.set('q', scopedTerm);
  scholarUrl.searchParams.set(
    'hl',
    languageFilter === 'en-US' ? 'en' : languageFilter === 'es-ES' ? 'es' : 'pt-BR'
  );
  if (yearStart) scholarUrl.searchParams.set('as_ylo', yearStart);
  if (yearEnd) scholarUrl.searchParams.set('as_yhi', yearEnd);
  if (sortBy === 'recent') scholarUrl.searchParams.set('scisbd', '1');
  if (page > 1) scholarUrl.searchParams.set('start', String((page - 1) * 10));

  try {
    const { html, status } = await fetchPublicAcademicHtml(scholarUrl.toString());
    const blockedByCaptcha =
      status === 429 ||
      status === 403 ||
      !html ||
      /sorry\/index|not a robot|gs_captcha_ccl|recaptcha/i.test(html);

    if (blockedByCaptcha) {
      return res.json({
        blockedByCaptcha: true,
        scholarSearchUrl: scholarUrl.toString(),
        items: [],
      });
    }

    const items = parseScholarSearchCardsHtml(html, scholarUrl.toString());
    return res.json({
      blockedByCaptcha: items.length === 0,
      scholarSearchUrl: scholarUrl.toString(),
      items,
    });
  } catch {
    return res.json({
      blockedByCaptcha: true,
      scholarSearchUrl: scholarUrl.toString(),
      items: [],
    });
  }
});

app.post('/api/academic/repos/arxiv', academicProxyRateLimit, async (req: Request, res: Response) => {
  const rawQuery = typeof req.body?.queryText === 'string' ? req.body.queryText.trim().slice(0, 240) : '';
  const scope =
    req.body?.scope === 'title' || req.body?.scope === 'author' || req.body?.scope === 'abstract'
      ? req.body.scope
      : 'all';
  const sortBy = req.body?.sortBy === 'recent' ? 'submittedDate' : 'relevance';
  const rawPage = Number(req.body?.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 20 ? rawPage : 1;
  const rawPerPage = Number(req.body?.perPage);
  const perPage = Number.isInteger(rawPerPage) && rawPerPage >= 1 && rawPerPage <= 25 ? rawPerPage : 10;

  const cleanTerm = (rawQuery || 'machine learning quantum physics').replace(/[()"]/g, ' ').trim();
  const fieldPrefix =
    scope === 'title' ? 'ti:' : scope === 'author' ? 'au:' : scope === 'abstract' ? 'abs:' : 'all:';
  const searchExpr = cleanTerm
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((t: string) => `${fieldPrefix}${t}`)
    .join(' AND ');

  const arxivUrl = new URL('https://export.arxiv.org/api/query');
  arxivUrl.searchParams.set('search_query', searchExpr || 'all:science');
  arxivUrl.searchParams.set('start', String((page - 1) * perPage));
  arxivUrl.searchParams.set('max_results', String(perPage));
  arxivUrl.searchParams.set('sortBy', sortBy);
  arxivUrl.searchParams.set('sortOrder', 'descending');

  try {
    const { html: xml } = await fetchPublicAcademicHtml(arxivUrl.toString());
    if (!xml) {
      return res.json({ totalCount: 0, items: [] });
    }

    const totalMatch = /<opensearch:totalResults[^>]*>(\d+)<\/opensearch:totalResults>/i.exec(xml);
    const totalCount = totalMatch ? Number(totalMatch[1]) : 0;

    const items: Array<{
      id: string;
      title: string;
      summary: string;
      authors: string[];
      published: string;
      landingUrl: string;
      pdfUrl?: string;
      doi?: string;
      category?: string;
    }> = [];

    const entryRegex = /<entry>([\s\S]*?)<\/entry>/gi;
    let m: RegExpExecArray | null;
    while ((m = entryRegex.exec(xml)) !== null) {
      const entryXml = m[1];
      const rawId = /<id>([\s\S]*?)<\/id>/i.exec(entryXml)?.[1]?.trim() || '';
      const arxivId = rawId.replace(/^https?:\/\/arxiv\.org\/abs\//i, '');
      const title = stripAcademicTags(/<title>([\s\S]*?)<\/title>/i.exec(entryXml)?.[1] || '');
      const summary = stripAcademicTags(/<summary>([\s\S]*?)<\/summary>/i.exec(entryXml)?.[1] || '');
      const published = /<published>([\s\S]*?)<\/published>/i.exec(entryXml)?.[1]?.trim() || '';
      const doi = /<arxiv:doi[^>]*>([\s\S]*?)<\/arxiv:doi>/i.exec(entryXml)?.[1]?.trim();
      const catMatch = /<arxiv:primary_category[^>]*term="([^"]+)"/i.exec(entryXml);

      const authors: string[] = [];
      const authorRegex = /<author>\s*<name>([\s\S]*?)<\/name>/gi;
      let am: RegExpExecArray | null;
      while ((am = authorRegex.exec(entryXml)) !== null) {
        const aName = stripAcademicTags(am[1]);
        if (aName) authors.push(aName);
      }

      const pdfMatch = /<link[^>]*title="pdf"[^>]*href="([^"]+)"/i.exec(entryXml);
      if (title) {
        items.push({
          id: arxivId || title,
          title,
          summary,
          authors,
          published,
          landingUrl: rawId || `https://arxiv.org/abs/${arxivId}`,
          pdfUrl: pdfMatch?.[1] || (arxivId ? `https://arxiv.org/pdf/${arxivId}.pdf` : undefined),
          doi,
          category: catMatch?.[1],
        });
      }
    }

    return res.json({ totalCount: totalCount || items.length, items });
  } catch (err: any) {
    return res.status(502).json({
      error: err?.message || 'Erro ao consultar arXiv.',
      totalCount: 0,
      items: [],
    });
  }
});

// -------------------------------------------------------------
// Proxy Universal de Fontes Acadêmicas (344 fontes - WazzimaGiygg Acadêmico)
// Origens estritamente restritas ao catálogo interno WAZZIMA_SOURCES_BY_ID
// -------------------------------------------------------------
interface NormalizedProxyAcademicItem {
  id: string;
  doi?: string;
  title: string;
  summary: string;
  authors: string[];
  published: string;
  journal?: string;
  landingUrl: string;
  pdfUrl?: string;
  keywords?: string[];
  openAccess?: boolean;
}

async function fetchProxyJson(url: string, timeoutMs = 8500): Promise<{ ok: boolean; status: number; data: any }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'WikiWorldWeb-WazzimaAcademico/1.0',
      },
      signal: controller.signal,
    });
    if (!upstream.ok) {
      return { ok: false, status: upstream.status, data: null };
    }
    const data = await upstream.json();
    return { ok: true, status: upstream.status, data };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchProxyText(url: string, accept = 'application/xml, text/xml, text/html', timeoutMs = 8500): Promise<{ ok: boolean; status: number; text: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetch(url, {
      headers: {
        Accept: accept,
        'User-Agent': 'WikiWorldWeb-WazzimaAcademico/1.0',
      },
      signal: controller.signal,
    });
    if (!upstream.ok) {
      return { ok: false, status: upstream.status, text: '' };
    }
    const text = await upstream.text();
    return { ok: true, status: upstream.status, text };
  } finally {
    clearTimeout(timeout);
  }
}

function sanitizeProxyDoi(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = String(raw)
    .trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .trim();
  return /^10\.\d{4,}\/\S+$/.test(cleaned) ? cleaned : undefined;
}

function parseProxyPagination(body: any) {
  const rawQuery = typeof body?.queryText === 'string' ? body.queryText.trim().slice(0, 240) : '';
  const rawPage = Number(body?.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 20 ? rawPage : 1;
  const rawPerPage = Number(body?.perPage);
  const perPage = Number.isInteger(rawPerPage) && rawPerPage >= 1 && rawPerPage <= 25 ? rawPerPage : 10;
  return { rawQuery, page, perPage };
}

async function handleDspace7AcademicProxy(
  res: Response,
  config: { baseUrl: string; fallbackHandleOrigin?: string; defaultTerm: string; label: string },
  body: any
) {
  const { rawQuery, page, perPage } = parseProxyPagination(body);
  const cleanTerm = (rawQuery || config.defaultTerm).replace(/[()"]/g, ' ').trim();
  const origin = (config.fallbackHandleOrigin || config.baseUrl).replace(/\/+$/, '');
  const targetUrl = new URL(`${config.baseUrl.replace(/\/+$/, '')}/server/api/discover/search/objects`);
  targetUrl.searchParams.set('query', cleanTerm);
  targetUrl.searchParams.set('page', String(page - 1));
  targetUrl.searchParams.set('size', String(perPage));

  const result = await fetchProxyJson(targetUrl.toString());
  if (!result.ok || !result.data) {
    res.status(502).json({ totalCount: 0, items: [], error: `${config.label} HTTP ${result.status}` });
    return;
  }

  const sr = result.data?._embedded?.searchResult;
  const objs = Array.isArray(sr?._embedded?.objects) ? sr._embedded.objects : [];
  const items: NormalizedProxyAcademicItem[] = objs
    .map((entry: any) => entry?._embedded?.indexableObject)
    .filter((obj: any) => Boolean(obj?.name?.trim() || obj?.metadata?.['dc.title']?.[0]?.value?.trim()))
    .slice(0, perPage)
    .map((obj: any) => {
      const md = obj.metadata || {};
      const title = stripAcademicTags(obj.name || md['dc.title']?.[0]?.value || '').trim();
      const uri = md['dc.identifier.uri']?.[0]?.value;
      const doi = sanitizeProxyDoi(
        md['dc.identifier.doi']?.[0]?.value || md['dc.identifier']?.[0]?.value || uri
      );
      const abstractText = stripAcademicTags(
        md['dc.description.abstract']?.[0]?.value || md['dc.description']?.[0]?.value || ''
      );
      const authors = (md['dc.contributor.author'] || md['dc.creator'] || [])
        .map((a: any) => stripAcademicTags(a?.value || ''))
        .filter(Boolean)
        .slice(0, 12);
      const published = String(
        md['dc.date.issued']?.[0]?.value || md['dc.date.available']?.[0]?.value || ''
      ).trim();
      const journal = stripAcademicTags(
        md['dc.publisher']?.[0]?.value || md['dc.source']?.[0]?.value || config.label
      );
      const keywords = (md['dc.subject'] || [])
        .map((s: any) => stripAcademicTags(s?.value || ''))
        .filter(Boolean)
        .slice(0, 6);
      const landingUrl =
        uri && /^https?:\/\//i.test(uri)
          ? uri
          : obj.handle
          ? `${origin}/handle/${obj.handle}`
          : doi
          ? `https://doi.org/${doi}`
          : `${origin}/`;
      return {
        id: String(obj.id || obj.handle || doi || title).slice(0, 80),
        doi,
        title,
        summary: abstractText,
        authors,
        published,
        journal,
        landingUrl,
        keywords,
        openAccess: true,
      };
    });

  res.json({
    totalCount: Number(sr?.page?.totalElements) || items.length,
    items,
  });
}

async function handleInvenioRdmAcademicProxy(
  res: Response,
  config: { apiBaseUrl: string; fallbackOrigin?: string; defaultTerm: string; label: string },
  body: any
) {
  const { rawQuery, page, perPage } = parseProxyPagination(body);
  const cleanTerm = (rawQuery || config.defaultTerm).replace(/[()"]/g, ' ').trim();
  const base = config.apiBaseUrl.replace(/\/+$/, '');
  const origin = (config.fallbackOrigin || base.replace(/\/api$/i, '')).replace(/\/+$/, '');
  const targetUrl = new URL(`${base}/records`);
  targetUrl.searchParams.set('q', cleanTerm);
  targetUrl.searchParams.set('page', String(page));
  targetUrl.searchParams.set('size', String(perPage));

  const result = await fetchProxyJson(targetUrl.toString());
  if (!result.ok || !result.data) {
    res.status(502).json({ totalCount: 0, items: [], error: `${config.label} HTTP ${result.status}` });
    return;
  }

  const hits = Array.isArray(result.data?.hits?.hits) ? result.data.hits.hits : [];
  const items: NormalizedProxyAcademicItem[] = hits.slice(0, perPage).map((h: any) => {
    const md = h?.metadata || {};
    const doi = sanitizeProxyDoi(h?.pids?.doi?.identifier || md?.doi);
    const authors = (Array.isArray(md.creators) ? md.creators : Array.isArray(md.authors) ? md.authors : [])
      .map((c: any) => stripAcademicTags(c?.person_or_org?.name || c?.name || ''))
      .filter(Boolean)
      .slice(0, 12);
    const keywords = (Array.isArray(md.subjects) ? md.subjects : Array.isArray(md.keywords) ? md.keywords : [])
      .map((s: any) => stripAcademicTags(typeof s === 'string' ? s : s?.subject || ''))
      .filter(Boolean)
      .slice(0, 6);
    const landingUrl =
      h?.links?.self_html && /^https?:\/\//i.test(h.links.self_html)
        ? h.links.self_html
        : h?.links?.html && /^https?:\/\//i.test(h.links.html)
        ? h.links.html
        : doi
        ? `https://doi.org/${doi}`
        : `${origin}/`;
    return {
      id: String(h?.id || doi || md.title || Math.random()).slice(0, 80),
      doi,
      title: stripAcademicTags(md.title || '').trim(),
      summary: stripAcademicTags(md.description || md.abstract || ''),
      authors,
      published: String(md.publication_date || md.date_published || h?.created || '').trim(),
      journal: stripAcademicTags(md.publisher || config.label),
      landingUrl,
      keywords,
      openAccess: true,
    };
  }).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));

  res.json({
    totalCount: Number(result.data?.hits?.total) || items.length,
    items,
  });
}

async function handleDataverseAcademicProxy(
  res: Response,
  config: { apiOrigin: string; defaultTerm: string; label: string },
  body: any
) {
  const { rawQuery, page, perPage } = parseProxyPagination(body);
  const cleanTerm = (rawQuery || config.defaultTerm).replace(/[()"]/g, ' ').trim();
  const origin = config.apiOrigin.replace(/\/+$/, '');
  const dvUrl = new URL(`${origin}/api/search`);
  dvUrl.searchParams.set('q', cleanTerm);
  dvUrl.searchParams.set('type', 'dataset');
  dvUrl.searchParams.set('start', String((page - 1) * perPage));
  dvUrl.searchParams.set('per_page', String(perPage));

  const result = await fetchProxyJson(dvUrl.toString());
  if (!result.ok || !result.data) {
    res.status(502).json({ totalCount: 0, items: [], error: `${config.label} HTTP ${result.status}` });
    return;
  }

  const rows = Array.isArray(result.data?.data?.items) ? result.data.data.items : [];
  const items: NormalizedProxyAcademicItem[] = rows
    .filter((r: any) => r && r.name)
    .slice(0, perPage)
    .map((r: any) => {
      const doi = sanitizeProxyDoi(r.global_id);
      const landingUrl =
        r.url && /^https?:\/\//i.test(r.url)
          ? r.url
          : doi
          ? `https://doi.org/${doi}`
          : `${origin}/`;
      const keywords = [...(r.keywords || []), ...(r.subjects || [])]
        .map((k: any) => stripAcademicTags(String(k)))
        .filter(Boolean)
        .slice(0, 6);
      return {
        id: String(doi || r.name).replace(/[^a-zA-Z0-9]+/g, '-').slice(-64),
        doi,
        title: stripAcademicTags(String(r.name)).trim(),
        summary: stripAcademicTags(String(r.description || '')),
        authors: Array.isArray(r.authors) ? r.authors.map((a: any) => stripAcademicTags(String(a))).filter(Boolean) : [],
        published: String(r.published_at || '').trim(),
        journal: stripAcademicTags(String(r.name_of_dataverse || r.publisher || config.label)),
        landingUrl,
        keywords,
        openAccess: true,
      };
    });

  res.json({
    totalCount: Number(result.data?.data?.total_count) || items.length,
    items,
  });
}

app.post('/api/academic/repos/:repoId', academicProxyRateLimit, async (req: Request, res: Response) => {
  const repoId = String(req.params.repoId || '').trim();
  const source = WAZZIMA_SOURCES_BY_ID[repoId];
  if (!source) {
    return res.status(404).json({ error: `Fonte acadêmica desconhecida: ${repoId}`, totalCount: 0, items: [] });
  }

  const { rawQuery, page, perPage } = parseProxyPagination(req.body);
  const cleanTerm = (rawQuery || source.defaultTerm || 'science').replace(/[()"]/g, ' ').trim();

  try {
    if (source.protocol === 'dspace7' && source.baseUrl) {
      await handleDspace7AcademicProxy(
        res,
        {
          baseUrl: source.baseUrl,
          fallbackHandleOrigin: source.fallbackHandleOrigin,
          defaultTerm: source.defaultTerm || 'science',
          label: source.label,
        },
        req.body
      );
      return;
    }

    if (source.protocol === 'dataverse' && source.baseUrl) {
      await handleDataverseAcademicProxy(
        res,
        {
          apiOrigin: source.baseUrl,
          defaultTerm: source.defaultTerm || 'science',
          label: source.label,
        },
        req.body
      );
      return;
    }

    if (source.protocol === 'inveniordm' && source.baseUrl) {
      await handleInvenioRdmAcademicProxy(
        res,
        {
          apiBaseUrl: source.baseUrl,
          fallbackOrigin: source.fallbackHandleOrigin,
          defaultTerm: source.defaultTerm || 'science',
          label: source.label,
        },
        req.body
      );
      return;
    }

    // Handlers customizados das fontes especializadas do repositório WazzimaGiygg
    if (repoId === 'mitdspace') {
      await handleDspace7AcademicProxy(
        res,
        { baseUrl: 'https://dspace.mit.edu', fallbackHandleOrigin: 'https://dspace.mit.edu', defaultTerm: 'artificial intelligence', label: 'MIT DSpace' },
        req.body
      );
      return;
    }

    if (repoId === 'cernopendata') {
      await handleInvenioRdmAcademicProxy(
        res,
        { apiBaseUrl: 'https://opendata.cern.ch/api', fallbackOrigin: 'https://opendata.cern.ch', defaultTerm: 'higgs', label: 'CERN Open Data' },
        req.body
      );
      return;
    }

    if (repoId === 'osf') {
      const url = new URL('https://api.osf.io/v2/preprints/');
      url.searchParams.set('filter[title]', cleanTerm);
      url.searchParams.set('page', String(page));
      url.searchParams.set('page[size]', String(perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `OSF HTTP ${status}` });
      const rows = Array.isArray(data.data) ? data.data : [];
      const items: NormalizedProxyAcademicItem[] = rows.map((r: any) => ({
        id: String(r.id || ''),
        doi: sanitizeProxyDoi(r?.links?.preprint_doi),
        title: stripAcademicTags(r?.attributes?.title || ''),
        summary: stripAcademicTags(r?.attributes?.description || ''),
        authors: [],
        published: String(r?.attributes?.date_published || r?.attributes?.date_created || ''),
        journal: 'OSF Preprints',
        landingUrl: r?.links?.html || `https://osf.io/preprints/${r.id}`,
        openAccess: true,
      })).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data?.links?.meta?.total) || items.length, items });
    }

    if (repoId === 'nasa') {
      const url = new URL('https://ntrs.nasa.gov/api/citations/search');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page[size]', String(perPage));
      url.searchParams.set('page[from]', String((page - 1) * perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `NASA NTRS HTTP ${status}` });
      const rows = Array.isArray(data.results) ? data.results : [];
      const items: NormalizedProxyAcademicItem[] = rows.map((r: any) => ({
        id: String(r.id || ''),
        title: stripAcademicTags(r.title || ''),
        summary: stripAcademicTags(r.abstract || ''),
        authors: (Array.isArray(r.authorAffiliations) ? r.authorAffiliations : [])
          .map((a: any) => stripAcademicTags(a?.meta?.author?.name || ''))
          .filter(Boolean),
        published: String(r.publicationDate || r.distributionDate || ''),
        journal: 'NASA NTRS',
        landingUrl: r.id ? `https://ntrs.nasa.gov/citations/${r.id}` : 'https://ntrs.nasa.gov/',
        openAccess: true,
      })).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data?.stats?.total) || items.length, items });
    }

    if (repoId === 'worldbank') {
      const url = new URL('https://search.worldbank.org/api/v2/wds');
      url.searchParams.set('format', 'json');
      url.searchParams.set('qterm', cleanTerm);
      url.searchParams.set('rows', String(perPage));
      url.searchParams.set('os', String((page - 1) * perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `World Bank HTTP ${status}` });
      const docsObj = data.documents && typeof data.documents === 'object' ? data.documents : {};
      const items: NormalizedProxyAcademicItem[] = Object.values(docsObj)
        .filter((d: any) => d && typeof d === 'object' && d.display_title)
        .slice(0, perPage)
        .map((d: any) => ({
          id: String(d.id || d.display_title),
          title: stripAcademicTags(String(d.display_title)),
          summary: stripAcademicTags(String(d.abstracts?.['cdata!'] || d.docty || '')),
          authors: d.authr ? [stripAcademicTags(String(d.authr))] : ['World Bank'],
          published: String(d.docdt || ''),
          journal: 'World Bank Documents & Reports',
          landingUrl: d.url || 'https://openknowledge.worldbank.org/',
          pdfUrl: d.pdfurl,
          openAccess: true,
        }));
      return res.json({ totalCount: Number(data.total) || items.length, items });
    }

    if (repoId === 'dryad') {
      const url = new URL('https://datadryad.org/api/v2/search');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page', String(page));
      url.searchParams.set('per_page', String(perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `Dryad HTTP ${status}` });
      const rows = Array.isArray(data?._embedded?.['stash:datasets']) ? data._embedded['stash:datasets'] : [];
      const items: NormalizedProxyAcademicItem[] = rows.map((d: any) => {
        const doi = sanitizeProxyDoi(d.identifier);
        return {
          id: String(d.id || doi || d.title),
          doi,
          title: stripAcademicTags(d.title || ''),
          summary: stripAcademicTags(d.abstract || ''),
          authors: (Array.isArray(d.authors) ? d.authors : [])
            .map((a: any) => `${a.firstName || ''} ${a.lastName || ''}`.trim())
            .filter(Boolean),
          published: String(d.publicationDate || ''),
          journal: 'Dryad Digital Repository',
          landingUrl: d.sharingLink || (doi ? `https://doi.org/${doi}` : 'https://datadryad.org/'),
          keywords: Array.isArray(d.keywords) ? d.keywords.slice(0, 6) : [],
          openAccess: true,
        };
      }).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data.total) || items.length, items });
    }

    if (repoId === 'osti') {
      const url = new URL('https://www.osti.gov/api/v1/records');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page', String(page));
      url.searchParams.set('rows', String(perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `OSTI HTTP ${status}` });
      const rows = Array.isArray(data) ? data : [];
      const items: NormalizedProxyAcademicItem[] = rows.slice(0, perPage).map((r: any) => {
        const doi = sanitizeProxyDoi(r.doi);
        return {
          id: String(r.osti_id || doi || r.title),
          doi,
          title: stripAcademicTags(r.title || ''),
          summary: stripAcademicTags(r.description || ''),
          authors: Array.isArray(r.authors) ? r.authors.slice(0, 12) : [],
          published: String(r.publication_date || ''),
          journal: r.journal_name || 'OSTI / US DOE',
          landingUrl: doi ? `https://doi.org/${doi}` : `https://www.osti.gov/biblio/${r.osti_id || ''}`,
          keywords: Array.isArray(r.subjects) ? r.subjects.slice(0, 6) : [],
          openAccess: true,
        };
      }).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: items.length, items });
    }

    if (repoId === 'usgs') {
      const url = new URL('https://pubs.er.usgs.gov/pubs-services/publication/');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page_number', String(page));
      url.searchParams.set('page_size', String(perPage));
      url.searchParams.set('mimeType', 'json');
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `USGS HTTP ${status}` });
      const rows = Array.isArray(data.records) ? data.records : [];
      const items: NormalizedProxyAcademicItem[] = rows.slice(0, perPage).map((r: any) => {
        const doi = sanitizeProxyDoi(r.doi);
        return {
          id: String(r.indexId || r.id || doi || r.title),
          doi,
          title: stripAcademicTags(r.title || ''),
          summary: stripAcademicTags(r.docAbstract || ''),
          authors: (Array.isArray(r?.contributors?.authors) ? r.contributors.authors : [])
            .map((a: any) => a.text || a.family || '')
            .filter(Boolean),
          published: String(r.publicationYear || ''),
          journal: r.seriesTitle?.text || 'USGS Publications Warehouse',
          landingUrl: doi ? `https://doi.org/${doi}` : `https://pubs.usgs.gov/publication/${r.indexId || ''}`,
          openAccess: true,
        };
      }).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data.recordCount) || items.length, items });
    }

    if (repoId === 'nber') {
      const url = new URL('https://www.nber.org/api/v1/working_page_listing/contentType/working_paper/_/_/search');
      url.searchParams.set('q', cleanTerm);
      url.searchParams.set('page', String(page));
      url.searchParams.set('perPage', String(perPage));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !data) return res.status(502).json({ totalCount: 0, items: [], error: `NBER HTTP ${status}` });
      const rows = Array.isArray(data.results) ? data.results : [];
      const items: NormalizedProxyAcademicItem[] = rows.slice(0, perPage).map((r: any) => ({
        id: String(r.id || r.url || r.title),
        title: stripAcademicTags(r.title || ''),
        summary: stripAcademicTags(r.abstract || ''),
        authors: (Array.isArray(r.authors) ? r.authors : []).map((a: any) => stripAcademicTags(String(a?.name || a || ''))).filter(Boolean),
        published: String(r.displaydate || ''),
        journal: 'NBER Working Papers',
        landingUrl: r.url ? (r.url.startsWith('http') ? r.url : `https://www.nber.org${r.url}`) : 'https://www.nber.org/',
        openAccess: true,
      })).filter((it: NormalizedProxyAcademicItem) => Boolean(it.title));
      return res.json({ totalCount: Number(data.totalResults) || items.length, items });
    }

    if (repoId === 'medlineplus') {
      const url = new URL('https://wsearch.nlm.nih.gov/ws/query');
      url.searchParams.set('db', 'healthTopics');
      url.searchParams.set('term', cleanTerm);
      url.searchParams.set('retmax', String(perPage));
      url.searchParams.set('retstart', String((page - 1) * perPage));
      const { ok, status, text } = await fetchProxyText(url.toString());
      if (!ok || !text) return res.status(502).json({ totalCount: 0, items: [], error: `MedlinePlus HTTP ${status}` });
      const docs = [...text.matchAll(/<document[^>]*url="([^"]+)"[^>]*>([\s\S]*?)<\/document>/gi)];
      const items: NormalizedProxyAcademicItem[] = docs.slice(0, perPage).map((m, idx) => {
        const docUrl = m[1];
        const inner = m[2];
        const title = stripAcademicTags(/<content name="title">([\s\S]*?)<\/content>/i.exec(inner)?.[1] || '');
        const summary = stripAcademicTags(/<content name="FullSummary">([\s\S]*?)<\/content>/i.exec(inner)?.[1] || '');
        return {
          id: `medlineplus-${page}-${idx}`,
          title,
          summary,
          authors: ['MedlinePlus / NLM'],
          published: String(new Date().getFullYear()),
          journal: 'MedlinePlus Health Topics (NIH)',
          landingUrl: docUrl,
          openAccess: true,
        };
      }).filter((it) => Boolean(it.title));
      const countMatch = /<count>(\d+)<\/count>/i.exec(text);
      return res.json({ totalCount: countMatch ? Number(countMatch[1]) : items.length, items });
    }

    if (repoId === 'jstage') {
      const url = new URL('https://api.jstage.jst.go.jp/searchapi/do');
      url.searchParams.set('service', '3');
      url.searchParams.set('keyword', cleanTerm);
      url.searchParams.set('count', String(perPage));
      url.searchParams.set('start', String((page - 1) * perPage + 1));
      const { ok, status, text } = await fetchProxyText(url.toString());
      if (!ok || !text) return res.status(502).json({ totalCount: 0, items: [], error: `J-STAGE HTTP ${status}` });
      const entries = [...text.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)];
      const items: NormalizedProxyAcademicItem[] = entries.slice(0, perPage).map((m, idx) => {
        const inner = m[1];
        const title = stripAcademicTags(/<article_title>[\s\S]*?<en>([\s\S]*?)<\/en>/i.exec(inner)?.[1] || /<title>([\s\S]*?)<\/title>/i.exec(inner)?.[1] || '');
        const link = /<article_link>[\s\S]*?<en>([\s\S]*?)<\/en>/i.exec(inner)?.[1]?.trim() || /<link[^>]*href="([^"]+)"/i.exec(inner)?.[1] || 'https://www.jstage.jst.go.jp/';
        const doi = sanitizeProxyDoi(/<prism:doi>([\s\S]*?)<\/prism:doi>/i.exec(inner)?.[1]);
        const pubyear = /<pubyear>(\d{4})<\/pubyear>/i.exec(inner)?.[1] || '';
        const journal = stripAcademicTags(/<material_title>[\s\S]*?<en>([\s\S]*?)<\/en>/i.exec(inner)?.[1] || 'J-STAGE');
        return {
          id: doi || `jstage-${page}-${idx}`,
          doi,
          title,
          summary: '',
          authors: [],
          published: pubyear,
          journal,
          landingUrl: link,
          openAccess: true,
        };
      }).filter((it) => Boolean(it.title));
      return res.json({ totalCount: items.length, items });
    }

    if (repoId === 'undl') {
      const url = new URL('https://digitallibrary.un.org/search');
      url.searchParams.set('p', cleanTerm);
      url.searchParams.set('of', 'recjson');
      url.searchParams.set('rg', String(perPage));
      url.searchParams.set('jrec', String((page - 1) * perPage + 1));
      const { ok, status, data } = await fetchProxyJson(url.toString());
      if (!ok || !Array.isArray(data)) return res.status(502).json({ totalCount: 0, items: [], error: `UN Digital Library HTTP ${status}` });
      const items: NormalizedProxyAcademicItem[] = data.slice(0, perPage).map((r: any) => ({
        id: String(r.recid || r.title || ''),
        title: stripAcademicTags(String(r.title || '')),
        summary: stripAcademicTags(String(r.abstract || '')),
        authors: Array.isArray(r.authors) ? r.authors.map((a: any) => String(a.first_name ? `${a.first_name} ${a.last_name || ''}`.trim() : a)).filter(Boolean) : ['United Nations'],
        published: String(r.publication_date || r.creation_date || ''),
        journal: 'UN Digital Library',
        landingUrl: r.recid ? `https://digitallibrary.un.org/record/${r.recid}` : 'https://digitallibrary.un.org/',
        openAccess: true,
      })).filter((it) => Boolean(it.title));
      return res.json({ totalCount: items.length, items });
    }

    return res.json({ totalCount: 0, items: [] });
  } catch (err: any) {
    return res.status(502).json({
      error: err?.message || `Erro ao consultar ${source.label}.`,
      totalCount: 0,
      items: [],
    });
  }
});

}

import type { Express, Request, Response } from 'express';
import { generateAllReferenceFormats, ReferenceSourceInput } from '../../utils/citationFormatter';
import { standardizeToWikiMarkdown, isBlockedWikipediaUrl } from '../../utils/wikiMarkdownStandardizer';
import {
  academicFetchRateLimit,
  academicProxyRateLimit,
  authenticateGeminiRequest,
  checkGeminiRateLimit,
} from '../auth';
import {
  decodeHtmlEntitiesBasic,
  readResponseTextWithLimit,
  safePublicFetch,
} from '../httpSecurity';
import {
  formatGeminiErrorMessage,
  generateWithFallback,
  getGemini,
} from '../geminiClient';

export function registerWz507Routes(app: Express): void {
// =============================================================
// 6. Rotas Update WZ5.07 do WikiWorldWeb
// WZ5.07.1KW.00: Importação em tempo real de artigos científicos (SciELO & Acervo Acadêmico)
// WZ5.07.PA.00:  Importação de wikis externas (exceto Wikipédia/Wikimedia)
// WZ5.07.LY.00:  Padronização em Wiki Markdown
// WZ5.07.22H.00: Adaptação via Gemini integrado ao Google AI Studio
// WZ5.07.MH.00:  Referências em todos os formatos (ABNT, APA, BibTeX, Vancouver, IEEE, MLA, Chicago, Harvard, RIS, Wiki)
// =============================================================
interface Wz507ScientificWork {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  journal: string;
  year: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  url: string;
  pdfUrl?: string;
  citedByCount: number;
  accessScore: number;
  sourceRepo: 'scielo' | 'openalex' | 'crossref' | 'europe_pmc' | 'doaj';
  keywords: string[];
  language: string;
}

function reconstructOpenAlexAbstract(inverted?: Record<string, number[]> | null): string {
  if (!inverted || typeof inverted !== 'object') return '';
  const pairs: Array<[number, string]> = [];
  for (const [word, idxs] of Object.entries(inverted)) {
    if (Array.isArray(idxs)) {
      for (const pos of idxs) {
        if (typeof pos === 'number') pairs.push([pos, word]);
      }
    }
  }
  pairs.sort((a, b) => a[0] - b[0]);
  return pairs.map((p) => p[1]).join(' ').trim();
}

app.post('/api/wz507/scientific/trending', academicProxyRateLimit, async (req: Request, res: Response) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 200) : '';
    const repo = typeof req.body?.repo === 'string' ? req.body.repo.trim().toLowerCase() : 'all';
    const sort = req.body?.sort === 'recent' ? 'recent' : 'most_accessed';
    const language = typeof req.body?.language === 'string' ? req.body.language.trim() : 'all';
    const limit = Math.min(30, Math.max(6, Number(req.body?.limit) || 18));

    const effectiveQuery = query || 'inteligencia artificial ciencia aberta sustentabilidade educacao';
    const headers = { 'User-Agent': 'WikiWorldWeb-WZ507/5.07 (mailto:support@wikiworldweb.org)' };
    const oaSort = sort === 'recent' ? 'publication_date:desc' : 'cited_by_count:desc';
    const perSource = Math.min(15, Math.ceil(limit / 2) + 2);

    const tasks: Array<Promise<{ repo: string; items: Wz507ScientificWork[]; ok: boolean; note?: string }>> = [];

    // 1. SciELO via OpenAlex (periódicos SciELO indexados com alto impacto & acesso aberto)
    if (repo === 'all' || repo === 'scielo') {
      const scieloFilter = query
        ? `open_access.is_oa:true,primary_location.source.issn:0102-311X|0104-1169|1413-8123|0100-1965|0103-4014|1517-9702|0102-6909`
        : `open_access.is_oa:true,institutions.country_code:BR|PT|AR|MX|CL|CO`;
      const scieloSearchUrl = `https://api.openalex.org/works?search=${encodeURIComponent(
        query ? `${query} scielo` : 'scielo brasil artigo cientifico'
      )}&filter=${encodeURIComponent('is_oa:true')}&sort=${oaSort}&per-page=${perSource}`;
      const scieloPrimaryUrl = `https://api.openalex.org/works?filter=${encodeURIComponent(scieloFilter)}&sort=${oaSort}&per-page=${perSource}`;

      tasks.push(
        Promise.all([
          fetch(scieloSearchUrl, { headers, signal: AbortSignal.timeout(7000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(scieloPrimaryUrl, { headers, signal: AbortSignal.timeout(7000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]).then(([j1, j2]) => {
          const rawResults = [
            ...((j1 as any)?.results || []),
            ...((j2 as any)?.results || []),
          ];
          const items: Wz507ScientificWork[] = [];
          const seen = new Set<string>();
          for (const w of rawResults) {
            const title = String(w?.title || '').trim();
            if (!title || seen.has(title.toLowerCase())) continue;
            seen.add(title.toLowerCase());
            const cleanDoi = typeof w?.doi === 'string' ? w.doi.replace(/^https?:\/\/doi\.org\//i, '') : undefined;
            const landingUrl = w?.primary_location?.landing_page_url || w?.id || (cleanDoi ? `https://doi.org/${cleanDoi}` : '');
            const pdfUrl = w?.open_access?.oa_url || w?.primary_location?.pdf_url || undefined;
            const cited = Number(w?.cited_by_count) || 0;
            const yearNum = Number(w?.publication_year) || new Date().getFullYear();
            const recencyBoost = Math.max(0, 12 - (new Date().getFullYear() - yearNum)) * 4;
            items.push({
              id: `scielo-${cleanDoi || items.length}-${yearNum}`,
              title,
              authors: Array.isArray(w?.authorships)
                ? w.authorships.map((a: any) => a?.author?.display_name).filter(Boolean).slice(0, 6)
                : ['Pesquisador SciELO'],
              abstract: reconstructOpenAlexAbstract(w?.abstract_inverted_index) || `Artigo científico indexado em acesso aberto via SciELO/OpenAlex (${yearNum}).`,
              journal: w?.primary_location?.source?.display_name || 'SciELO / Rede Científica Aberta',
              year: String(yearNum),
              volume: w?.biblio?.volume || undefined,
              issue: w?.biblio?.issue || undefined,
              pages:
                w?.biblio?.first_page && w?.biblio?.last_page
                  ? `${w.biblio.first_page}-${w.biblio.last_page}`
                  : w?.biblio?.first_page || undefined,
              doi: cleanDoi,
              url: landingUrl,
              pdfUrl,
              citedByCount: cited,
              accessScore: cited + recencyBoost,
              sourceRepo: 'scielo',
              keywords: Array.isArray(w?.concepts)
                ? w.concepts.map((c: any) => c?.display_name).filter(Boolean).slice(0, 5)
                : [],
              language: w?.language || 'pt',
            });
          }
          return { repo: 'scielo', items, ok: items.length > 0 };
        })
      );
    }

    // 2. OpenAlex Global (Mais Acessados & Citados)
    if (repo === 'all' || repo === 'openalex') {
      const langFilter =
        language === 'pt' || language === 'en' || language === 'es' ? `&filter=language:${language}` : '';
      const url = `https://api.openalex.org/works?search=${encodeURIComponent(effectiveQuery)}${langFilter}&sort=${oaSort}&per-page=${perSource}`;
      tasks.push(
        fetch(url, { headers, signal: AbortSignal.timeout(7000) })
          .then(async (r) => {
            if (!r.ok) return { repo: 'openalex', items: [], ok: false, note: `HTTP ${r.status}` };
            const data: any = await r.json().catch(() => null);
            const items: Wz507ScientificWork[] = ((data?.results || []) as any[]).map((w, idx) => {
              const cleanDoi = typeof w?.doi === 'string' ? w.doi.replace(/^https?:\/\/doi\.org\//i, '') : undefined;
              const cited = Number(w?.cited_by_count) || 0;
              const yearNum = Number(w?.publication_year) || new Date().getFullYear();
              return {
                id: `oa-${cleanDoi || idx}-${yearNum}`,
                title: String(w?.title || 'Artigo OpenAlex').trim(),
                authors: Array.isArray(w?.authorships)
                  ? w.authorships.map((a: any) => a?.author?.display_name).filter(Boolean).slice(0, 6)
                  : ['Autor OpenAlex'],
                abstract: reconstructOpenAlexAbstract(w?.abstract_inverted_index) || 'Resumo científico indexado no acervo global OpenAlex.',
                journal: w?.primary_location?.source?.display_name || 'OpenAlex Scientific Index',
                year: String(yearNum),
                volume: w?.biblio?.volume || undefined,
                issue: w?.biblio?.issue || undefined,
                pages: w?.biblio?.first_page ? `${w.biblio.first_page}${w.biblio.last_page ? `-${w.biblio.last_page}` : ''}` : undefined,
                doi: cleanDoi,
                url: w?.primary_location?.landing_page_url || w?.id || (cleanDoi ? `https://doi.org/${cleanDoi}` : ''),
                pdfUrl: w?.open_access?.oa_url || undefined,
                citedByCount: cited,
                accessScore: cited + 25,
                sourceRepo: 'openalex',
                keywords: Array.isArray(w?.concepts)
                  ? w.concepts.map((c: any) => c?.display_name).filter(Boolean).slice(0, 5)
                  : [],
                language: w?.language || 'en',
              };
            });
            return { repo: 'openalex', items, ok: true };
          })
          .catch(() => ({ repo: 'openalex', items: [], ok: false }))
      );
    }

    // 3. Crossref (DOIs & Periódicos Mais Referenciados)
    if (repo === 'all' || repo === 'crossref') {
      const crSort = sort === 'recent' ? 'published' : 'is-referenced-by-count';
      const url = `https://api.crossref.org/works?query=${encodeURIComponent(effectiveQuery)}&sort=${crSort}&order=desc&rows=${perSource}`;
      tasks.push(
        fetch(url, { headers, signal: AbortSignal.timeout(7000) })
          .then(async (r) => {
            if (!r.ok) return { repo: 'crossref', items: [], ok: false };
            const data: any = await r.json().catch(() => null);
            const rawList: any[] = data?.message?.items || [];
            const items: Wz507ScientificWork[] = rawList
              .filter((it) => Array.isArray(it?.title) && it.title[0])
              .map((it, idx) => {
                const cited = Number(it['is-referenced-by-count']) || 0;
                const year = String(
                  it?.published?.['date-parts']?.[0]?.[0] ||
                    it?.issued?.['date-parts']?.[0]?.[0] ||
                    new Date().getFullYear()
                );
                const abstractClean = typeof it?.abstract === 'string'
                  ? decodeHtmlEntitiesBasic(it.abstract.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
                  : '';
                return {
                  id: `cr-${it.DOI || idx}`,
                  title: String(it.title[0]).replace(/<[^>]+>/g, '').trim(),
                  authors: Array.isArray(it.author)
                    ? it.author.map((a: any) => [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean).slice(0, 6)
                    : ['Autor Crossref'],
                  abstract: abstractClean || 'Registro científico indexado na rede oficial DOI/Crossref.',
                  journal: it['container-title']?.[0] || it.publisher || 'Crossref DOI Registry',
                  year,
                  volume: it.volume || undefined,
                  issue: it.issue || undefined,
                  pages: it.page || undefined,
                  doi: it.DOI,
                  url: it.URL || (it.DOI ? `https://doi.org/${it.DOI}` : ''),
                  citedByCount: cited,
                  accessScore: cited + 15,
                  sourceRepo: 'crossref',
                  keywords: Array.isArray(it.subject) ? it.subject.slice(0, 5) : [],
                  language: it.language || 'pt',
                };
              });
            return { repo: 'crossref', items, ok: true };
          })
          .catch(() => ({ repo: 'crossref', items: [], ok: false }))
      );
    }

    // 4. Europe PMC (Artigos Biomédicos e Científicos Mais Citados)
    if (repo === 'all' || repo === 'europe_pmc') {
      const epmcSort = sort === 'recent' ? 'P_PDATE_D desc' : 'CITED desc';
      const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(
        effectiveQuery
      )}&format=json&resultType=core&pageSize=${Math.min(10, perSource)}&sort=${encodeURIComponent(epmcSort)}`;
      tasks.push(
        fetch(url, { headers, signal: AbortSignal.timeout(7000) })
          .then(async (r) => {
            if (!r.ok) return { repo: 'europe_pmc', items: [], ok: false };
            const data: any = await r.json().catch(() => null);
            const list: any[] = data?.resultList?.result || [];
            const items: Wz507ScientificWork[] = list
              .filter((it) => it?.title)
              .map((it, idx) => {
                const cited = Number(it.citedByCount) || 0;
                return {
                  id: `epmc-${it.id || idx}`,
                  title: String(it.title).replace(/<[^>]+>/g, '').trim(),
                  authors: typeof it.authorString === 'string'
                    ? it.authorString.split(',').map((s: string) => s.trim()).filter(Boolean).slice(0, 6)
                    : ['Pesquisador Europe PMC'],
                  abstract: String(it.abstractText || '').replace(/<[^>]+>/g, ' ').trim() || 'Artigo indexado no repositório Europe PMC.',
                  journal: it.journalTitle || 'Europe PMC',
                  year: String(it.pubYear || new Date().getFullYear()),
                  volume: it.journalVolume || undefined,
                  issue: it.issue || undefined,
                  pages: it.pageInfo || undefined,
                  doi: it.doi || undefined,
                  url: it.doi ? `https://doi.org/${it.doi}` : `https://europepmc.org/article/${it.source || 'MED'}/${it.id}`,
                  citedByCount: cited,
                  accessScore: cited + 10,
                  sourceRepo: 'europe_pmc',
                  keywords: Array.isArray(it.keywordList?.keyword) ? it.keywordList.keyword.slice(0, 5) : [],
                  language: it.language || 'en',
                };
              });
            return { repo: 'europe_pmc', items, ok: true };
          })
          .catch(() => ({ repo: 'europe_pmc', items: [], ok: false }))
      );
    }

    // 5. DOAJ (Directory of Open Access Journals)
    if (repo === 'all' || repo === 'doaj') {
      const url = `https://doaj.org/api/search/articles/${encodeURIComponent(effectiveQuery)}?page=1&pageSize=${Math.min(10, perSource)}`;
      tasks.push(
        fetch(url, { headers, signal: AbortSignal.timeout(7000) })
          .then(async (r) => {
            if (!r.ok) return { repo: 'doaj', items: [], ok: false };
            const data: any = await r.json().catch(() => null);
            const list: any[] = data?.results || [];
            const items: Wz507ScientificWork[] = list
              .filter((it) => it?.bibjson?.title)
              .map((it, idx) => {
                const b = it.bibjson;
                const doiObj = Array.isArray(b.identifier) ? b.identifier.find((x: any) => x.type === 'doi') : null;
                const linkObj = Array.isArray(b.link) ? b.link.find((x: any) => x.type === 'fulltext') || b.link[0] : null;
                return {
                  id: `doaj-${it.id || idx}`,
                  title: String(b.title).trim(),
                  authors: Array.isArray(b.author) ? b.author.map((a: any) => a?.name).filter(Boolean).slice(0, 6) : ['Autor DOAJ'],
                  abstract: String(b.abstract || 'Artigo de acesso aberto indexado no DOAJ.'),
                  journal: b.journal?.title || 'DOAJ Open Access',
                  year: String(b.year || new Date().getFullYear()),
                  volume: b.journal?.volume || undefined,
                  issue: b.journal?.number || undefined,
                  doi: doiObj?.id || undefined,
                  url: linkObj?.url || (doiObj?.id ? `https://doi.org/${doiObj.id}` : 'https://doaj.org'),
                  citedByCount: 0,
                  accessScore: 18,
                  sourceRepo: 'doaj',
                  keywords: Array.isArray(b.keywords) ? b.keywords.slice(0, 5) : [],
                  language: Array.isArray(b.journal?.language) ? b.journal.language[0] || 'pt' : 'pt',
                };
              });
            return { repo: 'doaj', items, ok: true };
          })
          .catch(() => ({ repo: 'doaj', items: [], ok: false }))
      );
    }

    const results = await Promise.all(tasks);
    const combined: Wz507ScientificWork[] = [];
    const seenTitles = new Set<string>();

    for (const group of results) {
      for (const item of group.items) {
        const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 80);
        if (!key || seenTitles.has(key)) continue;
        seenTitles.add(key);
        combined.push(item);
      }
    }

    combined.sort((a, b) => {
      if (sort === 'recent') {
        return Number(b.year || 0) - Number(a.year || 0) || b.citedByCount - a.citedByCount;
      }
      return b.accessScore - a.accessScore || b.citedByCount - a.citedByCount;
    });

    return res.json({
      query: effectiveQuery,
      repo,
      sort,
      totalReturned: combined.slice(0, limit).length,
      sourcesStatus: results.map((r) => ({ repo: r.repo, ok: r.ok, count: r.items.length })),
      items: combined.slice(0, limit),
      fetchedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Falha ao consultar repositórios científicos em tempo real.' });
  }
});

// WZ5.07.PA.00: Importação segura de wikis externas (ESTRITAMENTE exceto Wikipédia / Wikimedia)
app.post('/api/wz507/external-wiki/fetch', academicFetchRateLimit, async (req: Request, res: Response) => {
  try {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl || rawUrl.length < 6 || rawUrl.length > 1024) {
      return res.status(400).json({ error: 'Informe uma URL pública HTTP/HTTPS válida de um wiki externo.' });
    }

    if (isBlockedWikipediaUrl(rawUrl)) {
      return res.status(400).json({
        error:
          'Domínio bloqueado pela política WZ5.07.PA.00: artigos da Wikipédia e projetos irmãos Wikimedia não são permitidos nesta importação. Utilize wikis externos independentes (ex: Miraheze, Fandom, ArchWiki, Wiki.js, DokuWiki ou wikis institucionais).',
      });
    }

    const initialUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    const { finalUrl, response: fetchRes } = await safePublicFetch(initialUrl, {
      maxRedirects: 2,
      timeoutMs: 9000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WikiWorldWeb-WZ507-Importer/5.07)',
        Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
      },
      validateHopUrl: (hopUrl) =>
        isBlockedWikipediaUrl(hopUrl)
          ? 'Redirecionamento bloqueado pela diretiva WZ5.07.PA.00: o endereço apontou para a Wikipédia / Wikimedia.'
          : null,
    });

    if (!fetchRes.ok) {
      return res.status(422).json({ error: `Falha ao acessar wiki externo (HTTP ${fetchRes.status}).` });
    }

    const finalHtml = await readResponseTextWithLimit(fetchRes, 1_800_000);
    if (!finalHtml) {
      return res.status(422).json({ error: 'Não foi possível obter conteúdo HTML do wiki externo.' });
    }

    const parsedFinal = new URL(finalUrl);
    const siteNameMatch =
      finalHtml.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      finalHtml.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.split(/[—\-|]/).pop()?.trim() ||
      parsedFinal.hostname;
    const h1Match =
      finalHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ||
      finalHtml.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      finalHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ||
      parsedFinal.pathname.split('/').filter(Boolean).pop() ||
      parsedFinal.hostname;

    const cleanTitle = decodeHtmlEntitiesBasic(h1Match.replace(/<[^>]+>/g, ' '))
      .replace(/\[editar.*?\]/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);

    // Tenta detectar API MediaWiki pública (exceto Wikipédia, já bloqueada acima) para pegar categorias/seções estruturadas
    const isMediaWiki = /<meta[^>]+name=["']generator["'][^>]+content=["'][^"']*MediaWiki/i.test(finalHtml) ||
      finalHtml.includes('mw-content-text');

    const categoriesSet = new Set<string>();
    const catMatches = finalHtml.matchAll(/catlinks[\s\S]{0,4000}?href="[^"]*(?:Category|Categoria):([^"]+)"[^>]*>([^<]+)<\/a>/gi);
    for (const cm of catMatches) {
      const catText = decodeHtmlEntitiesBasic(cm[2] || '').trim();
      if (catText && !/^(hidden|ocultas)/i.test(catText)) categoriesSet.add(catText);
    }

    // Extrai área principal de conteúdo preservando estrutura de headings h2/h3
    let bodyHtml = finalHtml;
    const mwContentIdx = finalHtml.search(/id=["'](?:mw-content-text|bodyContent|article-content|content|main)["']/i);
    if (mwContentIdx !== -1) {
      bodyHtml = finalHtml.slice(mwContentIdx);
    }

    const structuredHtml = bodyHtml
      .replace(/<(script|style|noscript|svg|nav|footer|header|aside|iframe|form)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<span[^>]+class=["'][^"']*mw-editsection[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, '')
      .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n\n= $1 =\n\n')
      .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n== $1 ==\n\n')
      .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n\n=== $1 ===\n\n')
      .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n\n==== $1 ====\n\n')
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n* $1')
      .replace(/<\/(p|div|section|article|blockquote|tr)>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ' ');

    const extractedText = decodeHtmlEntitiesBasic(structuredHtml)
      .split(/\n{2,}/)
      .map((block) => block.replace(/[ \t]+/g, ' ').trim())
      .filter((block) => block.length >= 20 || /^={1,4}\s/.test(block) || /^\*\s/.test(block))
      .join('\n\n')
      .slice(0, 60000);

    const wordCount = extractedText.split(/\s+/).filter(Boolean).length;
    if (wordCount < 20) {
      return res.status(422).json({
        error: 'O wiki externo consultado não retornou conteúdo textual suficiente para adaptação.',
      });
    }

    const sections: string[] = [];
    for (const hm of extractedText.matchAll(/^==\s*([^=\n]+?)\s*==$/gm)) {
      const sTitle = hm[1].trim();
      if (sTitle) sections.push(sTitle);
    }

    return res.json({
      title: cleanTitle || parsedFinal.hostname,
      siteName: decodeHtmlEntitiesBasic(siteNameMatch).trim(),
      sourceUrl: finalUrl,
      isMediaWiki,
      sections: sections.slice(0, 20),
      categories: Array.from(categoriesSet).slice(0, 10),
      rawWikiContent: extractedText,
      wordCount,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    const msg = err?.message || 'Erro ao importar conteúdo do wiki externo.';
    const status = msg.includes('WZ5.07.PA.00')
      ? 400
      : msg.includes('bloqueada') || msg.includes('bloqueado') || msg.includes('privado')
        ? 403
        : 500;
    return res.status(status).json({ error: msg });
  }
});

// WZ5.07.22H.00 + WZ5.07.LY.00 + WZ5.07.MH.00:
// Adaptação em tempo real via Gemini integrado ao Google AI Studio para padrão Wiki Markdown + todas as referências
app.post('/api/wz507/gemini-adapt-article', async (req: Request, res: Response) => {
  try {
    const verifiedUser = await authenticateGeminiRequest(req, res);
    if (!verifiedUser) return;

    const rateCheck = checkGeminiRateLimit(verifiedUser.uid);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error: `Limite de requisições Gemini atingido. Tente novamente em ${rateCheck.retryAfter}s.`,
      });
    }

    const {
      mode = 'scientific',
      title,
      authors = [],
      venue = 'WikiWorldWeb',
      year = new Date().getFullYear(),
      volume,
      issue,
      pages,
      doi,
      url,
      pdfUrl,
      abstractOrContent = '',
      keywords = [],
      categories = [],
      targetCategory = 'Artigos Científicos',
      language = 'Português',
    } = req.body || {};

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'O título do artigo de origem é obrigatório.' });
    }

    if (mode === 'external_wiki' && typeof url === 'string' && isBlockedWikipediaUrl(url)) {
      return res.status(400).json({
        error: 'Operação negada pela diretiva WZ5.07.PA.00: Wikipédia não pode ser importada.',
      });
    }

    const sourceMeta: ReferenceSourceInput = {
      title: title.trim(),
      authors: Array.isArray(authors) && authors.length > 0 ? authors.map(String) : [String(venue || 'WikiWorldWeb')],
      venue: String(venue || (mode === 'scientific' ? 'SciELO / Repositório Científico' : 'Wiki Externa')),
      year: year || new Date().getFullYear(),
      volume: volume ? String(volume) : undefined,
      issue: issue ? String(issue) : undefined,
      pages: pages ? String(pages) : undefined,
      doi: doi ? String(doi) : undefined,
      url: url ? String(url) : pdfUrl ? String(pdfUrl) : undefined,
      abstract: String(abstractOrContent || '').slice(0, 800),
      type: mode === 'scientific' ? 'article' : 'wiki',
    };

    const allReferences = generateAllReferenceFormats(sourceMeta);

    const ai = getGemini();
    const prompt = `Você é o editor-chefe enciclopédico da WikiWorldWeb operando dentro do Google AI Studio (Update Ciclo WZ5.07 — Especificações WZ5.07.LY.00, WZ5.07.22H.00 e WZ5.07.MH.00).

TAREFA:
Converta e adapte integralmente o conteúdo de origem abaixo para um artigo enciclopédico completo em PORTUGUÊS e no formato WIKI MARKDOWN OFICIAL DA WIKIWORLDWEB.

ORIGEM (${mode === 'scientific' ? 'Artigo Científico / SciELO / Acervo Acadêmico' : 'Wiki Externa Independente — Exceto Wikipédia'}):
- Título original: ${sourceMeta.title}
- Autores/Fonte: ${(sourceMeta.authors || []).join(', ')}
- Veículo / Plataforma: ${sourceMeta.venue}
- Ano: ${sourceMeta.year}
${sourceMeta.doi ? `- DOI: ${sourceMeta.doi}` : ''}
${sourceMeta.url ? `- URL Original: ${sourceMeta.url}` : ''}
${Array.isArray(keywords) && keywords.length > 0 ? `- Palavras-chave: ${keywords.join(', ')}` : ''}

TEXTO / RESUMO EXTRAÍDO DA FONTE:
"""
${String(abstractOrContent || title).slice(0, 16000)}
"""

REGRAS ESTRITAS DE PADRONIZAÇÃO WIKI MARKDOWN (WZ5.07.LY.00):
1. Título de nível 1 no topo no formato exato: = Título Enciclopédico em Português =
2. Logo após o título, insira uma caixa resumida {{Infobox|título=...|fonte=${sourceMeta.venue}|ano=${sourceMeta.year}${sourceMeta.doi ? `|doi=${sourceMeta.doi}` : ''}|idioma=${language}}}
3. Escreva um parágrafo introdutório enciclopédico claro iniciando com '''Nome do Assunto''' em negrito triplo e inclua ao menos uma nota de rodapé <ref>${allReferences.wikiMarkup}</ref>.
4. Organize o texto em seções Wiki padronizadas usando sinais de igual:
   == Contexto e Fundamentos ==
   == Análise e Metodologia == (ou == Estrutura e Características ==)
   == Resultados, Contribuições e Impacto ==
   == Veja Também == (com [[Artigos Relacionados]])
5. Use '''negrito''', ''itálico'', listas com * item, e citações diretas se houver. NUNCA use # único para título (use sempre == Seção ==), NUNCA deixe HTML bruto ou links de edição externa.
6. NÃO invente dados numéricos ausentes da fonte; sintetize fielmente o material fornecido com rigor enciclopédico e neutro.
7. Termine com [[Categoria:${targetCategory}]]${Array.isArray(categories) && categories.length > 0 ? ` e ${categories.slice(0, 3).map((c: string) => `[[Categoria:${c}]]`).join(' ')}` : ''}.

Responda APENAS com o texto final em Wiki Markdown, sem blocos \`\`\` e sem comentários fora do artigo.`;

    const { response, usedModel } = await generateWithFallback(
      ai,
      'gemini-4-hydrogen',
      { contents: prompt },
      45000
    );

    const rawAiText = response.text || '';
    if (!rawAiText.trim()) {
      return res.status(502).json({ error: 'O modelo Gemini retornou resposta vazia ao adaptar o artigo.' });
    }

    // Garante estrita padronização Wiki Markdown + inserção de todos os formatos de referência (WZ5.07.LY.00 + WZ5.07.MH.00)
    const standardized = standardizeToWikiMarkdown({
      rawContent: rawAiText,
      title: sourceMeta.title,
      category: targetCategory,
      sourceMeta,
      references: allReferences,
      extraCategories: Array.isArray(categories) ? categories : [],
      updateTag: mode === 'scientific' ? 'WZ5.07.1KW.00 / WZ5.07.22H.00' : 'WZ5.07.PA.00 / WZ5.07.22H.00',
    });

    const headingTitleMatch = standardized.wikitext.match(/^=\s+([^=\n]+?)\s+=$/m);
    const adaptedTitle = headingTitleMatch ? headingTitleMatch[1].trim() : sourceMeta.title;

    return res.json({
      title: adaptedTitle,
      wikitext: standardized.wikitext,
      references: standardized.references,
      categories: standardized.categories,
      usedModel,
      sourceMeta,
      generatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    const formatted = formatGeminiErrorMessage(err);
    return res.status(formatted.status).json({
      error: formatted.message,
    });
  }
});

}

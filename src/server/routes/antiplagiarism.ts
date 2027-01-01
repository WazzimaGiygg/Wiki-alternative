import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import {
  normalizeText,
  tokenizeWords,
  generateShingles,
  winnow,
  hashShingle,
  calculateContainment,
  calculateJaccard,
  extractMatchingExcerpts,
  extractCharacteristicPhrases,
  extractSearchQueriesFromDocument,
  prepareSourceDocument,
  analyzeParagraphDeterministically,
  calculateWeightedOverallSimilarity,
  detectLegitimateAbntCitation,
  detectInternalSelfDuplication,
  auditAbntCitationsAndReferences,
  classifyPreTextualOrReferencesParagraph,
  filterSourcesByIgnoredDomains,
  analyzeStylometryAndConsistency,
  analyzeForensicIntegrity,
  buildRankedSourcesFromParagraphs,
  fetchWikipediaPtSources,
  fetchWikipediaEnSources,
  fetchCrossrefSources,
  fetchOpenAlexSources,
  fetchArxivSources,
  fetchDoajSources,
  fetchSemanticScholarSources,
  fetchScieloPtSources,
  fetchPubmedSources,
  fetchEuropePmcSources,
  isSafePublicHttpUrl,
  SourceQueryResult,
  SourceStatusReport,
  PreparedSourceDocument,
  ParagraphSimilarityAnalysis,
} from '../../services/similarityEngine';
import { checkAntiplagiarismRateLimit, verifyFirebaseIdToken } from '../auth';
import {
  decodeHtmlEntitiesBasic,
  readResponseTextWithLimit,
  resolveClientIp,
  safePublicFetch,
} from '../httpSecurity';
import {
  formatGeminiErrorMessage,
  generateWithFallback,
  getGemini,
} from '../geminiClient';

export function registerAntiplagiarismRoutes(app: Express): void {
async function resolvePublicDoiOrUrlText(
  rawInput: string
): Promise<{ title: string; url: string; text: string; wordCount: number }> {
  const input = rawInput.trim();
  const doiMatch = input.match(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)?(10\.\d{4,9}\/[-._;()/:A-Z0-9]+)$/i);
  if (doiMatch) {
    const cleanDoi = doiMatch[1];
    const doiUrl = `https://doi.org/${cleanDoi}`;
    const [crossrefRes, openAlexRes] = await Promise.all([
      fetch(`https://api.crossref.org/works/${encodeURIComponent(cleanDoi)}`, {
        signal: AbortSignal.timeout(7000),
        headers: { 'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/5.0 (mailto:support@wikiworldweb.org)' },
      }).catch(() => null),
      fetch(`https://api.openalex.org/works/${encodeURIComponent(doiUrl)}`, {
        signal: AbortSignal.timeout(7000),
        headers: { 'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/5.0 (mailto:support@wikiworldweb.org)' },
      }).catch(() => null),
    ]);

    let title = `DOI ${cleanDoi}`;
    const textParts: string[] = [];

    if (crossrefRes && crossrefRes.ok) {
      const crJson: any = await crossrefRes.json().catch(() => null);
      const msg = crJson?.message;
      if (msg?.title?.[0]) title = String(msg.title[0]).replace(/<[^>]+>/g, ' ').trim();
      if (msg?.abstract) {
        textParts.push(String(msg.abstract).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      }
    }

    if (openAlexRes && openAlexRes.ok) {
      const oaJson: any = await openAlexRes.json().catch(() => null);
      if (oaJson?.title && title.startsWith('DOI ')) title = String(oaJson.title);
      if (oaJson?.abstract_inverted_index && typeof oaJson.abstract_inverted_index === 'object') {
        const pairs: Array<[number, string]> = [];
        for (const [word, idxs] of Object.entries(oaJson.abstract_inverted_index)) {
          if (Array.isArray(idxs)) {
            for (const pos of idxs) {
              if (typeof pos === 'number') pairs.push([pos, word]);
            }
          }
        }
        pairs.sort((a, b) => a[0] - b[0]);
        const oaAbstract = pairs.map((p) => p[1]).join(' ').trim();
        if (oaAbstract && textParts.length === 0) textParts.push(oaAbstract);
      }
    }

    const combinedText = [title, ...textParts].filter(Boolean).join('\n\n').trim();
    const wordCount = combinedText.split(/\s+/).filter(Boolean).length;
    if (wordCount < 5) {
      throw new Error('Não foi possível extrair resumo ou conteúdo textual suficiente para este DOI.');
    }
    return { title: title.slice(0, 180), url: doiUrl, text: combinedText.slice(0, 150000), wordCount };
  }

  let currentUrl = input;
  if (!/^https?:\/\//i.test(currentUrl)) {
    currentUrl = `https://${currentUrl}`;
  }

  const { finalUrl, response: res } = await safePublicFetch(currentUrl, {
    maxRedirects: 2,
    timeoutMs: 8500,
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; WikiWorldWeb-AntiplagiarismEngine/5.0)',
      Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
    },
  });

  const parsed = new URL(finalUrl);
  if (!res.ok) {
    throw new Error(`Falha ao acessar URL (HTTP ${res.status}).`);
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (
    contentType &&
    !contentType.includes('text/') &&
    !contentType.includes('html') &&
    !contentType.includes('xml') &&
    !contentType.includes('json')
  ) {
    throw new Error(`Tipo de conteúdo não suportado para extração direta (${contentType}).`);
  }

  const rawBody = await readResponseTextWithLimit(res, 1_500_000);
  const rawTitle =
    rawBody.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ||
    rawBody.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ||
    parsed.hostname;
  const cleanTitle = decodeHtmlEntitiesBasic(rawTitle.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);

  const strippedHtml = rawBody
    .replace(/<(script|style|noscript|svg|nav|footer|header|aside|iframe)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|h1|h2|h3|h4|li|blockquote|article|section|div|tr)>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  const plainText = decodeHtmlEntitiesBasic(strippedHtml)
    .split(/\n{2,}/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 25)
    .join('\n\n')
    .slice(0, 150000);

  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  if (wordCount < 15) {
    throw new Error('A página consultada não possui texto acadêmico/editorial suficiente para comparação.');
  }

  return {
    title: cleanTitle || parsed.hostname,
    url: finalUrl,
    text: plainText,
    wordCount,
  };
}

app.post('/api/antiplagiarism/fetch-url', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const authUser = token ? await verifyFirebaseIdToken(token) : null;
    const clientIp = resolveClientIp(req);

    const rateKey = authUser?.uid ? `url-uid:${authUser.uid}` : `url-ip:${clientIp}`;
    const rateCheck = checkAntiplagiarismRateLimit(rateKey, 20, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      if (rateCheck.retryAfter) res.setHeader('Retry-After', String(rateCheck.retryAfter));
      return res.status(429).json({
        error: `Limite de extrações atingido. Aguarde ${rateCheck.retryAfter}s.`,
      });
    }

    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl || rawUrl.length < 4 || rawUrl.length > 500) {
      return res.status(400).json({ error: 'Informe uma URL pública (HTTP/HTTPS) ou identificador DOI válido.' });
    }

    const extracted = await resolvePublicDoiOrUrlText(rawUrl);
    return res.json(extracted);
  } catch (err: any) {
    const msg = err?.message || 'Erro ao extrair texto da URL informada.';
    const status =
      msg.includes('SSRF') || msg.includes('bloqueada') || msg.includes('bloqueado') || msg.includes('privado')
        ? 403
        : 400;
    return res.status(status).json({ error: msg });
  }
});

// =============================================================
// 5. Rota Antiplágio & Análise de TCC (4.1.1.8P.5 & 4.1.1.RW.5)
// Protegida por Token de ID Firebase, Limite de Taxa e Restrições de Tamanho
// =============================================================
app.post('/api/antiplagiarism/analyze', async (req: Request, res: Response) => {
  try {
    // 0. Autenticação Opcional (Verificação Gratuita Aberta Estilo Plagius + Limite de Taxa Seguro)
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    let authUser: { uid: string; email?: string } | null = null;
    if (token) {
      authUser = await verifyFirebaseIdToken(token);
    }
    const isFreeGuestMode = !authUser || !authUser.uid;
    const clientIp = resolveClientIp(req);

    // 0.1 Limite de Requisições por Usuário ou IP (15 req / 10min autenticado, 10 req / 10min gratuito por IP)
    const rateKey = authUser?.uid ? `uid:${authUser.uid}` : `ip:${clientIp}`;
    const maxReqs = authUser?.uid ? 15 : 10;
    const rateCheck = checkAntiplagiarismRateLimit(rateKey, maxReqs, 10 * 60 * 1000);
    if (!rateCheck.allowed) {
      if (rateCheck.retryAfter) res.setHeader('Retry-After', String(rateCheck.retryAfter));
      return res.status(429).json({
        error: `Limite de requisições excedido. Aguarde ${rateCheck.retryAfter} segundos para realizar uma nova verificação gratuita.`,
        retryAfter: rateCheck.retryAfter,
      });
    }

    // 0.2 Validação do Corpo da Requisição e Limite de Tamanho (Payload Limit: máx. 300.000 caracteres)
    const {
      text,
      title = 'Trabalho de Conclusão de Curso (TCC)',
      studentName = 'Estudante Não Informado',
      advisorName = 'Orientador Acadêmico',
      advisorEmail = '',
      advisorUid = '',
      course = 'Graduação / Pós-Graduação',
      referenceText = '',
      referenceTitle = 'Documento-Base de Comparação',
      referenceDocuments = [],
      referenceUrls = [],
      paragraphPages = [],
      pdfPagesCount,
      removedHeadersFootersCount,
      pdfHiddenLayersCount,
      options = {},
    } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'O texto do trabalho para análise deve ser fornecido como string.' });
    }

    if (text.length > 300000) {
      return res.status(413).json({
        error: `Documento muito extenso (${text.length.toLocaleString('pt-BR')} caracteres). O limite máximo permitido para processamento é de 300.000 caracteres (aprox. 50.000 palavras).`,
      });
    }

    if (text.trim().length < 15) {
      return res.status(400).json({ error: 'O texto do documento deve conter ao menos 15 caracteres para permitir uma análise minimamente significativa.' });
    }

    const safeReferenceText =
      typeof referenceText === 'string' && referenceText.trim().length >= 25
        ? referenceText.slice(0, 150000).trim()
        : '';
    const safeReferenceTitle =
      typeof referenceTitle === 'string' && referenceTitle.trim()
        ? referenceTitle.trim().slice(0, 180)
        : 'Documento-Base de Comparação';

    const safeReferenceDocs: Array<{ title: string; text: string }> = Array.isArray(referenceDocuments)
      ? referenceDocuments
          .filter(
            (d: any) =>
              d &&
              typeof d.text === 'string' &&
              d.text.trim().length >= 25
          )
          .slice(0, 4)
          .map((d: any, idx: number) => ({
            title:
              typeof d.title === 'string' && d.title.trim()
                ? d.title.trim().slice(0, 180)
                : `Documento-Base PDF #${idx + 1}`,
            text: d.text.slice(0, 150000).trim(),
          }))
      : [];

    const sanitizedParagraphPages: number[] = Array.isArray(paragraphPages)
      ? paragraphPages.map((n: any) => (typeof n === 'number' && n >= 1 ? Math.round(n) : 0))
      : [];

    // 0.3 Configurações Ativas da Extensão plagiarism-checker (4.1.1.RW.5)
    const similarityAlertThreshold = typeof options.similarityAlertThreshold === 'number' ? options.similarityAlertThreshold : 15;
    const abntStrictMode = options.abntStrictMode !== false;
    const geminiDeepSemantic = options.geminiDeepSemantic !== false;
    const enableParaphraseDetection = options.enableParaphraseDetection !== false;
    const checkSelfPlagiarism = options.checkSelfPlagiarism !== false;
    const checkReferencesNbr6023 = options.checkReferencesNbr6023 !== false;
    const excludeReferencesFromScore = options.excludeReferencesFromScore !== false;
    const checkStylometryAndConsistency = options.checkStylometryAndConsistency !== false;
    const sanitizedIgnoredDomains: string[] = Array.isArray(options.ignoredDomains)
      ? options.ignoredDomains
          .filter((d: unknown): d is string => typeof d === 'string')
          .map((d: string) => d.trim())
          .filter((d: string) => d.length >= 3 && d.length <= 120)
          .slice(0, 20)
      : [];

    // 1. Divisão estruturada do documento em parágrafos com ID explícito, paginação PDF e detecção de seções bibliográficas/pré-textuais
    const rawParagraphs = text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 20);

    if (rawParagraphs.length === 0) {
      return res.status(400).json({ error: 'O documento não contém parágrafos legíveis para análise.' });
    }

    let searchOffset = 0;
    const taggedParagraphs = rawParagraphs.map((pText, idx) => {
      const foundPos = text.indexOf(pText, searchOffset);
      if (foundPos !== -1) searchOffset = foundPos + pText.length;
      const secClass = excludeReferencesFromScore
        ? classifyPreTextualOrReferencesParagraph(pText, text, foundPos)
        : { excluded: false };
      const mappedPage = sanitizedParagraphPages[idx] && sanitizedParagraphPages[idx] >= 1
        ? sanitizedParagraphPages[idx]
        : typeof pdfPagesCount === 'number' && pdfPagesCount > 1
        ? Math.min(pdfPagesCount, Math.max(1, Math.ceil(((idx + 1) / rawParagraphs.length) * pdfPagesCount)))
        : undefined;
      return {
        id: `p-${idx + 1}`,
        paragraphNumber: idx + 1,
        pageNumber: mappedPage,
        text: pText,
        isExcludedSection: secClass.excluded,
        excludedSectionReason: secClass.reason,
      };
    });

    const pageByParagraphNumber = new Map<number, number>();
    for (const tp of taggedParagraphs) {
      if (tp.pageNumber) pageByParagraphNumber.set(tp.paragraphNumber, tp.pageNumber);
    }

    // 2. Consulta Multi-Tópico (5 blocos pelo TCC) a Fontes Reais Externas e Internas (incl. SciELO PT e PubMed)
    const sourceStatusList: SourceStatusReport[] = [];
    const allSourceDocuments: SourceQueryResult[] = [];

    const searchQueries = extractSearchQueriesFromDocument(title, taggedParagraphs, 5);
    const activeQueries = searchQueries.length > 0 ? searchQueries.slice(0, 5) : [title];
    const topicKeywords = Array.from(
      new Set(
        activeQueries
          .join(' ')
          .split(/\s+/)
          .map((w: string) => normalizeText(w))
          .filter((w: string) => w.length > 3)
      )
    );

    function deduplicateSources(items: SourceQueryResult[]): SourceQueryResult[] {
      const seen = new Set<string>();
      const out: SourceQueryResult[] = [];
      for (const item of items) {
        const key = (item.url || item.title || '').trim().toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        out.push(item);
      }
      return out;
    }

    async function runMultiQuery<T extends { sources: SourceQueryResult[]; error?: string; latencyMs: number }>(
      fetcher: (q: string) => Promise<T>
    ): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
      const start = Date.now();
      const responses = await Promise.all(activeQueries.map((q) => fetcher(q)));
      const combined = deduplicateSources(responses.flatMap((r) => r.sources));
      const errors = responses.map((r) => r.error).filter(Boolean);
      return {
        sources: combined,
        error: combined.length === 0 && errors.length > 0 ? errors[0] : undefined,
        latencyMs: Date.now() - start,
      };
    }

    // Helper interno para carregar artigos da própria Wiki no Firestore ranqueados por relevância de palavras-chave
    async function fetchFirestoreWikiArticles(keywords: string[]): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
      const start = Date.now();
      try {
        const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
        if (!fs.existsSync(configPath)) {
          return { sources: [], error: 'Arquivo firebase-applet-config.json não localizado no servidor', latencyMs: 0 };
        }
        const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        const { initializeApp, getApps } = await import('firebase/app');
        const { getAuth, signInAnonymously } = await import('firebase/auth');
        const { getFirestore, collection, getDocs, limit, query } = await import('firebase/firestore');

        const appName = 'wiki-similarity-internal';
        const fbApp = getApps().find((a) => a.name === appName) || initializeApp(cfg, appName);
        const auth = getAuth(fbApp);
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
        const db = getFirestore(fbApp, cfg.firestoreDatabaseId);

        const [pagesSnap, articlesSnap, academicSnap] = await Promise.all([
          getDocs(query(collection(db, 'pages'), limit(50))).catch(() => ({ forEach: () => {} })),
          getDocs(query(collection(db, 'articles'), limit(50))).catch(() => ({ forEach: () => {} })),
          getDocs(query(collection(db, 'academic_publications'), limit(50))).catch(() => ({ forEach: () => {} })),
        ]);

        const candidates: Array<{ item: SourceQueryResult; score: number }> = [];
        const seen = new Set<string>();

        const scoreDoc = (docTitle: string, docContent: string): number => {
          if (keywords.length === 0) return 1;
          const haystack = normalizeText(`${docTitle} ${docContent.slice(0, 2000)}`);
          let hits = 0;
          for (const kw of keywords) {
            if (kw.length >= 4 && haystack.includes(kw)) hits++;
          }
          return hits;
        };

        (pagesSnap as any).forEach((doc: any) => {
          const data = doc.data();
          const pTitle = data.title || doc.id;
          const pContent = data.content || data.body || data.markdown || '';
          if (pContent && !seen.has(pTitle)) {
            seen.add(pTitle);
            candidates.push({
              score: scoreDoc(pTitle, pContent),
              item: {
                sourceName: 'Acervo Local da Wiki (Firestore: pages)',
                sourceType: 'firestore',
                title: pTitle,
                content: `${pTitle}. ${pContent}`,
                url: `/wiki/${encodeURIComponent(pTitle.replace(/\s+/g, '_'))}`,
              },
            });
          }
        });

        (articlesSnap as any).forEach((doc: any) => {
          const data = doc.data();
          const aTitle = data.title || data.name || doc.id;
          const aContent = data.content || data.text || '';
          if (aContent && !seen.has(aTitle)) {
            seen.add(aTitle);
            candidates.push({
              score: scoreDoc(aTitle, aContent),
              item: {
                sourceName: 'Enciclopédia WikiWorldWeb (Firestore: articles)',
                sourceType: 'firestore',
                title: aTitle,
                content: `${aTitle}. ${aContent}`,
                url: `/artigo/${encodeURIComponent(aTitle.replace(/\s+/g, '_'))}`,
              },
            });
          }
        });

        (academicSnap as any).forEach((doc: any) => {
          const data = doc.data();
          const acTitle = data.title || doc.id;
          const acContent = [data.abstract, data.content, data.summary, data.body].filter(Boolean).join('. ');
          if (acContent && !seen.has(acTitle)) {
            seen.add(acTitle);
            candidates.push({
              score: scoreDoc(acTitle, acContent),
              item: {
                sourceName: 'Repositório Acadêmico Interno (Firestore: academic_publications)',
                sourceType: 'firestore',
                title: acTitle,
                content: `${acTitle}. ${acContent}`,
                url: data.url || `/academico/${encodeURIComponent(doc.id)}`,
              },
            });
          }
        });

        candidates.sort((a, b) => b.score - a.score);
        const filtered = candidates.filter((c) => c.score > 0);
        const selected = (filtered.length > 0 ? filtered : candidates).slice(0, 30).map((c) => c.item);

        return { sources: selected, latencyMs: Date.now() - start };
      } catch (err: any) {
        return { sources: [], error: err?.message || String(err), latencyMs: Date.now() - start };
      }
    }

    async function runThrottledPubmedQueries(): Promise<{
      sources: SourceQueryResult[];
      error?: string;
      latencyMs: number;
    }> {
      const start = Date.now();
      const topQueries = activeQueries.slice(0, 2);
      const collected: SourceQueryResult[] = [];
      const errors: string[] = [];
      for (let i = 0; i < topQueries.length; i++) {
        if (i > 0) await new Promise((resolve) => setTimeout(resolve, 420));
        const resItem = await fetchPubmedSources(topQueries[i], 3, 9500);
        collected.push(...resItem.sources);
        if (resItem.error) errors.push(resItem.error);
      }
      const combined = deduplicateSources(collected);
      return {
        sources: combined,
        error: combined.length === 0 && errors.length > 0 ? errors[0] : undefined,
        latencyMs: Date.now() - start,
      };
    }

    // Executa consultas concorrentes às 11 bases abertas + Google Search Grounding (12 fontes)
    const [
      wikiPtRes,
      wikiEnRes,
      firestoreRes,
      crossrefRes,
      openalexRes,
      arxivRes,
      doajRes,
      semanticRes,
      scieloPtRes,
      pubmedRes,
      europePmcRes,
    ] = await Promise.all([
      runMultiQuery((q) => fetchWikipediaPtSources(q, 3)),
      runMultiQuery((q) => fetchWikipediaEnSources(q, 3)),
      fetchFirestoreWikiArticles(topicKeywords),
      runMultiQuery((q) => fetchCrossrefSources(q, 3)),
      runMultiQuery((q) => fetchOpenAlexSources(q, 3)),
      runMultiQuery((q) => fetchArxivSources(q, 3)),
      runMultiQuery((q) => fetchDoajSources(q, 3)),
      runMultiQuery((q) => fetchSemanticScholarSources(q, 3)),
      runMultiQuery((q) => fetchScieloPtSources(q, 3)),
      runThrottledPubmedQueries(),
      runMultiQuery((q) => fetchEuropePmcSources(q, 3)),
    ]);

    sourceStatusList.push({
      source: 'wikipedia',
      displayName: 'Wikipédia Lusófona (MediaWiki pt.wikipedia.org)',
      status: wikiPtRes.error ? 'failed' : wikiPtRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: wikiPtRes.sources.length,
      error: wikiPtRes.error,
      latencyMs: wikiPtRes.latencyMs,
    });
    allSourceDocuments.push(...wikiPtRes.sources);

    sourceStatusList.push({
      source: 'wikipedia_en',
      displayName: 'Wikipedia English (MediaWiki en.wikipedia.org)',
      status: wikiEnRes.error ? 'failed' : wikiEnRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: wikiEnRes.sources.length,
      error: wikiEnRes.error,
      latencyMs: wikiEnRes.latencyMs,
    });
    allSourceDocuments.push(...wikiEnRes.sources);

    sourceStatusList.push({
      source: 'firestore',
      displayName: 'Acervo da Própria Wiki & Repositório Acadêmico (Firestore)',
      status: firestoreRes.error ? 'failed' : firestoreRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: firestoreRes.sources.length,
      error: firestoreRes.error,
      latencyMs: firestoreRes.latencyMs,
    });
    allSourceDocuments.push(...firestoreRes.sources);

    sourceStatusList.push({
      source: 'crossref',
      displayName: 'Crossref (DOIs, Títulos e Resumos Acadêmicos)',
      status: crossrefRes.error ? 'failed' : crossrefRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: crossrefRes.sources.length,
      error: crossrefRes.error,
      latencyMs: crossrefRes.latencyMs,
    });
    allSourceDocuments.push(...crossrefRes.sources);

    sourceStatusList.push({
      source: 'openalex',
      displayName: 'OpenAlex (Base Global de Artigos Científicos)',
      status: openalexRes.error ? 'failed' : openalexRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: openalexRes.sources.length,
      error: openalexRes.error,
      latencyMs: openalexRes.latencyMs,
    });
    allSourceDocuments.push(...openalexRes.sources);

    sourceStatusList.push({
      source: 'scielo_pt',
      displayName: 'SciELO / Literatura Lusófona (OpenAlex PT)',
      status: scieloPtRes.error ? 'failed' : scieloPtRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: scieloPtRes.sources.length,
      error: scieloPtRes.error,
      latencyMs: scieloPtRes.latencyMs,
    });
    allSourceDocuments.push(...scieloPtRes.sources);

    sourceStatusList.push({
      source: 'arxiv',
      displayName: 'arXiv.org (Preprints Científicos e Computação)',
      status: arxivRes.error ? 'failed' : arxivRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: arxivRes.sources.length,
      error: arxivRes.error,
      latencyMs: arxivRes.latencyMs,
    });
    allSourceDocuments.push(...arxivRes.sources);

    sourceStatusList.push({
      source: 'doaj',
      displayName: 'DOAJ (Periódicos Científicos de Acesso Aberto)',
      status: doajRes.error ? 'failed' : doajRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: doajRes.sources.length,
      error: doajRes.error,
      latencyMs: doajRes.latencyMs,
    });
    allSourceDocuments.push(...doajRes.sources);

    sourceStatusList.push({
      source: 'semantic_scholar',
      displayName: 'Semantic Scholar Graph API (200M+ Artigos Científicos)',
      status: semanticRes.error ? 'failed' : semanticRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: semanticRes.sources.length,
      error: semanticRes.error,
      latencyMs: semanticRes.latencyMs,
    });
    allSourceDocuments.push(...semanticRes.sources);

    sourceStatusList.push({
      source: 'pubmed',
      displayName: 'PubMed / MEDLINE (NCBI E-utilities Biomédicas)',
      status: pubmedRes.error ? 'failed' : pubmedRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: pubmedRes.sources.length,
      error: pubmedRes.error,
      latencyMs: pubmedRes.latencyMs,
    });
    allSourceDocuments.push(...pubmedRes.sources);

    sourceStatusList.push({
      source: 'europe_pmc',
      displayName: 'Europe PMC (EMBL-EBI Open Science & PMC)',
      status: europePmcRes.error ? 'failed' : europePmcRes.sources.length > 0 ? 'success' : 'no_matches',
      itemsCount: europePmcRes.sources.length,
      error: europePmcRes.error,
      latencyMs: europePmcRes.latencyMs,
    });
    allSourceDocuments.push(...europePmcRes.sources);

    const safeRefUrls: string[] = Array.isArray(referenceUrls)
      ? referenceUrls.filter((u: unknown): u is string => typeof u === 'string' && u.trim().length >= 4).slice(0, 3)
      : [];

    const fetchedUrlDocs: Array<{ title: string; text: string; url?: string }> = [];
    if (safeRefUrls.length > 0) {
      const settledUrls = await Promise.allSettled(safeRefUrls.map((u) => resolvePublicDoiOrUrlText(u)));
      for (const s of settledUrls) {
        if (s.status === 'fulfilled' && s.value.text) {
          fetchedUrlDocs.push({ title: s.value.title, text: s.value.text, url: s.value.url });
        }
      }
    }

    const combinedCustomRefs: Array<{ title: string; text: string; url?: string }> = [
      ...(safeReferenceText ? [{ title: safeReferenceTitle, text: safeReferenceText }] : []),
      ...safeReferenceDocs,
      ...fetchedUrlDocs,
    ];

    if (combinedCustomRefs.length > 0) {
      for (const refDocItem of [...combinedCustomRefs].reverse()) {
        allSourceDocuments.unshift({
          sourceName: 'Documento-Base de Referência Fornecido',
          sourceType: 'custom_reference',
          title: refDocItem.title,
          content: refDocItem.text,
        });
      }
      sourceStatusList.push({
        source: 'custom_reference',
        displayName: `Comparação Direta (${combinedCustomRefs.map((d) => d.title.slice(0, 25)).join(', ')})`,
        status: 'success',
        itemsCount: combinedCustomRefs.length,
        latencyMs: 1,
      });
    }

    // 3. Extração de frases características de cada parágrafo para busca literal via Google Search Grounding
    const groundingStart = Date.now();
    let groundingError: string | undefined;
    let groundingMatchesCount = 0;
    const allCharacteristicPhrases: string[] = [];

    for (const p of taggedParagraphs) {
      const phrases = extractCharacteristicPhrases(p.text);
      for (const phrase of phrases) {
        if (phrase && phrase.length >= 18 && !allCharacteristicPhrases.includes(phrase)) {
          allCharacteristicPhrases.push(phrase);
        }
      }
    }

    let geminiQuotaExhausted = false;
    if (allCharacteristicPhrases.length > 0) {
      try {
        const ai = getGemini();
        const sampledPhrases = allCharacteristicPhrases.slice(0, 8);
        const searchPrompt = `Pesquise na internet correspondências e fontes acadêmicas para as seguintes passagens:\n${sampledPhrases.map((q) => `"${q}"`).join('\n')}\nCite textualmente trechos correspondentes e aponte as publicações encontradas.`;

        const { response } = await generateWithFallback(
          ai,
          'gemini-4-hydrogen',
          {
            contents: searchPrompt,
            config: {
              tools: [{ googleSearch: {} }],
            },
          },
          30000,
          { respectQuotaCooldown: true }
        );

        const groundingMeta = (response as any)?.candidates?.[0]?.groundingMetadata;
        const supports: any[] = Array.isArray(groundingMeta?.groundingSupports) ? groundingMeta.groundingSupports : [];
        const responseText: string = typeof response?.text === 'string' ? response.text : '';

        if (groundingMeta && Array.isArray(groundingMeta.groundingChunks)) {
          groundingMeta.groundingChunks.forEach((chunk: any, chunkIdx: number) => {
            if (chunk?.web && chunk.web.uri) {
              const gTitle = chunk.web.title || 'Artigo / Repositório Web';
              const gSnippet = chunk.web.snippet || '';
              const supportTexts = supports
                .filter((s) => Array.isArray(s?.groundingChunkIndices) && s.groundingChunkIndices.includes(chunkIdx))
                .map((s) => s?.segment?.text)
                .filter(Boolean);

              const combinedContent = [gTitle, gSnippet, ...supportTexts]
                .filter(Boolean)
                .join(' ')
                .trim();

              const finalGContent =
                combinedContent.split(/\s+/).length >= 12 || !responseText
                  ? combinedContent
                  : `${combinedContent} ${responseText.slice(0, 1200)}`.trim();

              allSourceDocuments.push({
                sourceName: 'Google Search Grounding (Frases entre aspas)',
                sourceType: 'web',
                title: gTitle,
                url: chunk.web.uri,
                content: finalGContent,
              });
              groundingMatchesCount++;
            }
          });
        }
      } catch (gErr: any) {
        const formatted = formatGeminiErrorMessage(gErr);
        if (formatted.status === 429) {
          geminiQuotaExhausted = true;
        }
        groundingError = formatted.message;
      }
    }

    sourceStatusList.push({
      source: 'google_grounding',
      displayName: 'Google Search Grounding (Frases Características entre Aspas)',
      status: groundingError ? 'failed' : groundingMatchesCount > 0 ? 'success' : 'no_matches',
      itemsCount: groundingMatchesCount,
      error: groundingError,
      latencyMs: Date.now() - groundingStart,
    });

    // Deduplica fontes agregadas e aplica filtro de domínios ignorados antes de gerar shingles
    let uniqueAllSources = filterSourcesByIgnoredDomains(
      deduplicateSources(allSourceDocuments),
      sanitizedIgnoredDomains
    );

    // 4. Preparação determinística dos documentos de fonte com Winnowing (k=5, k=3, skip-grams, radicais e conceitos multilíngues)
    let preparedSources: PreparedSourceDocument[] = uniqueAllSources.map((src) =>
      prepareSourceDocument(src.title, src.content, src.url, src.sourceType, 5, 4, {
        doi: src.doi,
        publishedYear: src.publishedYear,
        authors: src.authors,
      })
    );

    // 4.1 Auditoria Forense Anti-Evasão (homóglifos, zero-width, bidi, citações anômalas + camadas ocultas PDF)
    const forensicIntegrity = analyzeForensicIntegrity(text, taggedParagraphs);
    const safeHiddenPdfLayersCount =
      typeof pdfHiddenLayersCount === 'number' && pdfHiddenLayersCount > 0
        ? Math.round(pdfHiddenLayersCount)
        : 0;
    if (safeHiddenPdfLayersCount > 0) {
      forensicIntegrity.pdfHiddenLayersCount = safeHiddenPdfLayersCount;
      forensicIntegrity.integrityScore = Math.max(
        0,
        forensicIntegrity.integrityScore - Math.min(40, safeHiddenPdfLayersCount * 2)
      );
      if (forensicIntegrity.status === 'limpo') {
        forensicIntegrity.status =
          safeHiddenPdfLayersCount >= 8 ? 'manipulacao_detectada' : 'suspeita_evasao';
      }
      forensicIntegrity.summary = `${forensicIntegrity.summary} Além disso, o escudo PDF expurgou ${safeHiddenPdfLayersCount} fragmento(s) oculto(s) (microfonte <2.8pt ou texto fora da página).`;
    }

    // 4.2 Estilometria determinística & Consistência NBR 10520:2023 (calculada antes para priorizar Passagem 2)
    const stylometryAudit = checkStylometryAndConsistency
      ? analyzeStylometryAndConsistency(text, taggedParagraphs)
      : undefined;
    const shiftParagraphMap = new Map(
      (stylometryAudit?.stylometry.stylisticShiftParagraphs || []).map((s) => [s.paragraphNumber, s])
    );

    // 5. Comparação determinística Passagem 1 por parágrafo
    const deterministicAnalyses: ParagraphSimilarityAnalysis[] = taggedParagraphs.map((p) => {
      if (p.isExcludedSection) {
        const words = tokenizeWords(normalizeText(p.text));
        return {
          paragraphId: p.id,
          paragraphNumber: p.paragraphNumber,
          originalText: p.text,
          normalizedText: normalizeText(p.text),
          wordCount: words.length,
          shingleCount: 0,
          containmentPercent: 0,
          jaccardPercent: 0,
          lexicalOverlapPercent: 0,
          shingle3Percent: 0,
          skipGramPercent: 0,
          crossLingualPercent: 0,
          synonymParaphrasePercent: 0,
          isLegitimateCitation: false,
          isExcludedSection: true,
          excludedSectionReason: p.excludedSectionReason,
          citationType: 'none',
          matchingExcerpts: [],
          matchedSources: [],
          characteristicPhrases: [],
          sentences: [],
        };
      }
      return analyzeParagraphDeterministically(p.id, p.paragraphNumber, p.text, preparedSources, 5, 4);
    });

    // 5.0 Passagem 2 Adaptativa: consulta frases características de parágrafos densos/estilometricamente anômalos ainda sem match
    const activeQueriesSet = new Set(activeQueries.map((q) => normalizeText(q)));
    const pass2Candidates = deterministicAnalyses
      .filter(
        (d) =>
          !d.isExcludedSection &&
          !d.isLegitimateCitation &&
          d.containmentPercent === 0 &&
          d.lexicalOverlapPercent < 40 &&
          (d.skipGramPercent || 0) < 35 &&
          (d.synonymParaphrasePercent || 0) < 40 &&
          d.wordCount >= 20
      )
      .sort((a, b) => {
        const aShift = shiftParagraphMap.has(a.paragraphNumber) ? 1 : 0;
        const bShift = shiftParagraphMap.has(b.paragraphNumber) ? 1 : 0;
        return bShift - aShift || b.wordCount - a.wordCount;
      })
      .slice(0, 3);

    if (pass2Candidates.length > 0) {
      const pass2Queries: string[] = [];
      for (const cand of pass2Candidates) {
        const seedPhrase = cand.characteristicPhrases?.[0] || cand.originalText.slice(0, 90);
        const qTokens = tokenizeWords(normalizeText(seedPhrase))
          .filter((w) => w.length >= 4 && !/^\d+$/.test(w))
          .slice(0, 6)
          .join(' ');
        if (qTokens.length >= 12 && !activeQueriesSet.has(qTokens) && !pass2Queries.includes(qTokens)) {
          pass2Queries.push(qTokens);
        }
      }

      if (pass2Queries.length > 0) {
        const pass2Results = await Promise.all(
          pass2Queries.flatMap((pq) => [
            fetchWikipediaPtSources(pq, 2, 6000),
            fetchCrossrefSources(pq, 2, 6000),
            fetchScieloPtSources(pq, 2, 6000),
          ])
        );
        const pass2RawSources = filterSourcesByIgnoredDomains(
          deduplicateSources(pass2Results.flatMap((r) => r.sources)),
          sanitizedIgnoredDomains
        );
        const existingUrlKeys = new Set(
          uniqueAllSources.map((s) => (s.url || s.title || '').trim().toLowerCase())
        );
        const freshSources = pass2RawSources.filter(
          (s) => !existingUrlKeys.has((s.url || s.title || '').trim().toLowerCase())
        );
        if (freshSources.length > 0) {
          uniqueAllSources = [...uniqueAllSources, ...freshSources];
          const freshPrepared = freshSources.map((src) =>
            prepareSourceDocument(src.title, src.content, src.url, src.sourceType, 5, 4, {
              doi: src.doi,
              publishedYear: src.publishedYear,
              authors: src.authors,
            })
          );
          preparedSources = [...preparedSources, ...freshPrepared];
          for (let i = 0; i < deterministicAnalyses.length; i++) {
            const cur = deterministicAnalyses[i];
            if (!cur.isExcludedSection && !cur.isLegitimateCitation && cur.containmentPercent === 0) {
              deterministicAnalyses[i] = analyzeParagraphDeterministically(
                cur.paragraphId,
                cur.paragraphNumber,
                cur.originalText,
                preparedSources,
                5,
                4
              );
            }
          }
        }
      }
    }

    // 5.1 Detecção de autoplágio / duplicação interna entre parágrafos do corpo do TCC
    const bodyParagraphsForInternalDup = taggedParagraphs.filter((p) => !p.isExcludedSection);
    const selfDuplicationResult = checkSelfPlagiarism
      ? detectInternalSelfDuplication(bodyParagraphsForInternalDup, 45)
      : { pairs: [], byParagraphNumber: new Map() };

    // 5.2 Auditoria cruzada NBR 10520 <-> NBR 6023
    const abntCrossReferenceAudit = checkReferencesNbr6023
      ? auditAbntCitationsAndReferences(text)
      : undefined;

    // 5.4 Sumário da comparação direta contra Documento-Base (se fornecido)
    let referenceComparisonSummary:
      | {
          referenceTitle: string;
          referenceWordCount: number;
          matchedParagraphsCount: number;
          maxContainmentPercent: number;
          avgContainmentPercent: number;
        }
      | undefined;
    if (combinedCustomRefs.length > 0) {
      const refMatches = deterministicAnalyses
        .map((d) => d.matchedSources.find((m) => m.sourceType === 'custom_reference'))
        .filter((m): m is NonNullable<typeof m> => Boolean(m));
      const maxC = refMatches.reduce((mx, m) => Math.max(mx, m.containmentPercent), 0);
      const avgC =
        refMatches.length > 0
          ? Math.round(refMatches.reduce((sum, m) => sum + m.containmentPercent, 0) / refMatches.length)
          : 0;
      const totalRefWords = combinedCustomRefs.reduce(
        (sum, d) => sum + d.text.split(/\s+/).filter(Boolean).length,
        0
      );
      referenceComparisonSummary = {
        referenceTitle:
          combinedCustomRefs.length === 1
            ? combinedCustomRefs[0].title
            : `${combinedCustomRefs.length} documentos-base comparados`,
        referenceWordCount: totalRefWords,
        matchedParagraphsCount: refMatches.length,
        maxContainmentPercent: maxC,
        avgContainmentPercent: avgC,
      };
    }

    // 6. Score Geral Ponderado pelo número de palavras dos parágrafos auditados + Média Lexical
    const { overallSimilarityScore, totalWords } = calculateWeightedOverallSimilarity(
      deterministicAnalyses,
      excludeReferencesFromScore
    );
    const originalityScore = Math.max(0, 100 - overallSimilarityScore);

    let lexicalWeightSum = 0;
    let synonymWeightSum = 0;
    let lexicalWordsSum = 0;
    for (const d of deterministicAnalyses) {
      if (!d.isLegitimateCitation && !d.isExcludedSection) {
        lexicalWeightSum += (d.lexicalOverlapPercent || 0) * d.wordCount;
        synonymWeightSum += (d.synonymParaphrasePercent || 0) * d.wordCount;
        lexicalWordsSum += d.wordCount;
      }
    }
    const averageLexicalOverlapScore = lexicalWordsSum > 0 ? Math.round(lexicalWeightSum / lexicalWordsSum) : 0;
    const averageSynonymParaphraseScore = lexicalWordsSum > 0 ? Math.round(synonymWeightSum / lexicalWordsSum) : 0;

    // 7. Parecer pedagógico e correções ABNT com Gemini 4 Hydrogen (ignora chamada extra se cota acabou no grounding)
    const explanationsMap = new Map<string, any>();
    if (geminiDeepSemantic && !geminiQuotaExhausted) {
      try {
        const ai = getGemini();
        const explainPayload = deterministicAnalyses
          .filter((d) => !d.isExcludedSection)
          .map((d) => {
          const selfMatch = selfDuplicationResult.byParagraphNumber.get(d.paragraphNumber);
          return {
            id: d.paragraphId,
            text: d.originalText,
            containmentPercent: d.containmentPercent,
            lexicalOverlapPercent: enableParaphraseDetection ? d.lexicalOverlapPercent : 0,
            shingle3Percent: enableParaphraseDetection ? d.shingle3Percent : 0,
            skipGramPercent: enableParaphraseDetection ? d.skipGramPercent || 0 : 0,
            crossLingualPercent: enableParaphraseDetection ? d.crossLingualPercent || 0 : 0,
            synonymParaphrasePercent: enableParaphraseDetection ? d.synonymParaphrasePercent || 0 : 0,
            selfDuplicationMatch: selfMatch || null,
            citationType: d.citationType,
            isLegitimateCitation: d.isLegitimateCitation,
            citationDetails: d.citationDetails,
            matchingExcerpts: d.matchingExcerpts.slice(0, 2).map((e) => ({
              matchedText: e.matchedText,
              sourceName: e.sourceName,
            })),
            matchedSources: d.matchedSources.slice(0, 2).map((s) => ({
              title: s.title,
              containmentPercent: s.containmentPercent,
              lexicalOverlapPercent: s.lexicalOverlapPercent,
              skipGramPercent: s.skipGramPercent,
              crossLingualPercent: s.crossLingualPercent,
              synonymParaphrasePercent: s.synonymParaphrasePercent,
            })),
          };
        });

        const explainPrompt = `Você é um avaliador de integridade acadêmica e especialista em normas ABNT (NBR 10520 e NBR 6023).
O motor determinístico de similaridade textual calculou contenção de shingles (k=5 e k=3), sobreposição lexical por radicais (detecção de paráfrase) e duplicação interna para o TCC "${title}".
Sua função é gerar EXCLUSIVAMENTE explicações pedagógicas para o orientador e sugestões de correção ABNT para cada parágrafo.
Configurações ativas: abntStrictMode=${abntStrictMode}, similarityAlertThreshold=${similarityAlertThreshold}%, enableParaphraseDetection=${enableParaphraseDetection}.

REGRAS RÍGIDAS:
- NUNCA modifique ou invente porcentagens de similaridade.
- Se isLegitimateCitation for true, mantenha status "regular".
- Se containmentPercent >= ${similarityAlertThreshold} e isLegitimateCitation for false, aponte risco de atenção do orientador ou cópia literal.
- Se lexicalOverlapPercent >= 48 ou shingle3Percent >= 25 sem citação de autor/ano, aponte possível paráfrase não atribuída ("possivel_parafrase_nao_atribuida").
- Se selfDuplicationMatch estiver presente com similarityPercent >= 55, aponte duplicação interna ("autoplagio_duplicacao_interna").
- Para cada item com 'id', forneça:
  - "status": "regular" | "atencao_orientador" | "inconformidade_abnt" | "risco_plagio_critico"
  - "issueType": "sem_citacao" | "citacao_direta_sem_pagina" | "citacao_longa_sem_recuo" | "possivel_parafrase_nao_atribuida" | "copia_literal_suspeita" | "referencia_incompleta" | "autoplagio_duplicacao_interna" | "nenhum"
  - "description": explicação concisa do diagnóstico
  - "advisorNote": apontamento claro e construtivo para o orientador do TCC
  - "suggestedCorrection": sugestão de reescrita em estrita conformidade com a ABNT
  - "abntRule": norma ABNT aplicável (ex: NBR 10520 item 5.1, 5.2, 5.3 ou NBR 6023)

Parágrafos auditados:
${JSON.stringify(explainPayload, null, 2)}

Retorne APENAS um JSON no seguinte formato:
{
  "explanations": [
    {
      "id": "p-1",
      "status": "regular | atencao_orientador | inconformidade_abnt | risco_plagio_critico",
      "issueType": "...",
      "description": "...",
      "advisorNote": "...",
      "suggestedCorrection": "...",
      "abntRule": "..."
    }
  ]
}`;

        const { response } = await generateWithFallback(
          ai,
          'gemini-4-hydrogen',
          {
            contents: explainPrompt,
            config: {
              systemInstruction: 'Você gera apenas pareceres pedagógicos e correções ABNT sem alterar métricas calculadas.',
              responseMimeType: 'application/json',
            },
          },
          35000,
          { respectQuotaCooldown: true }
        );

        const rawJsonText = String(response.text || '{}')
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();
        const parsed = JSON.parse(rawJsonText || '{}');
        if (Array.isArray(parsed?.explanations)) {
          for (const exp of parsed.explanations) {
            if (exp && exp.id) {
              explanationsMap.set(String(exp.id).trim(), exp);
            }
          }
        }
      } catch {
        // Adota heurísticas determinísticas ABNT silenciosamente se a cota Gemini estiver indisponível
      }
    }

    // 8. Mescla dos dados determinísticos calculados com salvaguardas e explicações pedagógicas ABNT
    let advisorAttentionCount = 0;
    let abntIssuesCount = 0;
    let criticalCount = 0;

    const criticalThreshold = Math.max(30, similarityAlertThreshold * 1.8);
    const warningThreshold = similarityAlertThreshold;

    const finalParagraphs = deterministicAnalyses.map((d) => {
      const exp = explanationsMap.get(d.paragraphId);
      const hasQuotes = /["“][^"”]{5,}["”]/.test(d.originalText);
      const hasPage = /p\.\s*\d+|pp\.\s*\d+-\d+/i.test(d.originalText);
      const hasAnyCitation = d.citationType !== 'none';
      const selfDup = selfDuplicationResult.byParagraphNumber.get(d.paragraphNumber) || null;
      const effectiveLexical = enableParaphraseDetection ? d.lexicalOverlapPercent : 0;
      const effectiveShingle3 = enableParaphraseDetection ? d.shingle3Percent : 0;
      const effectiveSkipGram = enableParaphraseDetection ? d.skipGramPercent || 0 : 0;
      const effectiveCrossLingual = enableParaphraseDetection ? d.crossLingualPercent || 0 : 0;
      const effectiveSynonym = enableParaphraseDetection ? d.synonymParaphrasePercent || 0 : 0;

      let status = exp?.status;
      let issueType = exp?.issueType;
      let description = exp?.description;
      let advisorNote = exp?.advisorNote;
      let suggestedCorrection = exp?.suggestedCorrection;
      let abntRule = exp?.abntRule;

      const shiftItem = shiftParagraphMap.get(d.paragraphNumber);

      if (d.isExcludedSection) {
        status = 'regular';
        issueType = 'nenhum';
        description = d.excludedSectionReason || 'Elemento pré-textual ou referência bibliográfica excluída do cálculo de similaridade.';
        advisorNote = 'Trecho mantido para auditoria formal NBR 6023 e excluído do percentual de plágio.';
        suggestedCorrection = d.originalText;
        abntRule = 'ABNT NBR 6023 (Seção de Referências / Elementos Pré-Textuais)';
      } else if (d.isLegitimateCitation) {
        status = 'regular';
        issueType = 'nenhum';
        description = `Citação textual direta devidamente atribuída (${d.citationDetails?.author}, ${d.citationDetails?.year}, p. ${d.citationDetails?.page}). Isenta de plágio segundo a ABNT NBR 10520.`;
        advisorNote = 'Citação regular conforme as normas ABNT NBR 10520 (autoria, data e página indicadas).';
        suggestedCorrection = d.originalText;
        abntRule = 'ABNT NBR 10520 - Citações diretas com autoria, ano e página';
      } else {
        // Salvaguardas determinísticas obrigatórias
        if (d.containmentPercent >= criticalThreshold) {
          status = 'risco_plagio_critico';
          issueType = 'copia_literal_suspeita';
          if (!description) {
            description = `Elevada contenção textual (${d.containmentPercent}% >= limite ${criticalThreshold}%) detectada em fontes consultadas sem citação formal entre aspas.`;
          }
          if (!advisorNote) {
            advisorNote = 'Exigir do estudante a inclusão de aspas e indicação da publicação de origem com página.';
          }
          if (!suggestedCorrection) {
            suggestedCorrection = `"${d.originalText}" (AUTOR, ano, p. xx).`;
          }
          abntRule = abntRule || 'ABNT NBR 10520 - Item 5.1 / Código de Ética Acadêmica';
        } else if (abntStrictMode && hasQuotes && !hasPage) {
          status = 'inconformidade_abnt';
          issueType = 'citacao_direta_sem_pagina';
          description = description || 'Citação textual direta sem indicação da página de origem (NBR 10520 item 5.1 - Modo ABNT Estrito).';
          advisorNote = advisorNote || 'Solicitar ao aluno a página exata da publicação consultada para a citação literal.';
          suggestedCorrection = suggestedCorrection || d.originalText.replace(/(\((?:[A-ZÀ-Ú\s;&.\-]+),\s*(?:19|20)\d{2}[a-z]?)(\))/g, '$1, p. xx$2');
          abntRule = 'ABNT NBR 10520 - Item 5.1 (Obrigatoriedade de indicação da página em citações diretas)';
        } else if (abntStrictMode && hasQuotes && d.wordCount > 45) {
          status = 'inconformidade_abnt';
          issueType = 'citacao_longa_sem_recuo';
          description = description || 'Citação direta com mais de 3 linhas mantida com aspas no corpo do parágrafo (NBR 10520 item 5.3).';
          advisorNote = advisorNote || 'Formatar em bloco isolado com recuo de 4 cm da margem esquerda, fonte reduzida e sem aspas.';
          suggestedCorrection = suggestedCorrection || `[Recuo 4cm, fonte 10, espaçamento simples, sem aspas]:\n${d.originalText.replace(/["“”]/g, '')}`;
          abntRule = 'ABNT NBR 10520 - Item 5.3 (Citações com mais de 3 linhas destacadas)';
        } else if (d.containmentPercent >= warningThreshold) {
          if (!status || status === 'regular') status = 'atencao_orientador';
          issueType = issueType && issueType !== 'nenhum' ? issueType : 'possivel_parafrase_nao_atribuida';
          description = description || `Contenção (${d.containmentPercent}%) atinge o limite de alerta configurado (${warningThreshold}%).`;
          advisorNote = advisorNote || 'Verificar se o estudante realizou paráfrase ou aproveitamento de fonte externa sem atribuir autoria.';
          suggestedCorrection = suggestedCorrection || `${d.originalText} (AUTOR, ano).`;
          abntRule = abntRule || 'ABNT NBR 10520 - Item 5.2 (Citações indiretas no texto acadêmico)';
        } else if (
          enableParaphraseDetection &&
          !hasAnyCitation &&
          (effectiveLexical >= 48 ||
            effectiveShingle3 >= 25 ||
            effectiveSkipGram >= 42 ||
            effectiveSynonym >= 45 ||
            effectiveCrossLingual >= 55)
        ) {
          if (!status || status === 'regular') status = 'atencao_orientador';
          issueType = 'possivel_parafrase_nao_atribuida';
          const signals: string[] = [];
          if (effectiveSynonym >= 45) signals.push(`sinonímia canônica ${effectiveSynonym}%`);
          if (effectiveLexical >= 48) signals.push(`radicais ${effectiveLexical}%`);
          if (effectiveShingle3 >= 25) signals.push(`k=3 ${effectiveShingle3}%`);
          if (effectiveSkipGram >= 42) signals.push(`skip-gram ${effectiveSkipGram}%`);
          if (effectiveCrossLingual >= 55) signals.push(`tradução EN↔PT ${effectiveCrossLingual}%`);
          description =
            description ||
            `Indício de paráfrase/tradução em mosaico ou troca de sinônimos sem atribuição de fonte (${signals.join(', ')}).`;
          advisorNote =
            advisorNote ||
            'Avaliar se o trecho reescreve ou traduz ideias de fonte consultada sem citar o autor (ABNT NBR 10520 item 5.2).';
          suggestedCorrection =
            suggestedCorrection || `Segundo Autor (ano), ${d.originalText.charAt(0).toLowerCase() + d.originalText.slice(1)}`;
          abntRule = abntRule || 'ABNT NBR 10520 - Item 5.2 (Paráfrase e Citação Indireta)';
        } else if (checkSelfPlagiarism && selfDup && selfDup.similarityPercent >= 55) {
          if (!status || status === 'regular') status = 'atencao_orientador';
          issueType = 'autoplagio_duplicacao_interna';
          description = description || `Duplicação interna relevante (${selfDup.similarityPercent}% de similaridade com o parágrafo § ${selfDup.otherParagraphNumber} do próprio TCC).`;
          advisorNote = advisorNote || `Orientar o estudante a revisar a redundância textual com o parágrafo § ${selfDup.otherParagraphNumber} para evitar repetição mecânica.`;
          suggestedCorrection = suggestedCorrection || d.originalText;
          abntRule = abntRule || 'Coesão e Originalidade Acadêmica (Redundância / Autoplágio Interno)';
        } else if (!status || !geminiDeepSemantic) {
          status = 'regular';
          issueType = 'nenhum';
          description = 'Parágrafo com redação autoral e conformidade textual.';
          advisorNote = 'Redação satisfatória para leitura do orientador.';
          suggestedCorrection = d.originalText;
          abntRule = 'ABNT NBR 10520 / NBR 6023';
        }
      }

      if (status === 'atencao_orientador') advisorAttentionCount++;
      if (status === 'inconformidade_abnt') abntIssuesCount++;
      if (status === 'risco_plagio_critico') criticalCount++;

      return {
        id: d.paragraphId,
        paragraphNumber: d.paragraphNumber,
        pageNumber: pageByParagraphNumber.get(d.paragraphNumber),
        excerpt: d.originalText,
        wordCount: d.wordCount,
        status: status || 'regular',
        issueType: issueType || 'nenhum',
        description: description || 'Redação acadêmica auditada.',
        advisorNote: advisorNote || 'Sem pendências para o orientador.',
        suggestedCorrection: suggestedCorrection || d.originalText,
        abntRule: abntRule || 'ABNT NBR 10520 / NBR 6023',
        similarityPercentage: d.containmentPercent,
        containmentPercent: d.containmentPercent,
        jaccardPercent: d.jaccardPercent,
        lexicalOverlapPercent: effectiveLexical,
        shingle3Percent: effectiveShingle3,
        skipGramPercent: effectiveSkipGram,
        crossLingualPercent: effectiveCrossLingual,
        synonymParaphrasePercent: effectiveSynonym,
        selfDuplicationMatch: selfDup,
        citationType: d.citationType,
        isLegitimateCitation: d.isLegitimateCitation,
        isExcludedSection: d.isExcludedSection || false,
        excludedSectionReason: d.excludedSectionReason,
        stylometryAnomaly: Boolean(shiftItem),
        stylometryNote: shiftItem?.reason,
        reviewStatus: 'pending' as const,
        citationDetails: d.citationDetails,
        matchingExcerpts: d.matchingExcerpts,
        characteristicPhrases: d.characteristicPhrases,
        matchedSourceHint: d.matchedSources.length > 0 ? d.matchedSources[0].title : undefined,
        matchedSources: d.matchedSources.map((ms) => ({
          title: ms.title,
          url: ms.url || '',
          similarityPercent: ms.containmentPercent,
          similarity: ms.containmentPercent,
          domain: ms.url ? (() => { try { return new URL(ms.url).hostname; } catch { return ms.title; } })() : ms.title,
          sourceType: ms.sourceType,
          doi: ms.doi,
          publishedYear: ms.publishedYear,
          authors: ms.authors,
        })),
        sentences: d.sentences,
      };
    });

    const rankedSources = buildRankedSourcesFromParagraphs(finalParagraphs);

    let riskLevel: 'baixo' | 'moderado' | 'alto' | 'critico' = 'baixo';
    if (criticalCount > 0 || overallSimilarityScore >= Math.max(30, similarityAlertThreshold * 1.8)) {
      riskLevel = 'critico';
    } else if (abntIssuesCount > 3 || overallSimilarityScore >= similarityAlertThreshold) {
      riskLevel = 'alto';
    } else if (
      advisorAttentionCount > 2 ||
      overallSimilarityScore >= Math.max(5, similarityAlertThreshold * 0.5) ||
      averageLexicalOverlapScore >= 45
    ) {
      riskLevel = 'moderado';
    }

    const groundingSourcesUnified = uniqueAllSources
      .filter((s) => s.url)
      .map((s) => ({
        title: s.title,
        url: s.url!,
        snippet: s.content.slice(0, 180),
        similarityPercent: undefined,
        similarity: undefined,
        domain: (() => { try { return new URL(s.url!).hostname; } catch { return s.sourceName; } })(),
        sourceType: s.sourceType,
        publishedYear: s.publishedYear,
        doi: s.doi,
        authors: s.authors,
      }));

    const dynamicRecommendations: string[] = [
      'Conferir paginação em todas as citações textuais diretas curtas (ABNT NBR 10520 item 5.1).',
      'Formatar citações diretas longas (> 3 linhas) em parágrafo destacado com recuo de 4 cm, fonte reduzida e sem aspas.',
    ];
    if (abntCrossReferenceAudit && abntCrossReferenceAudit.missingInReferences.length > 0) {
      dynamicRecommendations.push(
        `Incluir na lista de Referências (NBR 6023) as ${abntCrossReferenceAudit.missingInReferences.length} obra(s) citada(s) no corpo que não constam ao final: ${abntCrossReferenceAudit.missingInReferences.map((w) => `${w.author} (${w.year})`).slice(0, 5).join(', ')}.`
      );
    }
    if (abntCrossReferenceAudit && abntCrossReferenceAudit.uncitedReferences.length > 0) {
      dynamicRecommendations.push(
        `Revisar ${abntCrossReferenceAudit.uncitedReferences.length} entrada(s) listada(s) em Referências que não foram explicitamente citadas no corpo do trabalho.`
      );
    }
    if (stylometryAudit?.abntCaseConsistency && !stylometryAudit.abntCaseConsistency.isConsistent) {
      dynamicRecommendations.push(stylometryAudit.abntCaseConsistency.note);
    }
    if (stylometryAudit && stylometryAudit.stylometry.stylisticShiftParagraphs.length > 0) {
      dynamicRecommendations.push(
        `Revisar mudança abrupta de registro estilístico nos parágrafos: ${stylometryAudit.stylometry.stylisticShiftParagraphs.map((s) => `§ ${s.paragraphNumber}`).join(', ')}.`
      );
    }
    if (selfDuplicationResult.pairs.length > 0) {
      dynamicRecommendations.push(
        `Eliminar ou reformular ${selfDuplicationResult.pairs.length} par(es) de parágrafos com redundância interna (autoplágio/repetição) no próprio documento.`
      );
    }
    if (forensicIntegrity.status !== 'limpo') {
      dynamicRecommendations.unshift(forensicIntegrity.summary);
    }
    dynamicRecommendations.push(
      'Citações diretas entre aspas com indicação de autor, ano e página (ou apud conforme NBR 10520) foram reconhecidas e isentas de acusação de plágio.'
    );

    const fullReport = {
      id: `report-deterministic-${Date.now()}`,
      analyzedAt: new Date().toISOString(),
      tccTitle: title,
      studentName,
      advisorName,
      advisorEmail: advisorEmail || undefined,
      advisorUid: advisorUid || undefined,
      course,
      userUid: authUser?.uid,
      userEmail: authUser?.email,
      isFreeGuestMode,
      totalWords,
      totalParagraphs: finalParagraphs.length,
      pdfPagesCount: typeof pdfPagesCount === 'number' && pdfPagesCount >= 1 ? pdfPagesCount : undefined,
      removedHeadersFootersCount:
        typeof removedHeadersFootersCount === 'number' && removedHeadersFootersCount >= 0
          ? removedHeadersFootersCount
          : undefined,
      pdfHiddenLayersCount: safeHiddenPdfLayersCount > 0 ? safeHiddenPdfLayersCount : undefined,
      overallSimilarityScore,
      weightedSimilarityScore: overallSimilarityScore,
      originalityScore,
      averageLexicalOverlapScore,
      averageSynonymParaphraseScore,
      riskLevel,
      advisorAttentionCount,
      abntIssuesCount,
      paragraphs: finalParagraphs,
      rankedSources,
      executiveSummary: `Auditoria avançada gratuita e determinística concluída (${finalParagraphs.length} parágrafos${typeof pdfPagesCount === 'number' ? `, ${pdfPagesCount} páginas PDF` : ''}, ${totalWords} palavras). Contenção literal global ponderada (k=5): ${overallSimilarityScore}%, originalidade autoral de ${originalityScore}%${enableParaphraseDetection ? `, sobreposição por radicais de ${averageLexicalOverlapScore}% e sinonímia canônica de ${averageSynonymParaphraseScore}%` : ''}. Integridade forense Unicode: ${forensicIntegrity.integrityScore}/100. Identificados ${criticalCount} trecho(s) crítico(s), ${advisorAttentionCount} apontamento(s) para o orientador e ${abntIssuesCount} inconformidade(s) ABNT.${selfDuplicationResult.pairs.length > 0 ? ` Detectado(s) ${selfDuplicationResult.pairs.length} par(es) com repetição interna.` : ''}${referenceComparisonSummary ? ` Comparação direta com "${referenceComparisonSummary.referenceTitle}": ${referenceComparisonSummary.matchedParagraphsCount} parágrafo(s) coincidente(s) (máx. ${referenceComparisonSummary.maxContainmentPercent}%).` : ''} Fontes consultadas em passagem dupla: Wikipédia PT/EN, SciELO/OpenAlex PT, PubMed, Europe PMC, Acervo Wiki Firestore, Crossref, OpenAlex, Semantic Scholar, arXiv, DOAJ e Google Search Grounding.`,
      generalRecommendations: dynamicRecommendations,
      usedEngine: 'deterministic_shingles_sources' as const,
      engineLabel: geminiDeepSemantic
        ? 'Auditoria Forense Plagius-Style (Passagem Dupla + Sinonímia Anti-QuillBot + Skip-Gram/EN↔PT) + 12 Fontes + Gemini 4'
        : 'Auditoria Forense Plagius-Style (Passagem Dupla + Sinonímia Anti-QuillBot + Skip-Gram/EN↔PT) + 12 Fontes',
      isFallback: false,
      webGroundingSourcesCount: groundingSourcesUnified.length,
      groundingWebSources: groundingSourcesUnified,
      queriedSourcesStatus: sourceStatusList,
      abntCrossReferenceAudit,
      abntCaseConsistency: stylometryAudit?.abntCaseConsistency,
      stylometry: stylometryAudit?.stylometry,
      forensicIntegrity,
      referenceComparisonSummary,
      ignoredDomains: sanitizedIgnoredDomains,
      selfDuplicationPairs: selfDuplicationResult.pairs,
      optionsUsed: {
        similarityAlertThreshold,
        abntStrictMode,
        geminiDeepSemantic,
        enableParaphraseDetection,
        checkSelfPlagiarism,
        checkReferencesNbr6023,
        excludeReferencesFromScore,
        checkStylometryAndConsistency,
        ignoredDomains: sanitizedIgnoredDomains,
        hasCustomReference: combinedCustomRefs.length > 0,
      },
    };

    return res.json({ report: fullReport });
  } catch (err: any) {
    console.error('Erro na rota /api/antiplagiarism/analyze:', err);
    res.status(500).json({ error: err.message || 'Falha ao analisar documento.' });
  }
});

}

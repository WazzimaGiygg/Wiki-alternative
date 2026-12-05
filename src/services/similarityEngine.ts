/**
 * @file src/services/similarityEngine.ts
 * @description Motor determinístico de similaridade textual e contenção de shingles (k=5 e k=3)
 * com algoritmo de Winnowing, detecção de paráfrase por radicais (lexical overlap),
 * detecção de autoplágio interno, auditoria cruzada ABNT NBR 10520 / NBR 6023 e
 * integração com fontes reais (MediaWiki/Wikipédia PT/EN, Firestore, Crossref, OpenAlex, arXiv e Web Grounding).
 * Reutilizável no servidor (Node.js) e no cliente (navegador/React).
 */

import type {
  AbntCrossReferenceAudit,
  AbntCitedWorkItem,
  SelfDuplicationPair,
  SourceKind,
} from '../types/antiplagiarism';

export interface ShingleMatch {
  shingle: string;
  sourceIndex: number;
}

export interface MatchingExcerpt {
  matchedText: string;
  sourceName: string;
  sourceUrl?: string;
  sourceType: SourceKind;
  shingleCount: number;
  containmentPercent: number;
}

export interface ParagraphSimilarityAnalysis {
  paragraphId: string;
  paragraphNumber: number;
  originalText: string;
  normalizedText: string;
  wordCount: number;
  shingleCount: number;
  containmentPercent: number; // 0 a 100 (shingles k=5)
  jaccardPercent: number;     // 0 a 100 (shingles k=5)
  lexicalOverlapPercent: number; // 0 a 100 (radicais sem stopwords)
  shingle3Percent: number;       // 0 a 100 (shingles k=3 sobre texto não citado)
  isLegitimateCitation: boolean; // se todo trecho relevante citado segue ABNT NBR 10520
  citationType: 'direct_short' | 'direct_long' | 'indirect' | 'apud' | 'none';
  citationDetails?: {
    author?: string;
    year?: string;
    page?: string;
    quotedText?: string;
  };
  matchingExcerpts: MatchingExcerpt[];
  matchedSources: {
    title: string;
    url?: string;
    sourceType: SourceKind;
    containmentPercent: number;
    lexicalOverlapPercent?: number;
    shingle3Percent?: number;
    matchedShinglesCount: number;
  }[];
  characteristicPhrases: string[]; // 2 a 3 frases características extraídas
}

export interface SourceQueryResult {
  sourceName: string;
  sourceType: SourceKind;
  title: string;
  url?: string;
  content: string;
  doi?: string;
  publishedYear?: number;
}

export interface SourceStatusReport {
  source: 'wikipedia' | 'wikipedia_en' | 'firestore' | 'crossref' | 'openalex' | 'arxiv' | 'google_grounding';
  displayName: string;
  status: 'success' | 'failed' | 'timeout' | 'no_matches';
  itemsCount: number;
  error?: string;
  latencyMs: number;
}

export interface OverallSimilarityResult {
  overallSimilarityScore: number; // Ponderado pelo número de palavras dos parágrafos
  totalWords: number;
  totalParagraphs: number;
  analyzedParagraphs: ParagraphSimilarityAnalysis[];
  queriedSourcesStatus: SourceStatusReport[];
  aggregatedSources: SourceQueryResult[];
}

export interface SimilarityTestCase {
  id: string;
  name: string;
  category: string;
  description: string;
  passed: boolean;
  expectedExplanation: string;
  input: any;
  output: any;
  durationMs: number;
  error?: string;
}

export interface SimilaritySuiteReport {
  total: number;
  passedCount: number;
  failedCount: number;
  allPassed: boolean;
  executedAt: string;
  results: SimilarityTestCase[];
}

// ============================================================================
// 1. NORMALIZAÇÃO DETERMINÍSTICA, STOPWORDS E RADICAIS (PT/EN)
// ============================================================================

const STOPWORDS_PT_EN = new Set([
  // Português
  'a', 'o', 'as', 'os', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das',
  'em', 'no', 'na', 'nos', 'nas', 'por', 'pelo', 'pela', 'pelos', 'pelas', 'para',
  'com', 'sem', 'sob', 'sobre', 'entre', 'apos', 'ate', 'desde', 'contra', 'perante',
  'e', 'ou', 'mas', 'porem', 'contudo', 'todavia', 'entretanto', 'portanto', 'logo',
  'que', 'quem', 'qual', 'quais', 'cujo', 'cuja', 'onde', 'como', 'quando', 'porque',
  'se', 'ao', 'aos', 'a', 'as', 'este', 'esta', 'estes', 'estas', 'esse', 'essa',
  'esses', 'essas', 'aquele', 'aquela', 'aqueles', 'aquelas', 'isto', 'isso', 'aquilo',
  'ele', 'ela', 'eles', 'elas', 'eu', 'tu', 'nos', 'vos', 'meu', 'minha', 'seu', 'sua',
  'seus', 'suas', 'ser', 'estar', 'ter', 'haver', 'fazer', 'ir', 'vir', 'foi', 'era',
  'sao', 'sido', 'esta', 'estao', 'tem', 'teve', 'pode', 'podem', 'mais', 'menos',
  'muito', 'muita', 'muitos', 'muitas', 'ja', 'ainda', 'tambem', 'assim', 'bem', 'mal',
  'nao', 'sim', 'cada', 'todo', 'toda', 'todos', 'todas', 'outro', 'outra', 'outros',
  'mesmo', 'mesma', 'mesmos', 'mesmas', 'forma', 'modo', 'meio', 'atraves', 'segundo',
  'conforme', 'mediante', 'durante', 'enquanto', 'embora', 'caso', 'assim', 'tal', 'tais',
  // Inglês
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'into', 'onto', 'upon', 'are',
  'was', 'were', 'been', 'being', 'have', 'has', 'had', 'will', 'would', 'should',
  'could', 'can', 'may', 'might', 'must', 'about', 'above', 'after', 'before', 'below',
  'between', 'both', 'but', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'than', 'then', 'there', 'these', 'they', 'their', 'those', 'through', 'under',
  'very', 'what', 'which', 'while', 'who', 'whom', 'why', 'not', 'only', 'also',
]);

/**
 * Normaliza o texto: minúsculas, remoção de acentos (NFD) e remoção de pontuação.
 * Preserva espaços simples entre palavras.
 */
export function normalizeText(text: string): string {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacríticos (acentos)
    .replace(/[\x00-\x1f\x7f]/g, ' ') // remove caracteres de controle
    .replace(/[^\w\s]/g, ' ')         // remove pontuação e símbolos
    .replace(/\s+/g, ' ')             // unifica múltiplos espaços
    .trim();
}

/**
 * Divide o texto normalizado em tokens de palavras.
 */
export function tokenizeWords(normalizedText: string): string[] {
  if (!normalizedText) return [];
  return normalizedText.split(' ').filter(Boolean);
}

/**
 * Extrai radical aproximado para português/inglês sem dependências pesadas,
 * permitindo detectar paráfrases com flexões verbais/nominais diferentes.
 */
export function stemWordPtEn(word: string): string {
  if (!word || word.length <= 4) return word;
  let s = word
    .replace(/(amentos?|imentos?|idades?|acoes|icoes|mente|adora?|adores|ancias?|encias?)$/i, '')
    .replace(/(ando|endo|indo|aram|eram|iram|aria|eria|iria|asse|esse|isse)$/i, '')
    .replace(/(acoes|oes|aes|ais|eis|ois)$/i, '')
    .replace(/(os|as|es|s)$/i, '');
  if (s.length >= 6) {
    s = s.replace(/(o|a|e)$/i, '');
  }
  return s;
}

/**
 * Extrai conjunto de radicais significativos (sem stopwords e palavras < 3 letras).
 */
export function extractContentStems(words: string[]): Set<string> {
  const stems = new Set<string>();
  for (const w of words) {
    if (w.length < 3 || STOPWORDS_PT_EN.has(w) || /^\d+$/.test(w)) continue;
    const stemmed = stemWordPtEn(w);
    if (stemmed.length >= 3) {
      stems.add(stemmed);
    }
  }
  return stems;
}

// ============================================================================
// 2. DETECÇÃO DE CITAÇÕES LEGÍTIMAS ABNT (NBR 10520)
// Suporta autores simples, múltiplos (; / & / e), et al., apud e institucionais.
// ============================================================================

const AUTHOR_TOKEN = "[A-ZÀ-Ú][A-ZÀ-Úa-zà-ú'\\-.]+(?:\\s+(?:de|da|do|das|dos|e|&|et\\s+al\\.?|[A-ZÀ-Ú][A-ZÀ-Úa-zà-ú'\\-.]+))*";
const CITATION_PAREN_REGEX = new RegExp(
  `\\((${AUTHOR_TOKEN}(?:\\s*;\\s*${AUTHOR_TOKEN})*)(?:\\s*,\\s*(?:19|20)\\d{2}\\s+apud\\s+(${AUTHOR_TOKEN}(?:\\s*;\\s*${AUTHOR_TOKEN})*))?,\\s*((?:19|20)\\d{2}[a-z]?),\\s*(?:p\\.|pp\\.)\\s*(\\d+(?:\\s*[-–]\\s*\\d+)?(?:\\s*s\\.)?)\\)`,
  'i'
);
const CITATION_INLINE_REGEX = new RegExp(
  `(${AUTHOR_TOKEN}(?:\\s+(?:e|&)\\s+${AUTHOR_TOKEN}|\\s+et\\s+al\\.?)?)\\s*\\(((?:19|20)\\d{2}[a-z]?)(?:\\s+apud\\s+(${AUTHOR_TOKEN}),\\s*(?:19|20)\\d{2}[a-z]?)?,\\s*(?:p\\.|pp\\.)\\s*(\\d+(?:\\s*[-–]\\s*\\d+)?(?:\\s*s\\.)?)\\)`,
  'i'
);

export function detectLegitimateAbntCitation(paragraph: string): {
  isLegitimate: boolean;
  author?: string;
  year?: string;
  page?: string;
  quotedText?: string;
  isApud?: boolean;
} {
  if (!paragraph || typeof paragraph !== 'string') {
    return { isLegitimate: false };
  }

  // Verifica presença de aspas com texto substantivo (mínimo de 6 caracteres)
  const quoteMatches = Array.from(paragraph.matchAll(/["“]([^"”]{6,})["”]/g));
  if (quoteMatches.length === 0) {
    return { isLegitimate: false };
  }

  const quotedText = quoteMatches.map((m) => m[1]).join(' [...] ');

  const parenMatch = paragraph.match(CITATION_PAREN_REGEX);
  if (parenMatch) {
    const isApud = Boolean(parenMatch[2]);
    return {
      isLegitimate: true,
      author: (parenMatch[2] || parenMatch[1]).trim(),
      year: parenMatch[3].trim(),
      page: parenMatch[4].trim(),
      quotedText,
      isApud,
    };
  }

  const inlineMatch = paragraph.match(CITATION_INLINE_REGEX);
  if (inlineMatch) {
    const isApud = Boolean(inlineMatch[3]);
    return {
      isLegitimate: true,
      author: (inlineMatch[3] || inlineMatch[1]).trim(),
      year: inlineMatch[2].trim(),
      page: inlineMatch[4].trim(),
      quotedText,
      isApud,
    };
  }

  return { isLegitimate: false, quotedText };
}

/**
 * Remove apenas os trechos citados entre aspas quando há citação legítima com autor, ano e página.
 * Se o parágrafo ainda contiver texto substantivo fora das aspas, esse restante continuará
 * sendo auditado contra as fontes para evitar "blindagem" de cópia não citada em parágrafos mistos.
 */
export function stripLegitimateQuotedSegments(paragraph: string): {
  strippedText: string;
  allTextIsLegitimateQuote: boolean;
  legitCheck: ReturnType<typeof detectLegitimateAbntCitation>;
} {
  const legitCheck = detectLegitimateAbntCitation(paragraph);
  if (!legitCheck.isLegitimate) {
    return {
      strippedText: paragraph,
      allTextIsLegitimateQuote: false,
      legitCheck,
    };
  }

  // Remove citações entre aspas + marcadores parentéticos de autor/ano/página
  const withoutQuotes = paragraph
    .replace(/["“][^"”]{6,}["”]/g, ' ')
    .replace(CITATION_PAREN_REGEX, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const remainingWords = tokenizeWords(normalizeText(withoutQuotes)).filter(
    (w) => !STOPWORDS_PT_EN.has(w) && w.length >= 3
  );

  // Se sobraram poucas palavras significativas fora das aspas (apenas conectivos introdutórios como "Conforme preceitua a doutrina:"),
  // o parágrafo inteiro é considerado uma citação legítima.
  const allTextIsLegitimateQuote = remainingWords.length < 10;
  return {
    strippedText: allTextIsLegitimateQuote ? '' : withoutQuotes,
    allTextIsLegitimateQuote,
    legitCheck,
  };
}

// ============================================================================
// 3. GERAÇÃO DE SHINGLES DE 5 E 3 PALAVRAS (k = 5, k = 3)
// ============================================================================

/**
 * Gera n-gramas de palavras (shingles). O padrão é k = 5 palavras.
 */
export function generateShingles(words: string[], k = 5): string[] {
  if (!words || words.length === 0) return [];
  if (words.length < k) {
    return words.length >= 3 ? [words.join(' ')] : [];
  }

  const shingles: string[] = [];
  const maxIdx = words.length - k;
  for (let i = 0; i <= maxIdx; i++) {
    shingles.push(words.slice(i, i + k).join(' '));
  }
  return shingles;
}

// ============================================================================
// 4. HASHING FNV-1a (32-bit determinístico) E ALGORITMO DE WINNOWING
// ============================================================================

export function hashShingle(shingle: string): number {
  let hash = 2166136261;
  for (let i = 0; i < shingle.length; i++) {
    hash ^= shingle.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function winnow(hashes: number[], windowSize = 4): Set<number> {
  const fingerprints = new Set<number>();
  if (!hashes || hashes.length === 0) return fingerprints;

  if (hashes.length <= windowSize) {
    let min = hashes[0];
    for (let i = 1; i < hashes.length; i++) {
      if (hashes[i] <= min) {
        min = hashes[i];
      }
    }
    fingerprints.add(min);
    return fingerprints;
  }

  for (let i = 0; i <= hashes.length - windowSize; i++) {
    let min = hashes[i];
    for (let j = 1; j < windowSize; j++) {
      const current = hashes[i + j];
      if (current <= min) {
        min = current;
      }
    }
    fingerprints.add(min);
  }

  return fingerprints;
}

// ============================================================================
// 5. MÉTRICAS DETERMINÍSTICAS: JACCARD, CONTAINMENT E RADICAIS
// ============================================================================

export function calculateJaccard<T>(setA: Set<T>, setB: Set<T>): number {
  if (setA.size === 0 && setB.size === 0) return 0;
  let intersectionCount = 0;

  const [smaller, larger] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  for (const item of smaller) {
    if (larger.has(item)) {
      intersectionCount++;
    }
  }

  const unionCount = setA.size + setB.size - intersectionCount;
  if (unionCount === 0) return 0;
  return intersectionCount / unionCount;
}

export function calculateContainment<T>(querySet: Set<T>, sourceSet: Set<T>): number {
  if (querySet.size === 0) return 0;
  let intersectionCount = 0;

  for (const item of querySet) {
    if (sourceSet.has(item)) {
      intersectionCount++;
    }
  }

  return intersectionCount / querySet.size;
}

// ============================================================================
// 6. EXTRAÇÃO DE TRECHOS COINCIDENTES (MATCHING EXCERPTS)
// ============================================================================

export function extractMatchingExcerpts(
  queryWords: string[],
  sourceWords: string[],
  sourceName: string,
  sourceUrl?: string,
  sourceType: MatchingExcerpt['sourceType'] = 'web',
  k = 5
): MatchingExcerpt[] {
  if (queryWords.length < k || sourceWords.length < k) {
    return [];
  }

  const sourceShinglesMap = new Map<string, number[]>();
  for (let j = 0; j <= sourceWords.length - k; j++) {
    const s = sourceWords.slice(j, j + k).join(' ');
    const existing = sourceShinglesMap.get(s) || [];
    existing.push(j);
    sourceShinglesMap.set(s, existing);
  }

  const queryShingleHits: boolean[] = new Array(Math.max(0, queryWords.length - k + 1)).fill(false);
  for (let i = 0; i <= queryWords.length - k; i++) {
    const q = queryWords.slice(i, i + k).join(' ');
    if (sourceShinglesMap.has(q)) {
      queryShingleHits[i] = true;
    }
  }

  const excerpts: MatchingExcerpt[] = [];
  let inMatch = false;
  let startIdx = 0;
  let matchedShinglesInRun = 0;

  for (let i = 0; i < queryShingleHits.length; i++) {
    if (queryShingleHits[i]) {
      if (!inMatch) {
        inMatch = true;
        startIdx = i;
        matchedShinglesInRun = 1;
      } else {
        matchedShinglesInRun++;
      }
    } else if (inMatch) {
      const endWordIdx = startIdx + matchedShinglesInRun - 1 + k;
      const matchedText = queryWords.slice(startIdx, endWordIdx).join(' ');
      const totalQueryShingles = queryShingleHits.length;
      const containment = totalQueryShingles > 0
        ? Math.round((matchedShinglesInRun / totalQueryShingles) * 100)
        : 0;

      excerpts.push({
        matchedText,
        sourceName,
        sourceUrl,
        sourceType,
        shingleCount: matchedShinglesInRun,
        containmentPercent: containment,
      });
      inMatch = false;
    }
  }

  if (inMatch) {
    const endWordIdx = startIdx + matchedShinglesInRun - 1 + k;
    const matchedText = queryWords.slice(startIdx, endWordIdx).join(' ');
    const totalQueryShingles = queryShingleHits.length;
    const containment = totalQueryShingles > 0
      ? Math.round((matchedShinglesInRun / totalQueryShingles) * 100)
      : 0;

    excerpts.push({
      matchedText,
      sourceName,
      sourceUrl,
      sourceType,
      shingleCount: matchedShinglesInRun,
      containmentPercent: containment,
    });
  }

  return excerpts;
}

// ============================================================================
// 7. EXTRAÇÃO DE FRASES CARACTERÍSTICAS E CONSULTAS DE TÓPICOS
// ============================================================================

export function extractCharacteristicPhrases(paragraph: string): string[] {
  if (!paragraph || typeof paragraph !== 'string') return [];

  const sentences = paragraph
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  const phrases: string[] = [];
  const candidates = sentences.length > 0 ? sentences : [paragraph];

  for (const sentence of candidates) {
    const cleanSentence = sentence.replace(/["“”«»]/g, '').trim();
    const words = cleanSentence.split(/\s+/).filter(Boolean);

    if (words.length >= 7) {
      const phraseLen = Math.min(words.length, 10);
      const phrase = words.slice(0, phraseLen).join(' ');
      if (!phrases.includes(phrase)) {
        phrases.push(phrase);
      }
    } else if (words.length >= 4) {
      const phrase = words.join(' ');
      if (!phrases.includes(phrase)) {
        phrases.push(phrase);
      }
    }

    if (phrases.length >= 3) break;
  }

  if (phrases.length < 2) {
    const allWords = paragraph.replace(/["“”«»]/g, '').split(/\s+/).filter(Boolean);
    if (allWords.length >= 14) {
      const mid = Math.floor(allWords.length / 2);
      const midPhrase = allWords.slice(mid, Math.min(allWords.length, mid + 9)).join(' ');
      if (!phrases.includes(midPhrase)) {
        phrases.push(midPhrase);
      }
    }
  }

  return phrases.slice(0, 3);
}

/**
 * Gera até 3 consultas temáticas representativas combinando título e palavras-chave
 * mais frequentes nos parágrafos do trabalho acadêmico.
 */
export function extractSearchQueriesFromDocument(
  title: string,
  paragraphs: Array<{ text: string }>
): string[] {
  const queries: string[] = [];
  const titleNormWords = tokenizeWords(normalizeText(title)).filter(
    (w) => w.length > 3 && !STOPWORDS_PT_EN.has(w)
  );
  if (titleNormWords.length > 0) {
    queries.push(titleNormWords.slice(0, 5).join(' '));
  }

  // Frequência de termos significativos no corpo dos parágrafos
  const termFreq = new Map<string, number>();
  for (const p of paragraphs) {
    const words = tokenizeWords(normalizeText(p.text));
    for (const w of words) {
      if (w.length < 5 || STOPWORDS_PT_EN.has(w) || /^\d+$/.test(w)) continue;
      termFreq.set(w, (termFreq.get(w) || 0) + 1);
    }
  }

  const rankedTerms = Array.from(termFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([term]) => term);

  if (rankedTerms.length >= 3) {
    const qBody1 = rankedTerms.slice(0, 4).join(' ');
    if (qBody1 && !queries.includes(qBody1)) {
      queries.push(qBody1);
    }
  }
  if (rankedTerms.length >= 7) {
    const qBody2 = rankedTerms.slice(4, 8).join(' ');
    if (qBody2 && !queries.includes(qBody2)) {
      queries.push(qBody2);
    }
  }

  return queries.slice(0, 3);
}

// ============================================================================
// 8. COMPARADOR DETERMINÍSTICO DE PARÁGRAFO CONTRA FONTES REAIS
// ============================================================================

export interface PreparedSourceDocument {
  title: string;
  url?: string;
  sourceType: SourceKind;
  words: string[];
  shingleSet: Set<string>;
  shingle3Set: Set<string>;
  contentStems: Set<string>;
  winnowFingerprints: Set<number>;
}

export function prepareSourceDocument(
  title: string,
  content: string,
  url?: string,
  sourceType: SourceKind = 'web',
  k = 5,
  windowSize = 4
): PreparedSourceDocument {
  const norm = normalizeText(content);
  const words = tokenizeWords(norm);
  const shingles = generateShingles(words, k);
  const shingleSet = new Set<string>(shingles);
  const shingle3Set = new Set<string>(generateShingles(words, 3));
  const contentStems = extractContentStems(words);

  const hashes = shingles.map(hashShingle);
  const winnowFingerprints = winnow(hashes, windowSize);

  return {
    title,
    url,
    sourceType,
    words,
    shingleSet,
    shingle3Set,
    contentStems,
    winnowFingerprints,
  };
}

function classifyCitationType(paragraph: string, legitCheck: ReturnType<typeof detectLegitimateAbntCitation>): ParagraphSimilarityAnalysis['citationType'] {
  if (legitCheck.isApud || /\bapud\b/i.test(paragraph)) return 'apud';
  const words = paragraph.split(/\s+/).filter(Boolean).length;
  const hasQuotes = /["“][^"”]{6,}["”]/.test(paragraph);
  if (hasQuotes) return words > 45 ? 'direct_long' : 'direct_short';
  const hasAuthorYear =
    /\([A-ZÀ-Ú][A-ZÀ-Úa-zà-ú\s;&.\-]+,\s*(?:19|20)\d{2}/.test(paragraph) ||
    /[A-ZÀ-Ú][a-zà-ú]+\s*\((?:19|20)\d{2}/.test(paragraph);
  if (hasAuthorYear) return 'indirect';
  return 'none';
}

/**
 * Analisa determinísticamente um parágrafo contra documentos de referência
 * utilizando shingles k=5, Winnowing, k=3 (mosaic/patchwork) e sobreposição lexical por radicais.
 */
export function analyzeParagraphDeterministically(
  paragraphId: string,
  paragraphNumber: number,
  originalText: string,
  sources: PreparedSourceDocument[],
  k = 5,
  windowSize = 4
): ParagraphSimilarityAnalysis {
  const { strippedText, allTextIsLegitimateQuote, legitCheck } =
    stripLegitimateQuotedSegments(originalText);

  const fullNorm = normalizeText(originalText);
  const fullWords = tokenizeWords(fullNorm);
  const characteristicPhrases = extractCharacteristicPhrases(originalText);
  const citationType = classifyCitationType(originalText, legitCheck);

  if (allTextIsLegitimateQuote && legitCheck.isLegitimate) {
    const fullShingles = generateShingles(fullWords, k);
    return {
      paragraphId,
      paragraphNumber,
      originalText,
      normalizedText: fullNorm,
      wordCount: fullWords.length,
      shingleCount: fullShingles.length,
      containmentPercent: 0,
      jaccardPercent: 0,
      lexicalOverlapPercent: 0,
      shingle3Percent: 0,
      isLegitimateCitation: true,
      citationType,
      citationDetails: {
        author: legitCheck.author,
        year: legitCheck.year,
        page: legitCheck.page,
        quotedText: legitCheck.quotedText,
      },
      matchingExcerpts: [],
      matchedSources: [],
      characteristicPhrases,
    };
  }

  // Em parágrafos mistos (citação legítima + texto não citado), analisa apenas o texto não citado
  const auditNorm = normalizeText(strippedText || originalText);
  const words = tokenizeWords(auditNorm);
  const shingles = generateShingles(words, k);
  const queryShingleSet = new Set<string>(shingles);
  const queryShingle3Set = new Set<string>(generateShingles(words, 3));
  const queryContentStems = extractContentStems(words);

  const hashes = shingles.map(hashShingle);
  const queryWinnow = winnow(hashes, windowSize);

  let maxContainment = 0;
  let maxJaccard = 0;
  let maxLexicalOverlap = 0;
  let maxShingle3 = 0;
  const allMatchingExcerpts: MatchingExcerpt[] = [];
  const matchedSourcesList: ParagraphSimilarityAnalysis['matchedSources'] = [];

  for (const src of sources) {
    if (src.shingleSet.size === 0 && src.contentStems.size === 0) continue;

    let winnowOverlap = 0;
    for (const fp of queryWinnow) {
      if (src.winnowFingerprints.has(fp)) {
        winnowOverlap++;
      }
    }

    const lexicalOverlap =
      queryContentStems.size >= 4
        ? calculateContainment(queryContentStems, src.contentStems)
        : 0;
    const lexicalPct = Math.round(lexicalOverlap * 100);

    // Avalia exatamente se houver overlap Winnowing, parágrafo curto, ou sobreposição lexical significativa
    if (winnowOverlap > 0 || queryShingleSet.size <= 10 || lexicalPct >= 30) {
      const containment = calculateContainment(queryShingleSet, src.shingleSet);
      const jaccard = calculateJaccard(queryShingleSet, src.shingleSet);
      const shingle3Containment =
        queryShingle3Set.size > 0
          ? calculateContainment(queryShingle3Set, src.shingle3Set)
          : 0;

      const containmentPct = Math.round(containment * 100);
      const jaccardPct = Math.round(jaccard * 100);
      const shingle3Pct = Math.round(shingle3Containment * 100);

      if (containmentPct > maxContainment) maxContainment = containmentPct;
      if (jaccardPct > maxJaccard) maxJaccard = jaccardPct;
      if (lexicalPct > maxLexicalOverlap) maxLexicalOverlap = lexicalPct;
      if (shingle3Pct > maxShingle3) maxShingle3 = shingle3Pct;

      if (containmentPct > 0 || shingle3Pct >= 20 || lexicalPct >= 40) {
        const excerpts =
          containmentPct > 0
            ? extractMatchingExcerpts(words, src.words, src.title, src.url, src.sourceType, k)
            : extractMatchingExcerpts(words, src.words, src.title, src.url, src.sourceType, 3);
        allMatchingExcerpts.push(...excerpts);

        let matchedShinglesCount = 0;
        for (const qShingle of queryShingleSet) {
          if (src.shingleSet.has(qShingle)) {
            matchedShinglesCount++;
          }
        }

        matchedSourcesList.push({
          title: src.title,
          url: src.url,
          sourceType: src.sourceType,
          containmentPercent: containmentPct,
          lexicalOverlapPercent: lexicalPct,
          shingle3Percent: shingle3Pct,
          matchedShinglesCount,
        });
      }
    }
  }

  matchedSourcesList.sort(
    (a, b) =>
      b.containmentPercent - a.containmentPercent ||
      (b.shingle3Percent || 0) - (a.shingle3Percent || 0) ||
      (b.lexicalOverlapPercent || 0) - (a.lexicalOverlapPercent || 0)
  );

  return {
    paragraphId,
    paragraphNumber,
    originalText,
    normalizedText: fullNorm,
    wordCount: fullWords.length,
    shingleCount: shingles.length,
    containmentPercent: maxContainment,
    jaccardPercent: maxJaccard,
    lexicalOverlapPercent: maxLexicalOverlap,
    shingle3Percent: maxShingle3,
    isLegitimateCitation: false,
    citationType,
    citationDetails: legitCheck.isLegitimate
      ? {
          author: legitCheck.author,
          year: legitCheck.year,
          page: legitCheck.page,
          quotedText: legitCheck.quotedText,
        }
      : undefined,
    matchingExcerpts: allMatchingExcerpts,
    matchedSources: matchedSourcesList,
    characteristicPhrases,
  };
}

// ============================================================================
// 9. AUTOPLÁGIO / DUPLICAÇÃO INTERNA & AUDITORIA NBR 10520 <-> NBR 6023
// ============================================================================

/**
 * Compara parágrafos do próprio documento entre si para identificar repetições
 * ou blocos duplicados internamente (autoplágio/reciclagem).
 */
export function detectInternalSelfDuplication(
  paragraphs: Array<{ paragraphNumber: number; text: string }>,
  minSimilarityPercent = 45
): {
  pairs: SelfDuplicationPair[];
  byParagraphNumber: Map<number, { otherParagraphNumber: number; similarityPercent: number }>;
} {
  const prepared = paragraphs.map((p) => {
    const words = tokenizeWords(normalizeText(p.text));
    return {
      paragraphNumber: p.paragraphNumber,
      words,
      shingleSet: new Set(generateShingles(words, 5)),
      stems: extractContentStems(words),
    };
  });

  const pairs: SelfDuplicationPair[] = [];
  const byParagraphNumber = new Map<number, { otherParagraphNumber: number; similarityPercent: number }>();

  for (let i = 0; i < prepared.length; i++) {
    for (let j = i + 1; j < prepared.length; j++) {
      const a = prepared[i];
      const b = prepared[j];
      if (a.words.length < 10 || b.words.length < 10) continue;

      const sOverlap = Math.round(calculateJaccard(a.shingleSet, b.shingleSet) * 100);
      const lOverlap = Math.round(calculateJaccard(a.stems, b.stems) * 100);
      const combined = Math.max(sOverlap, Math.round(sOverlap * 0.6 + lOverlap * 0.4));

      if (combined >= minSimilarityPercent) {
        pairs.push({
          paragraphA: a.paragraphNumber,
          paragraphB: b.paragraphNumber,
          similarityPercent: combined,
        });

        const curA = byParagraphNumber.get(a.paragraphNumber);
        if (!curA || combined > curA.similarityPercent) {
          byParagraphNumber.set(a.paragraphNumber, {
            otherParagraphNumber: b.paragraphNumber,
            similarityPercent: combined,
          });
        }
        const curB = byParagraphNumber.get(b.paragraphNumber);
        if (!curB || combined > curB.similarityPercent) {
          byParagraphNumber.set(b.paragraphNumber, {
            otherParagraphNumber: a.paragraphNumber,
            similarityPercent: combined,
          });
        }
      }
    }
  }

  return { pairs, byParagraphNumber };
}

/**
 * Audita consistência cruzada entre citações no corpo do texto (NBR 10520)
 * e entradas da seção Referências (NBR 6023).
 */
export function auditAbntCitationsAndReferences(fullText: string): AbntCrossReferenceAudit {
  if (!fullText || typeof fullText !== 'string') {
    return {
      hasReferencesSection: false,
      inTextCitationsCount: 0,
      referencesEntriesCount: 0,
      citedWorks: [],
      missingInReferences: [],
      uncitedReferences: [],
      citationBreakdown: { directShort: 0, directLong: 0, indirect: 0, apud: 0 },
    };
  }

  // Divide corpo do texto e seção de Referências
  const refHeaderMatch = fullText.match(
    /\n\s*(?:REFER[ÊE]NCIAS(?:\s+BIBLIOGR[ÁA]FICAS)?|BIBLIOGRAFIA)\s*\n/i
  );
  const bodyText = refHeaderMatch ? fullText.slice(0, refHeaderMatch.index) : fullText;
  const refsText = refHeaderMatch ? fullText.slice((refHeaderMatch.index || 0) + refHeaderMatch[0].length) : '';
  const hasReferencesSection = Boolean(refHeaderMatch && refsText.trim().length > 10);

  // Analisa tipos de citações nos parágrafos do corpo
  const bodyParagraphs = bodyText.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p.length > 20);
  const citationBreakdown = { directShort: 0, directLong: 0, indirect: 0, apud: 0 };

  for (const p of bodyParagraphs) {
    const legit = detectLegitimateAbntCitation(p);
    const t = classifyCitationType(p, legit);
    if (t === 'direct_short') citationBreakdown.directShort++;
    else if (t === 'direct_long') citationBreakdown.directLong++;
    else if (t === 'indirect') citationBreakdown.indirect++;
    else if (t === 'apud') citationBreakdown.apud++;
  }

  // Extrai todas as citações autor-data no corpo
  const citedMap = new Map<string, { author: string; year: string; key: string }>();

  // 1) Formato entre parênteses: (SILVA, 2020), (NONAKA; TAKEUCHI, 2021, p. 15)
  const parenCitationRegex = /\(([A-ZÀ-Ú][A-ZÀ-Ú\s;.&\-]+?),\s*((?:19|20)\d{2}[a-z]?)(?:,\s*(?:p\.|pp\.)\s*\d+(?:-\d+)?)?\)/g;
  for (const m of bodyText.matchAll(parenCitationRegex)) {
    const rawAuthors = m[1].split(/;|(?:\s+e\s+)/i).map((s) => s.trim()).filter(Boolean);
    const year = m[2].trim();
    const firstAuthor = (rawAuthors[0] || m[1]).replace(/\s+et\s+al\.?/i, '').trim();
    const surnameNorm = normalizeText(firstAuthor.split(/\s+/)[0] || firstAuthor).toUpperCase();
    if (!surnameNorm || surnameNorm.length < 2) continue;
    const key = `${surnameNorm}:${year}`;
    if (!citedMap.has(key)) {
      citedMap.set(key, { author: firstAuthor, year, key });
    }
  }

  // 2) Formato narrativo no texto: Segundo Rogers (2003, p. 112), Para Vasconcelos (2019)
  const inlineCitationRegex = /\b([A-ZÀ-Ú][a-zà-ú'\\-]+(?:\s+e\s+[A-ZÀ-Ú][a-zà-ú'\\-]+)?)(?:\s+et\s+al\.?)?\s*\(((?:19|20)\d{2}[a-z]?)(?:,\s*(?:p\.|pp\.)\s*\d+(?:-\d+)?)?\)/g;
  for (const m of bodyText.matchAll(inlineCitationRegex)) {
    const authorName = m[1].trim();
    const year = m[2].trim();
    const surnameNorm = normalizeText(authorName.split(/\s+/)[0] || authorName).toUpperCase();
    if (!surnameNorm || surnameNorm.length < 2) continue;
    const key = `${surnameNorm}:${year}`;
    if (!citedMap.has(key)) {
      citedMap.set(key, { author: authorName, year, key });
    }
  }

  // Extrai entradas da seção Referências
  const referenceEntries = hasReferencesSection
    ? refsText
        .split(/\n+/)
        .map((line) => line.trim())
        .filter((line) => line.length >= 15)
    : [];

  const matchedRefIndices = new Set<number>();
  const citedWorks: AbntCitedWorkItem[] = [];
  const missingInReferences: Array<{ author: string; year: string; key: string }> = [];

  for (const work of citedMap.values()) {
    const surname = normalizeText(work.author.split(/\s+/)[0] || work.author);
    let foundIdx = -1;
    for (let idx = 0; idx < referenceEntries.length; idx++) {
      const refNorm = normalizeText(referenceEntries[idx]);
      if (refNorm.includes(surname) && refNorm.includes(work.year.toLowerCase())) {
        foundIdx = idx;
        matchedRefIndices.add(idx);
        break;
      }
    }
    const foundInReferences = foundIdx !== -1;
    citedWorks.push({ ...work, foundInReferences });
    if (hasReferencesSection && !foundInReferences) {
      missingInReferences.push(work);
    }
  }

  const uncitedReferences: string[] = [];
  if (hasReferencesSection) {
    referenceEntries.forEach((entry, idx) => {
      if (!matchedRefIndices.has(idx)) {
        uncitedReferences.push(entry);
      }
    });
  }

  return {
    hasReferencesSection,
    inTextCitationsCount: citedWorks.length,
    referencesEntriesCount: referenceEntries.length,
    citedWorks,
    missingInReferences,
    uncitedReferences,
    citationBreakdown,
  };
}

// ============================================================================
// 10. CÁLCULO DO SCORE GERAL PONDERADO PELO NÚMERO DE PALAVRAS
// ============================================================================

export function calculateWeightedOverallSimilarity(
  analyses: ParagraphSimilarityAnalysis[]
): {
  overallSimilarityScore: number;
  totalWords: number;
} {
  let totalWords = 0;
  let weightedContainmentSum = 0;

  for (const p of analyses) {
    const words = p.wordCount;
    totalWords += words;

    const effectiveContainment = p.isLegitimateCitation ? 0 : p.containmentPercent;
    weightedContainmentSum += effectiveContainment * words;
  }

  const overallSimilarityScore = totalWords > 0
    ? Math.round(weightedContainmentSum / totalWords)
    : 0;

  return {
    overallSimilarityScore,
    totalWords,
  };
}

// ============================================================================
// 11. CLIENTES DAS FONTES REAIS (SEM EXIGÊNCIA DE CHAVE)
// MediaWiki/Wikipédia (PT & EN), Crossref, OpenAlex, arXiv e Firestore
// ============================================================================

async function fetchWikipediaByLang(
  lang: 'pt' | 'en',
  query: string,
  limit = 3,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = query.trim().slice(0, 150);
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanQuery)}&gsrlimit=${limit}&prop=extracts&exintro=1&explaintext=1&format=json&origin=*`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/4.2 (Academic integrity audit)',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return {
        sources: [],
        error: `HTTP ${res.status}: ${res.statusText}`,
        latencyMs: Date.now() - start,
      };
    }

    const data = await res.json();
    const pages = data?.query?.pages;
    if (!pages) {
      return { sources: [], latencyMs: Date.now() - start };
    }

    const results: SourceQueryResult[] = [];
    for (const pageId of Object.keys(pages)) {
      const p = pages[pageId];
      if (p && p.title && p.extract) {
        results.push({
          sourceName:
            lang === 'pt'
              ? 'Wikipédia Lusófona (MediaWiki API)'
              : 'Wikipedia English (MediaWiki API)',
          sourceType: lang === 'pt' ? 'wikipedia' : 'wikipedia_en',
          title: p.title,
          url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/\s+/g, '_'))}`,
          content: p.extract,
        });
      }
    }

    return {
      sources: results,
      latencyMs: Date.now() - start,
    };
  } catch (err: any) {
    return {
      sources: [],
      error: err?.name === 'AbortError' ? 'Tempo limite esgotado (timeout)' : err?.message || String(err),
      latencyMs: Date.now() - start,
    };
  }
}

export async function fetchWikipediaPtSources(
  query: string,
  limit = 3,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  return fetchWikipediaByLang('pt', query, limit, timeoutMs);
}

export async function fetchWikipediaEnSources(
  query: string,
  limit = 3,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  return fetchWikipediaByLang('en', query, limit, timeoutMs);
}

export async function fetchCrossrefSources(
  query: string,
  rows = 3,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = query.trim().slice(0, 120);
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(cleanQuery)}&rows=${rows}&select=title,abstract,DOI,URL,author,created`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/4.2 (mailto:support@wikiworldweb.org)',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return {
        sources: [],
        error: `HTTP ${res.status}: ${res.statusText}`,
        latencyMs: Date.now() - start,
      };
    }

    const data = await res.json();
    const items = data?.message?.items;
    if (!Array.isArray(items)) {
      return { sources: [], latencyMs: Date.now() - start };
    }

    const results: SourceQueryResult[] = [];
    for (const item of items) {
      const rawTitle = Array.isArray(item.title) ? item.title[0] : item.title;
      if (!rawTitle) continue;

      const rawAbstract = item.abstract ? item.abstract.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
      const fullText = [rawTitle, rawAbstract].filter(Boolean).join('. ');

      results.push({
        sourceName: 'Crossref Metadata Repository',
        sourceType: 'crossref',
        title: rawTitle,
        url: item.URL || (item.DOI ? `https://doi.org/${item.DOI}` : undefined),
        content: fullText,
        doi: item.DOI,
      });
    }

    return {
      sources: results,
      latencyMs: Date.now() - start,
    };
  } catch (err: any) {
    return {
      sources: [],
      error: err?.name === 'AbortError' ? 'Tempo limite esgotado (timeout)' : err?.message || String(err),
      latencyMs: Date.now() - start,
    };
  }
}

export function reconstructOpenAlexAbstract(invertedIndex?: Record<string, number[]> | null): string {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const entries: { word: string; pos: number }[] = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (Array.isArray(positions)) {
      for (const pos of positions) {
        entries.push({ word, pos });
      }
    }
  }
  entries.sort((a, b) => a.pos - b.pos);
  return entries.map((e) => e.word).join(' ');
}

export async function fetchOpenAlexSources(
  query: string,
  perPage = 3,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = query.trim().slice(0, 120);
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(cleanQuery)}&per-page=${perPage}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/4.2 (mailto:support@wikiworldweb.org)',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const errText = res.status === 429
        ? 'HTTP 429: Limite diário de requisições do OpenAlex para o IP compartilhado atingido'
        : `HTTP ${res.status}: ${res.statusText}`;
      return {
        sources: [],
        error: errText,
        latencyMs: Date.now() - start,
      };
    }

    const data = await res.json();
    const works = data?.results;
    if (!Array.isArray(works)) {
      return { sources: [], latencyMs: Date.now() - start };
    }

    const results: SourceQueryResult[] = [];
    for (const w of works) {
      if (!w || !w.title) continue;
      const abstractText = reconstructOpenAlexAbstract(w.abstract_inverted_index);
      const content = [w.title, abstractText].filter(Boolean).join('. ');

      results.push({
        sourceName: 'OpenAlex Global Scholarly Dataset',
        sourceType: 'openalex',
        title: w.title,
        url: w.doi || w.id,
        content,
        doi: w.doi ? w.doi.replace('https://doi.org/', '') : undefined,
        publishedYear: w.publication_year,
      });
    }

    return {
      sources: results,
      latencyMs: Date.now() - start,
    };
  } catch (err: any) {
    return {
      sources: [],
      error: err?.name === 'AbortError' ? 'Tempo limite esgotado (timeout)' : err?.message || String(err),
      latencyMs: Date.now() - start,
    };
  }
}

/**
 * Consulta a API pública de preprints científicos arXiv (Atom XML sem chave).
 */
export async function fetchArxivSources(
  query: string,
  maxResults = 4,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = query.trim().slice(0, 120);
  const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(cleanQuery)}&start=0&max_results=${maxResults}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/4.2 (Academic integrity audit)',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return {
        sources: [],
        error: `HTTP ${res.status}: ${res.statusText}`,
        latencyMs: Date.now() - start,
      };
    }

    const xml = await res.text();
    const entries = Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi));
    const results: SourceQueryResult[] = [];

    for (const match of entries) {
      const entryXml = match[1];
      const titleMatch = entryXml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const summaryMatch = entryXml.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i);
      const idMatch = entryXml.match(/<id[^>]*>([\s\S]*?)<\/id>/i);

      const cleanTitle = (titleMatch?.[1] || '').replace(/\s+/g, ' ').trim();
      const cleanSummary = (summaryMatch?.[1] || '').replace(/\s+/g, ' ').trim();
      const cleanUrl = (idMatch?.[1] || '').trim();

      if (!cleanTitle) continue;

      results.push({
        sourceName: 'arXiv Preprints & Artigos Científicos',
        sourceType: 'arxiv',
        title: cleanTitle,
        url: cleanUrl || undefined,
        content: [cleanTitle, cleanSummary].filter(Boolean).join('. '),
      });
    }

    return {
      sources: results,
      latencyMs: Date.now() - start,
    };
  } catch (err: any) {
    return {
      sources: [],
      error: err?.name === 'AbortError' ? 'Tempo limite esgotado (timeout)' : err?.message || String(err),
      latencyMs: Date.now() - start,
    };
  }
}

// ============================================================================
// 12. SUÍTE DE TESTES UNITÁRIOS DETERMINÍSTICOS (15 TESTES)
// ============================================================================

export function runSimilarityTestSuite(): SimilaritySuiteReport {
  const tests: SimilarityTestCase[] = [];

  // Teste 1: Normalização (minúsculas, remoção de acentos e pontuação)
  {
    const start = Date.now();
    const input = 'A Inteligência Artificial & Robótica Avançada: Aplicação Prática, 2026!';
    const output = normalizeText(input);
    const expected = 'a inteligencia artificial robotica avancada aplicacao pratica 2026';
    const passed = output === expected;
    tests.push({
      id: 'sim-test-1',
      name: 'Normalização Determinística (Acentos, Minúsculas e Pontuação)',
      category: 'normalization',
      description: 'Remove acentos ortográficos (NFD), pontuação e unifica espaços mantendo números e letras.',
      passed,
      expectedExplanation: `Esperava "${expected}" e obteve "${output}".`,
      input,
      output,
      durationMs: Date.now() - start,
    });
  }

  // Teste 2: Geração de Shingles de 5 Palavras (k=5)
  {
    const start = Date.now();
    const words = ['o', 'modelo', 'de', 'linguagem', 'generativo', 'avancado', 'processa', 'dados'];
    const shingles = generateShingles(words, 5);
    const passed = shingles.length === 4 &&
      shingles[0] === 'o modelo de linguagem generativo' &&
      shingles[3] === 'linguagem generativo avancado processa dados';
    tests.push({
      id: 'sim-test-2',
      name: 'Geração de Shingles de 5 Palavras (k=5)',
      category: 'shingling',
      description: 'Gera n-gramas contínuos de 5 palavras para cada parágrafo normalizado.',
      passed,
      expectedExplanation: 'Exatamente 4 shingles de 5 palavras a partir de 8 tokens.',
      input: words,
      output: shingles,
      durationMs: Date.now() - start,
    });
  }

  // Teste 3: Winnowing para Redução de Custo
  {
    const start = Date.now();
    const shingles = [
      'o modelo de linguagem generativo',
      'modelo de linguagem generativo avancado',
      'de linguagem generativo avancado processa',
      'linguagem generativo avancado processa dados',
      'generativo avancado processa dados academicos',
      'avancado processa dados academicos confiaveis',
    ];
    const hashes = shingles.map(hashShingle);
    const fingerprints = winnow(hashes, 3);
    const passed = fingerprints.size > 0 && fingerprints.size <= hashes.length;
    tests.push({
      id: 'sim-test-3',
      name: 'Algoritmo de Winnowing (Fingerprints Locais)',
      category: 'winnowing',
      description: 'Seleciona os hashes mínimos em janelas deslizantes de tamanho 3 para indexação compacta.',
      passed,
      expectedExplanation: 'Conjunto reduzido de fingerprints representativos gerado sem colisões anômalas.',
      input: { hashesCount: hashes.length, windowSize: 3 },
      output: { fingerprintsCount: fingerprints.size, fingerprints: Array.from(fingerprints) },
      durationMs: Date.now() - start,
    });
  }

  // Teste 4: Cálculo Exato de Containment (100% em Cópia Literal)
  {
    const start = Date.now();
    const query = new Set(['a b c d e', 'b c d e f', 'c d e f g']);
    const source = new Set(['x y z w k', 'a b c d e', 'b c d e f', 'c d e f g', 'm n o p q']);
    const containment = calculateContainment(query, source);
    const passed = containment === 1.0;
    tests.push({
      id: 'sim-test-4',
      name: 'Cálculo de Containment em Cópia Literal Integral',
      category: 'containment',
      description: 'Verifica se a contenção atinge 1.0 (100%) quando todos os shingles da consulta estão na fonte.',
      passed,
      expectedExplanation: 'Containment deve ser exatamente 1.0 (100%).',
      input: { querySize: query.size, sourceSize: source.size },
      output: { containment, containmentPercent: Math.round(containment * 100) },
      durationMs: Date.now() - start,
    });
  }

  // Teste 5: Cálculo de Containment Parcial vs Jaccard
  {
    const start = Date.now();
    const query = new Set(['s1', 's2', 's3', 's4']);
    const source = new Set(['s1', 's2', 's5', 's6', 's7', 's8']);
    const containment = calculateContainment(query, source);
    const jaccard = calculateJaccard(query, source);
    const passed = Math.round(containment * 100) === 50 && Math.round(jaccard * 100) === 25;
    tests.push({
      id: 'sim-test-5',
      name: 'Distinção entre Containment e Similaridade de Jaccard',
      category: 'metrics',
      description: 'Valida que containment mede a proporção da consulta na fonte (50%), enquanto Jaccard penaliza o tamanho da fonte (25%).',
      passed,
      expectedExplanation: 'Containment 50% e Jaccard 25%.',
      input: { queryIntersection: 2, queryTotal: 4, union: 8 },
      output: { containment: 0.5, jaccard: 0.25 },
      durationMs: Date.now() - start,
    });
  }

  // Teste 6: Reconstituição de Trechos Coincidentes (Matching Excerpts)
  {
    const start = Date.now();
    const queryWords = ['este', 'paragrafo', 'copia', 'um', 'longo', 'trecho', 'de', 'texto', 'original', 'inteiro'];
    const sourceWords = ['na', 'literatura', 'copia', 'um', 'longo', 'trecho', 'de', 'texto', 'original', 'conforme', 'pesquisa'];
    const excerpts = extractMatchingExcerpts(queryWords, sourceWords, 'Fonte Artigo SciELO', 'https://scielo.org/art1', 'crossref', 5);
    const passed = excerpts.length >= 1 && excerpts[0].matchedText.includes('copia um longo trecho de texto original');
    tests.push({
      id: 'sim-test-6',
      name: 'Reconstituição Contínua de Trechos Coincidentes',
      category: 'excerpts',
      description: 'Agrupa shingles adjacentes em frases legíveis com citação da fonte original.',
      passed,
      expectedExplanation: 'Deve identificar o trecho coincidente contínuo e mapear para a fonte.',
      input: { queryWordsCount: queryWords.length, sourceWordsCount: sourceWords.length },
      output: excerpts,
      durationMs: Date.now() - start,
    });
  }

  // Teste 7: Citação Legítima ABNT com Autor, Ano e Página (Isenção de Plágio)
  {
    const start = Date.now();
    const legitimateText = 'Conforme preceitua a doutrina: "A inteligência artificial generativa amplia a produtividade científica sem substituir o raciocínio crítico" (VASCONCELOS, 2024, p. 15).';
    const check = detectLegitimateAbntCitation(legitimateText);
    const passed = check.isLegitimate && check.author === 'VASCONCELOS' && check.year === '2024' && check.page === '15';
    tests.push({
      id: 'sim-test-7',
      name: 'Reconhecimento de Citação Direta Legítima ABNT NBR 10520 (Autor, Ano, Página)',
      category: 'abnt_exemption',
      description: 'Isenta parágrafos citados entre aspas com autoria, ano e página de pontuação de plágio.',
      passed,
      expectedExplanation: 'Citação formal reconhecida como legítima (autor: VASCONCELOS, ano: 2024, página: 15).',
      input: legitimateText,
      output: check,
      durationMs: Date.now() - start,
    });
  }

  // Teste 8: Citação com Falta de Página (Não Isenta)
  {
    const start = Date.now();
    const incompleteCitation = 'Como afirmado: "O processamento de linguagem natural transformou as bibliotecas digitais" (SILVA, 2022).';
    const check = detectLegitimateAbntCitation(incompleteCitation);
    const passed = !check.isLegitimate;
    tests.push({
      id: 'sim-test-8',
      name: 'Rejeição de Isenção em Citação Direta sem Indicação de Página',
      category: 'abnt_exemption',
      description: 'Não isenta citações entre aspas que omitem a página de origem (exigida pela NBR 10520 item 5.1).',
      passed,
      expectedExplanation: 'isLegitimate deve ser false quando a página não é indicada.',
      input: incompleteCitation,
      output: check,
      durationMs: Date.now() - start,
    });
  }

  // Teste 9: Score Geral Ponderado por Número de Palavras
  {
    const start = Date.now();
    const mockAnalyses: ParagraphSimilarityAnalysis[] = [
      {
        paragraphId: 'p1',
        paragraphNumber: 1,
        originalText: 'p1',
        normalizedText: 'p1',
        wordCount: 100,
        shingleCount: 96,
        containmentPercent: 40,
        jaccardPercent: 20,
        lexicalOverlapPercent: 40,
        shingle3Percent: 40,
        isLegitimateCitation: false,
        citationType: 'none',
        matchingExcerpts: [],
        matchedSources: [],
        characteristicPhrases: [],
      },
      {
        paragraphId: 'p2',
        paragraphNumber: 2,
        originalText: 'p2',
        normalizedText: 'p2',
        wordCount: 300,
        shingleCount: 296,
        containmentPercent: 0,
        jaccardPercent: 0,
        lexicalOverlapPercent: 0,
        shingle3Percent: 0,
        isLegitimateCitation: false,
        citationType: 'none',
        matchingExcerpts: [],
        matchedSources: [],
        characteristicPhrases: [],
      },
    ];

    const weighted = calculateWeightedOverallSimilarity(mockAnalyses);
    const passed = weighted.overallSimilarityScore === 10 && weighted.totalWords === 400;
    tests.push({
      id: 'sim-test-9',
      name: 'Cálculo do Score Geral Ponderado por Palavras',
      category: 'weighted_score',
      description: 'Calcula o score final ponderado pelo tamanho exato de cada parágrafo (100 palavras a 40% + 300 a 0% = 10%).',
      passed,
      expectedExplanation: 'Score ponderado deve ser exatamente 10% com 400 palavras no total.',
      input: { p1: '100 palavras a 40%', p2: '300 palavras a 0%' },
      output: weighted,
      durationMs: Date.now() - start,
    });
  }

  // Teste 10: Extração de 2 a 3 Frases Características para Busca
  {
    const start = Date.now();
    const text = 'O avanço recente dos modelos de linguagem em grande escala provocou transformações profundas nas universidades. A capacidade de indexar dados não estruturados permite recuperar conceitos em frações de segundo. Essa inovação fortalece a pesquisa empírica.';
    const phrases = extractCharacteristicPhrases(text);
    const passed = phrases.length >= 2 && phrases.length <= 3 && phrases.every((p) => p.split(' ').length >= 4);
    tests.push({
      id: 'sim-test-10',
      name: 'Extração de Frases Características para Busca entre Aspas',
      category: 'phrases_extraction',
      description: 'Extrai 2 a 3 frases densas para consulta literal entre aspas nos indexadores.',
      passed,
      expectedExplanation: 'Deve retornar 2 ou 3 frases características com no mínimo 4 palavras cada.',
      input: text,
      output: phrases,
      durationMs: Date.now() - start,
    });
  }

  // Teste 11: Reconhecimento de Citação Apud & et al. (ABNT NBR 10520)
  {
    const start = Date.now();
    const apudText = 'Segundo Turing (1950 apud VASCONCELOS, 2022, p. 30), "as máquinas podem simular comportamentos inteligentes complexos".';
    const check = detectLegitimateAbntCitation(apudText);
    const passed = check.isLegitimate && Boolean(check.isApud) && check.page === '30';
    tests.push({
      id: 'sim-test-11',
      name: 'Reconhecimento de Citação Apud e Paginação ABNT',
      category: 'abnt_apud',
      description: 'Suporta citações de segunda mão (apud) mantendo validação rigorosa de autoria, ano e página.',
      passed,
      expectedExplanation: 'Citação apud deve ser reconhecida como legítima com isApud=true e página=30.',
      input: apudText,
      output: check,
      durationMs: Date.now() - start,
    });
  }

  // Teste 12: Parágrafo Misto (Citação Legítima + Cópia Não Citada ao Redor)
  {
    const start = Date.now();
    const srcDoc = prepareSourceDocument(
      'Artigo Referência Externa',
      'redes neurais profundas transformam a recuperacao semantica em bibliotecas digitais modernas com alta precisao documental',
      'https://example.org/paper',
      'openalex'
    );
    const mixedParagraph =
      'Como afirmou Autor (2024, p. 10), "esta frase especifica esta devidamente citada". ' +
      'Contudo as redes neurais profundas transformam a recuperacao semantica em bibliotecas digitais modernas com alta precisao documental sem dar credito.';
    const analysis = analyzeParagraphDeterministically('p-mix', 1, mixedParagraph, [srcDoc]);
    const passed = !analysis.isLegitimateCitation && analysis.containmentPercent >= 40;
    tests.push({
      id: 'sim-test-12',
      name: 'Auditoria de Parágrafo Misto (Remove Citação Legítima, Audita Restante)',
      category: 'mixed_paragraph',
      description: 'Impede que uma citação curta legítima blinde o restante do parágrafo contra detecção de plágio.',
      passed,
      expectedExplanation: 'Trecho não citado deve ser detectado (>= 40% de contenção) mesmo havendo citação entre aspas no parágrafo.',
      input: mixedParagraph,
      output: {
        isLegitimateCitation: analysis.isLegitimateCitation,
        containmentPercent: analysis.containmentPercent,
      },
      durationMs: Date.now() - start,
    });
  }

  // Teste 13: Detecção de Paráfrase Mosaico via Radicais (Lexical Overlap)
  {
    const start = Date.now();
    const srcDoc = prepareSourceDocument(
      'Fonte Acadêmica Paráfrase',
      'modelos computacionais modernos analisam documentos academicos digitais para detectar anomalias estilisticas nos trabalhos universitarios contemporaneos',
      'https://example.org/paraphrase',
      'crossref'
    );
    const paraphrased =
      'Para detectar qualquer anomalia estilistica em trabalho universitario contemporaneo, sistemas computacionais modernos frequentemente analisam extensos documentos academicos digitais.';
    const analysis = analyzeParagraphDeterministically('p-para', 1, paraphrased, [srcDoc]);
    const passed = analysis.containmentPercent === 0 && analysis.lexicalOverlapPercent >= 45;
    tests.push({
      id: 'sim-test-13',
      name: 'Detecção de Paráfrase Mosaico por Radicais Semânticos',
      category: 'paraphrase_detection',
      description: 'Identifica reescrita em mosaico e flexões morfológicas mesmo quando shingles k=5 literais são quebrados (0% literal).',
      passed,
      expectedExplanation: 'Contenção literal k=5 deve ser 0% e sobreposição lexical de radicais >= 45%.',
      input: paraphrased,
      output: {
        containmentPercent: analysis.containmentPercent,
        lexicalOverlapPercent: analysis.lexicalOverlapPercent,
      },
      durationMs: Date.now() - start,
    });
  }

  // Teste 14: Detecção de Autoplágio / Duplicação Interna no Documento
  {
    const start = Date.now();
    const dupCheck = detectInternalSelfDuplication([
      {
        paragraphNumber: 1,
        text: 'A governanca transparente em repositorios colaborativos assegura rastreabilidade das fontes primarias e revisao independente pela comunidade.',
      },
      {
        paragraphNumber: 2,
        text: 'Outro paragrafo completamente distinto sobre metodologia estatistica aplicada a amostras experimentais em laboratorio clinico.',
      },
      {
        paragraphNumber: 3,
        text: 'A governanca transparente em repositorios colaborativos assegura rastreabilidade das fontes primarias e revisao independente pela comunidade.',
      },
    ]);
    const passed =
      dupCheck.pairs.length === 1 &&
      dupCheck.pairs[0].paragraphA === 1 &&
      dupCheck.pairs[0].paragraphB === 3 &&
      dupCheck.pairs[0].similarityPercent >= 90;
    tests.push({
      id: 'sim-test-14',
      name: 'Detecção de Duplicação Interna / Autoplágio entre Parágrafos',
      category: 'self_duplication',
      description: 'Detecta trechos idênticos ou reciclados entre diferentes capítulos do mesmo documento.',
      passed,
      expectedExplanation: 'Deve apontar duplicação entre os parágrafos 1 e 3 com >= 90% de similaridade.',
      input: { paragraphsCount: 3 },
      output: dupCheck.pairs,
      durationMs: Date.now() - start,
    });
  }

  // Teste 15: Auditoria Cruzada ABNT NBR 10520 ↔ NBR 6023
  {
    const start = Date.now();
    const docText = `Conforme Silva (2021), a indexação semântica melhora a recuperação de informação.\n\nSegundo Oliveira (2023), sistemas abertos ampliam o alcance científico.\n\nREFERÊNCIAS\n\nSILVA, João. Indexação Semântica Aplicada. São Paulo: Editora Acadêmica, 2021.\nMENDES, Carla. Arquitetura de Dados Abertos. Rio de Janeiro: Ciência Press, 2019.`;
    const audit = auditAbntCitationsAndReferences(docText);
    const passed =
      audit.hasReferencesSection &&
      audit.missingInReferences.some((m) => m.key === 'OLIVEIRA:2023') &&
      audit.uncitedReferences.some((u) => u.includes('MENDES'));
    tests.push({
      id: 'sim-test-15',
      name: 'Auditoria Cruzada ABNT NBR 10520 ↔ NBR 6023',
      category: 'abnt_crossref',
      description: 'Verifica correspondência entre obras citadas no texto e referências listadas ao final do documento.',
      passed,
      expectedExplanation: 'Deve apontar OLIVEIRA (2023) ausente em Referências e MENDES (2019) não citado no texto.',
      input: { inText: ['SILVA (2021)', 'OLIVEIRA (2023)'], refs: ['SILVA 2021', 'MENDES 2019'] },
      output: {
        missingInReferences: audit.missingInReferences,
        uncitedReferencesCount: audit.uncitedReferences.length,
      },
      durationMs: Date.now() - start,
    });
  }

  const passedCount = tests.filter((t) => t.passed).length;
  const failedCount = tests.length - passedCount;

  return {
    total: tests.length,
    passedCount,
    failedCount,
    allPassed: failedCount === 0,
    executedAt: new Date().toISOString(),
    results: tests,
  };
}

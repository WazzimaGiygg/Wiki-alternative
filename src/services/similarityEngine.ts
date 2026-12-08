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
  AbntCaseConsistencyReport,
  AbntCitedWorkItem,
  AntiplagiarismReport,
  CohortComparisonResult,
  CohortPairMatch,
  ForensicAffectedParagraph,
  ForensicIntegrityReport,
  ParagraphAnalysisItem,
  PlagiarismRiskLevel,
  RankedPlagiarismSource,
  SelfDuplicationPair,
  SentenceAnalysisItem,
  SourceKind,
  SourceStatusReport,
  StylometryReport,
  StylometryShiftItem,
} from '../types/antiplagiarism';

export type { SourceStatusReport };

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
  skipGramPercent?: number;      // 0 a 100 (skip-grams k=2 skip-1/skip-2 sobre radicais)
  crossLingualPercent?: number;  // 0 a 100 (alinhamento conceitual multilíngue EN<->PT)
  synonymParaphrasePercent?: number; // 0 a 100 (shingles k=4 sobre sinonímia canônica anti-QuillBot)
  isLegitimateCitation: boolean; // se todo trecho relevante citado segue ABNT NBR 10520
  isExcludedSection?: boolean;
  excludedSectionReason?: string;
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
    skipGramPercent?: number;
    crossLingualPercent?: number;
    synonymParaphrasePercent?: number;
    matchedShinglesCount: number;
    doi?: string;
    publishedYear?: number;
    authors?: string[];
  }[];
  characteristicPhrases: string[]; // 2 a 3 frases características extraídas
  sentences: SentenceAnalysisItem[];
}

export interface SourceQueryResult {
  sourceName: string;
  sourceType: SourceKind;
  title: string;
  url?: string;
  content: string;
  doi?: string;
  publishedYear?: number;
  authors?: string[];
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

const DE_HOMOGLYPH_MAP: Record<string, string> = {
  // Cirílico
  '\u0430': 'a', '\u0432': 'b', '\u0441': 'c', '\u0435': 'e', '\u0456': 'i', '\u0458': 'j',
  '\u043a': 'k', '\u043c': 'm', '\u043d': 'h', '\u043e': 'o', '\u0440': 'p', '\u0442': 't',
  '\u0443': 'y', '\u0445': 'x', '\u0410': 'A', '\u0412': 'B', '\u0421': 'C', '\u0415': 'E',
  '\u0406': 'I', '\u0408': 'J', '\u041a': 'K', '\u041c': 'M', '\u041d': 'H', '\u041e': 'O',
  '\u0420': 'P', '\u0422': 'T', '\u0425': 'X', '\u0423': 'Y',
  // Grego
  '\u03b1': 'a', '\u03b2': 'b', '\u03b5': 'e', '\u03b9': 'i', '\u03ba': 'k', '\u03bd': 'v',
  '\u03bf': 'o', '\u03c1': 'p', '\u03c4': 't', '\u03c5': 'u', '\u03c7': 'x', '\u0391': 'A',
  '\u0392': 'B', '\u0395': 'E', '\u0396': 'Z', '\u0397': 'H', '\u0399': 'I', '\u039a': 'K',
  '\u039c': 'M', '\u039d': 'N', '\u039f': 'O', '\u03a1': 'P', '\u03a4': 'T', '\u03a5': 'Y',
  '\u03a7': 'X',
};

const ZERO_WIDTH_AND_BIDI_REGEX = /[\u200B-\u200D\uFEFF\u2060\u00AD\u202A-\u202E\u2066-\u2069]/g;

export function deHomoglyphText(text: string): string {
  if (!text) return '';
  let changed = false;
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const mapped = DE_HOMOGLYPH_MAP[ch];
    if (mapped) {
      out += mapped;
      changed = true;
    } else {
      out += ch;
    }
  }
  return changed ? out : text;
}

/**
 * Normaliza o texto: remove caracteres invisíveis/bidi e homóglifos de evasão,
 * converte para minúsculas, remove acentos (NFD) e pontuação, preservando espaços simples.
 */
export function normalizeText(text: string): string {
  if (!text || typeof text !== 'string') return '';
  const cleanedEvasion = deHomoglyphText(text.replace(ZERO_WIDTH_AND_BIDI_REGEX, ''));
  return cleanedEvasion
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacríticos (acentos)
    .replace(/[\x00-\x1f\x7f]/g, ' ') // remove caracteres de controle
    .replace(/[^\w\s]/g, ' ')         // remove pontuação e símbolos
    .replace(/\s+/g, ' ')             // unifica múltiplos espaços
    .trim();
}

/**
 * Auditoria Forense Anti-Evasão (estilo Plagius Pro Forensics):
 * detecta caracteres invisíveis (zero-width), troca por homóglifos cirílicos/gregos,
 * inversões bidirecionais (Trojan Source) e citações com anos/páginas anômalas.
 */
export function analyzeForensicIntegrity(
  rawText: string,
  paragraphs: Array<{ paragraphNumber: number; text: string; isExcludedSection?: boolean }>
): ForensicIntegrityReport {
  const zeroWidthRegex = /[\u200B-\u200D\uFEFF\u2060\u00AD]/g;
  const bidiRegex = /[\u202A-\u202E\u2066-\u2069]/g;
  const maxValidYear = new Date().getFullYear() + 1;

  const countHomoglyphs = (txt: string): number => {
    let count = 0;
    for (let i = 0; i < txt.length; i++) {
      if (DE_HOMOGLYPH_MAP[txt[i]]) count++;
    }
    return count;
  };

  const countAnomalousCitations = (txt: string): number => {
    let count = 0;
    // Anos futuros impossíveis em citações ou referências (ex: SILVA, 2032)
    for (const m of txt.matchAll(/\((?:[A-ZÀ-Úa-zà-ú\s;.&\-]+),\s*((?:20|21)\d{2})[a-z]?(?:,\s*(?:p\.|pp\.)\s*[^)]+)?\)/g)) {
      const y = parseInt(m[1], 10);
      if (y > maxValidYear) count++;
    }
    // Paginação impossível: p. 0, p. > 25000, ou intervalo invertido p. 80-20
    for (const m of txt.matchAll(/\b(?:p\.|pp\.)\s*(\d+)(?:\s*[-–]\s*(\d+))?/gi)) {
      const pStart = parseInt(m[1], 10);
      const pEnd = m[2] ? parseInt(m[2], 10) : null;
      if (pStart === 0 || pStart > 25000 || (pEnd !== null && pEnd < pStart)) {
        count++;
      }
    }
    return count;
  };

  const totalZeroWidth = (rawText.match(zeroWidthRegex) || []).length;
  const totalBidi = (rawText.match(bidiRegex) || []).length;
  const totalHomoglyphs = countHomoglyphs(rawText);
  const totalAnomalousCits = countAnomalousCitations(rawText);

  const affectedParagraphs: ForensicAffectedParagraph[] = [];
  for (const p of paragraphs) {
    if (p.isExcludedSection) continue;
    const reasons: string[] = [];
    const zw = (p.text.match(zeroWidthRegex) || []).length;
    const bidi = (p.text.match(bidiRegex) || []).length;
    const homo = countHomoglyphs(p.text);
    const anom = countAnomalousCitations(p.text);

    if (zw > 0) reasons.push(`${zw} caractere(s) invisível(is) zero-width`);
    if (homo > 0) reasons.push(`${homo} homóglifo(s) cirílico/grego infiltrado(s)`);
    if (bidi > 0) reasons.push(`${bidi} caractere(s) bidirecional(is) oculto(s)`);
    if (anom > 0) reasons.push(`${anom} citação(ões) com ano futuro ou paginação anômala`);

    if (reasons.length > 0) {
      affectedParagraphs.push({
        paragraphNumber: p.paragraphNumber,
        reasons,
      });
    }
  }

  const penalty =
    totalBidi * 20 +
    Math.min(45, totalZeroWidth * 6) +
    Math.min(45, totalHomoglyphs * 6) +
    Math.min(25, totalAnomalousCits * 8);
  const integrityScore = Math.max(0, Math.min(100, 100 - penalty));

  let status: ForensicIntegrityReport['status'] = 'limpo';
  if (totalBidi > 0 || totalZeroWidth >= 3 || totalHomoglyphs >= 3) {
    status = 'manipulacao_detectada';
  } else if (totalZeroWidth > 0 || totalHomoglyphs > 0 || totalAnomalousCits > 0) {
    status = 'suspeita_evasao';
  }

  const summary =
    status === 'limpo'
      ? 'Nenhum artifício de evasão Unicode (homóglifos, zero-width, bidi) ou anomalia cronológica/paginal de citação foi detectado.'
      : `Alerta Forense (${status === 'manipulacao_detectada' ? 'Manipulação Ativa' : 'Suspeita'}): detectados ${totalZeroWidth} caractere(s) zero-width, ${totalHomoglyphs} homóglifo(s), ${totalBidi} marcador(es) bidi e ${totalAnomalousCits} anomalia(s) em citações. A normalização automática de-evadiu todos os tokens antes da varredura.`;

  return {
    integrityScore,
    status,
    zeroWidthCount: totalZeroWidth,
    homoglyphCount: totalHomoglyphs,
    bidiOverrideCount: totalBidi,
    anomalousCitationCount: totalAnomalousCits,
    affectedParagraphs: affectedParagraphs.slice(0, 25),
    summary,
  };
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
    .replace(/(ations?|itions?|ments?|ness|ings?|able|ible|ized?|ised?|ers?)$/i, '')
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

/**
 * Gera Skip-Grams (k=2 com salto de 1 e 2 termos) sobre a sequência de radicais significativos,
 * detectando paráfrases com inserção de advérbios/adjetivos no meio de frases copiadas.
 */
export function extractOrderedContentStems(words: string[]): string[] {
  const out: string[] = [];
  for (const w of words) {
    if (w.length < 3 || STOPWORDS_PT_EN.has(w) || /^\d+$/.test(w)) continue;
    const stemmed = stemWordPtEn(w);
    if (stemmed.length >= 3) out.push(stemmed);
  }
  return out;
}

export function generateSkipGrams(contentStems: string[]): Set<string> {
  const skipSet = new Set<string>();
  if (!contentStems || contentStems.length < 2) return skipSet;
  for (let i = 0; i < contentStems.length - 1; i++) {
    skipSet.add(`${contentStems[i]}>${contentStems[i + 1]}`);
    if (i + 2 < contentStems.length) {
      skipSet.add(`${contentStems[i]}>${contentStems[i + 2]}`);
    }
  }
  return skipSet;
}

function calculateSkipGramContainment(
  querySkipSet: Set<string>,
  sourceSkipSet: Set<string>,
  queryStemCount: number
): number {
  if (querySkipSet.size === 0 || sourceSkipSet.size === 0 || queryStemCount < 3) return 0;
  let hits = 0;
  for (const item of querySkipSet) {
    if (sourceSkipSet.has(item)) hits++;
  }
  if (hits < 3) return 0;
  return Math.min(100, Math.round((hits / Math.max(1, queryStemCount - 1)) * 100));
}

const CROSS_LINGUAL_ACADEMIC_MAP: Record<string, string> = {
  // IA, Computação & Dados
  artificial: 'c_artif', artificiais: 'c_artif',
  intelligence: 'c_intel', intelligent: 'c_intel', inteligencia: 'c_intel', inteligente: 'c_intel', inteligentes: 'c_intel',
  learning: 'c_learn', learn: 'c_learn', learned: 'c_learn', aprendizagem: 'c_learn', aprendizado: 'c_learn', aprender: 'c_learn',
  machine: 'c_machin', machines: 'c_machin', maquina: 'c_machin', maquinas: 'c_machin',
  neural: 'c_neural', neurais: 'c_neural', network: 'c_netw', networks: 'c_netw', rede: 'c_netw', redes: 'c_netw',
  deep: 'c_deep', profundo: 'c_deep', profunda: 'c_deep', profundas: 'c_deep', profundos: 'c_deep',
  algorithm: 'c_algo', algorithms: 'c_algo', algorithmic: 'c_algo', algoritmo: 'c_algo', algoritmos: 'c_algo', algoritmico: 'c_algo',
  model: 'c_model', models: 'c_model', modelo: 'c_model', modelos: 'c_model', modelagem: 'c_model',
  language: 'c_lang', languages: 'c_lang', linguagem: 'c_lang', linguagens: 'c_lang', lingua: 'c_lang',
  natural: 'c_natur', naturais: 'c_natur',
  processing: 'c_proc', process: 'c_proc', processamento: 'c_proc', processar: 'c_proc',
  knowledge: 'c_knowl', conhecimento: 'c_knowl', conhecimentos: 'c_knowl',
  management: 'c_manag', manage: 'c_manag', gestao: 'c_manag', gerenciamento: 'c_manag', gerencia: 'c_manag',
  data: 'c_data', dataset: 'c_data', dado: 'c_data', dados: 'c_data',
  information: 'c_info', informacao: 'c_info', informacoes: 'c_info',
  retrieval: 'c_retri', retrieve: 'c_retri', recuperacao: 'c_retri', recuperar: 'c_retri',
  search: 'c_search', busca: 'c_search', pesquisa: 'c_research', research: 'c_research', pesquisar: 'c_research',
  semantic: 'c_semant', semantics: 'c_semant', semantica: 'c_semant', semantico: 'c_semant', semanticos: 'c_semant',
  vector: 'c_vec', vectors: 'c_vec', vetor: 'c_vec', vetores: 'c_vec', vetorial: 'c_vec', vetoriais: 'c_vec',
  generative: 'c_generat', generation: 'c_generat', generativa: 'c_generat', generativo: 'c_generat', geracao: 'c_generat',
  database: 'c_db', databases: 'c_db', repositorio: 'c_repo', repository: 'c_repo', repositories: 'c_repo', repositorios: 'c_repo',
  library: 'c_libr', libraries: 'c_libr', biblioteca: 'c_libr', bibliotecas: 'c_libr',
  cloud: 'c_cloud', nuvem: 'c_cloud', distributed: 'c_distrib', distribuida: 'c_distrib', distribuido: 'c_distrib',
  architecture: 'c_arch', architectures: 'c_arch', arquitetura: 'c_arch', arquiteturas: 'c_arch',
  security: 'c_secur', seguranca: 'c_secur', privacy: 'c_priv', privacidade: 'c_priv',
  // Metodologia, Ciência & Academia
  analysis: 'c_analys', analyze: 'c_analys', analyzing: 'c_analys', analise: 'c_analys', analisar: 'c_analys',
  evaluation: 'c_eval', evaluate: 'c_eval', avaliacao: 'c_eval', avaliar: 'c_eval',
  classification: 'c_classif', classify: 'c_classif', classificacao: 'c_classif', classificar: 'c_classif',
  detection: 'c_detect', detect: 'c_detect', deteccao: 'c_detect', detectar: 'c_detect',
  accuracy: 'c_accur', accurate: 'c_accur', acuracia: 'c_accur', precisao: 'c_accur',
  performance: 'c_perf', desempenho: 'c_perf',
  efficiency: 'c_eff', efficient: 'c_eff', eficiencia: 'c_eff', eficiente: 'c_eff',
  optimization: 'c_opt', optimize: 'c_opt', otimizacao: 'c_opt', otimizar: 'c_opt',
  method: 'c_meth', methodology: 'c_meth', metodo: 'c_meth', metodologia: 'c_meth',
  system: 'c_sys', systems: 'c_sys', sistema: 'c_sys', sistemas: 'c_sys',
  education: 'c_edu', educational: 'c_edu', educacao: 'c_edu', educacional: 'c_edu', ensino: 'c_edu',
  university: 'c_univ', universities: 'c_univ', universidade: 'c_univ', universitario: 'c_univ', universitarios: 'c_univ',
  student: 'c_stud', students: 'c_stud', estudante: 'c_stud', estudantes: 'c_stud', aluno: 'c_stud', alunos: 'c_stud',
  academic: 'c_acad', academics: 'c_acad', academico: 'c_acad', academica: 'c_acad', academicos: 'c_acad',
  scientific: 'c_sci', science: 'c_sci', cientifico: 'c_sci', cientifica: 'c_sci', ciencia: 'c_sci',
  literature: 'c_lit', literatura: 'c_lit',
  study: 'c_study', studies: 'c_study', estudo: 'c_study', estudos: 'c_study',
  result: 'c_res', results: 'c_res', resultado: 'c_res', resultados: 'c_res',
  conclusion: 'c_conc', conclusions: 'c_conc', conclusao: 'c_conc',
  problem: 'c_prob', problems: 'c_prob', problema: 'c_prob', problemas: 'c_prob',
  solution: 'c_sol', solutions: 'c_sol', solucao: 'c_sol', solucoes: 'c_sol',
  strategy: 'c_strat', strategic: 'c_strat', estrategia: 'c_strat', estrategica: 'c_strat',
  innovation: 'c_innov', innovative: 'c_innov', inovacao: 'c_innov',
  quality: 'c_qual', qualidade: 'c_qual',
  governance: 'c_gov', governanca: 'c_gov',
  transparency: 'c_transp', transparencia: 'c_transp',
  ethics: 'c_ethic', ethical: 'c_ethic', etica: 'c_ethic', etico: 'c_ethic',
  plagiarism: 'c_plag', plagio: 'c_plag',
  citation: 'c_cit', citations: 'c_cit', citacao: 'c_cit', citacoes: 'c_cit',
  document: 'c_doc', documents: 'c_doc', documento: 'c_doc', documentos: 'c_doc',
  paper: 'c_paper', papers: 'c_paper', article: 'c_paper', artigo: 'c_paper', artigos: 'c_paper',
  transformation: 'c_transf', transform: 'c_transf', transforms: 'c_transf', transformacao: 'c_transf', transforma: 'c_transf', transformam: 'c_transf',
  // Saúde, Economia, Direito & Meio Ambiente
  health: 'c_health', healthcare: 'c_health', saude: 'c_health',
  patient: 'c_pat', patients: 'c_pat', paciente: 'c_pat', pacientes: 'c_pat',
  clinical: 'c_clin', clinico: 'c_clin', clinica: 'c_clin',
  treatment: 'c_treat', tratamento: 'c_treat',
  diagnosis: 'c_diag', diagnostic: 'c_diag', diagnostico: 'c_diag',
  disease: 'c_dis', doenca: 'c_dis',
  economy: 'c_econ', economic: 'c_econ', economia: 'c_econ', economico: 'c_econ', economica: 'c_econ',
  law: 'c_law', legal: 'c_law', direito: 'c_law', juridico: 'c_law', juridica: 'c_law',
  constitutional: 'c_const', constitucional: 'c_const',
  environment: 'c_env', environmental: 'c_env', ambiente: 'c_env', ambiental: 'c_env',
  sustainability: 'c_sust', sustainable: 'c_sust', sustentabilidade: 'c_sust', sustentavel: 'c_sust',
  climate: 'c_clim', clima: 'c_clim', climatico: 'c_clim',
  energy: 'c_energ', energia: 'c_energ',
  training: 'c_train', train: 'c_train', treinamento: 'c_train', treinar: 'c_train',
  prediction: 'c_pred', predictive: 'c_pred', predicao: 'c_pred', preditivo: 'c_pred', previsao: 'c_pred',
  productivity: 'c_prod', productive: 'c_prod', produtividade: 'c_prod', produtivo: 'c_prod',
  impact: 'c_imp', impacts: 'c_imp', impacto: 'c_imp', impactos: 'c_imp',
  risk: 'c_risk', risks: 'c_risk', risco: 'c_risk', riscos: 'c_risk',
  evidence: 'c_evid', evidencia: 'c_evid', evidencias: 'c_evid',
  experiment: 'c_exp', experimental: 'c_exp', experimento: 'c_exp',
  validation: 'c_val', validate: 'c_val', validacao: 'c_val', validar: 'c_val',
  large: 'c_large', grande: 'c_large', scale: 'c_scale', escala: 'c_scale',
  human: 'c_hum', humano: 'c_hum', humana: 'c_hum', humanos: 'c_hum',
  modern: 'c_mod', moderno: 'c_mod', moderna: 'c_mod', modernos: 'c_mod',
  complex: 'c_comp', complexo: 'c_comp', complexa: 'c_comp', complexos: 'c_comp',
  improve: 'c_impr', improves: 'c_impr', improvese: 'c_impr', melhora: 'c_impr', melhoram: 'c_impr',
  increase: 'c_incr', increases: 'c_incr', aumenta: 'c_incr', amplia: 'c_incr',
};

function phoneticCognateKey(word: string): string {
  let w = word
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/qu/g, 'k')
    .replace(/y/g, 'i')
    .replace(/([a-z])\1+/g, '$1');
  w = w
    .replace(/(ations?|itions?|acoes|icoes|ments?|amentos?|imentos?|idades?|ities|icity|icas?|icos?|ics?|al|ar)$/i, '')
    .replace(/(s|o|a|e)$/i, '');
  return w.length >= 5 ? `cog_${w.slice(0, 6)}` : '';
}

/**
 * Converte palavras de conteúdo (PT/EN) em conceitos canônicos multilíngues,
 * permitindo detectar tradução não atribuída (ex: inglês -> português).
 */
export function extractCrossLingualConcepts(words: string[]): Set<string> {
  const concepts = new Set<string>();
  for (const w of words) {
    if (w.length < 4 || STOPWORDS_PT_EN.has(w) || /^\d+$/.test(w)) continue;
    const mapped = CROSS_LINGUAL_ACADEMIC_MAP[w];
    if (mapped) {
      concepts.add(mapped);
    } else {
      const cog = phoneticCognateKey(w);
      if (cog) concepts.add(cog);
    }
  }
  return concepts;
}

// ============================================================================
// 1B. CANONICALIZAÇÃO DE SINONÍMIA ACADÊMICA (ANTI-QUILLBOT / SPINNING)
// ============================================================================

const CANONICAL_SYNONYM_MAP: Record<string, string> = {
  // Verbos de demonstração/análise
  demonstra: 'syn_show', demonstram: 'syn_show', demonstrar: 'syn_show', demonstrou: 'syn_show',
  evidencia: 'syn_show', evidenciam: 'syn_show', evidenciar: 'syn_show', evidenciou: 'syn_show',
  indica: 'syn_show', indicam: 'syn_show', indicar: 'syn_show', apontou: 'syn_show', aponta: 'syn_show', apontam: 'syn_show',
  revela: 'syn_show', revelam: 'syn_show', revelar: 'syn_show', comprova: 'syn_show', comprovam: 'syn_show',
  mostra: 'syn_show', mostram: 'syn_show', demonstrates: 'syn_show', demonstrate: 'syn_show', reveals: 'syn_show', indicates: 'syn_show', shows: 'syn_show',
  analisa: 'syn_anal', analisam: 'syn_anal', analisar: 'syn_anal', examina: 'syn_anal', examinam: 'syn_anal', examinar: 'syn_anal',
  investiga: 'syn_anal', investigam: 'syn_anal', investigar: 'syn_anal', avalia: 'syn_anal', avaliam: 'syn_anal', avaliar: 'syn_anal',
  analyzes: 'syn_anal', examine: 'syn_anal', examines: 'syn_anal', investigates: 'syn_anal', evaluates: 'syn_anal',
  // Importância / relevância
  importante: 'syn_imp', importantes: 'syn_imp', fundamental: 'syn_imp', fundamentais: 'syn_imp',
  essencial: 'syn_imp', essenciais: 'syn_imp', relevante: 'syn_imp', relevantes: 'syn_imp',
  crucial: 'syn_imp', cruciais: 'syn_imp', primordial: 'syn_imp', primordiais: 'syn_imp', significativo: 'syn_imp', significativa: 'syn_imp',
  important: 'syn_imp', essential: 'syn_imp', relevant: 'syn_imp', significant: 'syn_imp', key: 'syn_imp',
  // Aumento / crescimento
  aumenta: 'syn_inc', aumentam: 'syn_inc', aumentar: 'syn_inc', eleva: 'syn_inc', elevam: 'syn_inc', elevar: 'syn_inc',
  amplia: 'syn_inc', ampliam: 'syn_inc', ampliar: 'syn_inc', expande: 'syn_inc', expandem: 'syn_inc', expandir: 'syn_inc',
  cresce: 'syn_inc', crescem: 'syn_inc', crescer: 'syn_inc', incrementa: 'syn_inc', incrementam: 'syn_inc',
  increases: 'syn_inc', grows: 'syn_inc', expands: 'syn_inc', raises: 'syn_inc', boosts: 'syn_inc',
  // Redução / mitigação
  reduz: 'syn_dec', reduzem: 'syn_dec', reduzir: 'syn_dec', diminui: 'syn_dec', diminuem: 'syn_dec', diminuir: 'syn_dec',
  mitiga: 'syn_dec', mitigam: 'syn_dec', mitigar: 'syn_dec', atenua: 'syn_dec', atenuam: 'syn_dec', minimizar: 'syn_dec', minimiza: 'syn_dec',
  reduces: 'syn_dec', decreases: 'syn_dec', mitigates: 'syn_dec', lowers: 'syn_dec', diminishes: 'syn_dec',
  // Uso / emprego
  utiliza: 'syn_use', utilizam: 'syn_use', utilizar: 'syn_use', emprega: 'syn_use', empregam: 'syn_use', empregar: 'syn_use',
  aplica: 'syn_use', aplicam: 'syn_use', aplicar: 'syn_use', adota: 'syn_use', adotam: 'syn_use', adotar: 'syn_use',
  usa: 'syn_use', usam: 'syn_use', uses: 'syn_use', utilizes: 'syn_use', employs: 'syn_use', applies: 'syn_use', adopts: 'syn_use',
  // Criação / desenvolvimento
  desenvolve: 'syn_dev', desenvolvem: 'syn_dev', desenvolver: 'syn_dev', elabora: 'syn_dev', elaboram: 'syn_dev', elaborar: 'syn_dev',
  constroi: 'syn_dev', constroem: 'syn_dev', construir: 'syn_dev', cria: 'syn_dev', criam: 'syn_dev', criar: 'syn_dev',
  produz: 'syn_dev', produzem: 'syn_dev', produzir: 'syn_dev', develops: 'syn_dev', builds: 'syn_dev', creates: 'syn_dev', produces: 'syn_dev',
  // Problemas / desafios
  problema: 'syn_prob', problemas: 'syn_prob', desafio: 'syn_prob', desafios: 'syn_prob',
  obstaculo: 'syn_prob', obstaculos: 'syn_prob', dificuldade: 'syn_prob', dificuldades: 'syn_prob',
  problem: 'syn_prob', problems: 'syn_prob', challenge: 'syn_prob', challenges: 'syn_prob', issue: 'syn_prob', issues: 'syn_prob',
  // Impacto / efeito / consequência
  impacto: 'syn_eff', impactos: 'syn_eff', efeito: 'syn_eff', efeitos: 'syn_eff',
  consequencia: 'syn_eff', consequencias: 'syn_eff', repercussao: 'syn_eff',
  impact: 'syn_eff', impacts: 'syn_eff', effect: 'syn_eff', effects: 'syn_eff', consequence: 'syn_eff',
  // Metodologia / técnica / abordagem
  metodo: 'syn_meth', metodos: 'syn_meth', metodologia: 'syn_meth', metodologias: 'syn_meth',
  tecnica: 'syn_meth', tecnicas: 'syn_meth', abordagem: 'syn_meth', abordagens: 'syn_meth', procedimento: 'syn_meth', procedimentos: 'syn_meth',
  method: 'syn_meth', methods: 'syn_meth', methodology: 'syn_meth', technique: 'syn_meth', approach: 'syn_meth',
  // Resultados / achados
  resultado: 'syn_res', resultados: 'syn_res', achado: 'syn_res', achados: 'syn_res', desfecho: 'syn_res', desfechos: 'syn_res',
  result: 'syn_res', results: 'syn_res', finding: 'syn_res', findings: 'syn_res', outcome: 'syn_res',
  // Pesquisa / estudo / trabalho / artigo
  pesquisa: 'syn_study', pesquisas: 'syn_study', estudo: 'syn_study', estudos: 'syn_study',
  investigacao: 'syn_study', investigacoes: 'syn_study', trabalho: 'syn_study', artigo: 'syn_study',
  research: 'syn_study', study: 'syn_study', studies: 'syn_study', investigation: 'syn_study', paper: 'syn_study',
  // Atualidade / contemporâneo
  atualmente: 'syn_now', contemporaneo: 'syn_now', contemporanea: 'syn_now', hodiernamente: 'syn_now', recentemente: 'syn_now',
  currently: 'syn_now', nowadays: 'syn_now', recently: 'syn_now', today: 'syn_now', contemporary: 'syn_now',
  // Eficiência / eficácia / desempenho
  eficiencia: 'syn_effc', eficaz: 'syn_effc', eficacia: 'syn_effc', eficiente: 'syn_effc',
  desempenho: 'syn_effc', performance: 'syn_effc', rendimento: 'syn_effc', productivity: 'syn_effc', produtividade: 'syn_effc',
  efficiency: 'syn_effc', efficient: 'syn_effc', effective: 'syn_effc', effectiveness: 'syn_effc',
  // Melhoria / aprimoramento
  melhora: 'syn_impr', melhoram: 'syn_impr', melhorar: 'syn_impr', aprimora: 'syn_impr', aprimoram: 'syn_impr', aprimorar: 'syn_impr',
  otimiza: 'syn_impr', otimizam: 'syn_impr', otimizar: 'syn_impr', aperfeicoa: 'syn_impr',
  improves: 'syn_impr', improve: 'syn_impr', enhances: 'syn_impr', enhance: 'syn_impr', optimizes: 'syn_impr',
  // Mudança / transformação
  mudanca: 'syn_chg', mudancas: 'syn_chg', transformacao: 'syn_chg', transformacoes: 'syn_chg',
  alteracao: 'syn_chg', alteracoes: 'syn_chg', modificacao: 'syn_chg', modificacoes: 'syn_chg',
  change: 'syn_chg', changes: 'syn_chg', transformation: 'syn_chg', shift: 'syn_chg',
  // Ferramenta / instrumento / recurso
  ferramenta: 'syn_tool', ferramentas: 'syn_tool', instrumento: 'syn_tool', instrumentos: 'syn_tool',
  recurso: 'syn_tool', recursos: 'syn_tool', mecanismo: 'syn_tool', mecanismos: 'syn_tool', dispositivo: 'syn_tool',
  tool: 'syn_tool', tools: 'syn_tool', instrument: 'syn_tool', mechanism: 'syn_tool', resource: 'syn_tool',
  // Necessidade / exigência
  necessario: 'syn_need', necessaria: 'syn_need', indispensavel: 'syn_need', imprescindivel: 'syn_need',
  essencialmente: 'syn_need', obrigatorio: 'syn_need', necessary: 'syn_need', required: 'syn_need', indispensable: 'syn_need',
  // Contexto / cenário / ambiente
  contexto: 'syn_ctx', cenario: 'syn_ctx', ambiente: 'syn_ctx', esfera: 'syn_ctx', ambito: 'syn_ctx',
  context: 'syn_ctx', scenario: 'syn_ctx', environment: 'syn_ctx', setting: 'syn_ctx',
  // Identificação / detecção
  identifica: 'syn_ident', identificam: 'syn_ident', identificar: 'syn_ident',
  detecta: 'syn_ident', detectam: 'syn_ident', detectar: 'syn_ident', encontra: 'syn_ident', encontram: 'syn_ident',
  identifies: 'syn_ident', identify: 'syn_ident', detects: 'syn_ident', detect: 'syn_ident', finds: 'syn_ident',
};

export function canonicalizeSynonymWord(word: string): string {
  if (!word || word.length < 3 || STOPWORDS_PT_EN.has(word) || /^\d+$/.test(word)) return '';
  const mapped = CANONICAL_SYNONYM_MAP[word];
  if (mapped) return mapped;
  return stemWordPtEn(word);
}

/**
 * Gera shingles k=4 sobre sequências de conceitos sinonímicos canônicos + radicais
 * para capturar paráfrases por troca automática de sinônimos (estilo QuillBot/LLMs).
 */
export function generateCanonicalSynonymShingles(words: string[], k = 4): string[] {
  const canonicalTokens: string[] = [];
  for (const w of words) {
    const token = canonicalizeSynonymWord(w);
    if (token) canonicalTokens.push(token);
  }
  if (canonicalTokens.length < k) return [];
  const shingles: string[] = [];
  for (let i = 0; i <= canonicalTokens.length - k; i++) {
    shingles.push(canonicalTokens.slice(i, i + k).join('|'));
  }
  return shingles;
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
 * Gera até maxQueries consultas temáticas representativas distribuídas por todo o TCC
 * (título, termos mais frequentes globais, e seções médias/finais do documento).
 */
export function extractSearchQueriesFromDocument(
  title: string,
  paragraphs: Array<{ text: string }>,
  maxQueries = 5
): string[] {
  const queries: string[] = [];
  const titleNormWords = tokenizeWords(normalizeText(title)).filter(
    (w) => w.length > 3 && !STOPWORDS_PT_EN.has(w)
  );
  if (titleNormWords.length > 0) {
    queries.push(titleNormWords.slice(0, 5).join(' '));
  }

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

  // Consultas focais em seções intermediárias e finais (metodologia/resultados/conclusão)
  if (maxQueries > 3 && paragraphs.length >= 4) {
    const sectionIndices = [
      Math.floor(paragraphs.length * 0.45),
      Math.max(1, paragraphs.length - 2),
    ];
    for (const idx of sectionIndices) {
      const pWords = tokenizeWords(normalizeText(paragraphs[idx]?.text || ''))
        .filter((w) => w.length >= 5 && !STOPWORDS_PT_EN.has(w) && !/^\d+$/.test(w));
      const uniqueTop = Array.from(new Set(pWords)).slice(0, 4).join(' ');
      if (uniqueTop.length >= 12 && !queries.includes(uniqueTop)) {
        queries.push(uniqueTop);
      }
      if (queries.length >= maxQueries) break;
    }
  }

  return queries.slice(0, maxQueries);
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
  synonymShingleSet: Set<string>;
  contentStems: Set<string>;
  skipGramSet: Set<string>;
  conceptSet: Set<string>;
  winnowFingerprints: Set<number>;
  doi?: string;
  publishedYear?: number;
  authors?: string[];
}

export function prepareSourceDocument(
  title: string,
  content: string,
  url?: string,
  sourceType: SourceKind = 'web',
  k = 5,
  windowSize = 4,
  meta?: { doi?: string; publishedYear?: number; authors?: string[] }
): PreparedSourceDocument {
  const norm = normalizeText(content);
  const words = tokenizeWords(norm);
  const shingles = generateShingles(words, k);
  const shingleSet = new Set<string>(shingles);
  const shingle3Set = new Set<string>(generateShingles(words, 3));
  const synonymShingleSet = new Set<string>(generateCanonicalSynonymShingles(words, 4));
  const contentStems = extractContentStems(words);
  const skipGramSet = generateSkipGrams(extractOrderedContentStems(words));
  const conceptSet = extractCrossLingualConcepts(words);

  const hashes = shingles.map(hashShingle);
  const winnowFingerprints = winnow(hashes, windowSize);

  return {
    title,
    url,
    sourceType,
    words,
    shingleSet,
    shingle3Set,
    synonymShingleSet,
    contentStems,
    skipGramSet,
    conceptSet,
    winnowFingerprints,
    doi: meta?.doi,
    publishedYear: meta?.publishedYear,
    authors: meta?.authors,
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
    const exemptSentences = analyzeSentencesDeterministically(originalText, [], true, false);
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
      skipGramPercent: 0,
      crossLingualPercent: 0,
      synonymParaphrasePercent: 0,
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
      sentences: exemptSentences,
    };
  }

  // Em parágrafos mistos (citação legítima + texto não citado), analisa apenas o texto não citado
  const auditNorm = normalizeText(strippedText || originalText);
  const words = tokenizeWords(auditNorm);
  const shingles = generateShingles(words, k);
  const queryShingleSet = new Set<string>(shingles);
  const queryShingle3Set = new Set<string>(generateShingles(words, 3));
  const querySynonymSet = new Set<string>(generateCanonicalSynonymShingles(words, 4));
  const queryContentStems = extractContentStems(words);
  const queryOrderedStems = extractOrderedContentStems(words);
  const querySkipGramSet = generateSkipGrams(queryOrderedStems);
  const queryConceptSet = extractCrossLingualConcepts(words);

  const hashes = shingles.map(hashShingle);
  const queryWinnow = winnow(hashes, windowSize);

  let maxContainment = 0;
  let maxJaccard = 0;
  let maxLexicalOverlap = 0;
  let maxShingle3 = 0;
  let maxSkipGram = 0;
  let maxCrossLingual = 0;
  let maxSynonymParaphrase = 0;
  const allMatchingExcerpts: MatchingExcerpt[] = [];
  const matchedSourcesList: ParagraphSimilarityAnalysis['matchedSources'] = [];

  for (const src of sources) {
    if (
      src.shingleSet.size === 0 &&
      src.contentStems.size === 0 &&
      src.conceptSet.size === 0 &&
      src.synonymShingleSet.size === 0
    ) {
      continue;
    }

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

    const skipGramPct = calculateSkipGramContainment(
      querySkipGramSet,
      src.skipGramSet,
      queryOrderedStems.length
    );

    const synonymPct =
      querySynonymSet.size >= 2 && src.synonymShingleSet.size >= 2
        ? Math.round(calculateContainment(querySynonymSet, src.synonymShingleSet) * 100)
        : 0;

    let conceptHits = 0;
    if (queryConceptSet.size >= 5 && src.conceptSet.size >= 5) {
      for (const c of queryConceptSet) {
        if (src.conceptSet.has(c)) conceptHits++;
      }
    }
    const crossLingualPct =
      conceptHits >= 4
        ? Math.round((conceptHits / queryConceptSet.size) * 100)
        : 0;

    // Avalia exatamente se houver overlap Winnowing, parágrafo curto, sobreposição lexical, skip-grams, sinonímia ou conceitual multilíngue
    if (
      winnowOverlap > 0 ||
      queryShingleSet.size <= 10 ||
      lexicalPct >= 30 ||
      skipGramPct >= 28 ||
      synonymPct >= 30 ||
      crossLingualPct >= 50
    ) {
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
      if (skipGramPct > maxSkipGram) maxSkipGram = skipGramPct;
      if (crossLingualPct > maxCrossLingual) maxCrossLingual = crossLingualPct;
      if (synonymPct > maxSynonymParaphrase) maxSynonymParaphrase = synonymPct;

      if (
        containmentPct > 0 ||
        shingle3Pct >= 20 ||
        lexicalPct >= 40 ||
        skipGramPct >= 32 ||
        synonymPct >= 35 ||
        crossLingualPct >= 52
      ) {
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
          skipGramPercent: skipGramPct,
          crossLingualPercent: crossLingualPct,
          synonymParaphrasePercent: synonymPct,
          matchedShinglesCount,
          doi: src.doi,
          publishedYear: src.publishedYear,
          authors: src.authors,
        });
      }
    }
  }

  matchedSourcesList.sort(
    (a, b) =>
      b.containmentPercent - a.containmentPercent ||
      (b.synonymParaphrasePercent || 0) - (a.synonymParaphrasePercent || 0) ||
      (b.skipGramPercent || 0) - (a.skipGramPercent || 0) ||
      (b.shingle3Percent || 0) - (a.shingle3Percent || 0) ||
      (b.crossLingualPercent || 0) - (a.crossLingualPercent || 0) ||
      (b.lexicalOverlapPercent || 0) - (a.lexicalOverlapPercent || 0)
  );

  const sentenceAnalyses = analyzeSentencesDeterministically(originalText, sources, false, false);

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
    skipGramPercent: maxSkipGram,
    crossLingualPercent: maxCrossLingual,
    synonymParaphrasePercent: maxSynonymParaphrase,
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
    sentences: sentenceAnalyses,
  };
}

export function makePlagiarismSourceKey(url?: string, title?: string): string {
  const normalizedUrl = (url || '').trim().toLowerCase().replace(/\/+$/, '');
  if (normalizedUrl) return normalizedUrl;
  return `title:${normalizeText(title || 'fonte-desconhecida')}`;
}

export function extractSourceDomainLabel(url?: string, fallbackTitle?: string): string {
  if (url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, '');
      if (host) return host;
    } catch {
      if (url.startsWith('/')) return 'wikiworldweb.local';
    }
  }
  return (fallbackTitle || 'Documento / Fonte Externa').slice(0, 48);
}

/**
 * Divide um parágrafo em sentenças individuais preservando citações ABNT (ex: p. 45, et al.).
 */
export function splitParagraphIntoSentences(paragraphText: string): string[] {
  if (!paragraphText || typeof paragraphText !== 'string') return [];
  // Protege abreviações acadêmicas comuns contra quebra falsa
  const protectedText = paragraphText
    .replace(/\b(p|pp|et al|op|cit|apud|ed|vol|v|n|nr|cap|fig|tab|prof|dr|dra|sr|sra)\.\s+/gi, (m) =>
      m.replace('.', '§DOT§')
    );

  const parts = protectedText
    .split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú0-9"“(\[])/)
    .map((s) => s.replace(/§DOT§/g, '.').trim())
    .filter((s) => s.length > 0);

  if (parts.length === 0) return [paragraphText.trim()];

  // Mescla fragmentos curtos (< 3 palavras) com a sentença anterior quando aplicável
  const merged: string[] = [];
  for (const part of parts) {
    const wc = part.split(/\s+/).filter(Boolean).length;
    if (merged.length > 0 && wc < 3) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${part}`;
    } else {
      merged.push(part);
    }
  }
  return merged;
}

/**
 * Análise frase a frase estilo Plagius: classifica cada sentença individualmente
 * contra as fontes indexadas, preservando isenção ABNT quando a frase traz citação direta regular.
 */
export function analyzeSentencesDeterministically(
  paragraphText: string,
  sources: PreparedSourceDocument[],
  isWholeParagraphLegitimateCitation = false,
  isExcludedSection = false
): SentenceAnalysisItem[] {
  const rawSentences = splitParagraphIntoSentences(paragraphText);
  if (rawSentences.length === 0) return [];

  return rawSentences.map((sentText, sIdx) => {
    const sentWords = tokenizeWords(normalizeText(sentText));
    const wordCount = sentWords.length;

    if (isExcludedSection) {
      return {
        sentenceNumber: sIdx + 1,
        text: sentText,
        wordCount,
        similarityPercent: 0,
        shingle3Percent: 0,
        lexicalOverlapPercent: 0,
        status: 'clean',
      };
    }

    const sentLegit = detectLegitimateAbntCitation(sentText);
    if (isWholeParagraphLegitimateCitation || sentLegit.isLegitimate) {
      return {
        sentenceNumber: sIdx + 1,
        text: sentText,
        wordCount,
        similarityPercent: 0,
        shingle3Percent: 0,
        lexicalOverlapPercent: 0,
        status: 'abnt_exempt',
      };
    }

    if (wordCount < 4 || sources.length === 0) {
      return {
        sentenceNumber: sIdx + 1,
        text: sentText,
        wordCount,
        similarityPercent: 0,
        shingle3Percent: 0,
        lexicalOverlapPercent: 0,
        status: 'clean',
      };
    }

    const kPrimary = wordCount >= 8 ? 5 : 3;
    const sentShinglePrimary = new Set(generateShingles(sentWords, kPrimary));
    const sentShingle3 = new Set(generateShingles(sentWords, 3));
    const sentSynonymSet = new Set(generateCanonicalSynonymShingles(sentWords, 4));
    const sentStems = extractContentStems(sentWords);
    const sentOrderedStems = extractOrderedContentStems(sentWords);
    const sentSkipGrams = generateSkipGrams(sentOrderedStems);
    const sentConcepts = extractCrossLingualConcepts(sentWords);

    let bestSim = 0;
    let bestShingle3 = 0;
    let bestLex = 0;
    let bestSkip = 0;
    let bestCross = 0;
    let bestSynonym = 0;
    let bestSource: PreparedSourceDocument | null = null;
    let bestExcerpt = '';

    for (const src of sources) {
      if (
        src.shingleSet.size === 0 &&
        src.contentStems.size === 0 &&
        src.conceptSet.size === 0 &&
        src.synonymShingleSet.size === 0
      ) {
        continue;
      }

      const targetShingleSet = kPrimary === 5 ? src.shingleSet : src.shingle3Set;
      const primaryContainment =
        sentShinglePrimary.size > 0
          ? Math.round(calculateContainment(sentShinglePrimary, targetShingleSet) * 100)
          : 0;
      const shingle3Pct =
        sentShingle3.size > 0
          ? Math.round(calculateContainment(sentShingle3, src.shingle3Set) * 100)
          : 0;
      const lexPct =
        sentStems.size >= 3
          ? Math.round(calculateContainment(sentStems, src.contentStems) * 100)
          : 0;
      const skipPct = calculateSkipGramContainment(
        sentSkipGrams,
        src.skipGramSet,
        sentOrderedStems.length
      );
      const synonymPct =
        sentSynonymSet.size >= 2 && src.synonymShingleSet.size >= 2
          ? Math.round(calculateContainment(sentSynonymSet, src.synonymShingleSet) * 100)
          : 0;

      let crossHits = 0;
      if (sentConcepts.size >= 4 && src.conceptSet.size >= 4) {
        for (const c of sentConcepts) {
          if (src.conceptSet.has(c)) crossHits++;
        }
      }
      const crossPct =
        crossHits >= 4
          ? Math.round((crossHits / sentConcepts.size) * 100)
          : 0;

      const scoreRank =
        primaryContainment * 2 +
        synonymPct * 1.1 +
        shingle3Pct +
        skipPct * 0.9 +
        crossPct * 0.65 +
        lexPct * 0.5;
      const bestRank =
        bestSim * 2 +
        bestSynonym * 1.1 +
        bestShingle3 +
        bestSkip * 0.9 +
        bestCross * 0.65 +
        bestLex * 0.5;

      if (
        scoreRank > bestRank &&
        (primaryContainment > 0 ||
          shingle3Pct >= 25 ||
          skipPct >= 35 ||
          synonymPct >= 35 ||
          lexPct >= 50 ||
          crossPct >= 55)
      ) {
        bestSim = primaryContainment;
        bestShingle3 = shingle3Pct;
        bestLex = lexPct;
        bestSkip = skipPct;
        bestCross = crossPct;
        bestSynonym = synonymPct;
        bestSource = src;
        const excerpts =
          primaryContainment > 0
            ? extractMatchingExcerpts(sentWords, src.words, src.title, src.url, src.sourceType, kPrimary)
            : extractMatchingExcerpts(sentWords, src.words, src.title, src.url, src.sourceType, 3);
        bestExcerpt = excerpts[0]?.matchedText || '';
      }
    }

    let status: SentenceAnalysisItem['status'] = 'clean';
    if (
      bestSim >= 45 ||
      (wordCount >= 6 && bestShingle3 >= 55) ||
      (wordCount >= 7 && bestSkip >= 65) ||
      (wordCount >= 7 && bestSynonym >= 55)
    ) {
      status = 'high';
    } else if (
      bestSim >= 15 ||
      bestShingle3 >= 28 ||
      bestSkip >= 35 ||
      bestSynonym >= 35 ||
      bestLex >= 55 ||
      bestCross >= 58
    ) {
      status = 'moderate';
    }

    return {
      sentenceNumber: sIdx + 1,
      text: sentText,
      wordCount,
      similarityPercent: bestSim,
      shingle3Percent: bestShingle3,
      lexicalOverlapPercent: bestLex,
      skipGramPercent: bestSkip,
      crossLingualPercent: bestCross,
      synonymParaphrasePercent: bestSynonym,
      status,
      matchedSourceKey: bestSource ? makePlagiarismSourceKey(bestSource.url, bestSource.title) : undefined,
      matchedSourceTitle: bestSource ? bestSource.title : undefined,
      matchedSourceUrl: bestSource ? bestSource.url : undefined,
      matchedSourceDomain: bestSource
        ? extractSourceDomainLabel(bestSource.url, bestSource.title)
        : undefined,
      matchedExcerpt: bestExcerpt || undefined,
    };
  });
}

/**
 * Agrupa e ranqueia fontes encontradas estilo Plagius ("Fontes Encontradas"),
 * ordenadas pela participação ponderada no documento e maior contenção detectada.
 */
export function buildRankedSourcesFromParagraphs(
  paragraphs: ParagraphAnalysisItem[]
): RankedPlagiarismSource[] {
  const auditedParagraphs = paragraphs.filter((p) => !p.isExcludedSection);
  const totalAuditedWords = auditedParagraphs.reduce((acc, p) => acc + Math.max(1, p.wordCount), 0);

  const sourceMap = new Map<
    string,
    {
      sourceKey: string;
      title: string;
      url?: string;
      domain: string;
      sourceType: SourceKind;
      paragraphNums: Set<number>;
      matchedWordsAccum: number;
      matchedSentencesCount: number;
      maxContainmentPercent: number;
      excerpts: Set<string>;
      doi?: string;
      publishedYear?: number;
      authors?: string[];
    }
  >();

  for (const p of auditedParagraphs) {
    if (p.isLegitimateCitation) continue;

    if (Array.isArray(p.matchedSources)) {
      for (const ms of p.matchedSources) {
        const key = makePlagiarismSourceKey(ms.url, ms.title);
        const sim = ms.similarityPercent ?? ms.similarity ?? 0;
        const existing = sourceMap.get(key) || {
          sourceKey: key,
          title: ms.title,
          url: ms.url || undefined,
          domain: ms.domain || extractSourceDomainLabel(ms.url, ms.title),
          sourceType: (ms.sourceType as SourceKind) || 'web',
          paragraphNums: new Set<number>(),
          matchedWordsAccum: 0,
          matchedSentencesCount: 0,
          maxContainmentPercent: 0,
          excerpts: new Set<string>(),
          doi: ms.doi,
          publishedYear: ms.publishedYear,
          authors: ms.authors,
        };

        existing.paragraphNums.add(p.paragraphNumber);
        existing.matchedWordsAccum += Math.round((sim / 100) * Math.max(1, p.wordCount));
        if (sim > existing.maxContainmentPercent) {
          existing.maxContainmentPercent = sim;
        }
        sourceMap.set(key, existing);
      }
    }

    if (Array.isArray(p.matchingExcerpts)) {
      for (const ex of p.matchingExcerpts) {
        const key = makePlagiarismSourceKey(ex.sourceUrl, ex.sourceName);
        const target = sourceMap.get(key);
        if (target && ex.matchedText) {
          target.excerpts.add(ex.matchedText);
        }
      }
    }

    if (Array.isArray(p.sentences)) {
      for (const s of p.sentences) {
        if (s.status === 'clean' || s.status === 'abnt_exempt') continue;
        const key = s.matchedSourceKey || makePlagiarismSourceKey(s.matchedSourceUrl, s.matchedSourceTitle);
        if (!key || key === 'title:fonte desconhecida') continue;
        const target = sourceMap.get(key);
        if (target) {
          target.matchedSentencesCount += 1;
          if (s.matchedExcerpt) target.excerpts.add(s.matchedExcerpt);
        }
      }
    }
  }

  const ranked: RankedPlagiarismSource[] = [];
  for (const item of sourceMap.values()) {
    const share =
      totalAuditedWords > 0
        ? Math.min(100, Math.max(1, Math.round((item.matchedWordsAccum / totalAuditedWords) * 100)))
        : 0;
    ranked.push({
      sourceKey: item.sourceKey,
      title: item.title,
      url: item.url,
      domain: item.domain,
      sourceType: item.sourceType,
      matchedParagraphsCount: item.paragraphNums.size,
      matchedSentencesCount: item.matchedSentencesCount,
      matchedParagraphNumbers: Array.from(item.paragraphNums).sort((a, b) => a - b),
      documentSharePercent: item.matchedWordsAccum === 0 ? 0 : share,
      maxContainmentPercent: item.maxContainmentPercent,
      sampleExcerpts: Array.from(item.excerpts).slice(0, 3),
      doi: item.doi,
      publishedYear: item.publishedYear,
      authors: item.authors,
    });
  }

  ranked.sort(
    (a, b) =>
      b.documentSharePercent - a.documentSharePercent ||
      b.maxContainmentPercent - a.maxContainmentPercent ||
      b.matchedSentencesCount - a.matchedSentencesCount
  );

  return ranked;
}

/**
 * Recalcula ao vivo (estilo Plagius) o relatório completo após o usuário ignorar/desmarcar
 * fontes falsas-positivas ou já licenciadas/autorais, sem nova chamada de rede.
 */
export function recalculateReportExcludingSources(
  report: AntiplagiarismReport,
  excludedSourceKeys: string[]
): AntiplagiarismReport {
  if (!excludedSourceKeys || excludedSourceKeys.length === 0) {
    return report;
  }

  const excludedSet = new Set(excludedSourceKeys.map((k) => k.trim().toLowerCase()));
  const alertThreshold = report.optionsUsed?.similarityAlertThreshold ?? 15;
  const criticalThreshold = Math.max(30, alertThreshold * 1.8);

  let weightedSum = 0;
  let auditedWords = 0;
  let criticalCount = 0;
  let advisorAttentionCount = 0;
  let abntIssuesCount = 0;

  const updatedParagraphs: ParagraphAnalysisItem[] = report.paragraphs.map((p) => {
    if (p.isExcludedSection || p.isLegitimateCitation) {
      if (p.status === 'inconformidade_abnt') abntIssuesCount++;
      return p;
    }

    const activeSources = (p.matchedSources || []).filter(
      (ms) => !excludedSet.has(makePlagiarismSourceKey(ms.url, ms.title).toLowerCase())
    );
    const activeExcerpts = (p.matchingExcerpts || []).filter(
      (ex) => !excludedSet.has(makePlagiarismSourceKey(ex.sourceUrl, ex.sourceName).toLowerCase())
    );
    const nextSentences = (p.sentences || []).map((s) => {
      const sKey = (
        s.matchedSourceKey || makePlagiarismSourceKey(s.matchedSourceUrl, s.matchedSourceTitle)
      ).toLowerCase();
      if (s.status !== 'clean' && s.status !== 'abnt_exempt' && excludedSet.has(sKey)) {
        return {
          ...s,
          similarityPercent: 0,
          shingle3Percent: 0,
          lexicalOverlapPercent: 0,
          skipGramPercent: 0,
          crossLingualPercent: 0,
          status: 'clean' as const,
          matchedSourceKey: undefined,
          matchedSourceTitle: undefined,
          matchedSourceUrl: undefined,
          matchedSourceDomain: undefined,
          matchedExcerpt: undefined,
        };
      }
      return s;
    });

    const newContainment = activeSources.reduce(
      (mx, s) => Math.max(mx, s.similarityPercent ?? s.similarity ?? 0),
      0
    );

    auditedWords += p.wordCount;
    weightedSum += newContainment * p.wordCount;

    let nextStatus = p.status;
    if (
      p.issueType === 'copia_literal_suspeita' ||
      p.status === 'risco_plagio_critico' ||
      p.status === 'atencao_orientador'
    ) {
      if (p.issueType === 'autoplagio_duplicacao_interna' || p.issueType === 'sem_citacao') {
        nextStatus = p.status;
      } else if (newContainment >= criticalThreshold) {
        nextStatus = 'risco_plagio_critico';
      } else if (newContainment >= alertThreshold) {
        nextStatus = 'atencao_orientador';
      } else {
        nextStatus = 'regular';
      }
    }

    if (nextStatus === 'risco_plagio_critico') criticalCount++;
    else if (nextStatus === 'atencao_orientador') advisorAttentionCount++;
    else if (nextStatus === 'inconformidade_abnt') abntIssuesCount++;

    return {
      ...p,
      status: nextStatus,
      containmentPercent: newContainment,
      similarityPercentage: newContainment,
      matchedSources: activeSources,
      matchingExcerpts: activeExcerpts,
      matchedSourceHint: activeSources[0]?.title,
      sentences: nextSentences,
    };
  });

  const nextOverall =
    report.overallSimilarityScore === null || report.overallSimilarityScore === undefined
      ? null
      : auditedWords > 0
      ? Math.round(weightedSum / auditedWords)
      : 0;
  const nextOriginality = nextOverall !== null ? Math.max(0, 100 - nextOverall) : null;

  let riskLevel: PlagiarismRiskLevel = 'baixo';
  if (criticalCount > 0 || (nextOverall !== null && nextOverall >= criticalThreshold)) {
    riskLevel = 'critico';
  } else if (abntIssuesCount > 3 || (nextOverall !== null && nextOverall >= alertThreshold)) {
    riskLevel = 'alto';
  } else if (advisorAttentionCount > 2 || (nextOverall !== null && nextOverall >= Math.max(5, alertThreshold * 0.5))) {
    riskLevel = 'moderado';
  }

  return {
    ...report,
    overallSimilarityScore: nextOverall,
    weightedSimilarityScore: nextOverall,
    originalityScore: nextOriginality,
    riskLevel,
    advisorAttentionCount,
    abntIssuesCount,
    paragraphs: updatedParagraphs,
    rankedSources: buildRankedSourcesFromParagraphs(updatedParagraphs),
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
// 10. EXCLUSÃO DE REFERÊNCIAS / PRÉ-TEXTUAIS, DOMÍNIOS & SCORE PONDERADO
// ============================================================================

/**
 * Identifica parágrafos pertencentes à seção de Referências (NBR 6023) ou elementos pré-textuais
 * (capa, folha de rosto, sumário) para que não inflem o percentual de plágio.
 */
export function classifyPreTextualOrReferencesParagraph(
  paragraphText: string,
  fullText: string,
  paragraphStartHint = -1
): { excluded: boolean; reason?: string } {
  const trimmed = (paragraphText || '').trim();
  if (!trimmed) return { excluded: false };

  const refHeaderMatch = fullText.match(
    /\n\s*(?:REFER[ÊE]NCIAS(?:\s+BIBLIOGR[ÁA]FICAS)?|BIBLIOGRAFIA)\s*(?:\n|$)/i
  );
  if (refHeaderMatch && typeof refHeaderMatch.index === 'number') {
    const pos = paragraphStartHint >= 0 ? paragraphStartHint : fullText.indexOf(trimmed);
    if (pos >= refHeaderMatch.index) {
      return {
        excluded: true,
        reason: 'Entrada da seção Referências Bibliográficas (NBR 6023)',
      };
    }
  }

  // Entrada bibliográfica explícita mesmo isolada: "SILVA, João. Título..." ou "ASSOCIAÇÃO BRASILEIRA..."
  const looksLikeBibEntry =
    /^[A-ZÀ-Ú]{3,}(?:\s+[A-ZÀ-Ú]{2,})*,\s+[A-ZÀ-Ú][a-zà-ú.]/.test(trimmed) &&
    /(?:19|20)\d{2}/.test(trimmed) &&
    /(?:\.\s+(?:São Paulo|Rio de Janeiro|Brasília|Belo Horizonte|Porto Alegre|Curitiba|Campinas|London|New York|Cham|Berlin)|Disponível em:|Acesso em:|DOI:|https?:\/\/)/i.test(trimmed);
  if (looksLikeBibEntry) {
    return {
      excluded: true,
      reason: 'Entrada bibliográfica formatada (NBR 6023)',
    };
  }

  // Elementos pré-textuais curtos (títulos institucionais, sumário, folha de aprovação)
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (
    wordCount <= 40 &&
    /^(?:SUM[ÁA]RIO|DEDICAT[ÓO]RIA|AGRADECIMENTOS|EP[ÍI]GRAFE|LISTA DE (?:FIGURAS|TABELAS|SIGLAS|ABREVIATURAS)|FOLHA DE APROVA[ÇC][ÃA]O|UNIVERSIDADE\s+|FACULDADE\s+|INSTITUTO\s+)/i.test(trimmed)
  ) {
    return {
      excluded: true,
      reason: 'Elemento pré-textual ou estrutural do TCC',
    };
  }

  return { excluded: false };
}

/**
 * Filtra fontes cujo host corresponda à lista de domínios ignorados configurada pelo usuário/orientador.
 */
export function filterSourcesByIgnoredDomains(
  sources: SourceQueryResult[],
  ignoredDomains: string[] = []
): SourceQueryResult[] {
  const cleanIgnored = ignoredDomains
    .map((d) =>
      String(d || '')
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/^www\./, '')
        .split('/')[0]
        .split(':')[0]
    )
    .filter((d) => d.length >= 3);

  if (cleanIgnored.length === 0) return sources;

  return sources.filter((src) => {
    if (!src.url) return true;
    try {
      const host = new URL(src.url).hostname.toLowerCase().replace(/^www\./, '');
      return !cleanIgnored.some((ignored) => host === ignored || host.endsWith('.' + ignored));
    } catch {
      const lowerUrl = src.url.toLowerCase();
      return !cleanIgnored.some((ignored) => lowerUrl.includes(ignored));
    }
  });
}

export function calculateWeightedOverallSimilarity(
  analyses: ParagraphSimilarityAnalysis[],
  excludeExcludedSections = true
): {
  overallSimilarityScore: number;
  totalWords: number;
  auditedWords: number;
} {
  let totalWords = 0;
  let auditedWords = 0;
  let weightedContainmentSum = 0;

  for (const p of analyses) {
    const words = p.wordCount;
    totalWords += words;

    if (excludeExcludedSections && p.isExcludedSection) {
      continue;
    }

    auditedWords += words;
    const effectiveContainment = p.isLegitimateCitation ? 0 : p.containmentPercent;
    weightedContainmentSum += effectiveContainment * words;
  }

  const overallSimilarityScore = auditedWords > 0
    ? Math.round(weightedContainmentSum / auditedWords)
    : 0;

  return {
    overallSimilarityScore,
    totalWords,
    auditedWords,
  };
}

// ============================================================================
// 10.5 ESTILOMETRIA DETERMINÍSTICA, CONSISTÊNCIA NBR 10520:2023 & FORMATADOR ABNT/BIBTEX
// ============================================================================

/**
 * Analisa riqueza vocabular (TTR), hápax legómena, dispersão de comprimento de sentenças,
 * rupturas estilísticas abruptas entre parágrafos e uniformidade de caixa em citações (NBR 10520:2023).
 */
export function analyzeStylometryAndConsistency(
  fullText: string,
  paragraphs: Array<{ paragraphNumber: number; text: string; isExcludedSection?: boolean }>
): {
  stylometry: StylometryReport;
  abntCaseConsistency: AbntCaseConsistencyReport;
} {
  const refMatch = fullText.match(
    /\n\s*(?:REFER[ÊE]NCIAS(?:\s+BIBLIOGR[ÁA]FICAS)?|BIBLIOGRAFIA)\s*(?:\n|$)/i
  );
  const bodyText = refMatch ? fullText.slice(0, refMatch.index) : fullText;

  // 1. Consistência de caixa em citações parentéticas (ABNT NBR 10520:2023)
  const upperMatches = Array.from(
    bodyText.matchAll(/\(([A-ZÀ-Ú]{2,}(?:[\s;.&\-]+(?:[A-ZÀ-Ú]{2,}|et\s+al\.?|de|da|do|das|dos|e))*),\s*(?:19|20)\d{2}[a-z]?(?:,\s*(?:p\.|pp\.)\s*\d+(?:[-–]\d+)?)?\)/g)
  ).map((m) => m[0]);

  const titleMatches = Array.from(
    bodyText.matchAll(/\(([A-ZÀ-Ú][a-zà-ú'\\-]+(?:\s+(?:e|&|de|da|do|das|dos|et\s+al\.?|[A-ZÀ-Ú][a-zà-ú'\\-]+))*),\s*(?:19|20)\d{2}[a-z]?(?:,\s*(?:p\.|pp\.)\s*\d+(?:[-–]\d+)?)?\)/g)
  ).map((m) => m[0]);

  const uppercaseParenCount = upperMatches.length;
  const titleCaseParenCount = titleMatches.length;
  const isConsistent = !(uppercaseParenCount > 0 && titleCaseParenCount > 0);
  const dominantStyle: AbntCaseConsistencyReport['dominantStyle'] =
    uppercaseParenCount === 0 && titleCaseParenCount === 0
      ? 'none'
      : uppercaseParenCount >= titleCaseParenCount
      ? 'uppercase'
      : 'title_case';

  const inconsistentExamples = isConsistent
    ? []
    : (dominantStyle === 'uppercase' ? titleMatches : upperMatches).slice(0, 4);

  const caseNote = isConsistent
    ? dominantStyle === 'none'
      ? 'Nenhuma citação parentética autor-data identificada para checagem de caixa.'
      : `Padronização uniforme conforme ABNT NBR 10520:2023 (${
          dominantStyle === 'uppercase' ? 'CAIXA ALTA' : 'Caixa Alta e Baixa'
        }).`
    : `Inconsistência detectada (ABNT NBR 10520:2023): o documento mistura ${uppercaseParenCount} citação(ões) em CAIXA ALTA e ${titleCaseParenCount} em Caixa Alta e Baixa entre parênteses. Padronize todo o trabalho em um único estilo.`;

  // 2. Métricas estilométricas do corpo textual
  const bodyParagraphs = paragraphs.filter((p) => !p.isExcludedSection);
  const allWords: string[] = [];
  const sentenceWordCounts: number[] = [];
  const paragraphMetrics: Array<{ paragraphNumber: number; wordCount: number; avgSentenceWords: number; ttrPercent: number }> = [];

  for (const p of bodyParagraphs) {
    const pWords = tokenizeWords(normalizeText(p.text)).filter((w) => w.length >= 2 && !/^\d+$/.test(w));
    if (pWords.length < 8) continue;
    allWords.push(...pWords);

    const rawSentences = p.text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 6);
    const pSentenceLens = (rawSentences.length > 0 ? rawSentences : [p.text]).map((s) =>
      tokenizeWords(normalizeText(s)).length
    ).filter((n) => n > 0);

    sentenceWordCounts.push(...pSentenceLens);
    const pAvgSentence =
      pSentenceLens.length > 0
        ? Math.round((pSentenceLens.reduce((a, b) => a + b, 0) / pSentenceLens.length) * 10) / 10
        : pWords.length;
    const pUnique = new Set(pWords);
    const pTtr = Math.round((pUnique.size / pWords.length) * 100);

    paragraphMetrics.push({
      paragraphNumber: p.paragraphNumber,
      wordCount: pWords.length,
      avgSentenceWords: pAvgSentence,
      ttrPercent: pTtr,
    });
  }

  // MSTTR em janelas de 80 palavras para evitar viés por comprimento do TCC
  let vocabularyRichnessTtrPercent = 0;
  if (allWords.length >= 80) {
    const chunkSize = 80;
    let sumTtr = 0;
    let chunks = 0;
    for (let i = 0; i + chunkSize <= allWords.length; i += chunkSize) {
      const slice = allWords.slice(i, i + chunkSize);
      sumTtr += (new Set(slice).size / slice.length) * 100;
      chunks++;
    }
    vocabularyRichnessTtrPercent = chunks > 0 ? Math.round(sumTtr / chunks) : 0;
  } else if (allWords.length > 0) {
    vocabularyRichnessTtrPercent = Math.round((new Set(allWords).size / allWords.length) * 100);
  }

  const freqMap = new Map<string, number>();
  for (const w of allWords) {
    freqMap.set(w, (freqMap.get(w) || 0) + 1);
  }
  let hapaxCount = 0;
  for (const count of freqMap.values()) {
    if (count === 1) hapaxCount++;
  }
  const hapaxLegomenaPercent =
    freqMap.size > 0 ? Math.round((hapaxCount / freqMap.size) * 100) : 0;

  const avgSentenceWords =
    sentenceWordCounts.length > 0
      ? Math.round((sentenceWordCounts.reduce((a, b) => a + b, 0) / sentenceWordCounts.length) * 10) / 10
      : 0;

  let sentenceBurstinessStdDev = 0;
  if (sentenceWordCounts.length >= 2) {
    const variance =
      sentenceWordCounts.reduce((acc, len) => acc + Math.pow(len - avgSentenceWords, 2), 0) /
      sentenceWordCounts.length;
    sentenceBurstinessStdDev = Math.round(Math.sqrt(variance) * 10) / 10;
  }

  // Detecta rupturas estilísticas abruptas entre parágrafos substantivos (>= 25 palavras)
  const stylisticShiftParagraphs: StylometryShiftItem[] = [];
  if (paragraphMetrics.length >= 3 && avgSentenceWords > 0) {
    const avgParaTtr =
      paragraphMetrics.reduce((acc, m) => acc + m.ttrPercent, 0) / paragraphMetrics.length;
    const sentThreshold = Math.max(10, sentenceBurstinessStdDev * 1.7);

    for (const pm of paragraphMetrics) {
      if (pm.wordCount < 25) continue;
      const sentDiff = Math.abs(pm.avgSentenceWords - avgSentenceWords);
      const ttrDiff = Math.abs(pm.ttrPercent - avgParaTtr);
      if (sentDiff >= sentThreshold || (pm.wordCount >= 35 && ttrDiff >= 24)) {
        const reason =
          sentDiff >= sentThreshold
            ? `Média frasal destoante (${pm.avgSentenceWords} palavras/frase vs média geral de ${avgSentenceWords})`
            : `Variação brusca de densidade vocabular (TTR ${pm.ttrPercent}% vs média de ${Math.round(avgParaTtr)}%)`;
        stylisticShiftParagraphs.push({
          paragraphNumber: pm.paragraphNumber,
          reason,
          avgSentenceWords: pm.avgSentenceWords,
          ttrPercent: pm.ttrPercent,
        });
      }
    }
  }

  return {
    stylometry: {
      vocabularyRichnessTtrPercent,
      hapaxLegomenaPercent,
      avgSentenceWords,
      sentenceBurstinessStdDev,
      totalSentences: sentenceWordCounts.length,
      stylisticShiftParagraphs,
    },
    abntCaseConsistency: {
      uppercaseParenCount,
      titleCaseParenCount,
      isConsistent,
      dominantStyle,
      inconsistentExamples,
      note: caseNote,
    },
  };
}

/**
 * Formata uma fonte acadêmica ou Web no padrão ABNT NBR 6023 para inserção imediata nas Referências.
 */
export function formatSourceAsAbntNbr6023(src: {
  title: string;
  url?: string;
  authors?: string[];
  publishedYear?: number;
  doi?: string;
  domain?: string;
}): string {
  const formatAuthor = (raw?: string): string => {
    if (!raw) return 'AUTOR DESCONHECIDO';
    const parts = raw.trim().split(/\s+/).filter(Boolean);
    if (parts.length <= 1) return parts[0]?.toUpperCase() || 'AUTOR DESCONHECIDO';
    const surname = parts[parts.length - 1].toUpperCase();
    const given = parts.slice(0, -1).join(' ');
    return `${surname}, ${given}`;
  };

  const authorsStr =
    src.authors && src.authors.length > 0
      ? src.authors.slice(0, 3).map(formatAuthor).join('; ') +
        (src.authors.length > 3 ? ' et al.' : '')
      : (src.domain || 'FONTE DIGITAL').toUpperCase();

  const yearStr = src.publishedYear ? `${src.publishedYear}.` : '[s.d.].';
  const doiStr = src.doi ? ` DOI: https://doi.org/${src.doi}.` : '';
  const today = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const urlStr = src.url ? ` Disponível em: ${src.url}. Acesso em: ${today}.` : '';

  return `${authorsStr}. ${src.title.trim()}. ${yearStr}${doiStr}${urlStr}`.replace(/\s+/g, ' ').trim();
}

/**
 * Formata uma fonte acadêmica ou Web como entrada BibTeX (@article / @misc).
 */
export function formatSourceAsBibtex(src: {
  title: string;
  url?: string;
  authors?: string[];
  publishedYear?: number;
  doi?: string;
  domain?: string;
}): string {
  const firstAuthor = src.authors?.[0] || src.domain || 'fonte';
  const surnameSlug = normalizeText(firstAuthor.split(/\s+/).pop() || 'ref').replace(/\s+/g, '');
  const year = src.publishedYear || new Date().getFullYear();
  const citeKey = `${surnameSlug || 'ref'}${year}`;
  const entryType = src.doi || (src.authors && src.authors.length > 0) ? 'article' : 'misc';
  const authorField =
    src.authors && src.authors.length > 0 ? src.authors.join(' and ') : src.domain || 'Autor Institucional';

  const lines = [
    `@${entryType}{${citeKey},`,
    `  author = {${authorField}},`,
    `  title = {${src.title.trim()}},`,
    `  year = {${year}},`,
  ];
  if (src.doi) lines.push(`  doi = {${src.doi}},`);
  if (src.url) lines.push(`  url = {${src.url}},`);
  lines.push('}');
  return lines.join('\n');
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
      const authors: string[] = Array.isArray(item.author)
        ? item.author
            .map((a: any) => [a?.given, a?.family].filter(Boolean).join(' ').trim())
            .filter(Boolean)
        : [];
      const createdDate = item?.created?.['date-parts']?.[0]?.[0];
      const publishedYear = typeof createdDate === 'number' ? createdDate : undefined;

      results.push({
        sourceName: 'Crossref Metadata Repository',
        sourceType: 'crossref',
        title: rawTitle,
        url: item.URL || (item.DOI ? `https://doi.org/${item.DOI}` : undefined),
        content: fullText,
        doi: item.DOI,
        publishedYear,
        authors: authors.length > 0 ? authors : undefined,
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

      const authors: string[] = Array.isArray(w.authorships)
        ? w.authorships
            .map((a: any) => a?.author?.display_name)
            .filter(Boolean)
        : [];

      results.push({
        sourceName: 'OpenAlex Global Scholarly Dataset',
        sourceType: 'openalex',
        title: w.title,
        url: w.doi || w.id,
        content,
        doi: w.doi ? w.doi.replace('https://doi.org/', '') : undefined,
        publishedYear: w.publication_year,
        authors: authors.length > 0 ? authors : undefined,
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

/**
 * Consulta o Directory of Open Access Journals (DOAJ API pública sem chave),
 * com forte cobertura de periódicos brasileiros/lusófonos e SciELO.
 */
export async function fetchDoajSources(
  query: string,
  pageSize = 3,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = query.trim().slice(0, 120);
  const url = `https://doaj.org/api/search/articles/${encodeURIComponent(cleanQuery)}?pageSize=${pageSize}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/4.3 (Academic integrity audit)',
        Accept: 'application/json',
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
    const items = data?.results;
    if (!Array.isArray(items)) {
      return { sources: [], latencyMs: Date.now() - start };
    }

    const results: SourceQueryResult[] = [];
    for (const entry of items) {
      const bib = entry?.bibjson;
      if (!bib || !bib.title) continue;

      const authors: string[] = Array.isArray(bib.author)
        ? bib.author.map((a: any) => a?.name).filter(Boolean)
        : [];
      const doiObj = Array.isArray(bib.identifier)
        ? bib.identifier.find((id: any) => String(id?.type || '').toLowerCase() === 'doi')
        : undefined;
      const doi = doiObj?.id ? String(doiObj.id) : undefined;
      const fulltextLink = Array.isArray(bib.link)
        ? bib.link.find((l: any) => l?.type === 'fulltext')?.url || bib.link[0]?.url
        : undefined;
      const articleUrl = fulltextLink || (doi ? `https://doi.org/${doi}` : undefined);
      const parsedYear = bib.year ? parseInt(String(bib.year), 10) : undefined;

      const abstractText = typeof bib.abstract === 'string'
        ? bib.abstract.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
        : '';

      results.push({
        sourceName: 'DOAJ Open Access Journals (Periódicos Científicos)',
        sourceType: 'doaj',
        title: String(bib.title).trim(),
        url: articleUrl,
        content: [String(bib.title).trim(), abstractText].filter(Boolean).join('. '),
        doi,
        publishedYear: parsedYear && !isNaN(parsedYear) ? parsedYear : undefined,
        authors,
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
 * Consulta a API aberta Semantic Scholar Academic Graph (200M+ artigos científicos, sem exigência de chave).
 */
export async function fetchSemanticScholarSources(
  query: string,
  limit = 4,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = query.trim().slice(0, 120);
  const url = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(cleanQuery)}&limit=${limit}&fields=title,abstract,url,year,authors,externalIds`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/4.4 (Academic integrity audit)',
        Accept: 'application/json',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const errText = res.status === 429
        ? 'HTTP 429: Limite momentâneo do Semantic Scholar atingido'
        : `HTTP ${res.status}: ${res.statusText}`;
      return {
        sources: [],
        error: errText,
        latencyMs: Date.now() - start,
      };
    }

    const data = await res.json();
    const items = data?.data;
    if (!Array.isArray(items)) {
      return { sources: [], latencyMs: Date.now() - start };
    }

    const results: SourceQueryResult[] = [];
    for (const paper of items) {
      if (!paper || !paper.title) continue;
      const doi = paper.externalIds?.DOI ? String(paper.externalIds.DOI) : undefined;
      const authors: string[] = Array.isArray(paper.authors)
        ? paper.authors.map((a: any) => a?.name).filter(Boolean)
        : [];
      const paperUrl = paper.url || (doi ? `https://doi.org/${doi}` : undefined);
      const abstractText = typeof paper.abstract === 'string' ? paper.abstract.trim() : '';

      results.push({
        sourceName: 'Semantic Scholar Academic Graph (Artigos & Abstracts)',
        sourceType: 'semantic_scholar',
        title: String(paper.title).trim(),
        url: paperUrl,
        content: [String(paper.title).trim(), abstractText].filter(Boolean).join('. '),
        doi,
        publishedYear: typeof paper.year === 'number' ? paper.year : undefined,
        authors: authors.length > 0 ? authors : undefined,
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
 * Consulta trabalhos científicos lusófonos e indexados SciELO via OpenAlex (filtro language:pt).
 */
export async function fetchScieloPtSources(
  query: string,
  perPage = 4,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = query.trim().slice(0, 120);
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(cleanQuery)}&filter=language:pt&per-page=${perPage}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/4.5 (mailto:support@wikiworldweb.org)',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const errText =
        res.status === 429
          ? 'HTTP 429: Limite momentâneo do OpenAlex PT/SciELO atingido'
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
      const journalName = w?.primary_location?.source?.display_name || '';
      const content = [w.title, journalName, abstractText].filter(Boolean).join('. ');
      const authors: string[] = Array.isArray(w.authorships)
        ? w.authorships.map((a: any) => a?.author?.display_name).filter(Boolean)
        : [];

      results.push({
        sourceName: journalName ? `SciELO / Periódico PT (${journalName})` : 'SciELO & Literatura Lusófona (OpenAlex PT)',
        sourceType: 'scielo_pt',
        title: w.title,
        url: w?.primary_location?.landing_page_url || w.doi || w.id,
        content,
        doi: w.doi ? String(w.doi).replace('https://doi.org/', '') : undefined,
        publishedYear: w.publication_year,
        authors: authors.length > 0 ? authors : undefined,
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
 * Analisador puro de XML efetch do PubMed (NCBI E-utilities) reutilizado na suíte determinística.
 */
export function parsePubmedXmlArticles(xml: string): SourceQueryResult[] {
  if (!xml || typeof xml !== 'string') return [];
  const articles = Array.from(xml.matchAll(/<PubmedArticle>([\s\S]*?)<\/PubmedArticle>/gi));
  const results: SourceQueryResult[] = [];

  for (const match of articles) {
    const block = match[1];
    const pmid = (block.match(/<PMID[^>]*>(\d+)<\/PMID>/i)?.[1] || '').trim();
    const rawTitle = (block.match(/<ArticleTitle[^>]*>([\s\S]*?)<\/ArticleTitle>/i)?.[1] || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!rawTitle) continue;

    const abstractParts = Array.from(block.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/gi))
      .map((m) => m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const abstractText = abstractParts.join(' ');

    const doi = block.match(/<ArticleId[^>]*IdType="doi"[^>]*>([^<]+)<\/ArticleId>/i)?.[1]?.trim();
    const yearStr = block.match(/<PubDate>[\s\S]*?<Year>(\d{4})<\/Year>/i)?.[1];
    const publishedYear = yearStr ? parseInt(yearStr, 10) : undefined;

    const authors: string[] = [];
    for (const aMatch of block.matchAll(/<Author[^>]*>([\s\S]*?)<\/Author>/gi)) {
      const last = aMatch[1].match(/<LastName>([^<]+)<\/LastName>/i)?.[1]?.trim() || '';
      const fore = aMatch[1].match(/<ForeName>([^<]+)<\/ForeName>/i)?.[1]?.trim() || '';
      const full = [fore, last].filter(Boolean).join(' ').trim();
      if (full) authors.push(full);
    }

    results.push({
      sourceName: 'PubMed / MEDLINE (NCBI E-utilities)',
      sourceType: 'pubmed',
      title: rawTitle,
      url: pmid ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` : doi ? `https://doi.org/${doi}` : undefined,
      content: [rawTitle, abstractText].filter(Boolean).join('. '),
      doi,
      publishedYear: publishedYear && !isNaN(publishedYear) ? publishedYear : undefined,
      authors: authors.length > 0 ? authors : undefined,
    });
  }
  return results;
}

/**
 * Consulta a base biomédica e científica PubMed / NCBI com espaçamento e retry contra HTTP 429.
 */
export async function fetchPubmedSources(
  query: string,
  retmax = 4,
  timeoutMs = 9500
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = normalizeText(query).trim().slice(0, 110);
  if (!cleanQuery || cleanQuery.length < 3) {
    return { sources: [], latencyMs: 0 };
  }
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(cleanQuery)}&retmax=${retmax}&retmode=json`;

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const fetchWith429Retry = async (url: string, signal: AbortSignal): Promise<Response> => {
    let res = await fetch(url, {
      signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/5.0 (mailto:support@wikiworldweb.org)',
      },
    });
    if (res.status === 429) {
      await sleep(460);
      res = await fetch(url, {
        signal,
        headers: {
          'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/5.0 (mailto:support@wikiworldweb.org)',
        },
      });
    }
    return res;
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const searchRes = await fetchWith429Retry(searchUrl, controller.signal);
    if (!searchRes.ok) {
      clearTimeout(timeout);
      return {
        sources: [],
        error:
          searchRes.status === 429
            ? 'HTTP 429: Limite momentâneo do PubMed NCBI (3 req/s)'
            : `HTTP ${searchRes.status}: ${searchRes.statusText}`,
        latencyMs: Date.now() - start,
      };
    }

    const searchData = await searchRes.json();
    const idList: string[] = Array.isArray(searchData?.esearchresult?.idlist)
      ? searchData.esearchresult.idlist.filter(Boolean).slice(0, retmax)
      : [];
    if (idList.length === 0) {
      clearTimeout(timeout);
      return { sources: [], latencyMs: Date.now() - start };
    }

    // Respeita janela mínima de 360ms entre esearch e efetch para não acionar HTTP 429 no NCBI
    await sleep(360);

    const efetchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${idList.join(',')}&retmode=xml`;
    const efetchRes = await fetchWith429Retry(efetchUrl, controller.signal);
    clearTimeout(timeout);

    if (!efetchRes.ok) {
      return {
        sources: [],
        error:
          efetchRes.status === 429
            ? 'HTTP 429: Limite momentâneo do PubMed efetch'
            : `HTTP ${efetchRes.status}: ${efetchRes.statusText}`,
        latencyMs: Date.now() - start,
      };
    }

    const xml = await efetchRes.text();
    return {
      sources: parsePubmedXmlArticles(xml),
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
 * Analisador puro do JSON retornado pela Europe PMC REST API.
 */
export function parseEuropePmcResults(data: any): SourceQueryResult[] {
  const rows = data?.resultList?.result;
  if (!Array.isArray(rows)) return [];
  const results: SourceQueryResult[] = [];
  for (const r of rows) {
    if (!r || !r.title) continue;
    const cleanTitle = String(r.title).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const cleanAbstract = String(r.abstractText || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const content = [cleanTitle, cleanAbstract].filter(Boolean).join('. ');
    const doi = r.doi ? String(r.doi).trim() : undefined;
    const pmcid = r.pmcid ? String(r.pmcid).trim() : undefined;
    const pmid = r.pmid ? String(r.pmid).trim() : undefined;
    const url = pmcid
      ? `https://europepmc.org/article/PMC/${pmcid}`
      : pmid
      ? `https://europepmc.org/article/MED/${pmid}`
      : doi
      ? `https://doi.org/${doi}`
      : undefined;
    const yearNum = r.pubYear ? parseInt(String(r.pubYear), 10) : undefined;
    const authors =
      typeof r.authorString === 'string' && r.authorString.trim()
        ? r.authorString
            .split(',')
            .map((s: string) => s.trim())
            .filter(Boolean)
            .slice(0, 8)
        : undefined;

    results.push({
      sourceName: 'Europe PMC (EMBL-EBI Open Science)',
      sourceType: 'europe_pmc',
      title: cleanTitle,
      url,
      content,
      doi,
      publishedYear: yearNum && !isNaN(yearNum) ? yearNum : undefined,
      authors,
    });
  }
  return results;
}

/**
 * Consulta a base Europe PMC (EMBL-EBI): gratuita, JSON nativo, resumos completos e CORS aberto.
 */
export async function fetchEuropePmcSources(
  query: string,
  pageSize = 4,
  timeoutMs = 8000
): Promise<{ sources: SourceQueryResult[]; error?: string; latencyMs: number }> {
  const start = Date.now();
  if (!query || query.trim().length < 3) {
    return { sources: [], latencyMs: 0 };
  }

  const cleanQuery = query.trim().slice(0, 120);
  const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(
    cleanQuery
  )}&format=json&resultType=core&pageSize=${pageSize}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WikiWorldWeb-AntiplagiarismEngine/5.0 (mailto:support@wikiworldweb.org)',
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
    return {
      sources: parseEuropePmcResults(data),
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
// 11B. VALIDAÇÃO SSRF DE URL PÚBLICA & MATRIZ DE COLUSÃO N x N (LOTE)
// ============================================================================

/**
 * Garante que apenas URLs públicas HTTP/HTTPS sejam consultadas pelo extrator web (anti-SSRF).
 */
export function isSafePublicHttpUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return false;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return false;

  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return false;
  }

  // Bloqueia endereços IPv4 privados / loopback / link-local / CGNAT
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const o1 = Number(ipv4Match[1]);
    const o2 = Number(ipv4Match[2]);
    if (o1 === 127 || o1 === 10 || o1 === 0) return false;
    if (o1 === 169 && o2 === 254) return false;
    if (o1 === 172 && o2 >= 16 && o2 <= 31) return false;
    if (o1 === 192 && o2 === 168) return false;
    if (o1 === 100 && o2 >= 64 && o2 <= 127) return false;
  }

  // Bloqueia prefixos IPv6 loopback/link-local/unique-local
  if (host.includes(':') && (host.startsWith('fe80') || host.startsWith('fc') || host.startsWith('fd'))) {
    return false;
  }

  return true;
}

export interface CohortDocumentInput {
  id: string;
  title: string;
  text: string;
}

/**
 * Executa comparação cruzada par-a-par (N x N) entre múltiplos trabalhos acadêmicos
 * para detectar colusão entre alunos, cópia entre turmas ou duplicação parcial/sinonímica.
 */
export function compareDocumentCohort(docs: CohortDocumentInput[]): CohortComparisonResult {
  const validDocs = (docs || [])
    .filter((d) => d && d.text && d.text.trim().length > 0)
    .slice(0, 12);

  const prepared = validDocs.map((doc) => {
    const paragraphs = doc.text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length >= 20);
    const words = tokenizeWords(normalizeText(doc.text));
    const preparedDoc = prepareSourceDocument(doc.title, doc.text, undefined, 'custom_reference');
    const shingle5Set = preparedDoc.shingleSet;
    const synonymSet = preparedDoc.synonymShingleSet;
    const stems = preparedDoc.contentStems;
    const orderedStems = extractOrderedContentStems(words);
    const skipGramSet = preparedDoc.skipGramSet;
    return {
      id: doc.id,
      title: doc.title,
      words,
      paragraphs,
      wordCount: words.length,
      shingle5Set,
      synonymSet,
      stems,
      orderedStems,
      skipGramSet,
    };
  });

  const pairs: CohortPairMatch[] = [];
  let maxPairScore = 0;
  let flaggedPairsCount = 0;

  for (let i = 0; i < prepared.length; i++) {
    for (let j = i + 1; j < prepared.length; j++) {
      const a = prepared[i];
      const b = prepared[j];

      const k5A = calculateContainment(a.shingle5Set, b.shingle5Set);
      const k5B = calculateContainment(b.shingle5Set, a.shingle5Set);
      const k5ContainmentPercent = Math.round(Math.max(k5A, k5B) * 100);

      const synA =
        a.synonymSet.size > 0 ? calculateContainment(a.synonymSet, b.synonymSet) : 0;
      const synB =
        b.synonymSet.size > 0 ? calculateContainment(b.synonymSet, a.synonymSet) : 0;
      const synonymParaphrasePercent = Math.round(Math.max(synA, synB) * 100);

      const skipA = calculateSkipGramContainment(
        a.skipGramSet,
        b.skipGramSet,
        a.orderedStems.length
      );
      const skipB = calculateSkipGramContainment(
        b.skipGramSet,
        a.skipGramSet,
        b.orderedStems.length
      );
      const skipGramPercent = Math.max(skipA, skipB);

      const lexA = a.stems.size > 0 ? calculateContainment(a.stems, b.stems) : 0;
      const lexB = b.stems.size > 0 ? calculateContainment(b.stems, a.stems) : 0;
      const lexicalOverlapPercent = Math.round(Math.max(lexA, lexB) * 100);

      const overallPairScore = Math.min(
        100,
        Math.round(
          Math.max(
            k5ContainmentPercent,
            synonymParaphrasePercent * 0.85,
            skipGramPercent * 0.8,
            lexicalOverlapPercent * 0.6
          )
        )
      );

      if (overallPairScore > maxPairScore) maxPairScore = overallPairScore;
      if (overallPairScore >= 20 || k5ContainmentPercent >= 12) flaggedPairsCount++;

      const excerpts =
        k5ContainmentPercent > 0
          ? extractMatchingExcerpts(a.words, b.words, b.title, undefined, 'custom_reference', 5)
          : synonymParaphrasePercent >= 25
          ? extractMatchingExcerpts(a.words, b.words, b.title, undefined, 'custom_reference', 3)
          : [];

      pairs.push({
        docAId: a.id,
        docATitle: a.title,
        docBId: b.id,
        docBTitle: b.title,
        k5ContainmentPercent,
        skipGramPercent,
        synonymParaphrasePercent,
        lexicalOverlapPercent,
        overallPairScore,
        sharedExcerpts: excerpts.map((e) => e.matchedText).slice(0, 4),
      });
    }
  }

  pairs.sort((p1, p2) => p2.overallPairScore - p1.overallPairScore);

  return {
    documents: prepared.map((p) => ({
      id: p.id,
      title: p.title,
      wordCount: p.wordCount,
      paragraphCount: p.paragraphs.length,
    })),
    pairs,
    maxPairScore,
    flaggedPairsCount,
    analyzedAt: new Date().toISOString(),
  };
}

// ============================================================================
// 12. SUÍTE DE TESTES UNITÁRIOS DETERMINÍSTICOS (27 TESTES)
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
        sentences: [],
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
        sentences: [],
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

  // Teste 16: Comparação Direta contra Documento-Base de Referência (custom_reference)
  {
    const start = Date.now();
    const refDoc = prepareSourceDocument(
      'Dissertação Comparada (Documento-Base)',
      'a arquitetura distribuida baseada em grafos semanticos acelera consultas complexas em colecoes cientificas digitais com baixa latencia operacional',
      undefined,
      'custom_reference'
    );
    const para =
      'Conforme observado no experimento, a arquitetura distribuida baseada em grafos semanticos acelera consultas complexas em colecoes cientificas digitais com baixa latencia operacional.';
    const analysis = analyzeParagraphDeterministically('p-ref', 1, para, [refDoc]);
    const passed =
      analysis.containmentPercent >= 70 &&
      analysis.matchedSources.some((s) => s.sourceType === 'custom_reference');
    tests.push({
      id: 'sim-test-16',
      name: 'Comparação Direta com Documento-Base de Referência',
      category: 'custom_reference',
      description: 'Detecta correspondência direta entre o TCC submetido e um documento-fonte fornecido pelo orientador/aluno.',
      passed,
      expectedExplanation: 'Deve apontar contenção >= 70% contra a fonte custom_reference.',
      input: { referenceTitle: refDoc.title },
      output: {
        containmentPercent: analysis.containmentPercent,
        matchedTypes: analysis.matchedSources.map((s) => s.sourceType),
      },
      durationMs: Date.now() - start,
    });
  }

  // Teste 17: Filtro de Domínios Ignorados (Whitelist / Domínio Próprio)
  {
    const start = Date.now();
    const rawSources: SourceQueryResult[] = [
      {
        sourceName: 'Repositório Próprio',
        sourceType: 'web',
        title: 'Artigo pré-publicado do autor',
        url: 'https://repositorio.minhauniv.edu.br/handle/12345',
        content: 'Conteúdo do próprio aluno',
      },
      {
        sourceName: 'DOAJ',
        sourceType: 'doaj',
        title: 'Artigo Externo DOAJ',
        url: 'https://doaj.org/article/abc',
        content: 'Conteúdo externo relevante',
      },
    ];
    const filtered = filterSourcesByIgnoredDomains(rawSources, ['https://www.minhauniv.edu.br/']);
    const passed = filtered.length === 1 && filtered[0].sourceType === 'doaj';
    tests.push({
      id: 'sim-test-17',
      name: 'Filtro de Domínios Ignorados (Subdomínios e Whitelist)',
      category: 'domain_exclusion',
      description: 'Remove fontes pertencentes a domínios ou subdomínios autorizados antes da indexação de shingles.',
      passed,
      expectedExplanation: 'Deve excluir repositorio.minhauniv.edu.br e preservar doaj.org.',
      input: { ignored: ['https://www.minhauniv.edu.br/'] },
      output: { remainingCount: filtered.length, remainingUrl: filtered[0]?.url },
      durationMs: Date.now() - start,
    });
  }

  // Teste 18: Exclusão de Seção Referências no Score Global Ponderado
  {
    const start = Date.now();
    const docFull = `Este paragrafo autoral analisa algoritmos e redes neurais em bibliotecas universitarias digitais.\n\nREFERÊNCIAS\n\nSILVA, Joao. Redes neurais e bibliotecas digitais universitarias modernas. Sao Paulo: Editora Ciencia, 2023. Disponível em: https://example.org.`;
    const refPara =
      'SILVA, Joao. Redes neurais e bibliotecas digitais universitarias modernas. Sao Paulo: Editora Ciencia, 2023. Disponível em: https://example.org.';
    const secClass = classifyPreTextualOrReferencesParagraph(refPara, docFull);
    const mockAnalyses: ParagraphSimilarityAnalysis[] = [
      {
        paragraphId: 'p-1',
        paragraphNumber: 1,
        originalText: 'Paragrafo autoral limpo.',
        normalizedText: 'paragrafo autoral limpo',
        wordCount: 50,
        shingleCount: 40,
        containmentPercent: 0,
        jaccardPercent: 0,
        lexicalOverlapPercent: 0,
        shingle3Percent: 0,
        isLegitimateCitation: false,
        isExcludedSection: false,
        citationType: 'none',
        matchingExcerpts: [],
        matchedSources: [],
        characteristicPhrases: [],
        sentences: [],
      },
      {
        paragraphId: 'p-2',
        paragraphNumber: 2,
        originalText: refPara,
        normalizedText: normalizeText(refPara),
        wordCount: 50,
        shingleCount: 40,
        containmentPercent: 100,
        jaccardPercent: 90,
        lexicalOverlapPercent: 100,
        shingle3Percent: 100,
        isLegitimateCitation: false,
        isExcludedSection: secClass.excluded,
        excludedSectionReason: secClass.reason,
        citationType: 'none',
        matchingExcerpts: [],
        matchedSources: [],
        characteristicPhrases: [],
        sentences: [],
      },
    ];
    const weighted = calculateWeightedOverallSimilarity(mockAnalyses, true);
    const passed = secClass.excluded === true && weighted.overallSimilarityScore === 0;
    tests.push({
      id: 'sim-test-18',
      name: 'Exclusão de Seção Referências no Cálculo de Similaridade',
      category: 'section_exclusion',
      description: 'Garante que entradas listadas após REFERÊNCIAS não distorçam o índice global de plágio.',
      passed,
      expectedExplanation: 'Parágrafo em REFERÊNCIAS deve ser classificado como excluído e o score global deve permanecer 0%.',
      input: { refParaDetectedAsExcluded: secClass.excluded },
      output: weighted,
      durationMs: Date.now() - start,
    });
  }

  // Teste 19: Estilometria Determinística & Detecção de Ruptura Estilística Abrupta
  {
    const start = Date.now();
    const p1 = {
      paragraphNumber: 1,
      text: 'O sistema coleta dados simples. A interface mostra resultados claros. O usuario valida os registros.',
    };
    const p2 = {
      paragraphNumber: 2,
      text: 'A metodologia aplica testes locais. Os graficos indicam boa leitura. Cada etapa segue regras basicas.',
    };
    const p3 = {
      paragraphNumber: 3,
      text: 'Consequentemente, considerando a interseccao multifatorial das arquiteturas epistemologicas contemporaneas associadas aos paradigmas heuristicos de otimizacao combinatoria estocastica em espacos vetoriais multidimensionais, depreende-se que a convergencia algoritmica interdisciplinar potencializa exponencialmente a acuracia inferencial dos modelos preditivos distribuidos em ambientes corporativos heterogeneos e altamente resilientes.',
    };
    const { stylometry } = analyzeStylometryAndConsistency(
      [p1.text, p2.text, p3.text].join('\n\n'),
      [p1, p2, p3]
    );
    const passed =
      stylometry.vocabularyRichnessTtrPercent > 0 &&
      stylometry.totalSentences >= 7 &&
      stylometry.stylisticShiftParagraphs.some((s) => s.paragraphNumber === 3);
    tests.push({
      id: 'sim-test-19',
      name: 'Estilometria Determinística & Detecção de Ruptura de Estilo',
      category: 'stylometry',
      description: 'Calcula TTR vocabular, comprimento médio de frases e detecta parágrafo com salto estilístico abrupto (§ 3).',
      passed,
      expectedExplanation: 'Deve apontar § 3 em stylisticShiftParagraphs pela extensão frasal destoante.',
      input: { paragraphs: 3 },
      output: {
        ttrPercent: stylometry.vocabularyRichnessTtrPercent,
        avgSentenceWords: stylometry.avgSentenceWords,
        shifts: stylometry.stylisticShiftParagraphs.map((s) => s.paragraphNumber),
      },
      durationMs: Date.now() - start,
    });
  }

  // Teste 20: Consistência de Caixa em Citações ABNT NBR 10520:2023
  {
    const start = Date.now();
    const mixedCaseText = `A automacao bibliografica melhora a precisao documental (SILVA, 2020).\n\nOutros autores corroboram essa arquitetura aberta (Oliveira, 2022, p. 18).`;
    const { abntCaseConsistency } = analyzeStylometryAndConsistency(mixedCaseText, [
      { paragraphNumber: 1, text: 'A automacao bibliografica melhora a precisao documental (SILVA, 2020).' },
      { paragraphNumber: 2, text: 'Outros autores corroboram essa arquitetura aberta (Oliveira, 2022, p. 18).' },
    ]);
    const passed =
      !abntCaseConsistency.isConsistent &&
      abntCaseConsistency.uppercaseParenCount >= 1 &&
      abntCaseConsistency.titleCaseParenCount >= 1;
    tests.push({
      id: 'sim-test-20',
      name: 'Consistência de Caixa em Citações (ABNT NBR 10520:2023)',
      category: 'abnt_2023_consistency',
      description: 'Detecta mistura inconsistente entre citações parentéticas em CAIXA ALTA e Caixa Alta e Baixa no mesmo TCC.',
      passed,
      expectedExplanation: 'Deve sinalizar isConsistent=false quando há (SILVA, 2020) e (Oliveira, 2022) juntos.',
      input: mixedCaseText,
      output: abntCaseConsistency,
      durationMs: Date.now() - start,
    });
  }

  // Teste 21: Análise Frase a Frase Estilo Plagius
  {
    const start = Date.now();
    const srcDoc = prepareSourceDocument(
      'Artigo PDF Base',
      'a recuperacao semantica baseada em vetores densos melhora a precisao da busca academica em bibliotecas universitarias digitais',
      'https://example.org/semantic-retrieval',
      'semantic_scholar'
    );
    const paraText =
      'O desenvolvimento do sistema experimental seguiu etapas simples no laboratorio local. ' +
      'A recuperacao semantica baseada em vetores densos melhora a precisao da busca academica em bibliotecas universitarias digitais.';
    const analysis = analyzeParagraphDeterministically('p-plagius-sent', 1, paraText, [srcDoc]);
    const passed =
      analysis.sentences.length === 2 &&
      analysis.sentences[0].status === 'clean' &&
      analysis.sentences[1].status === 'high' &&
      analysis.sentences[1].matchedSourceTitle === 'Artigo PDF Base';
    tests.push({
      id: 'sim-test-21',
      name: 'Detecção Frase a Frase Estilo Plagius (Isolamento de Sentença Copiada)',
      category: 'plagius_sentence_scan',
      description: 'Distingue sentença autoral limpa de sentença copiada dentro do mesmo parágrafo de PDF.',
      passed,
      expectedExplanation: 'Sentença 1 deve ser "clean" e sentença 2 "high" vinculada à fonte externa.',
      input: paraText,
      output: analysis.sentences.map((s) => ({
        sentenceNumber: s.sentenceNumber,
        status: s.status,
        similarityPercent: s.similarityPercent,
      })),
      durationMs: Date.now() - start,
    });
  }

  // Teste 22: Recálculo Ao Vivo Estilo Plagius ao Excluir Fonte
  {
    const start = Date.now();
    const srcDoc = prepareSourceDocument(
      'Repositório Institucional do Próprio Autor',
      'a arquitetura distribuida baseada em grafos semanticos acelera consultas complexas em colecoes cientificas digitais',
      'https://repositorio.univ.edu.br/tcc-preprint',
      'web'
    );
    const paraText =
      'A arquitetura distribuida baseada em grafos semanticos acelera consultas complexas em colecoes cientificas digitais com alta estabilidade.';
    const pDet = analyzeParagraphDeterministically('p-1', 1, paraText, [srcDoc]);
    const mockReport: AntiplagiarismReport = {
      id: 'rep-live-test',
      analyzedAt: new Date().toISOString(),
      tccTitle: 'TCC Teste Live',
      totalWords: pDet.wordCount,
      totalParagraphs: 1,
      overallSimilarityScore: pDet.containmentPercent,
      originalityScore: 100 - pDet.containmentPercent,
      riskLevel: 'critico',
      advisorAttentionCount: 1,
      abntIssuesCount: 0,
      usedEngine: 'deterministic_shingles_sources',
      executiveSummary: '',
      generalRecommendations: [],
      paragraphs: [
        {
          id: 'p-1',
          paragraphNumber: 1,
          excerpt: paraText,
          wordCount: pDet.wordCount,
          status: 'risco_plagio_critico',
          issueType: 'copia_literal_suspeita',
          description: 'Cópia detectada',
          advisorNote: 'Verificar',
          suggestedCorrection: paraText,
          abntRule: 'ABNT NBR 10520',
          similarityPercentage: pDet.containmentPercent,
          containmentPercent: pDet.containmentPercent,
          matchedSources: pDet.matchedSources.map((ms) => ({
            title: ms.title,
            url: ms.url || '',
            similarityPercent: ms.containmentPercent,
            similarity: ms.containmentPercent,
            sourceType: ms.sourceType,
          })),
          matchingExcerpts: pDet.matchingExcerpts,
          sentences: pDet.sentences,
        },
      ],
    };
    const keyToExclude = makePlagiarismSourceKey('https://repositorio.univ.edu.br/tcc-preprint', 'Repositório Institucional do Próprio Autor');
    const recalculated = recalculateReportExcludingSources(mockReport, [keyToExclude]);
    const passed =
      (mockReport.overallSimilarityScore || 0) >= 60 &&
      recalculated.overallSimilarityScore === 0 &&
      recalculated.originalityScore === 100 &&
      recalculated.riskLevel === 'baixo';
    tests.push({
      id: 'sim-test-22',
      name: 'Recálculo Ao Vivo Estilo Plagius ao Ignorar Fonte',
      category: 'live_source_exclusion',
      description: 'Zera o índice de similaridade e reclassifica sentenças instantaneamente quando a única fonte coincidente é desmarcada.',
      passed,
      expectedExplanation: 'Score deve cair de >= 60% para 0% e risco passar para baixo.',
      input: { beforeScore: mockReport.overallSimilarityScore, excludedKey: keyToExclude },
      output: {
        afterScore: recalculated.overallSimilarityScore,
        afterOriginality: recalculated.originalityScore,
        afterRisk: recalculated.riskLevel,
      },
      durationMs: Date.now() - start,
    });
  }

  // Teste 23: De-homoglifagem Unicode & Caracteres Zero-Width na Normalização
  {
    const start = Date.now();
    // Mistura Cyrillic 'а' (\u0430), 'е' (\u0435), 'о' (\u043e), 'с' (\u0441), 'р' (\u0440->p) + zero-width \u200B
    const evaded = 'а\u200Brtig\u200Bо \u0441\u0435ntr\u0430l d\u0435 \u0440\u0435squis\u0430';
    const clean = normalizeText(evaded);
    const expected = 'artigo central de pesquisa';
    const passed = clean === expected;
    tests.push({
      id: 'sim-test-23',
      name: 'Escudo Forense Anti-Evasão (Homóglifos Cirílicos & Zero-Width)',
      category: 'forensic_normalization',
      description: 'Neutraliza caracteres zero-width e substitui homóglifos cirílicos/gregos infiltrados para impedir ocultação de cópia.',
      passed,
      expectedExplanation: `Esperava "${expected}" após limpeza forense; obteve "${clean}".`,
      input: evaded,
      output: clean,
      durationMs: Date.now() - start,
    });
  }

  // Teste 24: Auditoria Forense de Manipulação Bidi, Zero-Width e Citações Anômalas
  {
    const start = Date.now();
    const tamperedParagraph =
      'A\u200B pesquisa\u200B indica\u202E que modelos preditivos operam com alta acuracia conforme (SOUZA, 2039, p. 99-12).';
    const forensic = analyzeForensicIntegrity(tamperedParagraph, [
      { paragraphNumber: 1, text: tamperedParagraph, isExcludedSection: false },
    ]);
    const passed =
      forensic.status === 'manipulacao_detectada' &&
      forensic.zeroWidthCount >= 2 &&
      forensic.bidiOverrideCount >= 1 &&
      forensic.anomalousCitationCount >= 2 &&
      forensic.integrityScore < 80;
    tests.push({
      id: 'sim-test-24',
      name: 'Detecção Forense de Caracteres Ocultos, Bidi e Citações Anômalas',
      category: 'forensic_audit',
      description: 'Detecta zero-width, bidi overrides e citações com ano futuro/página invertida em análise determinística.',
      passed,
      expectedExplanation: 'Deve apontar manipulacao_detectada com contagens > 0 e integridade reduzida.',
      input: tamperedParagraph,
      output: forensic,
      durationMs: Date.now() - start,
    });
  }

  // Teste 25: Detecção de Paráfrase por Inserção de Palavras via Skip-Grams (k=2)
  {
    const start = Date.now();
    const srcDoc = prepareSourceDocument(
      'Artigo Original SkipGram',
      'modelos computacionais analisam documentos academicos digitais para identificar desvios estilisticos em bibliotecas universitarias',
      'https://example.org/skipgram',
      'scielo_pt'
    );
    const insertedParaphrase =
      'Atualmente modelos altamente computacionais sempre analisam grandes documentos tipicamente academicos e bastante digitais apenas para identificar eventuais desvios muito estilisticos em modernas bibliotecas quase universitarias.';
    const analysis = analyzeParagraphDeterministically('p-skip', 1, insertedParaphrase, [srcDoc]);
    const passed =
      analysis.containmentPercent === 0 &&
      (analysis.skipGramPercent || 0) >= 45;
    tests.push({
      id: 'sim-test-25',
      name: 'Detecção de Paráfrase por Inserção de Termos via Skip-Grams',
      category: 'skipgram_paraphrase',
      description: 'Identifica cópia disfarçada pela inserção de advérbios e adjetivos quando shingles contínuos k=5 são zerados.',
      passed,
      expectedExplanation: 'Contenção k=5 deve ser 0% e skipGramPercent >= 45%.',
      input: insertedParaphrase,
      output: {
        containmentPercent: analysis.containmentPercent,
        skipGramPercent: analysis.skipGramPercent,
      },
      durationMs: Date.now() - start,
    });
  }

  // Teste 26: Detecção Cross-Lingual EN -> PT (Plágio Traduzido Sem Atribuição)
  {
    const start = Date.now();
    const englishPaper = prepareSourceDocument(
      'Large Language Models in Knowledge Management',
      'Artificial intelligence and deep neural networks transform semantic information retrieval and knowledge management in digital university libraries with high accuracy.',
      'https://pubmed.ncbi.nlm.nih.gov/999999/',
      'pubmed'
    );
    const translatedPortuguese =
      'A inteligencia artificial e as redes neurais profundas transformam a recuperacao semantica da informacao e a gestao do conhecimento em bibliotecas digitais universitarias com alta precisao.';
    const analysis = analyzeParagraphDeterministically('p-xling', 1, translatedPortuguese, [englishPaper]);
    const passed =
      analysis.containmentPercent === 0 &&
      (analysis.crossLingualPercent || 0) >= 60 &&
      analysis.matchedSources.some((s) => s.sourceType === 'pubmed');
    tests.push({
      id: 'sim-test-26',
      name: 'Detecção Cross-Lingual (Tradução Inglês → Português sem Citação)',
      category: 'cross_lingual',
      description: 'Detecta correspondência conceitual e de cognatos entre parágrafo em português e artigo científico original em inglês.',
      passed,
      expectedExplanation: 'crossLingualPercent >= 60% vinculando ao artigo em inglês (pubmed).',
      input: translatedPortuguese,
      output: {
        crossLingualPercent: analysis.crossLingualPercent,
        matchedSources: analysis.matchedSources.map((m) => m.title),
      },
      durationMs: Date.now() - start,
    });
  }

  // Teste 27: Parser PubMed XML (efetch) e Extração Multi-Seção (5 Consultas)
  {
    const start = Date.now();
    const sampleXml = `<?xml version="1.0"?>
    <PubmedArticleSet>
      <PubmedArticle>
        <MedlineCitation>
          <PMID Version="1">38491022</PMID>
          <Article>
            <ArticleTitle>Semantic Graph Indexing in Academic Integrity Systems</ArticleTitle>
            <Abstract><AbstractText>Distributed graph retrieval improves citation audit performance.</AbstractText></Abstract>
            <AuthorList><Author><LastName>Silva</LastName><ForeName>Maria</ForeName></Author></AuthorList>
          </Article>
        </MedlineCitation>
        <PubmedData>
          <ArticleIdList><ArticleId IdType="doi">10.1000/pubmed.test</ArticleId></ArticleIdList>
          <History><PubMedPubDate PubStatus="pubmed"><Year>2025</Year></PubMedPubDate></History>
        </PubmedData>
      </PubmedArticle>
    </PubmedArticleSet>`;
    const parsedPubmed = parsePubmedXmlArticles(sampleXml);
    const multiQueries = extractSearchQueriesFromDocument(
      'Auditoria Semântica em Bibliotecas Universitárias',
      [
        { text: 'Introducao algoritmos semanticos bibliotecas digitais integridade academica' },
        { text: 'Revisao literaria modelos neurais recuperacao textual fontes cientificas' },
        { text: 'Metodologia experimental corpus universitarios validacao estatistica resultados' },
        { text: 'Conclusao impacto governanca educacional transparencia bibliografica futura' },
      ],
      5
    );
    const passed =
      parsedPubmed.length === 1 &&
      parsedPubmed[0].sourceType === 'pubmed' &&
      parsedPubmed[0].doi === '10.1000/pubmed.test' &&
      parsedPubmed[0].authors?.[0] === 'Maria Silva' &&
      multiQueries.length >= 4;
    tests.push({
      id: 'sim-test-27',
      name: 'Parser PubMed XML (efetch) & Consultas Multi-Seção (Até 5 Blocos)',
      category: 'sources_and_queries',
      description: 'Extrai metadados completos de artigos PubMed (PMID, DOI, resumo) e gera consultas distribuídas pelo TCC.',
      passed,
      expectedExplanation: 'Deve parsear 1 artigo PubMed completo e gerar >= 4 consultas de busca.',
      input: { xmlBytes: sampleXml.length, paragraphsCount: 4 },
      output: { pubmedParsed: parsedPubmed[0], queriesCount: multiQueries.length },
      durationMs: Date.now() - start,
    });
  }

  // Teste 28: Paráfrase por Sinônimos Acadêmicos (Anti-QuillBot)
  {
    const start = Date.now();
    const originalSrc = prepareSourceDocument(
      'Artigo Original Sinonímia',
      'Atualmente a pesquisa demonstra que o metodo analisa resultados relevantes e reduz problemas no contexto educacional.',
      'https://europepmc.org/article/MED/123456',
      'europe_pmc'
    );
    const synonymSpun =
      'Recentemente o estudo evidencia que a abordagem examina achados fundamentais e atenua desafios no cenario educacional.';
    const analysis = analyzeParagraphDeterministically('p-syn', 1, synonymSpun, [originalSrc]);
    const passed =
      analysis.containmentPercent === 0 &&
      (analysis.synonymParaphrasePercent || 0) >= 60 &&
      analysis.matchedSources.some((s) => s.sourceType === 'europe_pmc');
    tests.push({
      id: 'sim-test-28',
      name: 'Motor de Sinonímia Canônica (Detecção Anti-QuillBot)',
      category: 'synonym_paraphrase',
      description: 'Detecta substituição sistemática de verbos, substantivos e adjetivos por sinônimos quando k=5 é 0%.',
      passed,
      expectedExplanation: 'containmentPercent deve ser 0% e synonymParaphrasePercent >= 60%.',
      input: synonymSpun,
      output: {
        containmentPercent: analysis.containmentPercent,
        synonymParaphrasePercent: analysis.synonymParaphrasePercent,
      },
      durationMs: Date.now() - start,
    });
  }

  // Teste 29: Matriz de Colusão N x N em Lote (Comparação entre Alunos)
  {
    const start = Date.now();
    const cohort = compareDocumentCohort([
      {
        id: 'doc-1',
        title: 'Aluno A',
        text: 'A metodologia quantitativa aplicada em bibliotecas universitarias digitais avalia a integridade cientifica dos trabalhos publicados anualmente.',
      },
      {
        id: 'doc-2',
        title: 'Aluno B',
        text: 'A abordagem quantitativa empregada em bibliotecas universitarias digitais examina a integridade cientifica dos estudos publicados anualmente.',
      },
      {
        id: 'doc-3',
        title: 'Aluno C',
        text: 'A sintese organica de compostos aromaticos demanda catalisadores metalicos sob atmosfera inerte em reatores pressurizados.',
      },
    ]);
    const abPair = cohort.pairs.find(
      (p) => (p.docAId === 'doc-1' && p.docBId === 'doc-2') || (p.docAId === 'doc-2' && p.docBId === 'doc-1')
    );
    const acPair = cohort.pairs.find(
      (p) => (p.docAId === 'doc-1' && p.docBId === 'doc-3') || (p.docAId === 'doc-3' && p.docBId === 'doc-1')
    );
    const passed =
      cohort.documents.length === 3 &&
      cohort.pairs.length === 3 &&
      Boolean(abPair && abPair.overallPairScore >= 40) &&
      Boolean(acPair && acPair.overallPairScore < 15);
    tests.push({
      id: 'sim-test-29',
      name: 'Matriz de Colusão em Lote (Comparação Par-a-Par N×N)',
      category: 'cohort_collusion',
      description: 'Identifica colusão sinonímica/estrutural entre trabalhos de alunos diferentes mantendo trabalhos independentes zerados.',
      passed,
      expectedExplanation: 'Par Aluno A × Aluno B >= 40% e Aluno A × Aluno C < 15%.',
      input: { docsCount: 3 },
      output: { abScore: abPair?.overallPairScore, acScore: acPair?.overallPairScore },
      durationMs: Date.now() - start,
    });
  }

  // Teste 30: Validador SSRF de URLs Públicas HTTP/HTTPS
  {
    const start = Date.now();
    const safePublic = isSafePublicHttpUrl('https://pt.wikipedia.org/wiki/Plagio');
    const blockedLocalhost = isSafePublicHttpUrl('http://127.0.0.1:3000/api/health');
    const blockedPrivate = isSafePublicHttpUrl('http://192.168.1.1/admin');
    const blockedMetadata = isSafePublicHttpUrl('http://169.254.169.254/latest/meta-data/');
    const blockedFile = isSafePublicHttpUrl('file:///etc/passwd');
    const passed = safePublic && !blockedLocalhost && !blockedPrivate && !blockedMetadata && !blockedFile;
    tests.push({
      id: 'sim-test-30',
      name: 'Validador Anti-SSRF para Extração Direta de URLs',
      category: 'security_ssrf',
      description: 'Permite URLs acadêmicas públicas HTTPS e bloqueia localhost, redes privadas RFC1918, metadata cloud e file://.',
      passed,
      expectedExplanation: 'Somente https://pt.wikipedia.org deve ser permitida.',
      input: ['wikipedia', '127.0.0.1', '192.168.1.1', '169.254.169.254', 'file://'],
      output: { safePublic, blockedLocalhost, blockedPrivate, blockedMetadata, blockedFile },
      durationMs: Date.now() - start,
    });
  }

  // Teste 31: Parser Europe PMC REST API JSON
  {
    const start = Date.now();
    const mockEpmc = {
      resultList: {
        result: [
          {
            title: '<b>Academic</b> Integrity Auditing with Semantic Shingles',
            abstractText: 'Open science corpora allow <i>scalable</i> verification.',
            doi: '10.1234/epmc.test',
            pmcid: 'PMC9988776',
            pubYear: '2024',
            authorString: 'Pereira A, Costa B',
          },
        ],
      },
    };
    const parsedEpmc = parseEuropePmcResults(mockEpmc);
    const passed =
      parsedEpmc.length === 1 &&
      parsedEpmc[0].sourceType === 'europe_pmc' &&
      parsedEpmc[0].url === 'https://europepmc.org/article/PMC/PMC9988776' &&
      parsedEpmc[0].doi === '10.1234/epmc.test' &&
      parsedEpmc[0].authors?.length === 2;
    tests.push({
      id: 'sim-test-31',
      name: 'Parser Europe PMC JSON & Extração de Metadados',
      category: 'sources_europe_pmc',
      description: 'Normaliza títulos/resumos com HTML, DOI, PMCID e lista de autores da API Europe PMC.',
      passed,
      expectedExplanation: 'Deve extrair 1 fonte europe_pmc limpa com URL PMCID, DOI e autores.',
      input: mockEpmc,
      output: parsedEpmc[0],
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

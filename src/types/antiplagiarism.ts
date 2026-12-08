/**
 * @file src/types/antiplagiarism.ts
 * @description Definições de tipos para o Sistema Antiplágio & Análise de TCC (4.1.1.8P.5 & 4.1.1.RW.5)
 */

export type PlagiarismRiskLevel = 'baixo' | 'moderado' | 'alto' | 'critico';

export type ParagraphStatus =
  | 'regular'
  | 'atencao_orientador'
  | 'inconformidade_abnt'
  | 'risco_plagio_critico';

export type ParagraphReviewStatus = 'pending' | 'resolved' | 'dismissed';

export type SourceKind =
  | 'wikipedia'
  | 'wikipedia_en'
  | 'firestore'
  | 'crossref'
  | 'openalex'
  | 'arxiv'
  | 'doaj'
  | 'semantic_scholar'
  | 'scielo_pt'
  | 'pubmed'
  | 'europe_pmc'
  | 'custom_reference'
  | 'web'
  | 'self_duplication';

export interface MatchingExcerpt {
  matchedText: string;
  sourceName: string;
  sourceUrl?: string;
  sourceType: SourceKind;
  shingleCount?: number;
  containmentPercent?: number;
}

export interface SourceStatusReport {
  source:
    | 'wikipedia'
    | 'wikipedia_en'
    | 'firestore'
    | 'crossref'
    | 'openalex'
    | 'arxiv'
    | 'doaj'
    | 'semantic_scholar'
    | 'scielo_pt'
    | 'pubmed'
    | 'europe_pmc'
    | 'custom_reference'
    | 'google_grounding';
  displayName: string;
  status: 'success' | 'failed' | 'timeout' | 'no_matches';
  itemsCount: number;
  error?: string;
  latencyMs: number;
}

export interface MatchedWebSource {
  title: string;
  url: string;
  snippet?: string;
  similarityPercent?: number;
  similarity?: number;
  domain?: string;
  sourceType?: 'academic_paper' | 'web_search' | 'encyclopedia' | 'institutional' | SourceKind;
  publishedYear?: number;
  doi?: string;
  authors?: string[];
}

export interface SentenceAnalysisItem {
  sentenceNumber: number;
  text: string;
  wordCount: number;
  similarityPercent: number;
  shingle3Percent?: number;
  lexicalOverlapPercent: number;
  skipGramPercent?: number;
  crossLingualPercent?: number;
  synonymParaphrasePercent?: number;
  status: 'clean' | 'moderate' | 'high' | 'abnt_exempt';
  matchedSourceKey?: string;
  matchedSourceTitle?: string;
  matchedSourceUrl?: string;
  matchedSourceDomain?: string;
  matchedExcerpt?: string;
}

export interface RankedPlagiarismSource {
  sourceKey: string;
  title: string;
  url?: string;
  domain: string;
  sourceType: SourceKind;
  matchedParagraphsCount: number;
  matchedSentencesCount: number;
  matchedParagraphNumbers: number[];
  documentSharePercent: number;
  maxContainmentPercent: number;
  sampleExcerpts: string[];
  doi?: string;
  publishedYear?: number;
  authors?: string[];
}

export interface AbntCitedWorkItem {
  author: string;
  year: string;
  key: string;
  foundInReferences: boolean;
}

export interface AbntCaseConsistencyReport {
  uppercaseParenCount: number;
  titleCaseParenCount: number;
  isConsistent: boolean;
  dominantStyle: 'uppercase' | 'title_case' | 'none';
  inconsistentExamples: string[];
  note: string;
}

export interface AbntCrossReferenceAudit {
  hasReferencesSection: boolean;
  inTextCitationsCount: number;
  referencesEntriesCount: number;
  citedWorks: AbntCitedWorkItem[];
  missingInReferences: Array<{ author: string; year: string; key: string }>;
  uncitedReferences: string[];
  citationBreakdown: {
    directShort: number;
    directLong: number;
    indirect: number;
    apud: number;
  };
}

export interface SelfDuplicationPair {
  paragraphA: number;
  paragraphB: number;
  similarityPercent: number;
}

export interface StylometryShiftItem {
  paragraphNumber: number;
  reason: string;
  avgSentenceWords: number;
  ttrPercent: number;
}

export interface StylometryReport {
  vocabularyRichnessTtrPercent: number;
  hapaxLegomenaPercent: number;
  avgSentenceWords: number;
  sentenceBurstinessStdDev: number;
  totalSentences: number;
  stylisticShiftParagraphs: StylometryShiftItem[];
}

export interface ReferenceComparisonSummary {
  referenceTitle: string;
  referenceWordCount: number;
  matchedParagraphsCount: number;
  maxContainmentPercent: number;
  avgContainmentPercent: number;
}

export interface ForensicAffectedParagraph {
  paragraphNumber: number;
  reasons: string[];
}

export interface ForensicIntegrityReport {
  integrityScore: number;
  status: 'limpo' | 'suspeita_evasao' | 'manipulacao_detectada';
  zeroWidthCount: number;
  homoglyphCount: number;
  bidiOverrideCount: number;
  anomalousCitationCount: number;
  pdfHiddenLayersCount?: number;
  affectedParagraphs: ForensicAffectedParagraph[];
  summary: string;
}

export interface CohortPairMatch {
  docAId: string;
  docATitle: string;
  docBId: string;
  docBTitle: string;
  k5ContainmentPercent: number;
  skipGramPercent: number;
  synonymParaphrasePercent: number;
  lexicalOverlapPercent: number;
  overallPairScore: number;
  sharedExcerpts: string[];
}

export interface CohortComparisonResult {
  documents: Array<{ id: string; title: string; wordCount: number; paragraphCount: number }>;
  pairs: CohortPairMatch[];
  maxPairScore: number;
  flaggedPairsCount: number;
  analyzedAt: string;
}

export interface ParagraphAnalysisItem {
  id: string;
  paragraphNumber: number;
  pageNumber?: number;
  excerpt: string;
  wordCount: number;
  status: ParagraphStatus;
  issueType:
    | 'sem_citacao'
    | 'citacao_direta_sem_pagina'
    | 'citacao_longa_sem_recuo'
    | 'possivel_parafrase_nao_atribuida'
    | 'copia_literal_suspeita'
    | 'referencia_incompleta'
    | 'autoplagio_duplicacao_interna'
    | 'nenhum';
  description: string;
  advisorNote: string;
  suggestedCorrection: string;
  abntRule: string;
  similarityPercentage?: number | null;
  containmentPercent?: number | null;
  jaccardPercent?: number | null;
  lexicalOverlapPercent?: number | null;
  shingle3Percent?: number | null;
  skipGramPercent?: number | null;
  crossLingualPercent?: number | null;
  synonymParaphrasePercent?: number | null;
  selfDuplicationMatch?: {
    otherParagraphNumber: number;
    similarityPercent: number;
  } | null;
  citationType?: 'direct_short' | 'direct_long' | 'indirect' | 'apud' | 'none';
  isLegitimateCitation?: boolean;
  isExcludedSection?: boolean;
  excludedSectionReason?: string;
  stylometryAnomaly?: boolean;
  stylometryNote?: string;
  reviewStatus?: ParagraphReviewStatus;
  advisorComment?: string;
  reviewUpdatedAt?: string;
  citationDetails?: {
    author?: string;
    year?: string;
    page?: string;
    quotedText?: string;
  };
  matchingExcerpts?: MatchingExcerpt[];
  characteristicPhrases?: string[];
  matchedSourceHint?: string;
  matchedSources?: MatchedWebSource[];
  sentences?: SentenceAnalysisItem[];
}

export interface AntiplagiarismReport {
  id: string;
  analyzedAt: string;
  tccTitle: string;
  studentName?: string;
  advisorName?: string;
  course?: string;
  totalWords: number;
  totalParagraphs: number;
  pdfPagesCount?: number;
  removedHeadersFootersCount?: number;
  pdfHiddenLayersCount?: number;
  overallSimilarityScore?: number | null; // ponderado pelos containments reais
  weightedSimilarityScore?: number | null;
  originalityScore?: number | null;
  averageLexicalOverlapScore?: number | null;
  averageSynonymParaphraseScore?: number | null;
  riskLevel: PlagiarismRiskLevel;
  advisorAttentionCount: number;
  abntIssuesCount: number;
  paragraphs: ParagraphAnalysisItem[];
  rankedSources?: RankedPlagiarismSource[];
  executiveSummary: string;
  generalRecommendations: string[];
  usedEngine: 'gemini_ai' | 'heuristic_syntax' | 'gemini_search_grounding' | 'deterministic_shingles_sources';
  engineLabel?: string;
  isFallback?: boolean;
  isFreeGuestMode?: boolean;
  fallbackReason?: string;
  webGroundingSourcesCount?: number;
  groundingWebSources?: MatchedWebSource[];
  queriedSourcesStatus?: SourceStatusReport[];
  abntCrossReferenceAudit?: AbntCrossReferenceAudit;
  abntCaseConsistency?: AbntCaseConsistencyReport;
  stylometry?: StylometryReport;
  forensicIntegrity?: ForensicIntegrityReport;
  referenceComparisonSummary?: ReferenceComparisonSummary;
  ignoredDomains?: string[];
  selfDuplicationPairs?: SelfDuplicationPair[];
  ocrProcessedPages?: number;
  formatNotice?: string;
  userUid?: string;
  userEmail?: string;
  advisorEmail?: string;
  advisorUid?: string;
  paragraphsChunked?: boolean;
  paragraphChunksCount?: number;
  optionsUsed?: {
    similarityAlertThreshold?: number;
    abntStrictMode?: boolean;
    geminiDeepSemantic?: boolean;
    enableParaphraseDetection?: boolean;
    checkSelfPlagiarism?: boolean;
    checkReferencesNbr6023?: boolean;
    excludeReferencesFromScore?: boolean;
    checkStylometryAndConsistency?: boolean;
    ignoredDomains?: string[];
    hasCustomReference?: boolean;
  };
}

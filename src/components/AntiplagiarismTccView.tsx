/**
 * @file src/components/AntiplagiarismTccView.tsx
 * @description Aplicativo web em React com Tailwind CSS para análise de Trabalhos
 * de Conclusão de Curso (TCC), detecção de similaridade/plágio, apontamentos
 * para o orientador e sugestões de correção segundo as normas ABNT (4.1.1.8P.5 & 4.1.1.RW.5).
 */

import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FileText,
  Upload,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Layers,
  Search,
  CheckCircle2,
  AlertCircle,
  FileDown,
  Printer,
  ChevronDown,
  ChevronUp,
  Sliders,
  Filter,
  User,
  ExternalLink,
  Info,
  Loader2,
  Paperclip,
  CheckCheck,
  Globe,
  Camera,
  TestTube2,
  FileCode,
  History,
  Lock,
  RefreshCw,
  Trash2,
  SlidersHorizontal,
  CheckSquare,
  Square,
  Save,
  GitCompare,
  MessageSquare,
  BarChart3,
  ShieldOff,
  XCircle,
  Eye,
  Plus,
  X,
  ArrowUpDown,
  Link2,
} from 'lucide-react';
import { ExtensionManager } from '../core/ExtensionManager';
import {
  AntiplagiarismReport,
  ParagraphAnalysisItem,
  ParagraphReviewStatus,
  ParagraphStatus,
  MatchedWebSource,
  CohortComparisonResult,
} from '../types/antiplagiarism';
import { AntiplagiarismService, DocumentExtractionProgress } from '../services/antiplagiarismService';
import { runSanitizationTestSuite, SanitizationSuiteReport } from '../utils/textSanitizer';
import {
  runSimilarityTestSuite,
  SimilaritySuiteReport,
  formatSourceAsAbntNbr6023,
  formatSourceAsBibtex,
  recalculateReportExcludingSources,
  buildRankedSourcesFromParagraphs,
  compareDocumentCohort,
} from '../services/similarityEngine';
import { UserProfile, AppTheme } from '../types';

interface AntiplagiarismTccViewProps {
  theme?: AppTheme;
  currentUser?: UserProfile | null;
  onNavigateHome?: () => void;
  onNavigateToAcademic?: () => void;
  onNavigateToTools?: () => void;
  onOpenEditor?: (title?: string) => void;
}

export const AntiplagiarismTccView: React.FC<AntiplagiarismTccViewProps> = ({
  theme,
  currentUser,
  onNavigateHome,
  onNavigateToAcademic,
  onNavigateToTools,
  onOpenEditor,
}) => {
  // Estado dos dados de entrada
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [tccText, setTccText] = useState('');
  const [tccTitle, setTccTitle] = useState('A Aplicação de Inteligência Artificial na Gestão de Conhecimento');
  const [studentName, setStudentName] = useState(currentUser?.displayName || 'Lucas Ribeiro dos Santos');
  const [advisorName, setAdvisorName] = useState('Profa. Dra. Mariana Helena Vasconcelos');
  const [advisorEmail, setAdvisorEmail] = useState('');
  const [course, setCourse] = useState('Ciência da Computação & Engenharia de Software');

  // 4.1.1.RW.5: Configurações Ativas da Extensão plagiarism-checker
  const [similarityAlertThreshold, setSimilarityAlertThreshold] = useState<number>(() => {
    const s = ExtensionManager.getInstance().getExtensionSettings('PlagiarismCheckerExtension');
    return typeof s?.similarityAlertThreshold === 'number' ? s.similarityAlertThreshold : 15;
  });
  const [abntStrictMode, setAbntStrictMode] = useState<boolean>(() => {
    const s = ExtensionManager.getInstance().getExtensionSettings('PlagiarismCheckerExtension');
    return s?.abntStrictMode !== false;
  });
  const [geminiDeepSemantic, setGeminiDeepSemantic] = useState<boolean>(() => {
    const s = ExtensionManager.getInstance().getExtensionSettings('PlagiarismCheckerExtension');
    return s?.geminiDeepSemantic !== false;
  });
  const [enableParaphraseDetection, setEnableParaphraseDetection] = useState<boolean>(() => {
    const s = ExtensionManager.getInstance().getExtensionSettings('PlagiarismCheckerExtension');
    return s?.enableParaphraseDetection !== false;
  });
  const [checkSelfPlagiarism, setCheckSelfPlagiarism] = useState<boolean>(() => {
    const s = ExtensionManager.getInstance().getExtensionSettings('PlagiarismCheckerExtension');
    return s?.checkSelfPlagiarism !== false;
  });
  const [checkReferencesNbr6023, setCheckReferencesNbr6023] = useState<boolean>(() => {
    const s = ExtensionManager.getInstance().getExtensionSettings('PlagiarismCheckerExtension');
    return s?.checkReferencesNbr6023 !== false;
  });
  const [excludeReferencesFromScore, setExcludeReferencesFromScore] = useState<boolean>(() => {
    const s = ExtensionManager.getInstance().getExtensionSettings('PlagiarismCheckerExtension');
    return s?.excludeReferencesFromScore !== false;
  });
  const [checkStylometryAndConsistency, setCheckStylometryAndConsistency] = useState<boolean>(() => {
    const s = ExtensionManager.getInstance().getExtensionSettings('PlagiarismCheckerExtension');
    return s?.checkStylometryAndConsistency !== false;
  });
  const [ignoredDomainsText, setIgnoredDomainsText] = useState<string>('');
  const [showExtensionConfig, setShowExtensionConfig] = useState(false);

  // Comparação direta com documento-base (múltiplos PDFs/DOCXs + URL/DOI + texto) & Matriz de Colusão em Lote
  const [showReferenceComparison, setShowReferenceComparison] = useState(false);
  const [referenceTitle, setReferenceTitle] = useState('');
  const [referenceText, setReferenceText] = useState('');
  const [referenceUrlInput, setReferenceUrlInput] = useState('');
  const [isExtractingUrl, setIsExtractingUrl] = useState(false);
  const [referenceUrls, setReferenceUrls] = useState<string[]>([]);
  const [additionalReferenceDocs, setAdditionalReferenceDocs] = useState<
    Array<{ id: string; title: string; text: string; wordCount: number; sourceUrl?: string }>
  >([]);
  const [isExtractingReference, setIsExtractingReference] = useState(false);
  const referenceFileInputRef = useRef<HTMLInputElement>(null);

  const [showCohortMatrix, setShowCohortMatrix] = useState(false);
  const [cohortDocs, setCohortDocs] = useState<Array<{ id: string; title: string; text: string; wordCount: number }>>([]);
  const [cohortResult, setCohortResult] = useState<CohortComparisonResult | null>(null);
  const [isExtractingCohort, setIsExtractingCohort] = useState(false);
  const cohortFileInputRef = useRef<HTMLInputElement>(null);

  // Fluxo interativo de revisão do orientador & comparação entre versões do histórico
  const [reviewDraftComments, setReviewDraftComments] = useState<Record<string, string>>({});
  const [savingReviewId, setSavingReviewId] = useState<string | null>(null);
  const [compareReportIds, setCompareReportIds] = useState<string[]>([]);

  // Avisos inline e confirmação de exclusão (sem window.alert / window.confirm)
  const [uiNotice, setUiNotice] = useState<{ type: 'error' | 'warning' | 'info' | 'success'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [appliedCorrectionIds, setAppliedCorrectionIds] = useState<Record<string, boolean>>({});

  // Requisito 3: Aviso & Consentimento LGPD (Lei Nº 13.709/2018)
  const [showLgpdModal, setShowLgpdModal] = useState(false);
  const [lgpdConsented, setLgpdConsented] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tcc_antiplagiarism_lgpd_consented') === 'true';
    } catch {
      return false;
    }
  });
  const [lgpdConsentChecked, setLgpdConsentChecked] = useState(false);

  // Requisito 1: Histórico de Relatórios no Firestore (coleção antiplagiarism_reports)
  const [savedReports, setSavedReports] = useState<AntiplagiarismReport[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [loadingReportId, setLoadingReportId] = useState<string | null>(null);
  const [historySearch, setHistorySearch] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Estado de arquivo (PDF com PDF.js + filtro de cabeçalhos/rodapés, Word DOCX, DOC legado OLE)
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileFormat, setFileFormat] = useState<'pdf' | 'docx' | 'doc' | 'txt' | null>(null);
  const [isExtractingDocument, setIsExtractingDocument] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState<DocumentExtractionProgress | null>(null);
  const [formatNotice, setFormatNotice] = useState<string | null>(null);
  const [wasOcrUsed, setWasOcrUsed] = useState(false);
  const [pdfPagesEstimate, setPdfPagesEstimate] = useState<number | null>(null);
  const [pdfParagraphPages, setPdfParagraphPages] = useState<number[]>([]);
  const [removedHeadersFootersCount, setRemovedHeadersFootersCount] = useState<number>(0);
  const [pdfHiddenLayersCount, setPdfHiddenLayersCount] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);

  // Estado de análise e relatório (+ visualizador estilo Plagius & recálculo ao vivo)
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<AntiplagiarismReport | null>(null);
  const [activeTab, setActiveTab] = useState<
    'plagius-viewer' | 'dashboard' | 'paragraphs' | 'grounding' | 'abnt-guide' | 'opinion' | 'tests' | 'history'
  >('plagius-viewer');
  const [paragraphFilter, setParagraphFilter] = useState<'all' | 'advisor' | 'abnt' | 'critical' | 'regular'>('all');
  const [paragraphSearch, setParagraphSearch] = useState<string>('');
  const [paragraphSort, setParagraphSort] = useState<'order' | 'risk'>('order');
  const [expandedParagraphs, setExpandedParagraphs] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [excludedSourceKeys, setExcludedSourceKeys] = useState<string[]>([]);
  const [selectedSourceKey, setSelectedSourceKey] = useState<string | null>(null);
  const [plagiusSentenceFilter, setPlagiusSentenceFilter] = useState<'all' | 'suspicious' | 'abnt'>('all');

  // 4.1.1.20Z.6 & 4.1.1.RW.5: Estado das Suítes de Testes Unitários
  const [activeTestSuiteTab, setActiveTestSuiteTab] = useState<'similarity' | 'sanitization'>('similarity');
  const [testSuiteReport, setTestSuiteReport] = useState<SanitizationSuiteReport | null>(null);
  const [similarityReportState, setSimilarityReportState] = useState<SimilaritySuiteReport | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const getSafeExternalUrl = (rawUrl?: string): string | null => {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (trimmed.startsWith('/')) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      return null;
    }
    return null;
  };

  const effectiveReport = useMemo(() => {
    if (!report) return null;
    return excludedSourceKeys.length > 0
      ? recalculateReportExcludingSources(report, excludedSourceKeys)
      : report;
  }, [report, excludedSourceKeys]);

  const rankedSources = useMemo(() => {
    if (!effectiveReport) return [];
    return effectiveReport.rankedSources && excludedSourceKeys.length === 0
      ? effectiveReport.rankedSources
      : buildRankedSourcesFromParagraphs(effectiveReport.paragraphs);
  }, [effectiveReport, excludedSourceKeys]);

  const formatSourceAsAbntNbr10520 = (src: { authors?: string[]; title: string; publishedYear?: number }) => {
    const year = src.publishedYear || new Date().getFullYear();
    if (Array.isArray(src.authors) && src.authors.length > 0) {
      const formatted = src.authors.slice(0, 3).map((a) => {
        const parts = a.trim().split(/[\s,]+/).filter(Boolean);
        const last = parts.length > 0 ? parts[parts.length - 1] : a;
        return last.toUpperCase();
      });
      const suffix = src.authors.length > 3 ? ' et al.' : '';
      return `(${formatted.join('; ')}${suffix}, ${year})`;
    }
    const titleWords = (src.title || 'FONTE')
      .replace(/[^A-Za-zÀ-ÿ0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 2);
    const label = titleWords.length > 0 ? titleWords.join(' ').toUpperCase() : 'AUTOR';
    return `(${label}..., ${year})`;
  };

  const comparatorData = useMemo(() => {
    if (!effectiveReport || !selectedSourceKey) return null;
    const source = rankedSources.find((s) => s.sourceKey === selectedSourceKey);
    if (!source) return null;

    const matchedItems: Array<{
      paragraphId: string;
      paragraphNumber: number;
      pageNumber?: number;
      sentenceNumber: number;
      sentenceText: string;
      similarityPercent: number;
      shingle3Percent?: number;
      lexicalOverlapPercent?: number;
      synonymParaphrasePercent?: number;
      skipGramPercent?: number;
      crossLingualPercent?: number;
      matchedExcerpt?: string;
    }> = [];

    for (const p of effectiveReport.paragraphs) {
      if (Array.isArray(p.sentences) && p.sentences.length > 0) {
        for (const s of p.sentences) {
          if (s.matchedSourceKey === selectedSourceKey && (s.status === 'high' || s.status === 'moderate')) {
            matchedItems.push({
              paragraphId: p.id,
              paragraphNumber: p.paragraphNumber,
              pageNumber: p.pageNumber,
              sentenceNumber: s.sentenceNumber,
              sentenceText: s.text,
              similarityPercent: s.similarityPercent,
              shingle3Percent: s.shingle3Percent,
              lexicalOverlapPercent: s.lexicalOverlapPercent,
              synonymParaphrasePercent: s.synonymParaphrasePercent,
              skipGramPercent: s.skipGramPercent,
              crossLingualPercent: s.crossLingualPercent,
              matchedExcerpt: s.matchedExcerpt,
            });
          }
        }
      }
    }

    return {
      source,
      matchedItems,
    };
  }, [effectiveReport, rankedSources, selectedSourceKey]);

  const plagiusSummary = useMemo(() => {
    if (!effectiveReport) {
      return {
        totalSentences: 0,
        highSentences: 0,
        moderateSentences: 0,
        abntSentences: 0,
        pageGroups: [] as Array<{ pageNumber: number; paragraphs: ParagraphAnalysisItem[] }>,
      };
    }
    let totalSentences = 0;
    let highSentences = 0;
    let moderateSentences = 0;
    let abntSentences = 0;
    const byPage = new Map<number, ParagraphAnalysisItem[]>();

    effectiveReport.paragraphs.forEach((p, idx) => {
      const pageNum = p.pageNumber || Math.max(1, Math.ceil((idx + 1) / 3));
      if (!byPage.has(pageNum)) byPage.set(pageNum, []);
      byPage.get(pageNum)!.push(p);

      if (Array.isArray(p.sentences) && p.sentences.length > 0) {
        for (const s of p.sentences) {
          totalSentences++;
          if (s.status === 'high') highSentences++;
          else if (s.status === 'moderate') moderateSentences++;
          else if (s.status === 'abnt_exempt') abntSentences++;
        }
      } else if (!p.isExcludedSection) {
        totalSentences++;
        if (p.status === 'risco_plagio_critico') highSentences++;
        else if (p.status === 'atencao_orientador') moderateSentences++;
        else if (p.isLegitimateCitation) abntSentences++;
      }
    });

    const pageGroups = Array.from(byPage.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([pageNumber, paragraphs]) => ({ pageNumber, paragraphs }));

    return { totalSentences, highSentences, moderateSentences, abntSentences, pageGroups };
  }, [effectiveReport]);

  // Sincroniza configurações da extensão no ExtensionManager
  const updateExtensionOption = (
    key:
      | 'similarityAlertThreshold'
      | 'abntStrictMode'
      | 'geminiDeepSemantic'
      | 'enableParaphraseDetection'
      | 'checkSelfPlagiarism'
      | 'checkReferencesNbr6023'
      | 'excludeReferencesFromScore'
      | 'checkStylometryAndConsistency',
    val: any
  ) => {
    if (key === 'similarityAlertThreshold') setSimilarityAlertThreshold(val);
    if (key === 'abntStrictMode') setAbntStrictMode(val);
    if (key === 'geminiDeepSemantic') setGeminiDeepSemantic(val);
    if (key === 'enableParaphraseDetection') setEnableParaphraseDetection(val);
    if (key === 'checkSelfPlagiarism') setCheckSelfPlagiarism(val);
    if (key === 'checkReferencesNbr6023') setCheckReferencesNbr6023(val);
    if (key === 'excludeReferencesFromScore') setExcludeReferencesFromScore(val);
    if (key === 'checkStylometryAndConsistency') setCheckStylometryAndConsistency(val);
    try {
      ExtensionManager.getInstance().updateExtensionSettings('PlagiarismCheckerExtension', { [key]: val }, currentUser || null);
    } catch (e) {
      console.warn('Falha ao atualizar ExtensionManager:', e);
    }
  };

  // Upload de múltiplos documentos-base PDF/DOCX/TXT opcionais para comparação direta cruzada
  const handleReferenceFilesChange = async (files: FileList | File[]) => {
    const fileArray = Array.from(files || []).slice(0, 4);
    if (fileArray.length === 0) return;
    setIsExtractingReference(true);
    setUiNotice(null);
    try {
      const extracted: Array<{ id: string; title: string; text: string; wordCount: number }> = [];
      for (const file of fileArray) {
        const res = await AntiplagiarismService.extractTextFromDocument(file);
        const cleanTitle = file.name.replace(/\.(pdf|docx|doc|txt)$/i, '').replace(/[-_]+/g, ' ');
        const wc = res.text.split(/\s+/).filter(Boolean).length;
        if (wc >= 5) {
          extracted.push({
            id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title: cleanTitle,
            text: res.text,
            wordCount: wc,
          });
        }
      }
      if (extracted.length > 0) {
        setAdditionalReferenceDocs((prev) => [...prev, ...extracted].slice(0, 6));
        setShowReferenceComparison(true);
        const totalAddedWords = extracted.reduce((s, d) => s + d.wordCount, 0);
        setUiNotice({
          type: 'success',
          text: `${extracted.length} documento(s)-base carregado(s) para comparação gratuita multi-PDF (${totalAddedWords} palavras).`,
        });
      }
    } catch (err: any) {
      setUiNotice({
        type: 'error',
        text: `Não foi possível ler o(s) documento(s)-base: ${err?.message || err}`,
      });
    } finally {
      setIsExtractingReference(false);
    }
  };

  // Extração anti-SSRF via servidor de URL pública ou DOI para comparação direta
  const handleExtractReferenceUrl = async () => {
    const cleanInput = referenceUrlInput.trim();
    if (!cleanInput) return;
    setIsExtractingUrl(true);
    setUiNotice(null);
    try {
      const extracted = await AntiplagiarismService.extractTextFromUrl(cleanInput);
      setAdditionalReferenceDocs((prev) => [
        ...prev.slice(0, 5),
        {
          id: `url-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: extracted.title,
          text: extracted.text,
          wordCount: extracted.wordCount,
          sourceUrl: extracted.url,
        },
      ]);
      setReferenceUrls((prev) => (prev.includes(extracted.url) ? prev : [...prev, extracted.url].slice(0, 6)));
      setReferenceUrlInput('');
      setShowReferenceComparison(true);
      setUiNotice({
        type: 'success',
        text: `Fonte "${extracted.title}" extraída (${extracted.wordCount} palavras) para cruzamento direto.`,
      });
    } catch (err: any) {
      setUiNotice({
        type: 'error',
        text: `Falha ao extrair URL / DOI: ${err?.message || err}`,
      });
    } finally {
      setIsExtractingUrl(false);
    }
  };

  // Matriz N×N de Colusão em Lote (Multi-PDFs locais sem custo de API)
  const handleCohortFilesChange = async (files: FileList | File[]) => {
    const fileArray = Array.from(files || []).slice(0, 10);
    if (fileArray.length === 0) return;
    setIsExtractingCohort(true);
    setUiNotice(null);
    try {
      const loaded: Array<{ id: string; title: string; text: string; wordCount: number }> = [];
      for (const file of fileArray) {
        const res = await AntiplagiarismService.extractTextFromDocument(file);
        const cleanTitle = file.name.replace(/\.(pdf|docx|doc|txt)$/i, '').replace(/[-_]+/g, ' ');
        const wc = res.text.split(/\s+/).filter(Boolean).length;
        if (wc >= 10) {
          loaded.push({
            id: `cohort-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: cleanTitle,
            text: res.text,
            wordCount: wc,
          });
        }
      }
      if (loaded.length > 0) {
        const merged = [...cohortDocs, ...loaded].slice(0, 10);
        setCohortDocs(merged);
        setShowCohortMatrix(true);
        if (merged.length >= 2) {
          setCohortResult(compareDocumentCohort(merged));
        }
      }
    } catch (err: any) {
      setUiNotice({
        type: 'error',
        text: `Erro ao extrair arquivos do lote para matriz de colusão: ${err?.message || err}`,
      });
    } finally {
      setIsExtractingCohort(false);
    }
  };

  const handleIncludeCurrentTccInCohort = () => {
    if (!tccText || tccText.trim().split(/\s+/).length < 10) {
      setUiNotice({
        type: 'warning',
        text: 'Cole ou carregue um TCC com pelo menos 10 palavras antes de incluí-lo na matriz de colusão.',
      });
      return;
    }
    const label = (tccTitle || 'TCC Submetido').trim();
    const wc = tccText.trim().split(/\s+/).filter(Boolean).length;
    const filtered = cohortDocs.filter((d) => d.id !== 'cohort-current-tcc');
    const nextDocs = [
      { id: 'cohort-current-tcc', title: `${label} (Principal)`, text: tccText, wordCount: wc },
      ...filtered,
    ].slice(0, 10);
    setCohortDocs(nextDocs);
    if (nextDocs.length >= 2) {
      setCohortResult(compareDocumentCohort(nextDocs));
    }
  };

  const handleRunCohortMatrix = () => {
    if (cohortDocs.length < 2) {
      setUiNotice({
        type: 'warning',
        text: 'Adicione pelo menos 2 documentos (PDF/DOCX/TXT) para gerar a matriz cruzada N×N de colusão.',
      });
      return;
    }
    setCohortResult(compareDocumentCohort(cohortDocs));
  };

  // Salva revisão interativa (status e comentário do orientador) em um parágrafo
  const handleUpdateParagraphReview = async (
    paragraphId: string,
    reviewStatus: ParagraphReviewStatus,
    explicitComment?: string
  ) => {
    if (!report) return;
    const nowIso = new Date().toISOString();
    const nextParagraphs = report.paragraphs.map((p) => {
      if (p.id !== paragraphId) return p;
      const commentValue =
        explicitComment !== undefined
          ? explicitComment
          : reviewDraftComments[paragraphId] !== undefined
          ? reviewDraftComments[paragraphId]
          : p.advisorComment;
      return {
        ...p,
        reviewStatus,
        advisorComment: commentValue?.trim() || undefined,
        reviewUpdatedAt: nowIso,
      };
    });

    const updatedReport: AntiplagiarismReport = {
      ...report,
      paragraphs: nextParagraphs,
    };
    setReport(updatedReport);
    setSavedReports((prev) => prev.map((r) => (r.id === report.id ? updatedReport : r)));

    if (!currentUser?.uid || !report.id) {
      setUiNotice({
        type: 'info',
        text: 'Revisão aplicada localmente. Autentique-se e salve o relatório no Firestore para compartilhá-la com o autor/orientador.',
      });
      return;
    }

    setSavingReviewId(paragraphId);
    try {
      await AntiplagiarismService.updateReportParagraphReview(report.id, nextParagraphs, {
        isChunked: Boolean(report.paragraphsChunked),
        userUid: report.userUid || currentUser.uid,
      });
      setUiNotice({
        type: 'success',
        text: 'Status e comentário de revisão do orientador salvos no Firestore.',
      });
    } catch (err: any) {
      setUiNotice({
        type: 'warning',
        text: `Revisão aplicada nesta sessão, mas não persistida no Firestore: ${err?.message || err}`,
      });
    } finally {
      setSavingReviewId(null);
    }
  };

  // Abre relatório salvo no histórico hidratando chunks particionados sob demanda
  const handleOpenSavedReport = async (rep: AntiplagiarismReport) => {
    setExcludedSourceKeys([]);
    setSelectedSourceKey(null);
    if (rep.paragraphsChunked && (!rep.paragraphs || rep.paragraphs.length === 0)) {
      setLoadingReportId(rep.id);
      try {
        const hydratedParagraphs = await AntiplagiarismService.loadReportParagraphsFromChunks(rep.id);
        const fullRep: AntiplagiarismReport = {
          ...rep,
          paragraphs: hydratedParagraphs,
        };
        setSavedReports((prev) => prev.map((item) => (item.id === rep.id ? fullRep : item)));
        setReport(fullRep);
        setActiveTab(hydratedParagraphs.some((p) => (p.sentences?.length || 0) > 0) ? 'plagius-viewer' : 'dashboard');
      } catch (err: any) {
        setUiNotice({
          type: 'error',
          text: `Falha ao carregar blocos detalhados do relatório: ${err?.message || err}`,
        });
      } finally {
        setLoadingReportId(null);
      }
      return;
    }
    setReport(rep);
    setActiveTab(rep.paragraphs?.some((p) => (p.sentences?.length || 0) > 0) ? 'plagius-viewer' : 'dashboard');
  };

  // Alterna seleção de relatórios no histórico para comparação lado a lado (máx. 2)
  const toggleCompareReport = (reportId: string) => {
    setCompareReportIds((prev) => {
      if (prev.includes(reportId)) return prev.filter((id) => id !== reportId);
      if (prev.length >= 2) return [prev[1], reportId];
      return [...prev, reportId];
    });
  };

  // Carrega histórico de relatórios salvos no Firestore
  const loadHistory = async () => {
    if (!currentUser?.uid) return;
    setIsLoadingHistory(true);
    try {
      const list = await AntiplagiarismService.fetchUserReports(
        currentUser.uid,
        currentUser.email,
        Boolean((currentUser as any)?.isAdmin || currentUser?.role === 'admin' || (currentUser as any)?.group === 'admin')
      );
      setSavedReports(list);
    } catch (err: any) {
      console.error('Falha ao recuperar histórico no Firestore:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Carrega histórico automaticamente ao mudar para a aba de histórico
  useEffect(() => {
    if (activeTab === 'history' && currentUser?.uid) {
      loadHistory();
    }
  }, [activeTab, currentUser?.uid]);

  // Manipulador de upload de arquivo (PDF com PDF.js e OCR, Word .DOCX com Mammoth.js, e Word Legado .DOC OLE)
  const handleFileChange = async (file: File) => {
    if (!file) return;
    const nameLower = file.name.toLowerCase();
    const isPdf = nameLower.endsWith('.pdf') || file.type.includes('pdf');
    const isDocx = nameLower.endsWith('.docx') || file.type.includes('wordprocessingml');
    const isDoc = nameLower.endsWith('.doc') || file.type.includes('msword');
    const isTxt = nameLower.endsWith('.txt') || file.type.includes('text/plain');

    if (!isPdf && !isDocx && !isDoc && !isTxt) {
      setUiNotice({
        type: 'error',
        text: 'Formato não suportado. Selecione um arquivo PDF (.pdf), Word (.docx), Word Legado (.doc) ou texto (.txt).',
      });
      return;
    }

    setUiNotice(null);
    setSelectedFile(file);
    setIsExtractingDocument(true);
    setFormatNotice(null);
    setWasOcrUsed(false);
    setPdfParagraphPages([]);
    setRemovedHeadersFootersCount(0);
    setPdfHiddenLayersCount(0);
    setExtractionProgress({ message: 'Carregando documento...', percent: 10, stage: 'loading' });

    try {
      const res = await AntiplagiarismService.extractTextFromDocument(file, (p) => {
        setExtractionProgress(p);
      });
      setTccText(res.text);
      setPdfPagesEstimate(res.pagesEstimate);
      setPdfParagraphPages(res.paragraphPages || []);
      setRemovedHeadersFootersCount(res.removedHeadersFootersCount || 0);
      setPdfHiddenLayersCount(res.pdfHiddenLayersCount || 0);
      setFileFormat(res.format);
      if (res.formatNotice) {
        setFormatNotice(res.formatNotice);
      }
      if ((res.pdfHiddenLayersCount || 0) > 0) {
        setUiNotice({
          type: 'warning',
          text: `Escudo Forense PDF: ${res.pdfHiddenLayersCount} bloco(s) com texto invisível/microscópico ou cor branca foram neutralizados antes da auditoria antiplágio.`,
        });
      }
      if (res.isOcr) {
        setWasOcrUsed(true);
      }
      if (
        !tccTitle ||
        tccTitle === 'Trabalho de Conclusão de Curso (TCC)' ||
        tccTitle === 'A Aplicação de Inteligência Artificial na Gestão de Conhecimento'
      ) {
        const cleanName = file.name.replace(/\.(pdf|docx|doc|txt)$/i, '').replace(/[-_]+/g, ' ');
        setTccTitle(cleanName);
      }
    } catch (err: any) {
      setUiNotice({
        type: 'error',
        text: `Erro ao extrair texto do documento: ${err?.message || err}`,
      });
    } finally {
      setIsExtractingDocument(false);
      setExtractionProgress(null);
    }
  };

  // 4.1.1.20Z.6: Executa a bateria de testes unitários automatizados de sanitização
  const handleRunUnitTests = () => {
    setIsRunningTests(true);
    setActiveTestSuiteTab('sanitization');
    setTimeout(() => {
      const rep = runSanitizationTestSuite();
      setTestSuiteReport(rep);
      setIsRunningTests(false);
      setActiveTab('tests');
    }, 120);
  };

  // 4.1.1.RW.5: Executa a bateria de testes do motor de similaridade determinístico
  const handleRunSimilarityTests = () => {
    setIsRunningTests(true);
    setActiveTestSuiteTab('similarity');
    setTimeout(() => {
      const rep = runSimilarityTestSuite();
      setSimilarityReportState(rep);
      setIsRunningTests(false);
      setActiveTab('tests');
    }, 120);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Carrega exemplo acadêmico para demonstração
  const handleLoadSample = () => {
    const sample = AntiplagiarismService.getSampleTccText();
    setTccTitle(sample.title);
    setStudentName(sample.student);
    setAdvisorName(sample.advisor);
    setCourse(sample.course);
    setTccText(sample.content);
    setSelectedFile(null);
    setFileFormat(null);
    setPdfPagesEstimate(null);
    setPdfParagraphPages([]);
    setRemovedHeadersFootersCount(0);
    setPdfHiddenLayersCount(0);
    setWasOcrUsed(false);
    setFormatNotice(null);
    setExcludedSourceKeys([]);
    setSelectedSourceKey(null);
    setInputMode('paste');
  };

  // Executa análise completa respeitando consentimento LGPD e salvando no Firestore
  const executeAnalysis = async () => {
    if (!tccText || tccText.trim().length < 25) {
      setUiNotice({
        type: 'warning',
        text: 'Insira ou faça upload do texto do TCC para análise (mínimo de 25 caracteres).',
      });
      return;
    }

    setUiNotice(null);
    setAppliedCorrectionIds({});
    setExcludedSourceKeys([]);
    setSelectedSourceKey(null);
    setIsAnalyzing(true);
    setSaveStatus('idle');
    setSaveFeedback(null);

    const parsedIgnoredDomains = ignoredDomainsText
      .split(/[\n,;]+/)
      .map((d) => d.trim())
      .filter((d) => d.length >= 3);

    try {
      const generatedReport = await AntiplagiarismService.analyzeTcc({
        text: tccText,
        title: tccTitle.trim() || 'Trabalho de Conclusão de Curso',
        studentName: studentName.trim() || 'Estudante Não Identificado',
        advisorName: advisorName.trim() || 'Orientador Não Identificado',
        advisorEmail: advisorEmail.trim() || undefined,
        course: course.trim() || 'Graduação',
        referenceText: referenceText.trim().length >= 25 ? referenceText.trim() : undefined,
        referenceTitle: referenceTitle.trim() || undefined,
        referenceDocuments: additionalReferenceDocs.map((d) => ({ title: d.title, text: d.text })),
        referenceUrls: referenceUrls.length > 0 ? referenceUrls : undefined,
        paragraphPages: pdfParagraphPages.length > 0 ? pdfParagraphPages : undefined,
        pdfPagesCount: fileFormat === 'pdf' && pdfPagesEstimate ? pdfPagesEstimate : undefined,
        removedHeadersFootersCount: fileFormat === 'pdf' ? removedHeadersFootersCount : undefined,
        pdfHiddenLayersCount: fileFormat === 'pdf' ? pdfHiddenLayersCount : undefined,
        options: {
          similarityAlertThreshold,
          abntStrictMode,
          geminiDeepSemantic,
          enableParaphraseDetection,
          checkSelfPlagiarism,
          checkReferencesNbr6023,
          excludeReferencesFromScore,
          checkStylometryAndConsistency,
          ignoredDomains: parsedIgnoredDomains,
        },
      });

      setReport(generatedReport);
      setActiveTab('plagius-viewer');

      // Expande inicialmente todos os parágrafos com problemas
      const initialExpanded: Record<string, boolean> = {};
      generatedReport.paragraphs.forEach((p) => {
        if (p.status !== 'regular') {
          initialExpanded[p.id] = true;
        }
      });
      setExpandedParagraphs(initialExpanded);

      // Requisito 1: Salva automaticamente no Firestore apenas quando autenticado
      if (currentUser?.uid) {
        setSaveStatus('saving');
        try {
          await AntiplagiarismService.saveReportToFirestore(generatedReport, {
            userUid: currentUser.uid,
            userEmail: currentUser.email,
            advisorEmail: advisorEmail.trim() || undefined,
          });
          setSaveStatus('saved');
          setSaveFeedback('Relatório salvo com sucesso no Firestore (acesso restrito ao autor, orientador e admins).');
        } catch (saveErr: any) {
          console.warn('[Firestore] Erro ao salvar relatório no Firestore:', saveErr);
          setSaveStatus('error');
          setSaveFeedback('Aviso: O relatório foi gerado com sucesso, mas o salvamento no banco Firestore encontrou restrições.');
        }
      }
    } catch (err: any) {
      setUiNotice({
        type: 'error',
        text: `Falha ao concluir análise antiplágio: ${err?.message || err}`,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Validação prévia de LGPD antes de submeter texto a serviços externos e IA
  const handleRunAnalysis = () => {
    if (!tccText || tccText.trim().length < 25) {
      setUiNotice({
        type: 'warning',
        text: 'Insira ou faça upload do texto do TCC para análise (mínimo de 25 caracteres).',
      });
      return;
    }
    setUiNotice(null);
    if (!lgpdConsented) {
      setShowLgpdModal(true);
      return;
    }
    executeAnalysis();
  };

  // Confirmação do termo LGPD
  const handleConfirmLgpdConsent = () => {
    try {
      localStorage.setItem('tcc_antiplagiarism_lgpd_consented', 'true');
    } catch {
      // Ignora erro de storage
    }
    setLgpdConsented(true);
    setShowLgpdModal(false);
    executeAnalysis();
  };

  // Salvar relatório manualmente no Firestore
  const handleManualSaveReport = async () => {
    if (!report) return;
    if (!currentUser?.uid) {
      setUiNotice({
        type: 'warning',
        text: 'Faça login na WikiWorldWeb para salvar relatórios no seu histórico.',
      });
      return;
    }
    setSaveStatus('saving');
    try {
      await AntiplagiarismService.saveReportToFirestore(report, {
        userUid: currentUser.uid,
        userEmail: currentUser.email,
        advisorEmail: advisorEmail.trim() || report.advisorEmail || undefined,
      });
      setSaveStatus('saved');
      setSaveFeedback('Relatório salvo com sucesso no Firestore!');
      setTimeout(() => setSaveFeedback(null), 4000);
    } catch (err: any) {
      setSaveStatus('error');
      setUiNotice({
        type: 'error',
        text: `Erro ao salvar no Firestore: ${err?.message || err}`,
      });
    }
  };

  // Excluir relatório do Firestore (confirmação inline via confirmDeleteId)
  const handleDeleteReport = async (reportId: string) => {
    try {
      await AntiplagiarismService.deleteReport(reportId);
      setSavedReports((prev) => prev.filter((r) => r.id !== reportId));
      setConfirmDeleteId(null);
      if (report?.id === reportId) {
        setReport(null);
      }
      setUiNotice({ type: 'success', text: 'Relatório removido do histórico acadêmico.' });
    } catch (err: any) {
      setUiNotice({ type: 'error', text: `Falha ao excluir relatório: ${err?.message || err}` });
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedParagraphs((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopySuggestion = (id: string, textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Aplicar sugestão de correção ABNT diretamente no texto do TCC em edição
  const handleApplyCorrection = (p: ParagraphAnalysisItem) => {
    if (!p.suggestedCorrection) return;
    if (!tccText.includes(p.excerpt)) {
      setUiNotice({
        type: 'warning',
        text: `Não foi possível localizar o parágrafo § ${p.paragraphNumber} exato no editor atual. Use "Copiar Sugestão" e ajuste manualmente.`,
      });
      return;
    }
    const updatedText = tccText.replace(p.excerpt, p.suggestedCorrection);
    setTccText(updatedText);
    setAppliedCorrectionIds((prev) => ({ ...prev, [p.id]: true }));
    setUiNotice({
      type: 'success',
      text: `Correção sugerida aplicada ao parágrafo § ${p.paragraphNumber} no texto do TCC.`,
    });
  };

  // Exportação segura do parecer em JSON, Markdown ou HTML estático escapado
  const escapeHtml = (unsafe: string): string =>
    String(unsafe || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

  const handleExportReport = (format: 'json' | 'html' | 'markdown') => {
    const activeRep = effectiveReport;
    if (!activeRep) return;
    const safeSlug = (activeRep.tccTitle || 'relatorio-tcc')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .slice(0, 40);

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(activeRep, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeSlug}-antiplagio.json`;
      a.click();
      URL.revokeObjectURL(url);
      setUiNotice({ type: 'success', text: 'Relatório exportado em formato JSON.' });
      return;
    }

    if (format === 'markdown') {
      const mdLines = [
        `# Parecer Antiplágio & ABNT — ${activeRep.tccTitle}`,
        `- **Orientando(a):** ${activeRep.studentName || 'Não informado'}`,
        `- **Orientador(a):** ${activeRep.advisorName || 'Não informado'}`,
        `- **Curso:** ${activeRep.course || 'Não informado'}`,
        `- **Emitido em:** ${new Date(activeRep.analyzedAt).toLocaleString('pt-BR')}`,
        `- **Motor:** ${activeRep.engineLabel || activeRep.usedEngine}`,
        `- **Similaridade Global:** ${activeRep.overallSimilarityScore !== null && activeRep.overallSimilarityScore !== undefined ? `${activeRep.overallSimilarityScore}%` : 'Não verificado'}`,
        `- **Originalidade:** ${activeRep.originalityScore !== null && activeRep.originalityScore !== undefined ? `${activeRep.originalityScore}%` : 'Não verificado'}`,
        `- **Risco:** ${activeRep.riskLevel.toUpperCase()}`,
        ...(activeRep.forensicIntegrity
          ? [
              `- **Escudo Forense (Integridade):** ${activeRep.forensicIntegrity.integrityScore}/100 (${activeRep.forensicIntegrity.status}) — ${activeRep.forensicIntegrity.summary}`,
            ]
          : []),
        '',
        '## Fontes Encontradas (Ranking)',
        ...rankedSources.map(
          (src, idx) =>
            `${idx + 1}. **${src.title}** (${src.domain}) — Participação: ${src.documentSharePercent}% | Máx. Contenção: ${src.maxContainmentPercent}%`
        ),
        '',
        '## Síntese Diagnóstica',
        activeRep.executiveSummary,
        '',
        '## Parágrafos Auditados',
        ...activeRep.paragraphs.map(
          (p) =>
            `### Parágrafo § ${p.paragraphNumber}${p.pageNumber ? ` (Pág. ${p.pageNumber})` : ''} [${p.status}]\n` +
            `- **Descrição:** ${p.description}\n` +
            `- **Contenção k=5:** ${p.containmentPercent ?? 'N/D'}% | **Radicais:** ${p.lexicalOverlapPercent ?? 0}%${typeof p.synonymParaphrasePercent === 'number' && p.synonymParaphrasePercent > 0 ? ` | **Sinônimos:** ${p.synonymParaphrasePercent}%` : ''}${typeof p.skipGramPercent === 'number' && p.skipGramPercent > 0 ? ` | **Skip-Gram:** ${p.skipGramPercent}%` : ''}${typeof p.crossLingualPercent === 'number' && p.crossLingualPercent > 0 ? ` | **EN↔PT:** ${p.crossLingualPercent}%` : ''}\n` +
            `- **Norma:** ${p.abntRule}\n` +
            `- **Apontamento Orientador:** ${p.advisorNote}\n`
        ),
      ];
      navigator.clipboard.writeText(mdLines.join('\n'));
      setUiNotice({ type: 'success', text: 'Relatório completo copiado em Markdown para a área de transferência.' });
      return;
    }

    const scoreVal = activeRep.overallSimilarityScore;
    const suspicionBanner =
      scoreVal === null || scoreVal === undefined
        ? 'Não verificado externamente'
        : scoreVal > 10
        ? `Alta Suspeita (${scoreVal}%)`
        : scoreVal >= 3
        ? `Suspeita Moderada / Atenção (${scoreVal}%)`
        : `Baixa Suspeita (${scoreVal}%)`;

    const rankedTableRows = rankedSources
      .map((src, idx) => {
        const safeHref = getSafeExternalUrl(src.url);
        const titleHtml = safeHref
          ? `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(src.title)}</a>`
          : escapeHtml(src.title);
        return `<tr><td>#${idx + 1}</td><td>${titleHtml}</td><td>${escapeHtml(src.domain)}</td><td class="num">${src.documentSharePercent}%</td><td class="num">${src.maxContainmentPercent}%</td><td class="num">${src.matchedSentencesCount}</td></tr>`;
      })
      .join('');

    const continuousPdfHtml = plagiusSummary.pageGroups
      .map((pg) => {
        const parasHtml = pg.paragraphs
          .map((p) => {
            const inner =
              Array.isArray(p.sentences) && p.sentences.length > 0
                ? p.sentences
                    .map((s) => {
                      if (s.status === 'high') {
                        return `<mark class="high" title="${escapeHtml(s.matchedSourceTitle || 'Cópia provável')} (${s.similarityPercent}%)">${escapeHtml(s.text)}</mark>`;
                      }
                      if (s.status === 'moderate') {
                        return `<mark class="mod" title="${escapeHtml(s.matchedSourceTitle || 'Similaridade moderada')} (${s.similarityPercent}%)">${escapeHtml(s.text)}</mark>`;
                      }
                      if (s.status === 'abnt_exempt') {
                        return `<mark class="abnt" title="Citação ABNT NBR 10520 isenta">${escapeHtml(s.text)}</mark>`;
                      }
                      return `<span>${escapeHtml(s.text)}</span>`;
                    })
                    .join(' ')
                : escapeHtml(p.excerpt);
            return `<p class="pdf-para"><span class="pnum">§${p.paragraphNumber}</span> ${inner}</p>`;
          })
          .join('');
        return `<div class="page-break"><span>— Página ${pg.pageNumber} —</span></div>${parasHtml}`;
      })
      .join('');

    const htmlRows = activeRep.paragraphs
      .map(
        (p) =>
          `<div class="card"><h3>§ ${p.paragraphNumber}${p.pageNumber ? ` (Pág. ${p.pageNumber})` : ''} — ${escapeHtml(p.status)} (Contenção: ${p.containmentPercent ?? 'N/D'}% | Radicais: ${p.lexicalOverlapPercent ?? 0}%${typeof p.synonymParaphrasePercent === 'number' && p.synonymParaphrasePercent > 0 ? ` | Sinônimos: ${p.synonymParaphrasePercent}%` : ''}${typeof p.skipGramPercent === 'number' && p.skipGramPercent > 0 ? ` | Skip-Gram: ${p.skipGramPercent}%` : ''}${typeof p.crossLingualPercent === 'number' && p.crossLingualPercent > 0 ? ` | EN↔PT: ${p.crossLingualPercent}%` : ''})</h3>` +
          `<p><strong>Texto:</strong> ${escapeHtml(p.excerpt)}</p>` +
          `<p><strong>Diagnóstico:</strong> ${escapeHtml(p.description)}</p>` +
          `<p><strong>Orientação:</strong> ${escapeHtml(p.advisorNote)} (${escapeHtml(p.abntRule)})</p>` +
          `<p><strong>Sugestão ABNT:</strong> ${escapeHtml(p.suggestedCorrection)}</p></div>`
      )
      .join('');

    const forensicHtmlBlock = activeRep.forensicIntegrity
      ? `<h2>Escudo Forense (Integridade: ${activeRep.forensicIntegrity.integrityScore}/100)</h2><p>${escapeHtml(activeRep.forensicIntegrity.summary)} | Zero-Width: ${activeRep.forensicIntegrity.zeroWidthCount} | Homóglifos: ${activeRep.forensicIntegrity.homoglyphCount} | Bidi: ${activeRep.forensicIntegrity.bidiOverrideCount} | Datas/Páginas Anômalas: ${activeRep.forensicIntegrity.anomalousCitationCount} | Camadas Ocultas PDF: ${activeRep.forensicIntegrity.pdfHiddenLayersCount ?? 0}</p>`
      : '';

    const htmlDoc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapeHtml(activeRep.tccTitle)}</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:32px auto;padding:0 16px;color:#0f172a;line-height:1.6}h1,h2{color:#1e3a8a}table{width:100%;border-collapse:collapse;margin:12px 0;font-size:13px}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left}th{background:#f1f5f9}.num{font-family:monospace;text-align:right;font-weight:700}.card{border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin:12px 0;background:#f8fafc}.page-break{text-align:center;font-family:monospace;font-size:12px;color:#64748b;margin:18px 0 8px;border-bottom:1px dashed #cbd5e1;line-height:0.1em}.page-break span{background:#fff;padding:0 10px}.pdf-para{margin:8px 0;font-size:14px}.pnum{font-family:monospace;font-size:11px;color:#64748b;margin-right:6px}mark.high{background:#ffe4e6;color:#881337;padding:1px 3px;border-bottom:2px solid #e11d48}mark.mod{background:#fef3c7;color:#78350f;padding:1px 3px;border-bottom:1px solid #d97706}mark.abnt{background:#d1fae5;color:#065f46;padding:1px 3px;border-bottom:1px solid #10b981}</style></head><body><h1>Parecer de Integridade Acadêmica &amp; Verificação PDF (Estilo Plagius)</h1><p><strong>Título:</strong> ${escapeHtml(activeRep.tccTitle)}<br><strong>Orientando(a):</strong> ${escapeHtml(activeRep.studentName || '')}<br><strong>Orientador(a):</strong> ${escapeHtml(activeRep.advisorName || '')}<br><strong>Termômetro de Suspeita:</strong> ${escapeHtml(suspicionBanner)} | <strong>Originalidade:</strong> ${activeRep.originalityScore ?? 'N/D'}%${activeRep.pdfPagesCount ? ` | <strong>Páginas PDF:</strong> ${activeRep.pdfPagesCount}` : ''}</p><h2>Síntese</h2><p>${escapeHtml(activeRep.executiveSummary)}</p>${forensicHtmlBlock}${rankedTableRows ? `<h2>Fontes Encontradas (Ranking)</h2><table><thead><tr><th>#</th><th>Fonte</th><th>Domínio</th><th class="num">% Doc</th><th class="num">Máx</th><th class="num">Frases</th></tr></thead><tbody>${rankedTableRows}</tbody></table>` : ''}<h2>Documento Reconstruído com Realce Frase a Frase</h2>${continuousPdfHtml}<h2>Auditoria Detalhada por Parágrafo &amp; Sugestões ABNT</h2>${htmlRows}</body></html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug}-parecer-plagius-abnt.html`;
    a.click();
    URL.revokeObjectURL(url);
    setUiNotice({ type: 'success', text: 'Parecer completo estilo Plagius exportado em formato HTML.' });
  };

  // Exportação em CSV (UTF-8 com BOM para Excel/Calc) da auditoria parágrafo a parágrafo
  const handleExportParagraphsCsv = () => {
    const activeRep = effectiveReport;
    if (!activeRep) return;
    const csvEscape = (val: unknown) => {
      const str = String(val ?? '').replace(/\r?\n/g, ' ');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = [
      'Paragrafo',
      'Pagina',
      'Status',
      'Palavras',
      'Contencao_k5_%',
      'Radicais_%',
      'Sinonimos_%',
      'SkipGram_%',
      'EN_PT_%',
      'Fonte_Principal',
      'Regra_ABNT',
      'Diagnostico',
      'Trecho',
    ];
    const rows = activeRep.paragraphs.map((p) =>
      [
        `§ ${p.paragraphNumber}`,
        p.pageNumber || '',
        p.status,
        p.wordCount,
        p.containmentPercent ?? p.similarityPercentage ?? '',
        p.lexicalOverlapPercent ?? 0,
        p.synonymParaphrasePercent ?? 0,
        p.skipGramPercent ?? 0,
        p.crossLingualPercent ?? 0,
        p.matchedSourceHint || p.matchedSources?.[0]?.title || '',
        p.abntRule,
        p.description,
        p.excerpt,
      ]
        .map(csvEscape)
        .join(';')
    );
    const csvContent = `\uFEFF${headers.join(';')}\n${rows.join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeSlug = (activeRep.tccTitle || 'relatorio-tcc').toLowerCase().replace(/[^a-z0-9]+/gi, '-').slice(0, 40);
    a.href = url;
    a.download = `${safeSlug}-paragrafos.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setUiNotice({ type: 'success', text: 'Planilha CSV com todos os parágrafos e métricas forenses exportada.' });
  };

  // Realça trechos coincidentes e citações formais de maneira segura com fragmentos React
  const renderHighlightedExcerpt = (p: ParagraphAnalysisItem) => {
    const text = p.excerpt;
    const ranges: Array<{ start: number; end: number; kind: 'match' | 'citation'; label: string }> = [];

    if (p.matchingExcerpts && p.matchingExcerpts.length > 0) {
      const lowerText = text.toLowerCase();
      for (const me of p.matchingExcerpts) {
        const needle = (me.matchedText || '').trim().toLowerCase();
        if (needle.length < 10) continue;
        // Procura substring direta ou primeiros 4 termos contínuos caso haja pontuação no original
        let idx = lowerText.indexOf(needle);
        let len = needle.length;
        if (idx === -1) {
          const shortSeed = needle.split(/\s+/).slice(0, 4).join(' ');
          if (shortSeed.length >= 10) {
            idx = lowerText.indexOf(shortSeed);
            len = shortSeed.length;
          }
        }
        if (idx !== -1) {
          ranges.push({
            start: idx,
            end: Math.min(text.length, idx + len),
            kind: 'match',
            label: `Trecho coincidente com ${me.sourceName}`,
          });
        }
      }
    }

    const quoteRegex = /["“][^"”]{8,}["”](?:\s*\([A-ZÀ-Ú][^)]{3,60}\))?/g;
    for (const m of text.matchAll(quoteRegex)) {
      if (m.index !== undefined) {
        ranges.push({
          start: m.index,
          end: m.index + m[0].length,
          kind: 'citation',
          label: 'Citação direta demarcada',
        });
      }
    }

    if (ranges.length === 0) {
      return <span>{text}</span>;
    }

    ranges.sort((a, b) => a.start - b.start || b.end - a.end);
    const nonOverlapping: typeof ranges = [];
    let cursor = 0;
    for (const r of ranges) {
      if (r.start >= cursor) {
        nonOverlapping.push(r);
        cursor = r.end;
      }
    }

    const nodes: React.ReactNode[] = [];
    let pos = 0;
    nonOverlapping.forEach((r, idx) => {
      if (r.start > pos) {
        nodes.push(<span key={`t-${idx}`}>{text.slice(pos, r.start)}</span>);
      }
      nodes.push(
        <mark
          key={`m-${idx}`}
          title={r.label}
          className={
            r.kind === 'match'
              ? 'bg-rose-200/80 dark:bg-rose-900/60 text-rose-950 dark:text-rose-100 px-1 rounded underline decoration-rose-500 decoration-wavy'
              : 'bg-emerald-100/90 dark:bg-emerald-900/50 text-emerald-950 dark:text-emerald-100 px-1 rounded border-b border-emerald-500'
          }
        >
          {text.slice(r.start, r.end)}
        </mark>
      );
      pos = r.end;
    });
    if (pos < text.length) {
      nodes.push(<span key="t-end">{text.slice(pos)}</span>);
    }
    return <>{nodes}</>;
  };

  // Filtragem, busca textual e ordenação de parágrafos no relatório ativo
  const filteredParagraphs = useMemo(() => {
    if (!effectiveReport) return [];
    let list = effectiveReport.paragraphs;
    switch (paragraphFilter) {
      case 'advisor':
        list = list.filter((p) => p.status === 'atencao_orientador');
        break;
      case 'abnt':
        list = list.filter((p) => p.status === 'inconformidade_abnt');
        break;
      case 'critical':
        list = list.filter((p) => p.status === 'risco_plagio_critico');
        break;
      case 'regular':
        list = list.filter((p) => p.status === 'regular');
        break;
      default:
        break;
    }
    const q = paragraphSearch.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.excerpt.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.matchedSourceHint || p.matchedSources?.[0]?.title || '').toLowerCase().includes(q) ||
          String(p.paragraphNumber) === q.replace(/^§/, '')
      );
    }
    if (paragraphSort === 'risk') {
      const riskScore = (p: ParagraphAnalysisItem) =>
        Math.max(
          p.containmentPercent ?? 0,
          p.similarityPercentage ?? 0,
          p.skipGramPercent ?? 0,
          p.synonymParaphrasePercent ?? 0,
          p.crossLingualPercent ?? 0,
          p.lexicalOverlapPercent ?? 0
        );
      list = [...list].sort((a, b) => riskScore(b) - riskScore(a) || a.paragraphNumber - b.paragraphNumber);
    }
    return list;
  }, [effectiveReport, paragraphFilter, paragraphSearch, paragraphSort]);

  const wordCount = tccText.trim() ? tccText.trim().split(/\s+/).filter(Boolean).length : 0;
  const paragraphEstimate = tccText.trim() ? tccText.split(/\n\s*\n/).filter((p) => p.trim().length > 10).length : 0;
  const suiteReport = useMemo(() => testSuiteReport || runSanitizationTestSuite(), [testSuiteReport]);
  const similaritySuiteReport = useMemo(() => similarityReportState || runSimilarityTestSuite(), [similarityReportState]);

  const uniqueDomains = useMemo(() => {
    if (!effectiveReport?.groundingWebSources) return [];
    const set = new Set<string>();
    effectiveReport.groundingWebSources.forEach((src) => {
      if (src.domain) set.add(src.domain);
    });
    return Array.from(set);
  }, [effectiveReport]);

  // Requisito 1: Tela de Histórico de Relatórios no Firestore
  const renderHistoryView = () => {
    const filteredHistory = savedReports.filter((r) => {
      if (!historySearch.trim()) return true;
      const q = historySearch.toLowerCase();
      return (
        r.tccTitle?.toLowerCase().includes(q) ||
        r.studentName?.toLowerCase().includes(q) ||
        r.advisorName?.toLowerCase().includes(q)
      );
    });

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-mono">
                COLEÇÃO FIRESTORE: antiplagiarism_reports
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif-heading flex items-center gap-2">
                <History size={18} className="text-blue-600 dark:text-blue-400" />
                <span>Histórico de Auditorias Acadêmicas</span>
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Registros protegidos por regras de segurança no Firestore: acessível exclusivamente ao autor, ao orientador indicado e administradores.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadHistory}
              disabled={isLoadingHistory}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} className={isLoadingHistory ? 'animate-spin' : ''} />
              <span>Atualizar</span>
            </button>

            {report && (
              <button
                onClick={() => setActiveTab('dashboard')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
              >
                Voltar ao Parecer Atual →
              </button>
            )}
          </div>
        </div>

        {/* Busca e Estatísticas */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Buscar por título, aluno ou orientador..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            {compareReportIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareReportIds([])}
                className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-semibold cursor-pointer"
              >
                Limpar comparação ({compareReportIds.length}/2)
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <Lock size={12} className="text-emerald-500" />
              <span>Total de relatórios salvos: <strong className="tabular-nums">{savedReports.length}</strong></span>
            </div>
          </div>
        </div>

        {/* Painel de Comparação Lado a Lado entre 2 Versões */}
        {compareReportIds.length === 2 && (() => {
          const repA = savedReports.find((r) => r.id === compareReportIds[0]);
          const repB = savedReports.find((r) => r.id === compareReportIds[1]);
          if (!repA || !repB) return null;
          const ordered =
            new Date(repA.analyzedAt).getTime() <= new Date(repB.analyzedAt).getTime()
              ? [repA, repB]
              : [repB, repA];
          const [olderRep, newerRep] = ordered;
          const simOlder = olderRep.overallSimilarityScore ?? null;
          const simNewer = newerRep.overallSimilarityScore ?? null;
          const simDelta = simOlder !== null && simNewer !== null ? simNewer - simOlder : null;
          const abntDelta = newerRep.abntIssuesCount - olderRep.abntIssuesCount;
          const advDelta = newerRep.advisorAttentionCount - olderRep.advisorAttentionCount;

          return (
            <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/60 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-950 dark:text-indigo-100">
                  <GitCompare size={15} className="text-indigo-600 dark:text-indigo-400" />
                  <span>Comparativo Evolutivo entre Versões do TCC</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareReportIds([])}
                  className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                >
                  Fechar comparativo
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  { label: 'Versão Anterior (Base)', rep: olderRep },
                  { label: 'Versão Recente (Revisada)', rep: newerRep },
                ].map(({ label, rep: item }) => (
                  <div key={item.id} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">{label}</span>
                    <div className="font-bold text-slate-900 dark:text-white truncate">{item.tccTitle}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {new Date(item.analyzedAt).toLocaleString('pt-BR')} • {item.totalWords} palavras
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs tabular-nums">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Similaridade Global</span>
                  <div className="flex items-baseline gap-1.5 font-bold text-slate-900 dark:text-white">
                    <span>{simOlder !== null ? `${simOlder}%` : 'N/D'} → {simNewer !== null ? `${simNewer}%` : 'N/D'}</span>
                    {simDelta !== null && (
                      <span className={`text-[10px] ${simDelta <= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        ({simDelta > 0 ? `+${simDelta}` : simDelta} pp)
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Alertas Orientador</span>
                  <div className="flex items-baseline gap-1.5 font-bold text-slate-900 dark:text-white">
                    <span>{olderRep.advisorAttentionCount} → {newerRep.advisorAttentionCount}</span>
                    <span className={`text-[10px] ${advDelta <= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      ({advDelta > 0 ? `+${advDelta}` : advDelta})
                    </span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Falhas ABNT</span>
                  <div className="flex items-baseline gap-1.5 font-bold text-slate-900 dark:text-white">
                    <span>{olderRep.abntIssuesCount} → {newerRep.abntIssuesCount}</span>
                    <span className={`text-[10px] ${abntDelta <= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      ({abntDelta > 0 ? `+${abntDelta}` : abntDelta})
                    </span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Riqueza Lexical (TTR)</span>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {olderRep.stylometry ? `${olderRep.stylometry.vocabularyRichnessTtrPercent}%` : 'N/D'} →{' '}
                    {newerRep.stylometry ? `${newerRep.stylometry.vocabularyRichnessTtrPercent}%` : 'N/D'}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Lista de Relatórios */}
        {isLoadingHistory ? (
          <div className="p-12 text-center space-y-3">
            <Loader2 size={24} className="animate-spin text-blue-600 mx-auto" />
            <p className="text-xs text-slate-500">Recuperando histórico protegido do Firestore...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-slate-50/50 dark:bg-slate-950/40 border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
            <ShieldCheck size={36} className="text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              {historySearch ? 'Nenhum relatório encontrado para a busca informada.' : 'Nenhum relatório de auditoria salvo ainda.'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Ao analisar um TCC estando autenticado na WikiWorldWeb, o relatório é salvo com segurança e criptografia de acesso no Firestore.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map((rep) => {
              const isSelectedForCompare = compareReportIds.includes(rep.id);
              const riskColors: Record<string, string> = {
                baixo: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
                moderado: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800',
                alto: 'bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-800',
                critico: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800',
              };

              return (
                <div
                  key={rep.id}
                  className={`p-4 rounded-2xl bg-white dark:bg-slate-950 border transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isSelectedForCompare
                      ? 'border-indigo-500 dark:border-indigo-500 ring-1 ring-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700'
                  }`}
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${riskColors[rep.riskLevel] || riskColors.baixo}`}>
                        Risco: {rep.riskLevel.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-mono tabular-nums px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {rep.overallSimilarityScore !== null && rep.overallSimilarityScore !== undefined
                          ? `Similaridade: ${rep.overallSimilarityScore}%`
                          : 'Não verificado'}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(rep.analyzedAt).toLocaleString('pt-BR')}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate font-serif-heading">
                      {rep.tccTitle}
                    </h4>

                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span>Autor: <strong>{rep.studentName || 'Não informado'}</strong></span>
                      <span>Orientador: <strong>{rep.advisorName || 'Não informado'}</strong></span>
                      {rep.advisorEmail && (
                        <span className="text-blue-600 dark:text-blue-400 font-mono text-[11px]">
                          ({rep.advisorEmail})
                        </span>
                      )}
                      <span className="tabular-nums">{rep.totalParagraphs} parágrafos ({rep.totalWords} palavras)</span>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Info size={11} />
                      <span className="truncate">{rep.engineLabel || rep.usedEngine}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => toggleCompareReport(rep.id)}
                      className={`px-3 py-1.5 rounded-xl font-semibold text-xs border transition flex items-center gap-1.5 cursor-pointer ${
                        isSelectedForCompare
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                      title="Selecionar até 2 versões para comparar"
                    >
                      <GitCompare size={13} />
                      <span>{isSelectedForCompare ? 'Selecionado' : 'Comparar'}</span>
                    </button>

                    <button
                      onClick={() => handleOpenSavedReport(rep)}
                      disabled={loadingReportId === rep.id}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {loadingReportId === rep.id ? <Loader2 size={13} className="animate-spin" /> : <FileText size={13} />}
                      <span>{loadingReportId === rep.id ? 'Carregando...' : 'Visualizar no Painel'}</span>
                    </button>

                    {confirmDeleteId === rep.id ? (
                      <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 rounded-xl px-2 py-1">
                        <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300 mr-1">Excluir?</span>
                        <button
                          onClick={() => handleDeleteReport(rep.id)}
                          className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold cursor-pointer"
                        >
                          Sim
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(rep.id)}
                        className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-800 transition cursor-pointer"
                        title="Excluir relatório permanentemente"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div id="antiplagiarism-tcc-view" className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Cabeçalho Institucional da Página de Antiplágio */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 dark:bg-blue-400/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-mono uppercase tracking-wider">
                Módulo 4.1.1.8P.5
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-mono">
                Extensão 4.1.1.RW.5 (Motor Determinístico)
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono">
                ABNT NBR 10520 & 6023
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold font-serif-heading text-slate-900 dark:text-white flex items-center gap-2.5">
              <ShieldCheck className="text-blue-600 dark:text-blue-400 shrink-0" size={28} />
              <span>Analisador Antiplágio & Parecer ABNT de TCC</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Plataforma acadêmica para análise estrutural de monografias, dissertações e Trabalhos de Conclusão de Curso (TCC). Motor determinístico com normalização, shingles (k=5), winnowing, consulta a fontes reais e sugestões de correção ABNT.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setActiveTab('history');
                loadHistory();
              }}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-blue-700 dark:text-blue-300 transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Acessar histórico de relatórios salvos no Firestore (acesso restrito ao autor, orientador e admins)"
            >
              <History size={14} />
              <span>Histórico de Auditorias</span>
            </button>

            <button
              onClick={handleRunSimilarityTests}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 transition flex items-center gap-1.5 cursor-pointer"
              title="Executar testes unitários do motor de similaridade determinístico (Shingles, Winnowing, Containment)"
            >
              <TestTube2 size={14} className={isRunningTests && activeTestSuiteTab === 'similarity' ? 'animate-spin' : ''} />
              <span>Testes Motor (4.1.1.RW.5)</span>
            </button>

            <button
              onClick={handleRunUnitTests}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-purple-700 dark:text-purple-300 transition flex items-center gap-1.5 cursor-pointer"
              title="Executar testes unitários de sanitização de texto (4.1.1.20Z.6)"
            >
              <FileCode size={14} className={isRunningTests && activeTestSuiteTab === 'sanitization' ? 'animate-spin' : ''} />
              <span>Sanitização (4.1.1.20Z.6)</span>
            </button>

            {onNavigateToAcademic && (
              <button
                onClick={onNavigateToAcademic}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition flex items-center gap-1.5"
              >
                <GraduationCap size={14} />
                <span>Wiki Universitário</span>
              </button>
            )}

            {onNavigateToTools && (
              <button
                onClick={onNavigateToTools}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition flex items-center gap-1.5"
              >
                <Sliders size={14} />
                <span>Ferramentas</span>
              </button>
            )}

            {onNavigateHome && (
              <button
                onClick={onNavigateHome}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
              >
                Início
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ÁREA DE ENTRADA: UPLOAD DE PDF OU COLAGEM DE TEXTO */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>1. Envio Gratuito do Trabalho Acadêmico (PDF ou Texto)</span>
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                100% Gratuito • Estilo Plagius • Sem Login Obrigatório
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Anexe seu PDF (nativo ou escaneado via OCR), Word (.docx/.doc) ou cole capítulos para verificação gratuita em 9 bases reais, frase a frase, com filtragem automática de cabeçalhos e rodapés.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadSample}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 transition flex items-center gap-1.5 cursor-pointer"
              title="Preencher automaticamente com um exemplo realista de TCC com problemas de citação"
            >
              <Sparkles size={14} />
              <span>Carregar Exemplo de TCC</span>
            </button>

            {/* Alternância de Modo: Upload PDF vs Colar Texto */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setInputMode('upload')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                  inputMode === 'upload'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Upload size={13} />
                <span>Upload PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setInputMode('paste')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                  inputMode === 'paste'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <FileText size={13} />
                <span>Colar Texto</span>
              </button>
            </div>
          </div>
        </div>

        {/* Metadados Acadêmicos do TCC */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-50/70 dark:bg-slate-950/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              Título do TCC / Monografia
            </label>
            <input
              type="text"
              value={tccTitle}
              onChange={(e) => setTccTitle(e.target.value)}
              placeholder="Ex: A inteligência artificial na gestão..."
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              Estudante / Autor(a)
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Nome do aluno"
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              Professor(a) Orientador(a)
            </label>
            <input
              type="text"
              value={advisorName}
              onChange={(e) => setAdvisorName(e.target.value)}
              placeholder="Nome do orientador"
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
              <Lock size={10} className="text-blue-500" />
              <span>E-mail do Orientador (Acesso)</span>
            </label>
            <input
              type="email"
              value={advisorEmail}
              onChange={(e) => setAdvisorEmail(e.target.value)}
              placeholder="orientador@universidade.edu.br"
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              Curso / Departamento
            </label>
            <input
              type="text"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="Ex: Ciência da Computação"
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* MODO 1: ÁREA DE UPLOAD DE ARQUIVOS (PDF & WORD DOCX) */}
        {inputMode === 'upload' && (
          <div className="space-y-3">
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.doc,application/msword,.txt,text/plain"
              onChange={(e) => e.target.files && handleFileChange(e.target.files[0])}
              className="hidden"
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 ring-4 ring-blue-500/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-600 bg-slate-50/50 dark:bg-slate-950/40'
              }`}
            >
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="p-4 rounded-3xl bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 shadow-xs">
                  {isExtractingDocument ? (
                    <Loader2 size={32} className="animate-spin text-blue-600" />
                  ) : (
                    <Upload size={32} />
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {selectedFile
                      ? selectedFile.name
                      : 'Clique para selecionar ou arraste o arquivo do TCC (PDF, Word .DOCX ou Word Legado .DOC)'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg mx-auto">
                    Processamento seguro no cliente: <strong>PDF.js (Mozilla)</strong> com fallback de <strong>OCR Tesseract.js</strong> para escaneados, <strong>Mammoth.js</strong> para Word (.docx) e conversor OLE para <strong>.doc legado</strong>.
                  </p>
                </div>

                {/* Barra de Progresso em Tempo Real da Extração & OCR */}
                {isExtractingDocument && extractionProgress && (
                  <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900 rounded-2xl p-3.5 space-y-2 shadow-xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                        {extractionProgress.stage === 'ocr' ? (
                          <Camera size={14} className="animate-pulse text-amber-500" />
                        ) : (
                          <Loader2 size={14} className="animate-spin text-blue-500" />
                        )}
                        <span>{extractionProgress.message}</span>
                      </span>
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                        {extractionProgress.percent}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          extractionProgress.stage === 'ocr' ? 'bg-amber-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${extractionProgress.percent}%` }}
                      />
                    </div>
                  </div>
                )}

                {selectedFile && !isExtractingDocument && (
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono tabular-nums">
                    <span className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold">
                      {fileFormat === 'pdf'
                        ? 'PDF (PDF.js Mozilla)'
                        : fileFormat === 'docx'
                        ? 'Word DOCX (Mammoth.js)'
                        : fileFormat === 'doc'
                        ? 'Word Legado (.doc OLE)'
                        : 'Documento de Texto'}
                    </span>

                    {wasOcrUsed && (
                      <span className="px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-bold flex items-center gap-1">
                        <Camera size={12} />
                        <span>OCR Tesseract Ativado (até 25 págs)</span>
                      </span>
                    )}

                    <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </span>
                    {pdfPagesEstimate && (
                      <span className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {fileFormat === 'pdf' ? `${pdfPagesEstimate} páginas PDF` : `~${pdfPagesEstimate} págs`}
                      </span>
                    )}
                    {removedHeadersFootersCount > 0 && (
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {removedHeadersFootersCount} cabeçalho(s)/rodapé(s) removidos
                      </span>
                    )}
                    {wordCount > 0 && (
                      <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {wordCount} palavras
                      </span>
                    )}
                  </div>
                )}

                {/* 4.1.1.23Q.6: Aviso amigável para documentos Word Legados (.doc) */}
                {formatNotice && (
                  <div className="w-full max-w-xl text-left bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                    <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">Aviso sobre Formato Binário Legado (.doc):</strong>
                      <span>{formatNotice}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Pré-visualização do texto extraído */}
            {tccText && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <span>
                      Texto limpo extraído com{' '}
                      <strong>{fileFormat === 'docx' ? 'Mammoth.js' : fileFormat === 'pdf' ? 'PDF.js (Mozilla)' : 'Extrator'}</strong>:
                    </span>
                  </span>
                  <span>{wordCount} palavras • ~{paragraphEstimate} parágrafos prontos para a auditoria</span>
                </div>
                <textarea
                  value={tccText}
                  onChange={(e) => setTccText(e.target.value)}
                  rows={5}
                  className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none font-sans leading-relaxed text-slate-800 dark:text-slate-200"
                  placeholder="O texto limpo extraído do documento aparecerá aqui..."
                />
              </div>
            )}
          </div>
        )}

        {/* MODO 2: ÁREA DE COLAGEM DE TEXTO */}
        {inputMode === 'paste' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Corpo do Texto do TCC / Seções para Auditoria:
              </label>
              <div className="flex items-center gap-3">
                <span>{wordCount} palavras</span>
                <span>{paragraphEstimate} parágrafos detectados</span>
                {tccText && (
                  <button
                    onClick={() => {
                      setTccText('');
                      setSelectedFile(null);
                      setFileFormat(null);
                      setPdfPagesEstimate(null);
                      setPdfParagraphPages([]);
                      setRemovedHeadersFootersCount(0);
                      setPdfHiddenLayersCount(0);
                      setWasOcrUsed(false);
                      setFormatNotice(null);
                      setExcludedSourceKeys([]);
                      setSelectedSourceKey(null);
                    }}
                    className="text-rose-500 hover:underline cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>

            <textarea
              value={tccText}
              onChange={(e) => setTccText(e.target.value)}
              rows={8}
              placeholder="Cole aqui a introdução, fundamentação teórica, metodologia ou capítulos do TCC que deseja submeter à análise de similaridade e verificação das normas ABNT..."
              className="w-full p-4 text-xs md:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed font-sans"
            />
          </div>
        )}

        {/* Comparação Direta Opcional com Documento(s)-Base (Múltiplos PDFs / Artigos / URL / DOI / Rascunhos) */}
        <div className="bg-slate-50/70 dark:bg-slate-950/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <GitCompare size={14} className="text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Comparação Direta PDF-contra-PDF / Arquivos Locais / URL ou DOI (até 6 fontes)
              </span>
              {(referenceText.trim().length >= 25 || additionalReferenceDocs.length > 0) && (
                <span className="text-[10px] font-mono tabular-nums px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {additionalReferenceDocs.length > 0 ? `${additionalReferenceDocs.length} fonte(s)` : 'Texto ativo'}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowReferenceComparison(!showReferenceComparison)}
              className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{showReferenceComparison ? 'Ocultar Documentos-Base' : 'Comparar com Outros PDFs / URL'}</span>
              <ChevronDown size={13} className={`transform transition ${showReferenceComparison ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showReferenceComparison && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              {/* Extração anti-SSRF por URL pública ou DOI */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Link2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={referenceUrlInput}
                    onChange={(e) => setReferenceUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleExtractReferenceUrl();
                      }
                    }}
                    placeholder="Cole uma URL pública (SciELO, artigo Web) ou DOI (ex: 10.1590/...) para cruzar diretamente..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExtractReferenceUrl}
                  disabled={isExtractingUrl || !referenceUrlInput.trim() || additionalReferenceDocs.length >= 6}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-50"
                >
                  {isExtractingUrl ? <Loader2 size={13} className="animate-spin" /> : <Globe size={13} />}
                  <span>{isExtractingUrl ? 'Extraindo...' : 'Extrair URL / DOI'}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={referenceTitle}
                  onChange={(e) => setReferenceTitle(e.target.value)}
                  placeholder="Título opcional para texto colado abaixo (ex: Artigo de Silva 2023)"
                  className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="file"
                  multiple
                  ref={referenceFileInputRef}
                  accept=".pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.doc,application/msword,.txt,text/plain"
                  onChange={(e) => e.target.files && handleReferenceFilesChange(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => referenceFileInputRef.current?.click()}
                  disabled={isExtractingReference || additionalReferenceDocs.length >= 6}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50 whitespace-nowrap"
                >
                  {isExtractingReference ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                  <span>{isExtractingReference ? 'Extraindo...' : 'Anexar PDFs / DOCXs de Referência'}</span>
                </button>
                {(referenceText || additionalReferenceDocs.length > 0 || referenceUrls.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceText('');
                      setReferenceTitle('');
                      setAdditionalReferenceDocs([]);
                      setReferenceUrls([]);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-800 cursor-pointer shrink-0"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {additionalReferenceDocs.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {additionalReferenceDocs.map((docItem) => (
                    <div
                      key={docItem.id}
                      className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 text-xs text-slate-700 dark:text-slate-200"
                    >
                      {docItem.sourceUrl ? (
                        <Globe size={12} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                      ) : (
                        <Paperclip size={12} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                      )}
                      <span className="font-medium truncate max-w-[180px]">{docItem.title}</span>
                      <span className="text-[10px] font-mono tabular-nums text-slate-400">
                        {docItem.wordCount} pal.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAdditionalReferenceDocs((prev) => prev.filter((d) => d.id !== docItem.id));
                          if (docItem.sourceUrl) {
                            setReferenceUrls((prev) => prev.filter((u) => u !== docItem.sourceUrl));
                          }
                        }}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Remover fonte de comparação"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <textarea
                value={referenceText}
                onChange={(e) => setReferenceText(e.target.value)}
                rows={3}
                placeholder="Opcional: cole texto extra de algum artigo/rascunho anterior para cruzamento direto shingle-a-shingle..."
                className="w-full p-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
              />
            </div>
          )}
        </div>

        {/* Matriz de Colusão em Lote (Multi-PDFs locais N×N) */}
        <div className="bg-slate-50/70 dark:bg-slate-950/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Layers size={14} className="text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Matriz de Colusão em Lote (Multi-PDFs da Turma / Banca, até 10 arquivos)
              </span>
              {cohortResult && cohortResult.flaggedPairsCount > 0 && (
                <span className="text-[10px] font-mono tabular-nums px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                  {cohortResult.flaggedPairsCount} par(es) com sobreposição
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowCohortMatrix(!showCohortMatrix)}
              className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{showCohortMatrix ? 'Ocultar Matriz N×N' : 'Comparar Lote de PDFs'}</span>
              <ChevronDown size={13} className={`transform transition ${showCohortMatrix ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showCohortMatrix && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  multiple
                  ref={cohortFileInputRef}
                  accept=".pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.doc,application/msword,.txt,text/plain"
                  onChange={(e) => e.target.files && handleCohortFilesChange(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => cohortFileInputRef.current?.click()}
                  disabled={isExtractingCohort || cohortDocs.length >= 10}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {isExtractingCohort ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                  <span>{isExtractingCohort ? 'Lendo lote...' : 'Carregar PDFs / DOCXs do Lote'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleIncludeCurrentTccInCohort}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer whitespace-nowrap"
                >
                  Incluir TCC Principal
                </button>
                <button
                  type="button"
                  onClick={handleRunCohortMatrix}
                  disabled={cohortDocs.length < 2}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  Calcular Matriz ({cohortDocs.length} docs)
                </button>
                {cohortDocs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCohortDocs([]);
                      setCohortResult(null);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-800 cursor-pointer"
                  >
                    Limpar Lote
                  </button>
                )}
              </div>

              {cohortDocs.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {cohortDocs.map((cd, idx) => (
                    <div
                      key={cd.id}
                      className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <span className="font-mono text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[160px]">{cd.title}</span>
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">{cd.wordCount}p</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = cohortDocs.filter((x) => x.id !== cd.id);
                          setCohortDocs(next);
                          setCohortResult(next.length >= 2 ? compareDocumentCohort(next) : null);
                        }}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {cohortResult && (
                <div className="space-y-3">
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <table className="w-full text-[11px] font-mono tabular-nums border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                          <th className="p-2 text-left border-b border-slate-200 dark:border-slate-700">Documento</th>
                          {cohortResult.documents.map((d, idx) => (
                            <th key={d.id} className="p-2 text-center border-b border-slate-200 dark:border-slate-700" title={d.title}>
                              #{idx + 1}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {cohortResult.documents.map((rowDoc, rIdx) => (
                          <tr key={rowDoc.id} className="border-b border-slate-100 dark:border-slate-800 last:border-none">
                            <td className="p-2 font-sans font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[180px]" title={rowDoc.title}>
                              #{rIdx + 1} {rowDoc.title}
                            </td>
                            {cohortResult.documents.map((colDoc, cIdx) => {
                              if (rIdx === cIdx) {
                                return (
                                  <td key={colDoc.id} className="p-2 text-center text-slate-400 bg-slate-50 dark:bg-slate-950/60">
                                    —
                                  </td>
                                );
                              }
                              const cell = cohortResult.pairs.find(
                                (m) =>
                                  (m.docAId === rowDoc.id && m.docBId === colDoc.id) ||
                                  (m.docBId === rowDoc.id && m.docAId === colDoc.id)
                              );
                              const sim = cell?.overallPairScore ?? 0;
                              const cellCls =
                                sim >= 25
                                  ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 font-bold'
                                  : sim >= 12
                                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 font-bold'
                                  : 'text-slate-600 dark:text-slate-400';
                              return (
                                <td
                                  key={colDoc.id}
                                  className={`p-2 text-center ${cellCls}`}
                                  title={`${rowDoc.title} ↔ ${colDoc.title}: ${sim}% (Sinônimos: ${cell?.synonymParaphrasePercent ?? 0}%, Radicais: ${cell?.lexicalOverlapPercent ?? 0}%)`}
                                >
                                  {sim}%
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {(() => {
                    const flaggedPairs = cohortResult.pairs.filter((p) => p.overallPairScore >= 12);
                    if (flaggedPairs.length === 0) return null;
                    return (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 block">
                          Pares Sinalizados com Colusão ou Reciclagem Substancial:
                        </span>
                        {flaggedPairs.map((pair, pIdx) => (
                          <div
                            key={pIdx}
                            className="p-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <strong className="text-rose-900 dark:text-rose-100">
                                {pair.docATitle} ↔ {pair.docBTitle}
                              </strong>
                              {pair.sharedExcerpts[0] && (
                                <p className="text-[11px] text-rose-800/80 dark:text-rose-200/80 italic truncate">
                                  "{pair.sharedExcerpts[0]}"
                                </p>
                              )}
                            </div>
                            <span className="font-mono text-xs font-bold text-rose-700 dark:text-rose-300 whitespace-nowrap shrink-0">
                              {pair.overallPairScore}% (Sinôn.: {pair.synonymParaphrasePercent}%, Radicais: {pair.lexicalOverlapPercent}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 4.1.1.RW.5: Barra de Configurações da Extensão plagiarism-checker */}
        <div className="bg-slate-50 dark:bg-slate-950/70 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal size={14} className="text-blue-600 dark:text-blue-400" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Parâmetros Ativos da Extensão Plagiarism Checker
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-mono tabular-nums">
                Alerta: {similarityAlertThreshold}% • ABNT: {abntStrictMode ? 'Estrito' : 'Flexível'} • Paráfrase: {enableParaphraseDetection ? 'On' : 'Off'} • Estilometria: {checkStylometryAndConsistency ? 'On' : 'Off'} • Excluir Refs: {excludeReferencesFromScore ? 'On' : 'Off'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowExtensionConfig(!showExtensionConfig)}
              className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{showExtensionConfig ? 'Ocultar Parâmetros' : 'Ajustar Parâmetros'}</span>
              <ChevronDown size={13} className={`transform transition ${showExtensionConfig ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {showExtensionConfig && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 animate-in fade-in duration-200">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-slate-700 dark:text-slate-300">Limite de Alerta (Threshold)</span>
                  <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">{similarityAlertThreshold}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="40"
                  step="1"
                  value={similarityAlertThreshold}
                  onChange={(e) => updateExtensionOption('similarityAlertThreshold', parseInt(e.target.value, 10))}
                  className="w-full cursor-pointer accent-blue-600"
                />
                <span className="text-[10px] text-slate-400 block">
                  Percentual a partir do qual parágrafos recebem alerta do orientador.
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Auditoria Estrita ABNT</span>
                  <input
                    type="checkbox"
                    checked={abntStrictMode}
                    onChange={(e) => updateExtensionOption('abntStrictMode', e.target.checked)}
                    className="rounded accent-blue-600 cursor-pointer"
                  />
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Exige paginação obrigatória e recuo em citações diretas (NBR 10520).
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Detecção de Paráfrase (Radicais & k=3)</span>
                  <input
                    type="checkbox"
                    checked={enableParaphraseDetection}
                    onChange={(e) => updateExtensionOption('enableParaphraseDetection', e.target.checked)}
                    className="rounded accent-blue-600 cursor-pointer"
                  />
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Identifica reescrita em mosaico usando radicais PT/EN e n-gramas k=3.
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Autoplágio / Duplicação Interna</span>
                  <input
                    type="checkbox"
                    checked={checkSelfPlagiarism}
                    onChange={(e) => updateExtensionOption('checkSelfPlagiarism', e.target.checked)}
                    className="rounded accent-blue-600 cursor-pointer"
                  />
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Detecta blocos repetidos ou reciclados entre capítulos do próprio TCC.
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Checagem Cruzada NBR 6023</span>
                  <input
                    type="checkbox"
                    checked={checkReferencesNbr6023}
                    onChange={(e) => updateExtensionOption('checkReferencesNbr6023', e.target.checked)}
                    className="rounded accent-blue-600 cursor-pointer"
                  />
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Cruza autores citados no corpo com a lista final de Referências.
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Excluir Bibliografia do Score</span>
                  <input
                    type="checkbox"
                    checked={excludeReferencesFromScore}
                    onChange={(e) => updateExtensionOption('excludeReferencesFromScore', e.target.checked)}
                    className="rounded accent-blue-600 cursor-pointer"
                  />
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Impede que a lista de Referências e sumário inflem o percentual global.
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Estilometria & NBR 10520:2023</span>
                  <input
                    type="checkbox"
                    checked={checkStylometryAndConsistency}
                    onChange={(e) => updateExtensionOption('checkStylometryAndConsistency', e.target.checked)}
                    className="rounded accent-blue-600 cursor-pointer"
                  />
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Analisa riqueza lexical (MSTTR), rupturas de estilo e caixa de citações.
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Semântica Profunda Gemini</span>
                  <input
                    type="checkbox"
                    checked={geminiDeepSemantic}
                    onChange={(e) => updateExtensionOption('geminiDeepSemantic', e.target.checked)}
                    className="rounded accent-blue-600 cursor-pointer"
                  />
                </label>
                <span className="text-[10px] text-slate-400 block">
                  Gera pareceres pedagógicos e sugestões de reescrita ABNT via Gemini 4.
                </span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5 sm:col-span-2 lg:col-span-4">
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <ShieldOff size={12} className="text-slate-500" />
                  <span>Domínios Ignorados (Whitelist de Repositórios Próprios / Pré-Publicações)</span>
                </label>
                <input
                  type="text"
                  value={ignoredDomainsText}
                  onChange={(e) => setIgnoredDomainsText(e.target.value)}
                  placeholder="Ex: repositorio.ufsc.br, github.com, preprints.scielo.org (separados por vírgula)"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>
          )}
        </div>

        {/* Requisito 3: Aviso & Termo de Consentimento LGPD (Lei Nº 13.709/2018) */}
        <div className="p-3 bg-blue-50/70 dark:bg-blue-950/30 rounded-2xl border border-blue-200/80 dark:border-blue-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <label className="flex items-start sm:items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300 leading-snug">
            <input
              type="checkbox"
              checked={lgpdConsented}
              onChange={(e) => {
                const checked = e.target.checked;
                setLgpdConsented(checked);
                try {
                  localStorage.setItem('tcc_antiplagiarism_lgpd_consented', String(checked));
                } catch {}
              }}
              className="mt-0.5 sm:mt-0 rounded accent-blue-600 cursor-pointer"
            />
            <span>
              <strong>LGPD (Lei 13.709/2018):</strong> Autorizo o processamento do texto acadêmico por bases externas e Google Gemini para fins de auditoria de plágio e ABNT.
            </span>
          </label>

          <button
            type="button"
            onClick={() => setShowLgpdModal(true)}
            className="text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:underline shrink-0 cursor-pointer flex items-center gap-1"
          >
            <Info size={13} />
            <span>Ver Termo Legal</span>
          </button>
        </div>

        {/* Aviso inline (substitui window.alert) */}
        {uiNotice && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
              uiNotice.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                : uiNotice.type === 'warning'
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                : uiNotice.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800 text-blue-900 dark:text-blue-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {uiNotice.type === 'error' || uiNotice.type === 'warning' ? (
                <AlertCircle size={14} className="shrink-0" />
              ) : (
                <CheckCircle2 size={14} className="shrink-0" />
              )}
              <span>{uiNotice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setUiNotice(null)}
              className="text-[10px] font-bold hover:underline cursor-pointer shrink-0"
            >
              Fechar ✕
            </button>
          </div>
        )}

        {/* Feedback de salvamento no Firestore */}
        {saveFeedback && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600" />
              <span>{saveFeedback}</span>
            </span>
            <button
              onClick={() => setSaveFeedback(null)}
              className="text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer"
            >
              Fechar ✕
            </button>
          </div>
        )}

        {/* Botão de Ação: Executar Análise */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Info size={14} className="text-blue-500 shrink-0" />
            <span>Motor Determinístico (k=5, Skip-Gram, EN↔PT) + Escudo Forense + ABNT</span>
          </div>

          <button
            onClick={handleRunAnalysis}
            disabled={isAnalyzing || !tccText.trim()}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 hover:from-blue-700 hover:to-indigo-800 text-white font-bold text-xs shadow-md transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Auditoria ABNT em andamento...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={16} />
                <span>Analisar TCC & Gerar Parecer</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Requisito 1: Visualização do Histórico Salvo no Firestore (sem relatório ativo) */}
      {activeTab === 'history' && !report && renderHistoryView()}

      {/* 4.1.1.20Z.6: Visualização Direta da Suíte de Testes Unitários de Sanitização (acesso prévio sem necessidade de análise) */}
      {/* 4.1.1.20Z.6 & 4.1.1.RW.5: Visualização Direta das Suítes de Testes Unitários Automatizados */}
      {activeTab === 'tests' && !report && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono">
                SUÍTES UNITÁRIAS 4.1.1.RW.5 & 4.1.1.20Z.6
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif-heading">
                Laboratório de Validação e Testes Automatizados
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('dashboard')}
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium cursor-pointer self-start sm:self-auto"
            >
              Fechar Painel de Testes ✕
            </button>
          </div>

          {/* Seletor da Suíte Ativa */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <button
              onClick={() => setActiveTestSuiteTab('similarity')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeTestSuiteTab === 'similarity'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <TestTube2 size={13} />
              <span>Motor Determinístico de Similaridade ({similaritySuiteReport.total} Testes)</span>
            </button>

            <button
              onClick={() => setActiveTestSuiteTab('sanitization')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeTestSuiteTab === 'sanitization'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <FileCode size={13} />
              <span>Sanitizador de Texto Acadêmico ({suiteReport.total} Testes)</span>
            </button>
          </div>

          {/* Conteúdo da Suíte Selecionada */}
          {activeTestSuiteTab === 'similarity' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-indigo-950 dark:text-indigo-200 font-medium">
                    {similaritySuiteReport.total} testes unitários do motor determinístico (src/services/similarityEngine.ts): Normalização, Shingles k=5 & k=3, Winnowing w=4, Radicais (Paráfrase), Autoplágio Interno, Jaccard, Containment, isenção ABNT NBR 10520 (incl. apud e parágrafos mistos) e NBR 6023.
                  </p>
                </div>
                <button
                  onClick={handleRunSimilarityTests}
                  disabled={isRunningTests}
                  className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition flex items-center gap-1.5 disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  <RotateCcw size={13} className={isRunningTests ? 'animate-spin' : ''} />
                  <span>Reexecutar Bateria Similarity</span>
                </button>
              </div>

              {/* Métricas */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Total de Testes</span>
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">{similaritySuiteReport.total}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">Aprovados</span>
                  <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{similaritySuiteReport.passedCount}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
                  <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300 block">Falhas</span>
                  <span className="text-2xl font-bold text-rose-600 dark:text-rose-400">{similaritySuiteReport.failedCount}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                  <span className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300 block">Taxa de Sucesso</span>
                  <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    {Math.round((similaritySuiteReport.passedCount / similaritySuiteReport.total) * 100)}%
                  </span>
                </div>
              </div>

              {/* Lista dos 10 Testes */}
              <div className="space-y-3">
                {similaritySuiteReport.results.map((res, index) => (
                  <div
                    key={res.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                          {index + 1}
                        </span>
                        <h4 className="text-xs md:text-sm font-bold text-slate-900 dark:text-white">
                          {res.name}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-400">
                          {res.durationMs}ms
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                          res.passed
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                        }`}>
                          {res.passed ? '✓ Aprovado (Pass)' : '✕ Falha (Fail)'}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {res.description}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-400 block mb-1">Entrada / Parâmetros:</span>
                        <pre className="whitespace-pre-wrap text-[11px] text-slate-700 dark:text-slate-300 break-all">
                          {JSON.stringify(res.input)}
                        </pre>
                      </div>

                      <div className="p-2.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50">
                        <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 block mb-1">Resultado Determinístico:</span>
                        <pre className="whitespace-pre-wrap text-[11px] text-indigo-900 dark:text-indigo-300 break-all">
                          {JSON.stringify(res.output)}
                        </pre>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                      <span>{res.expectedExplanation}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-purple-950 dark:text-purple-200 font-medium">
                    10 testes unitários de sanitização de texto acadêmico (caracteres nulos, CRLF, hifenizações de fim de página, blocos PDF residuais, numeração e preservação ABNT).
                  </p>
                </div>
                <button
                  onClick={handleRunUnitTests}
                  disabled={isRunningTests}
                  className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white transition flex items-center gap-1.5 disabled:opacity-50 shrink-0 cursor-pointer"
                >
                  <RotateCcw size={13} className={isRunningTests ? 'animate-spin' : ''} />
                  <span>Reexecutar Bateria Sanitização</span>
                </button>
              </div>

              {/* Métricas */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Total de Testes</span>
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">{suiteReport.total}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">Aprovados</span>
                  <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{suiteReport.passedCount}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
                  <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300 block">Falhas</span>
                  <span className="text-2xl font-bold text-rose-600 dark:text-rose-400">{suiteReport.failedCount}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                  <span className="text-[10px] font-bold uppercase text-blue-700 dark:text-blue-300 block">Taxa de Sucesso</span>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {Math.round((suiteReport.passedCount / suiteReport.total) * 100)}%
                  </span>
                </div>
              </div>

              {/* Lista de Casos de Teste */}
              <div className="space-y-3">
                {suiteReport.results.map((res, index) => (
                  <div
                    key={res.id}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                          {index + 1}
                        </span>
                        <h4 className="text-xs md:text-sm font-bold text-slate-900 dark:text-white">
                          {res.name}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-400">
                          {res.durationMs}ms
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                          res.passed
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                        }`}>
                          {res.passed ? '✓ Aprovado (Pass)' : '✕ Falha (Fail)'}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {res.description}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-400 block mb-1">Entrada Bruta com Artefato:</span>
                        <pre className="whitespace-pre-wrap text-[11px] text-slate-700 dark:text-slate-300 break-all">
                          {JSON.stringify(res.input)}
                        </pre>
                      </div>

                      <div className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50">
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 block mb-1">Resultado Sanitizado Limpo:</span>
                        <pre className="whitespace-pre-wrap text-[11px] text-emerald-900 dark:text-emerald-300 break-all">
                          {JSON.stringify(res.output)}
                        </pre>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                      <span>{res.expectedExplanation}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* RELATÓRIO DETALHADO DO TCC (EXIBIDO APÓS ANÁLISE) */}
      {effectiveReport && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6 animate-in fade-in duration-300">
          {/* Cabeçalho do Relatório com Tabs */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-mono">
                  RELATÓRIO CONCLUÍDO
                </span>
                {effectiveReport.isFreeGuestMode && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-mono">
                    VERIFICAÇÃO GRATUITA ABERTA
                  </span>
                )}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md font-mono flex items-center gap-1 border ${
                  effectiveReport.isFallback || effectiveReport.usedEngine === 'heuristic_syntax'
                    ? 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                    : effectiveReport.usedEngine === 'gemini_search_grounding'
                    ? 'bg-blue-50 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800'
                    : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800'
                }`}>
                  <span>{effectiveReport.engineLabel || (effectiveReport.usedEngine === 'gemini_search_grounding' ? 'Motor: Gemini + Grounding Web' : effectiveReport.usedEngine === 'gemini_ai' ? 'Motor: Gemini' : 'Motor: Heurístico Local (Offline)')}</span>
                </span>
                <span className="text-xs text-slate-400">
                  Emitido em: {new Date(effectiveReport.analyzedAt).toLocaleString('pt-BR')}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-serif-heading">
                Parecer de Integridade: {effectiveReport.tccTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Orientando(a): <strong>{effectiveReport.studentName || 'Não informado'}</strong> • Orientador(a): <strong>{effectiveReport.advisorName || 'Não informado'}</strong>
                {effectiveReport.pdfPagesCount ? ` • ${effectiveReport.pdfPagesCount} páginas PDF` : ''}
              </p>
            </div>

            {/* Abas do Relatório */}
            <div className="flex flex-wrap items-center rounded-2xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 gap-1">
              <button
                onClick={() => setActiveTab('plagius-viewer')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'plagius-viewer'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Eye size={14} />
                <span>Visualizador PDF (Plagius)</span>
              </button>

              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Layers size={14} />
                <span>Painel Executivo</span>
              </button>

              <button
                onClick={() => setActiveTab('paragraphs')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'paragraphs'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <AlertTriangle size={14} />
                <span>Parágrafos ({effectiveReport.advisorAttentionCount + effectiveReport.abntIssuesCount})</span>
              </button>

              <button
                onClick={() => setActiveTab('grounding')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'grounding'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Globe size={14} />
                <span>Bases Web ({effectiveReport.webGroundingSourcesCount || effectiveReport.groundingWebSources?.length || 0})</span>
              </button>

              <button
                onClick={() => setActiveTab('abnt-guide')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'abnt-guide'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <BookOpen size={14} />
                <span>Normas ABNT</span>
              </button>

              <button
                onClick={() => setActiveTab('opinion')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'opinion'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Printer size={14} />
                <span>Parecer Formal</span>
              </button>

              <button
                onClick={() => setActiveTab('tests')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'tests'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <TestTube2 size={14} />
                <span>Testes ({similaritySuiteReport.total + suiteReport.total})</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('history');
                  loadHistory();
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'history'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <History size={14} />
                <span>Histórico</span>
              </button>

              {currentUser?.uid && (
                <button
                  onClick={handleManualSaveReport}
                  disabled={saveStatus === 'saving'}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition flex items-center gap-1.5 cursor-pointer ml-auto"
                  title="Salvar relatório no Firestore (acesso restrito ao autor, orientador e admins)"
                >
                  <Save size={13} className={saveStatus === 'saving' ? 'animate-spin' : ''} />
                  <span>{saveStatus === 'saving' ? 'Salvando...' : saveStatus === 'saved' ? 'Salvo ✓' : 'Salvar'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Alerta Destacado de Modo Fallback Heurístico / Offline */}
          {(effectiveReport.isFallback || effectiveReport.usedEngine === 'heuristic_syntax') && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-start gap-3 text-xs leading-relaxed">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-sm text-amber-950 dark:text-amber-100 flex items-center gap-2">
                  <span>Modo de Verificação Heurística Local Ativado (Offline)</span>
                </div>
                <p>
                  {effectiveReport.fallbackReason || 'O cruzamento com o motor de busca web externo não foi executado. O documento foi auditado pelo analisador sintático de regras ABNT local (NBR 10520 e NBR 6023).'}
                </p>
                <div className="text-[11px] font-medium text-amber-800 dark:text-amber-300 flex items-center gap-1.5 pt-0.5">
                  <Info size={13} className="shrink-0" />
                  <span>A similaridade externa é exibida como <strong>"Não verificado"</strong> pois nenhum percentual é inventado sem comparação textual real.</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 0: VISUALIZADOR CONTÍNUO DE PDF ESTILO PLAGIUS + RANKING DE FONTES ENCONTRADAS */}
          {activeTab === 'plagius-viewer' && (
            <div className="space-y-5">
              {/* Termômetro Plagius & Filtros de Sentenças */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Termômetro de Suspeita (Estilo Plagius):
                      </span>
                      {effectiveReport.overallSimilarityScore === null || effectiveReport.overallSimilarityScore === undefined ? (
                        <span className="px-2 py-0.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                          Sem índice web
                        </span>
                      ) : effectiveReport.overallSimilarityScore > 10 ? (
                        <span className="px-2 py-0.5 rounded-md border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-xs font-mono font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                          ALTA SUSPEITA (&gt; 10%) • {effectiveReport.overallSimilarityScore}%
                        </span>
                      ) : effectiveReport.overallSimilarityScore >= 3 ? (
                        <span className="px-2 py-0.5 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 text-xs font-mono font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                          ATENÇÃO / PARCIAL (3%–10%) • {effectiveReport.overallSimilarityScore}%
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          BAIXA SUSPEITA (&lt; 3%) • {effectiveReport.overallSimilarityScore}%
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Clique em qualquer frase destacada no documento para localizar a fonte correspondente ou desmarque falsos positivos no painel direito para recalcular ao vivo.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: `Todas (${plagiusSummary.totalSentences})` },
                        {
                          id: 'suspicious',
                          label: `Suspeitas (${plagiusSummary.highSentences + plagiusSummary.moderateSentences})`,
                        },
                        { id: 'abnt', label: `ABNT Isentas (${plagiusSummary.abntSentences})` },
                      ] as const
                    ).map((fOpt) => (
                      <button
                        key={fOpt.id}
                        type="button"
                        onClick={() => setPlagiusSentenceFilter(fOpt.id)}
                        className={`px-2.5 py-1 text-xs rounded-lg font-mono font-semibold border transition cursor-pointer ${
                          plagiusSentenceFilter === fOpt.id
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {fOpt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Barra de Métricas Frase a Frase */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums text-xs">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Sentenças Analisadas</span>
                    <strong className="text-base text-slate-900 dark:text-white">{plagiusSummary.totalSentences}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60">
                    <span className="text-[10px] text-rose-600 dark:text-rose-400 block">Cópia Provável (Vermelho)</span>
                    <strong className="text-base text-rose-700 dark:text-rose-300">{plagiusSummary.highSentences}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60">
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 block">Paráfrase / Atenção (Âmbar)</span>
                    <strong className="text-base text-amber-700 dark:text-amber-300">{plagiusSummary.moderateSentences}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/60">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block">Citações ABNT Isentas</span>
                    <strong className="text-base text-emerald-700 dark:text-emerald-300">{plagiusSummary.abntSentences}</strong>
                  </div>
                </div>

                {excludedSourceKeys.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
                    <span>
                      Recálculo ao vivo ativo: <strong>{excludedSourceKeys.length}</strong> fonte(s) desmarcada(s) do índice de similaridade.
                    </span>
                    <button
                      type="button"
                      onClick={() => setExcludedSourceKeys([])}
                      className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 font-semibold hover:bg-amber-100 cursor-pointer"
                    >
                      Restaurar todas as fontes
                    </button>
                  </div>
                )}
              </div>

              {/* Layout 2 Colunas Estilo Plagius: Texto Reconstruído (Esq) + Fontes Encontradas (Dir) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Coluna Esquerda: Visualização Contínua por Página do PDF */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Documento Reconstruído (Realce Sentença por Sentença)
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] font-mono">
                      <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
                        <span className="w-2.5 h-2.5 rounded-xs bg-rose-300 dark:bg-rose-800 inline-block" /> Literal
                      </span>
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                        <span className="w-2.5 h-2.5 rounded-xs bg-amber-300 dark:bg-amber-800 inline-block" /> Moderada
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                        <span className="w-2.5 h-2.5 rounded-xs bg-emerald-300 dark:bg-emerald-800 inline-block" /> Citação ABNT
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
                    {plagiusSummary.pageGroups.map((pg) => (
                      <div key={pg.pageNumber} className="p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between border-b border-dashed border-slate-200 dark:border-slate-800 pb-2 text-[11px] font-mono text-slate-400">
                          <span>— Página {pg.pageNumber} —</span>
                          <span className="tabular-nums">{pg.paragraphs.length} parágrafo(s)</span>
                        </div>

                        <div className="space-y-3.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                          {pg.paragraphs.map((p) => {
                            const hasSentences = Array.isArray(p.sentences) && p.sentences.length > 0;
                            const visibleSentences = hasSentences
                              ? p.sentences!.filter((s) => {
                                  if (plagiusSentenceFilter === 'suspicious') {
                                    return s.status === 'high' || s.status === 'moderate';
                                  }
                                  if (plagiusSentenceFilter === 'abnt') {
                                    return s.status === 'abnt_exempt';
                                  }
                                  return true;
                                })
                              : [];

                            if (
                              plagiusSentenceFilter !== 'all' &&
                              hasSentences &&
                              visibleSentences.length === 0
                            ) {
                              return null;
                            }

                            return (
                              <div key={p.id} className="flex items-start gap-2.5 group">
                                <span
                                  className="font-mono text-[10px] font-bold text-slate-400 pt-1.5 w-7 shrink-0 select-none tabular-nums"
                                  title={p.isExcludedSection ? p.excludedSectionReason : `Parágrafo ${p.paragraphNumber}`}
                                >
                                  §{p.paragraphNumber}
                                </span>

                                <div className="flex-1 min-w-0">
                                  {p.isExcludedSection ? (
                                    <p className="text-xs text-slate-400 italic">
                                      {p.excerpt}{' '}
                                      <span className="not-italic font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                                        Excluído ({p.excludedSectionReason || 'Referências/Pré-textual'})
                                      </span>
                                    </p>
                                  ) : hasSentences ? (
                                    <p>
                                      {visibleSentences.map((s) => {
                                        const isSelectedMatch =
                                          Boolean(selectedSourceKey) && s.matchedSourceKey === selectedSourceKey;
                                        const baseCls =
                                          s.status === 'high'
                                            ? 'bg-rose-100/90 dark:bg-rose-950/70 text-rose-950 dark:text-rose-100 border-b-2 border-rose-500 cursor-pointer hover:bg-rose-200/80'
                                            : s.status === 'moderate'
                                            ? 'bg-amber-100/85 dark:bg-amber-950/60 text-amber-950 dark:text-amber-100 border-b border-amber-500 cursor-pointer hover:bg-amber-200/80'
                                            : s.status === 'abnt_exempt'
                                            ? 'bg-emerald-100/80 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 border-b border-emerald-500'
                                            : '';
                                        const selectedRing = isSelectedMatch
                                          ? ' ring-2 ring-blue-500 dark:ring-blue-400 rounded-xs'
                                          : '';

                                        return (
                                          <span
                                            key={`${p.id}-s-${s.sentenceNumber}`}
                                            onClick={() => {
                                              if (s.matchedSourceKey) {
                                                setSelectedSourceKey((prev) =>
                                                  prev === s.matchedSourceKey ? null : s.matchedSourceKey!
                                                );
                                              }
                                            }}
                                            title={
                                              s.status === 'high' || s.status === 'moderate'
                                                ? `${s.matchedSourceTitle || 'Fonte externa'} • Similaridade: ${s.similarityPercent}% (Clique para destacar fonte)`
                                                : s.status === 'abnt_exempt'
                                                ? 'Citação direta regular conforme ABNT NBR 10520 (isenta de plágio)'
                                                : undefined
                                            }
                                            className={`${baseCls}${selectedRing} px-0.5 rounded-xs mr-1 inline transition`}
                                          >
                                            {s.text}
                                          </span>
                                        );
                                      })}
                                    </p>
                                  ) : (
                                    <p>{renderHighlightedExcerpt(p)}</p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Coluna Direita: Painel Sticky "Fontes Encontradas" estilo Plagius */}
                <div className="lg:col-span-4 lg:sticky lg:top-4 space-y-3">
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                          Fontes Encontradas ({rankedSources.length})
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Ordenadas por participação no documento
                        </p>
                      </div>
                      {selectedSourceKey && (
                        <button
                          type="button"
                          onClick={() => setSelectedSourceKey(null)}
                          className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Limpar destaque
                        </button>
                      )}
                    </div>

                    {rankedSources.length === 0 ? (
                      <div className="p-5 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                        Nenhuma coincidência textual pendente encontrada nas fontes comparadas.
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                        {rankedSources.map((src, sIdx) => {
                          const isSelected = selectedSourceKey === src.sourceKey;
                          const isExcluded = excludedSourceKeys.includes(src.sourceKey);
                          const safeHref = getSafeExternalUrl(src.url);

                          return (
                            <div
                              key={src.sourceKey}
                              className={`p-3 rounded-xl border transition space-y-2 ${
                                isSelected
                                  ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-500 dark:border-blue-400'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedSourceKey((prev) =>
                                      prev === src.sourceKey ? null : src.sourceKey
                                    )
                                  }
                                  className="text-left flex-1 min-w-0 cursor-pointer"
                                  title="Clique para destacar sentenças desta fonte no PDF"
                                >
                                  <div className="flex items-center gap-1.5 mb-0.5">
                                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
                                      #{sIdx + 1}
                                    </span>
                                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 truncate max-w-[150px]">
                                      {src.domain}
                                    </span>
                                  </div>
                                  <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                                    {src.title}
                                  </div>
                                </button>

                                <div className="text-right shrink-0 font-mono tabular-nums">
                                  <div className="text-sm font-bold text-rose-600 dark:text-rose-400">
                                    {src.documentSharePercent}%
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    máx {src.maxContainmentPercent}%
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                <span>
                                  {src.matchedSentencesCount} frase(s) • §{' '}
                                  {src.matchedParagraphNumbers.slice(0, 4).join(', ')}
                                  {src.matchedParagraphNumbers.length > 4 ? '...' : ''}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={isExcluded}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setExcludedSourceKeys((prev) =>
                                        checked
                                          ? [...prev, src.sourceKey]
                                          : prev.filter((k) => k !== src.sourceKey)
                                      );
                                      if (checked && selectedSourceKey === src.sourceKey) {
                                        setSelectedSourceKey(null);
                                      }
                                    }}
                                    className="rounded accent-blue-600 cursor-pointer"
                                  />
                                  <span>Ignorar fonte</span>
                                </label>

                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopySuggestion(
                                        `plagius-abnt-${sIdx}`,
                                        formatSourceAsAbntNbr6023({
                                          title: src.title,
                                          url: src.url,
                                          domain: src.domain,
                                          doi: src.doi,
                                          publishedYear: src.publishedYear,
                                          authors: src.authors,
                                        })
                                      )
                                    }
                                    className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300 cursor-pointer"
                                    title="Copiar referência ABNT NBR 6023"
                                  >
                                    {copiedId === `plagius-abnt-${sIdx}` ? '✓' : 'NBR 6023'}
                                  </button>
                                  {safeHref && (
                                    <a
                                      href={safeHref}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="p-1 rounded text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950"
                                      title="Abrir fonte original em nova guia"
                                    >
                                      <ExternalLink size={12} />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleExportReport('html')}
                        className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs hover:opacity-90 transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <FileDown size={13} />
                        <span>Exportar Relatório HTML</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comparador Interativo Lado a Lado (TCC Submetido ↔ Fonte Identificada) */}
              {comparatorData && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 overflow-hidden">
                  <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-blue-700 dark:text-blue-300 uppercase">Comparador Lado a Lado</span>
                        <span>·</span>
                        <span>{comparatorData.source.domain}</span>
                        {comparatorData.source.publishedYear && (
                          <>
                            <span>·</span>
                            <span className="tabular-nums">{comparatorData.source.publishedYear}</span>
                          </>
                        )}
                        {comparatorData.source.doi && (
                          <>
                            <span>·</span>
                            <span className="truncate max-w-[220px]">DOI: {comparatorData.source.doi}</span>
                          </>
                        )}
                        <span>·</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                          {comparatorData.source.documentSharePercent}% do doc (máx. {comparatorData.source.maxContainmentPercent}%)
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {comparatorData.source.title}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopySuggestion(
                            `comp-10520-${comparatorData.source.sourceKey}`,
                            formatSourceAsAbntNbr10520(comparatorData.source)
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                        title="Copiar chamada de citação ABNT NBR 10520"
                      >
                        {copiedId === `comp-10520-${comparatorData.source.sourceKey}`
                          ? 'NBR 10520 ✓'
                          : 'Copiar NBR 10520'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopySuggestion(
                            `comp-6023-${comparatorData.source.sourceKey}`,
                            formatSourceAsAbntNbr6023({
                              title: comparatorData.source.title,
                              url: comparatorData.source.url,
                              domain: comparatorData.source.domain,
                              doi: comparatorData.source.doi,
                              publishedYear: comparatorData.source.publishedYear,
                              authors: comparatorData.source.authors,
                            })
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedId === `comp-6023-${comparatorData.source.sourceKey}` ? 'NBR 6023 ✓' : 'NBR 6023'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopySuggestion(
                            `comp-bib-${comparatorData.source.sourceKey}`,
                            formatSourceAsBibtex({
                              title: comparatorData.source.title,
                              url: comparatorData.source.url,
                              domain: comparatorData.source.domain,
                              doi: comparatorData.source.doi,
                              publishedYear: comparatorData.source.publishedYear,
                              authors: comparatorData.source.authors,
                            })
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedId === `comp-bib-${comparatorData.source.sourceKey}` ? 'BibTeX ✓' : 'BibTeX'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const key = comparatorData.source.sourceKey;
                          setExcludedSourceKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
                          setSelectedSourceKey(null);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 text-[11px] font-semibold text-amber-800 dark:text-amber-200 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Ignorar Fonte
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedSourceKey(null)}
                        className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                        title="Fechar comparador"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>

                  {comparatorData.matchedItems.length === 0 ? (
                    <div className="p-5 text-xs text-slate-500 dark:text-slate-400">
                      Nenhuma sentença individual pendente associada exclusivamente a esta fonte. Verifique a aba de parágrafos detalhados.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {comparatorData.matchedItems.slice(0, 8).map((item, cIdx) => (
                        <div
                          key={`${item.paragraphId}-${item.sentenceNumber}-${cIdx}`}
                          className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800"
                        >
                          <div className="p-4 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                              <span className="font-bold text-slate-800 dark:text-slate-200">
                                Trecho do TCC · §{item.paragraphNumber}
                                {item.pageNumber ? ` · Pág. ${item.pageNumber}` : ''} · Sentença {item.sentenceNumber}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveTab('paragraphs');
                                  setParagraphFilter('all');
                                  setExpandedParagraphs((prev) => ({ ...prev, [item.paragraphId]: true }));
                                }}
                                className="text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer whitespace-nowrap"
                              >
                                Abrir §{item.paragraphNumber} →
                              </button>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 bg-rose-50/40 dark:bg-rose-950/20 p-3 rounded-xl border border-rose-200/70 dark:border-rose-900/40">
                              {item.sentenceText}
                            </p>
                          </div>

                          <div className="p-4 space-y-2 bg-slate-50/40 dark:bg-slate-900/30">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                              <span className="font-bold text-rose-600 dark:text-rose-400">
                                k=5: {item.similarityPercent}%
                              </span>
                              {typeof item.shingle3Percent === 'number' && item.shingle3Percent > 0 && (
                                <>
                                  <span>·</span>
                                  <span>k=3: {item.shingle3Percent}%</span>
                                </>
                              )}
                              {typeof item.skipGramPercent === 'number' && item.skipGramPercent > 0 && (
                                <>
                                  <span>·</span>
                                  <span className="text-amber-700 dark:text-amber-300">
                                    Skip-Gram: {item.skipGramPercent}%
                                  </span>
                                </>
                              )}
                              {typeof item.crossLingualPercent === 'number' && item.crossLingualPercent > 0 && (
                                <>
                                  <span>·</span>
                                  <span className="text-indigo-700 dark:text-indigo-300">
                                    EN↔PT: {item.crossLingualPercent}%
                                  </span>
                                </>
                              )}
                              {typeof item.lexicalOverlapPercent === 'number' && item.lexicalOverlapPercent > 0 && (
                                <>
                                  <span>·</span>
                                  <span>Radicais: {item.lexicalOverlapPercent}%</span>
                                </>
                              )}
                              {typeof item.synonymParaphrasePercent === 'number' && item.synonymParaphrasePercent > 0 && (
                                <>
                                  <span>·</span>
                                  <span className="text-fuchsia-700 dark:text-fuchsia-300">
                                    Sinônimos: {item.synonymParaphrasePercent}%
                                  </span>
                                </>
                              )}
                            </div>
                            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 italic bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                              "{item.matchedExcerpt || comparatorData.source.sampleExcerpts[cIdx] || comparatorData.source.sampleExcerpts[0] || 'Coincidência estrutural de paráfrase/radicais ou tradução interlingual frente ao conteúdo indexado desta fonte.'}"
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 1: PAINEL EXECUTIVO & KPIS */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Cartões de Indicadores */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* KPI 1: Taxa de Similaridade */}
                <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">Similaridade Global</span>
                    <span className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                      effectiveReport.overallSimilarityScore === null || effectiveReport.overallSimilarityScore === undefined
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        : effectiveReport.riskLevel === 'baixo'
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        : effectiveReport.riskLevel === 'moderado'
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                    }`}>
                      {effectiveReport.overallSimilarityScore === null || effectiveReport.overallSimilarityScore === undefined
                        ? 'Não verificado'
                        : `Risco ${effectiveReport.riskLevel}`}
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {effectiveReport.overallSimilarityScore !== null && effectiveReport.overallSimilarityScore !== undefined
                      ? `${effectiveReport.overallSimilarityScore}%`
                      : 'Não verificado'}
                  </div>
                  {effectiveReport.overallSimilarityScore !== null && effectiveReport.overallSimilarityScore !== undefined ? (
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          effectiveReport.overallSimilarityScore < 20
                            ? 'bg-emerald-500'
                            : effectiveReport.overallSimilarityScore < 35
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${effectiveReport.overallSimilarityScore}%` }}
                      />
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      Requer cruzamento ativo com motor web para mensuração precisa.
                    </p>
                  )}
                </div>

                {/* KPI 2: Originalidade */}
                <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">Originalidade Autoral</span>
                    <Sparkles size={14} className="text-blue-500" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                    {effectiveReport.originalityScore !== null && effectiveReport.originalityScore !== undefined
                      ? `${effectiveReport.originalityScore}%`
                      : 'Não verificado'}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {effectiveReport.originalityScore !== null && effectiveReport.originalityScore !== undefined
                      ? 'Percentual de redação genuína e raciocínio analítico próprio'
                      : 'Auditado sob regras estruturais e de formatação ABNT'}
                  </p>
                </div>

                {/* KPI 3: Atenção do Orientador */}
                <div className="p-5 rounded-3xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-2">
                  <div className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">Atenção do Orientador</span>
                    <AlertTriangle size={14} className="text-amber-600" />
                  </div>
                  <div className="text-3xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-300">
                    {effectiveReport.advisorAttentionCount}
                  </div>
                  <p className="text-[11px] text-amber-700/80 dark:text-amber-300/80">
                    Parágrafos que merecem verificação do orientador da banca
                  </p>
                </div>

                {/* KPI 4: Inconformidades ABNT */}
                <div className="p-5 rounded-3xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 space-y-2">
                  <div className="flex items-center justify-between text-xs text-indigo-800 dark:text-indigo-300">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">Inconformidades ABNT</span>
                    <BookOpen size={14} className="text-indigo-600" />
                  </div>
                  <div className="text-3xl font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-300">
                    {effectiveReport.abntIssuesCount}
                  </div>
                  <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80">
                    Erros de formatação de citações (NBR 10520 & 6023)
                  </p>
                </div>
              </div>

              {/* Síntese Diagnóstica */}
              <div className="p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-blue-900 dark:text-blue-100 font-bold text-sm">
                    <CheckCheck size={18} className="text-blue-600 dark:text-blue-400" />
                    <span>Síntese Diagnóstica para a Orientação Acadêmica</span>
                  </div>
                  {typeof effectiveReport.averageLexicalOverlapScore === 'number' && (
                    <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-slate-700 dark:text-slate-300">
                      Sobreposição Média por Radicais (Paráfrase): <strong>{effectiveReport.averageLexicalOverlapScore}%</strong>
                    </span>
                  )}
                </div>
                <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {effectiveReport.executiveSummary}
                </p>

                <div className="border-t border-blue-200/60 dark:border-blue-900/40 pt-3">
                  <strong className="text-xs text-slate-800 dark:text-slate-200 block mb-2">
                    Recomendações Práticas para a Versão Final:
                  </strong>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc list-inside">
                    {effectiveReport.generalRecommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Auditoria Cruzada NBR 10520 <-> NBR 6023 & Duplicação Interna */}
              {(effectiveReport.abntCrossReferenceAudit || (effectiveReport.selfDuplicationPairs && effectiveReport.selfDuplicationPairs.length > 0)) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {effectiveReport.abntCrossReferenceAudit && (
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <BookOpen size={14} className="text-indigo-600 dark:text-indigo-400" />
                          <span>Auditoria Cruzada NBR 10520 ↔ NBR 6023</span>
                        </h3>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          effectiveReport.abntCrossReferenceAudit.hasReferencesSection
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                        }`}>
                          {effectiveReport.abntCrossReferenceAudit.hasReferencesSection ? 'Seção Referências Detectada' : 'Sem Seção Referências'}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center font-mono text-[11px]">
                        <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <span className="text-slate-400 block text-[9px]">Direta Curta</span>
                          <strong className="text-slate-800 dark:text-slate-200">{effectiveReport.abntCrossReferenceAudit.citationBreakdown.directShort}</strong>
                        </div>
                        <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <span className="text-slate-400 block text-[9px]">Direta Longa</span>
                          <strong className="text-slate-800 dark:text-slate-200">{effectiveReport.abntCrossReferenceAudit.citationBreakdown.directLong}</strong>
                        </div>
                        <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <span className="text-slate-400 block text-[9px]">Indireta</span>
                          <strong className="text-slate-800 dark:text-slate-200">{effectiveReport.abntCrossReferenceAudit.citationBreakdown.indirect}</strong>
                        </div>
                        <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <span className="text-slate-400 block text-[9px]">Apud</span>
                          <strong className="text-slate-800 dark:text-slate-200">{effectiveReport.abntCrossReferenceAudit.citationBreakdown.apud}</strong>
                        </div>
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                        <div className="flex justify-between">
                          <span>Obras distintas citadas no texto:</span>
                          <strong className="font-mono text-slate-900 dark:text-white">{effectiveReport.abntCrossReferenceAudit.inTextCitationsCount}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Entradas em Referências (NBR 6023):</span>
                          <strong className="font-mono text-slate-900 dark:text-white">{effectiveReport.abntCrossReferenceAudit.referencesEntriesCount}</strong>
                        </div>
                        {effectiveReport.abntCrossReferenceAudit.missingInReferences.length > 0 && (
                          <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-800 dark:text-rose-200 text-[11px]">
                            <strong>Citadas no texto, ausentes nas Referências:</strong>{' '}
                            {effectiveReport.abntCrossReferenceAudit.missingInReferences.map((w) => `${w.author} (${w.year})`).join('; ')}
                          </div>
                        )}
                        {effectiveReport.abntCrossReferenceAudit.uncitedReferences.length > 0 && (
                          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-200 text-[11px]">
                            <strong>Referências não citadas no corpo ({effectiveReport.abntCrossReferenceAudit.uncitedReferences.length}):</strong>{' '}
                            {effectiveReport.abntCrossReferenceAudit.uncitedReferences.slice(0, 3).map((e) => e.slice(0, 60)).join(' | ')}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {effectiveReport.selfDuplicationPairs && (
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Layers size={14} className="text-amber-600 dark:text-amber-400" />
                          <span>Integridade Interna & Autoplágio</span>
                        </h3>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                          effectiveReport.selfDuplicationPairs.length === 0
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                        }`}>
                          {effectiveReport.selfDuplicationPairs.length === 0
                            ? 'Sem repetições internas'
                            : `${effectiveReport.selfDuplicationPairs.length} par(es) duplicado(s)`}
                        </span>
                      </div>

                      {effectiveReport.selfDuplicationPairs.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          Nenhuma duplicação ou reciclagem substancial foi identificada entre os parágrafos do próprio documento submetido.
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {effectiveReport.selfDuplicationPairs.map((pair, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs flex items-center justify-between font-mono tabular-nums text-amber-900 dark:text-amber-200"
                            >
                              <span>Parágrafos § {pair.paragraphA} ↔ § {pair.paragraphB}</span>
                              <strong>{pair.similarityPercent}% similar</strong>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Comparação Direta Documento-Base (quando anexado) */}
              {effectiveReport.referenceComparisonSummary && (
                <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-100 flex items-center gap-1.5">
                      <GitCompare size={15} className="text-indigo-600 dark:text-indigo-400" />
                      <span>Comparação Direta: {effectiveReport.referenceComparisonSummary.referenceTitle}</span>
                    </h3>
                    <span className="text-[11px] font-mono tabular-nums text-indigo-700 dark:text-indigo-300">
                      {effectiveReport.referenceComparisonSummary.referenceWordCount} palavras no documento-base
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 font-mono tabular-nums text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Parágrafos Coincidentes</span>
                      <strong className="text-lg text-slate-900 dark:text-white">{effectiveReport.referenceComparisonSummary.matchedParagraphsCount}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Máx. Contenção</span>
                      <strong className="text-lg text-amber-600 dark:text-amber-400">{effectiveReport.referenceComparisonSummary.maxContainmentPercent}%</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Média nos Trechos</span>
                      <strong className="text-lg text-indigo-600 dark:text-indigo-400">{effectiveReport.referenceComparisonSummary.avgContainmentPercent}%</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Escudo Forense & Integridade Documental Anti-Evasão */}
              {effectiveReport.forensicIntegrity && (
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <ShieldCheck size={15} className="text-blue-600 dark:text-blue-400" />
                      <span>Escudo Forense & Integridade Anti-Evasão</span>
                    </h3>
                    <div className="flex items-center gap-2 font-mono tabular-nums text-xs">
                      <strong className="text-slate-900 dark:text-white">
                        {effectiveReport.forensicIntegrity.integrityScore}/100
                      </strong>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span
                        className={`font-bold ${
                          effectiveReport.forensicIntegrity.status === 'limpo'
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : effectiveReport.forensicIntegrity.status === 'suspeita_evasao'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {effectiveReport.forensicIntegrity.status === 'limpo'
                          ? 'Integridade Limpa'
                          : effectiveReport.forensicIntegrity.status === 'suspeita_evasao'
                          ? 'Suspeita de Evasão'
                          : 'Manipulação Detectada'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-mono tabular-nums text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Caracteres Zero-Width</span>
                      <strong className="text-lg text-slate-900 dark:text-white">
                        {effectiveReport.forensicIntegrity.zeroWidthCount}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Homóglifos (Cirílico/Grego)</span>
                      <strong className="text-lg text-slate-900 dark:text-white">
                        {effectiveReport.forensicIntegrity.homoglyphCount}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Overrides Bidi / Ocultos</span>
                      <strong className="text-lg text-slate-900 dark:text-white">
                        {effectiveReport.forensicIntegrity.bidiOverrideCount}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Datas / Páginas Anômalas</span>
                      <strong className="text-lg text-slate-900 dark:text-white">
                        {effectiveReport.forensicIntegrity.anomalousCitationCount}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Camadas Ocultas PDF</span>
                      <strong className="text-lg text-slate-900 dark:text-white">
                        {effectiveReport.forensicIntegrity.pdfHiddenLayersCount ?? 0}
                      </strong>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {effectiveReport.forensicIntegrity.summary}
                  </p>

                  {effectiveReport.forensicIntegrity.affectedParagraphs.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {effectiveReport.forensicIntegrity.affectedParagraphs.map((ap, fIdx) => (
                        <button
                          key={`${ap.paragraphNumber}-${fIdx}`}
                          type="button"
                          onClick={() => {
                            const matchPara = effectiveReport.paragraphs.find((p) => p.paragraphNumber === ap.paragraphNumber);
                            setActiveTab('paragraphs');
                            setParagraphFilter('all');
                            if (matchPara) {
                              setExpandedParagraphs((prev) => ({ ...prev, [matchPara.id]: true }));
                            }
                          }}
                          className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 text-[11px] font-mono text-rose-800 dark:text-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        >
                          §{ap.paragraphNumber}: {ap.reasons.join(' · ')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Estilometria & Consistência ABNT NBR 10520:2023 */}
              {(effectiveReport.stylometry || effectiveReport.abntCaseConsistency) && (
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <BarChart3 size={15} className="text-blue-600 dark:text-blue-400" />
                      <span>Perfil Estilométrico & Consistência ABNT NBR 10520:2023</span>
                    </h3>
                    {effectiveReport.abntCaseConsistency && (
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                        effectiveReport.abntCaseConsistency.isConsistent
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      }`}>
                        {effectiveReport.abntCaseConsistency.isConsistent
                          ? 'Caixa de citações uniforme'
                          : 'Mistura CAIXA ALTA / Caixa Baixa'}
                      </span>
                    )}
                  </div>

                  {effectiveReport.stylometry && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums text-xs">
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Riqueza Lexical (MSTTR)</span>
                        <strong className="text-lg text-slate-900 dark:text-white">{effectiveReport.stylometry.vocabularyRichnessTtrPercent}%</strong>
                      </div>
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Vocabulário Único (Hápax)</span>
                        <strong className="text-lg text-slate-900 dark:text-white">{effectiveReport.stylometry.hapaxLegomenaPercent}%</strong>
                      </div>
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Média Palavras / Frase</span>
                        <strong className="text-lg text-slate-900 dark:text-white">{effectiveReport.stylometry.avgSentenceWords}</strong>
                      </div>
                      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Burstiness Frasal (σ)</span>
                        <strong className="text-lg text-slate-900 dark:text-white">{effectiveReport.stylometry.sentenceBurstinessStdDev}</strong>
                      </div>
                    </div>
                  )}

                  {effectiveReport.abntCaseConsistency && (
                    <div className={`p-3 rounded-xl border text-xs ${
                      effectiveReport.abntCaseConsistency.isConsistent
                        ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200'
                    }`}>
                      <p>{effectiveReport.abntCaseConsistency.note}</p>
                      {effectiveReport.abntCaseConsistency.inconsistentExamples.length > 0 && (
                        <p className="mt-1 font-mono text-[11px]">
                          Exemplos divergentes: {effectiveReport.abntCaseConsistency.inconsistentExamples.join(' • ')}
                        </p>
                      )}
                    </div>
                  )}

                  {effectiveReport.stylometry && effectiveReport.stylometry.stylisticShiftParagraphs.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Rupturas Estilísticas Detectadas (Candidatos a Revisão de Autoria):
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {effectiveReport.stylometry.stylisticShiftParagraphs.map((s) => (
                          <button
                            key={s.paragraphNumber}
                            type="button"
                            onClick={() => {
                              const matchPara = effectiveReport.paragraphs.find((p) => p.paragraphNumber === s.paragraphNumber);
                              setActiveTab('paragraphs');
                              setParagraphFilter('all');
                              if (matchPara) {
                                setExpandedParagraphs((prev) => ({ ...prev, [matchPara.id]: true }));
                              }
                            }}
                            className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 text-[11px] font-mono text-amber-900 dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                            title={s.reason}
                          >
                            § {s.paragraphNumber}: {s.reason}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Atalho e Exportação */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleExportReport('html')}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileDown size={14} />
                    <span>Exportar HTML</span>
                  </button>
                  <button
                    onClick={() => handleExportReport('json')}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileCode size={14} />
                    <span>Exportar JSON</span>
                  </button>
                  <button
                    onClick={() => handleExportReport('markdown')}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy size={14} />
                    <span>Copiar Markdown</span>
                  </button>
                </div>

                <button
                  onClick={() => setActiveTab('paragraphs')}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition flex items-center gap-2 cursor-pointer"
                >
                  <span>Inspecionar Parágrafos Destacados</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PARÁGRAFOS DETALHADOS COM ATENÇÃO DO ORIENTADOR E SUGESTÕES ABNT */}
          {activeTab === 'paragraphs' && (
            <div className="space-y-4">
              {/* Filtro, Busca, Ordenação e Exportação CSV de Parágrafos */}
              <div className="bg-slate-50 dark:bg-slate-950/50 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
                    <Filter size={14} />
                    <span>Filtrar parágrafos por status:</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() => setParagraphFilter('all')}
                      className={`px-2.5 py-1 text-xs rounded-lg font-medium transition cursor-pointer ${
                        paragraphFilter === 'all'
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      Todos ({effectiveReport.paragraphs.length})
                    </button>

                    <button
                      onClick={() => setParagraphFilter('advisor')}
                      className={`px-2.5 py-1 text-xs rounded-lg font-medium transition flex items-center gap-1 cursor-pointer ${
                        paragraphFilter === 'advisor'
                          ? 'bg-amber-600 text-white'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      <span>Atenção Orientador ({effectiveReport.advisorAttentionCount})</span>
                    </button>

                    <button
                      onClick={() => setParagraphFilter('abnt')}
                      className={`px-2.5 py-1 text-xs rounded-lg font-medium transition flex items-center gap-1 cursor-pointer ${
                        paragraphFilter === 'abnt'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                      }`}
                    >
                      <span>Inconformidades ABNT ({effectiveReport.abntIssuesCount})</span>
                    </button>

                    <button
                      onClick={() => setParagraphFilter('critical')}
                      className={`px-2.5 py-1 text-xs rounded-lg font-medium transition flex items-center gap-1 cursor-pointer ${
                        paragraphFilter === 'critical'
                          ? 'bg-rose-600 text-white'
                          : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                      }`}
                    >
                      <span>Cópia Suspeita</span>
                    </button>

                    <button
                      onClick={() => setParagraphFilter('regular')}
                      className={`px-2.5 py-1 text-xs rounded-lg font-medium transition flex items-center gap-1 cursor-pointer ${
                        paragraphFilter === 'regular'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      }`}
                    >
                      <span>Conforme</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="relative flex-1">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={paragraphSearch}
                      onChange={(e) => setParagraphSearch(e.target.value)}
                      placeholder="Buscar por trecho, fonte, número (§) ou regra ABNT..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1">
                      <ArrowUpDown size={13} className="text-slate-400" />
                      <select
                        value={paragraphSort}
                        onChange={(e) => setParagraphSort(e.target.value as 'order' | 'risk')}
                        className="text-xs bg-transparent text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                      >
                        <option value="order">Ordem do Documento (§)</option>
                        <option value="risk">Maior Risco Primeiro</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportParagraphsCsv}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <FileDown size={13} />
                      <span>Exportar CSV</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Lista dos Parágrafos */}
              <div className="space-y-4">
                {filteredParagraphs.map((p) => {
                  const isExpanded = !!expandedParagraphs[p.id];
                  const isAlert = p.status !== 'regular';

                  return (
                    <div
                      key={p.id}
                      className={`rounded-2xl border transition overflow-hidden ${
                        p.status === 'risco_plagio_critico'
                          ? 'border-rose-300 dark:border-rose-800 bg-rose-50/20 dark:bg-rose-950/10'
                          : p.status === 'atencao_orientador'
                          ? 'border-amber-300 dark:border-amber-800 bg-amber-50/20 dark:bg-amber-950/10'
                          : p.status === 'inconformidade_abnt'
                          ? 'border-indigo-300 dark:border-indigo-800 bg-indigo-50/20 dark:bg-indigo-950/10'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60'
                      }`}
                    >
                      {/* Topo do Parágrafo */}
                      <div
                        onClick={() => toggleExpand(p.id)}
                        className="p-4 flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            § {p.paragraphNumber}
                          </span>

                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                            p.status === 'risco_plagio_critico'
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                              : p.status === 'atencao_orientador'
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                              : p.status === 'inconformidade_abnt'
                              ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                              : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          }`}>
                            {p.status === 'risco_plagio_critico'
                              ? 'Risco Crítico de Plágio'
                              : p.status === 'atencao_orientador'
                              ? 'Atenção do Orientador'
                              : p.status === 'inconformidade_abnt'
                              ? 'Inconformidade ABNT'
                              : 'Redação Conforme'}
                          </span>

                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                            {p.description}
                          </span>

                          {p.isLegitimateCitation && (
                            <span className="hidden md:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 items-center gap-1 shrink-0">
                              <CheckCircle2 size={11} /> Citação NBR 10520 (Isenta de Plágio)
                            </span>
                          )}

                          {p.isExcludedSection && (
                            <span className="hidden md:inline-flex text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
                              Referência / Pré-textual (Excluído do Score)
                            </span>
                          )}

                          {p.stylometryAnomaly && (
                            <span className="hidden md:inline-flex text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 shrink-0">
                              Desvio Estilístico
                            </span>
                          )}

                          {p.reviewStatus === 'resolved' && (
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                              ✓ Resolvido
                            </span>
                          )}
                          {p.reviewStatus === 'dismissed' && (
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 shrink-0">
                              Dispensado
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          {p.selfDuplicationMatch && (
                            <span
                              className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200"
                              title={`Sobreposição interna com o parágrafo § ${p.selfDuplicationMatch.otherParagraphNumber}`}
                            >
                              Autoplágio §{p.selfDuplicationMatch.otherParagraphNumber}: {p.selfDuplicationMatch.similarityPercent}%
                            </span>
                          )}
                          {typeof p.lexicalOverlapPercent === 'number' && p.lexicalOverlapPercent > 0 && (
                            <span
                              className="text-[11px] font-mono tabular-nums font-semibold text-purple-700 dark:text-purple-300"
                              title="Sobreposição de radicais sem stopwords (indicador de paráfrase)"
                            >
                              Radicais: {p.lexicalOverlapPercent}%
                            </span>
                          )}
                          {typeof p.synonymParaphrasePercent === 'number' && p.synonymParaphrasePercent > 0 && (
                            <span
                              className="text-[11px] font-mono tabular-nums font-semibold text-fuchsia-700 dark:text-fuchsia-300"
                              title="Sobreposição semântica via normalização de sinônimos (paráfrase inteligente)"
                            >
                              Sinônimos: {p.synonymParaphrasePercent}%
                            </span>
                          )}
                          {typeof p.skipGramPercent === 'number' && p.skipGramPercent > 0 && (
                            <span
                              className="text-[11px] font-mono tabular-nums font-semibold text-amber-700 dark:text-amber-300"
                              title="Similaridade estrutural Skip-Gram (detecta palavras intercaladas em paráfrase)"
                            >
                              Skip-Gram: {p.skipGramPercent}%
                            </span>
                          )}
                          {typeof p.crossLingualPercent === 'number' && p.crossLingualPercent > 0 && (
                            <span
                              className="text-[11px] font-mono tabular-nums font-semibold text-indigo-700 dark:text-indigo-300"
                              title="Correspondência semântica interlingual EN↔PT"
                            >
                              EN↔PT: {p.crossLingualPercent}%
                            </span>
                          )}
                          {p.containmentPercent !== null && p.containmentPercent !== undefined ? (
                            <span className="text-xs font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400" title="Contenção real de shingles (k=5)">
                              Contenção: {p.containmentPercent}%
                            </span>
                          ) : p.similarityPercentage !== null && p.similarityPercentage !== undefined ? (
                            <span className="text-xs font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
                              ~{p.similarityPercentage}% similar
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                              Similaridade: não verificado
                            </span>
                          )}
                          <span className="text-xs font-mono tabular-nums text-slate-400">
                            {p.wordCount} palavras
                          </span>
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                      </div>

                      {/* Corpo do Parágrafo Detalhado */}
                      {isExpanded && (
                        <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
                          {/* Alerta Estilométrico do Parágrafo */}
                          {p.stylometryAnomaly && p.stylometryNote && (
                            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                              <BarChart3 size={14} className="text-amber-600 shrink-0" />
                              <span><strong>Estilometria:</strong> {p.stylometryNote}</span>
                            </div>
                          )}

                          {/* Destaque para Citação Legítima */}
                          {p.isLegitimateCitation && (
                            <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1">
                              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-100">
                                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                                <span>Citação Direta Formal Identificada (NBR 10520) — Isenta de Atribuição de Plágio</span>
                              </div>
                              <p className="text-xs text-emerald-800/90 dark:text-emerald-300 leading-relaxed">
                                Texto apresentado entre aspas acompanhado de autoria expressa ({p.citationDetails?.author || 'Autor identificado'}), ano ({p.citationDetails?.year || 'Ano'}) e paginação (p. {p.citationDetails?.page || 'página'}). A contenção é fixada em 0% conforme as normas acadêmicas.
                              </p>
                            </div>
                          )}

                          {/* Texto Original com Realce Inline de Trechos Coincidentes & Citações */}
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Texto do Parágrafo Submetido (Realce Inline):
                              </span>
                              <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums text-slate-500">
                                {typeof p.shingle3Percent === 'number' && p.shingle3Percent > 0 && (
                                  <span>Shingles k=3: {p.shingle3Percent}%</span>
                                )}
                                {typeof p.skipGramPercent === 'number' && p.skipGramPercent > 0 && (
                                  <span className="text-amber-600 dark:text-amber-400">Skip-Gram: {p.skipGramPercent}%</span>
                                )}
                                {typeof p.crossLingualPercent === 'number' && p.crossLingualPercent > 0 && (
                                  <span className="text-indigo-600 dark:text-indigo-400">EN↔PT: {p.crossLingualPercent}%</span>
                                )}
                                {p.citationType && p.citationType !== 'none' && (
                                  <span className="text-emerald-600 dark:text-emerald-400">
                                    Tipo: {p.citationType}
                                  </span>
                                )}
                              </div>
                            </div>
                            <blockquote className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs md:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
                              {renderHighlightedExcerpt(p)}
                            </blockquote>
                          </div>

                          {/* Frases Características Extraídas (Busca Exata entre Aspas) */}
                          {p.characteristicPhrases && p.characteristicPhrases.length > 0 && (
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                Frases Características Extraídas (Pesquisa Exata entre Aspas no Servidor):
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {p.characteristicPhrases.map((phrase, phIdx) => (
                                  <span key={phIdx} className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-300">
                                    "{phrase}"
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Trechos Coincidentes Determinísticos (Shingles k=5) */}
                          {p.matchingExcerpts && p.matchingExcerpts.length > 0 && (
                            <div className="p-3.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 space-y-2">
                              <div className="text-xs font-bold text-rose-900 dark:text-rose-200 flex items-center justify-between">
                                <span className="flex items-center gap-1.5">
                                  <AlertTriangle size={14} className="text-rose-600" />
                                  <span>Trechos Coincidentes Detectados pelo Motor Determinístico (Shingles k=5):</span>
                                </span>
                                <span className="text-[10px] font-mono text-rose-700 dark:text-rose-300">
                                  {p.matchingExcerpts.length} passagem(ns)
                                </span>
                              </div>
                              <div className="space-y-2">
                                {p.matchingExcerpts.map((me, meIdx) => (
                                  <div key={meIdx} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 text-xs space-y-1">
                                    <blockquote className="text-slate-800 dark:text-slate-200 italic">
                                      "{me.matchedText}"
                                    </blockquote>
                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 font-mono">
                                      <span>Fonte: <strong className="text-slate-700 dark:text-slate-300">{me.sourceName}</strong> ({me.shingleCount || 1} shingles coincidentes)</span>
                                      {getSafeExternalUrl(me.sourceUrl) && (
                                        <a href={getSafeExternalUrl(me.sourceUrl)!} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                                          Ver fonte <ExternalLink size={10} />
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Seção de Apontamentos do Orientador (Requisito 4.1.1.8P.5) */}
                          {isAlert && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {/* Apontamento do Orientador */}
                              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-1.5">
                                <div className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                                  <AlertTriangle size={14} className="text-amber-600 shrink-0" />
                                  <span>Apontamento para o Orientador:</span>
                                </div>
                                <p className="text-xs text-amber-900/90 dark:text-amber-300 leading-relaxed">
                                  {p.advisorNote}
                                </p>
                              </div>

                              {/* Norma ABNT Violada */}
                              <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 space-y-1.5">
                                <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                                  <BookOpen size={14} className="text-indigo-600 shrink-0" />
                                  <span>Regra ABNT Aplicável:</span>
                                </div>
                                <p className="text-xs text-indigo-900/90 dark:text-indigo-300 leading-relaxed">
                                  {p.abntRule}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Sugestão de Correção ABNT (Requisito 4.1.1.8P.5) */}
                          {isAlert && (
                            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-xs font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                                  <Sparkles size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />
                                  <span>Sugestão de Correção nas Normas ABNT:</span>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => handleApplyCorrection(p)}
                                    disabled={appliedCorrectionIds[p.id]}
                                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1 cursor-pointer ${
                                      appliedCorrectionIds[p.id]
                                        ? 'bg-emerald-600 text-white cursor-default'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                                    title="Substituir o parágrafo original pela sugestão no editor do TCC"
                                  >
                                    <CheckCheck size={12} />
                                    <span>{appliedCorrectionIds[p.id] ? 'Aplicada no Texto ✓' : 'Aplicar Correção ao TCC'}</span>
                                  </button>

                                  <button
                                    onClick={() => handleCopySuggestion(p.id, p.suggestedCorrection)}
                                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition flex items-center gap-1 cursor-pointer"
                                    title="Copiar sugestão formatada para a área de transferência"
                                  >
                                    {copiedId === p.id ? (
                                      <>
                                        <Check size={12} />
                                        <span>Copiado!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy size={12} />
                                        <span>Copiar Sugestão</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>

                              <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-blue-200 dark:border-blue-900 text-xs text-slate-800 dark:text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
                                {p.suggestedCorrection}
                              </div>
                            </div>
                          )}

                          {/* Revisão Interativa do Orientador (Status & Parecer Persistente) */}
                          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                <MessageSquare size={13} className="text-blue-600 dark:text-blue-400" />
                                <span>Fluxo de Revisão do Orientador</span>
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {(
                                  [
                                    { key: 'pending', label: 'Pendente' },
                                    { key: 'resolved', label: 'Resolvido' },
                                    { key: 'dismissed', label: 'Dispensado' },
                                  ] as const
                                ).map((opt) => {
                                  const active = (p.reviewStatus || 'pending') === opt.key;
                                  return (
                                    <button
                                      key={opt.key}
                                      type="button"
                                      disabled={savingReviewId === p.id}
                                      onClick={() => handleUpdateParagraphReview(p.id, opt.key)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                                        active
                                          ? opt.key === 'resolved'
                                            ? 'bg-emerald-600 border-emerald-600 text-white'
                                            : opt.key === 'dismissed'
                                            ? 'bg-slate-700 border-slate-700 text-white'
                                            : 'bg-amber-600 border-amber-600 text-white'
                                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                value={
                                  reviewDraftComments[p.id] !== undefined
                                    ? reviewDraftComments[p.id]
                                    : p.advisorComment || ''
                                }
                                onChange={(e) =>
                                  setReviewDraftComments((prev) => ({
                                    ...prev,
                                    [p.id]: e.target.value,
                                  }))
                                }
                                placeholder="Registrar comentário ou despacho do orientador para este parágrafo..."
                                className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                              <button
                                type="button"
                                disabled={savingReviewId === p.id}
                                onClick={() =>
                                  handleUpdateParagraphReview(
                                    p.id,
                                    p.reviewStatus || 'pending',
                                    reviewDraftComments[p.id] !== undefined
                                      ? reviewDraftComments[p.id]
                                      : p.advisorComment || ''
                                  )
                                }
                                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                              >
                                {savingReviewId === p.id ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <Save size={12} />
                                )}
                                <span>Salvar Despacho</span>
                              </button>
                            </div>
                          </div>

                          {/* 4.1.1.2HL.6: Fontes Externas Identificadas (Cruzamento Web / Grounding) */}
                          {p.matchedSources && p.matchedSources.length > 0 && (
                            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                                <span className="flex items-center gap-1.5">
                                  <Globe size={14} className="text-blue-500" />
                                  <span>Fontes Externas Identificadas (Cruzamento Web & Acadêmico):</span>
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {p.matchedSources.length} fonte(s) similar(es)
                                </span>
                              </div>
                              <div className="space-y-1.5">
                                {p.matchedSources.map((ms, idx) => (
                                  <div
                                    key={idx}
                                    className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                                  >
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100 truncate">
                                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold uppercase shrink-0">
                                          {ms.domain || 'Web'}
                                        </span>
                                        <span className="truncate">{ms.title}</span>
                                      </div>
                                      {(ms.authors?.length || ms.publishedYear || ms.doi) && (
                                        <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">
                                          {ms.authors && ms.authors.length > 0 ? ms.authors.slice(0, 2).join('; ') : ''}
                                          {ms.publishedYear ? ` (${ms.publishedYear})` : ''}
                                          {ms.doi ? ` • DOI: ${ms.doi}` : ''}
                                        </p>
                                      )}
                                      {ms.snippet && (
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 italic line-clamp-1 mt-0.5">
                                          "{ms.snippet}"
                                        </p>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                      {ms.similarity !== undefined && ms.similarity !== null && (
                                        <span className="text-[11px] font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400 mr-1">
                                          ~{ms.similarity}% similar
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCopySuggestion(
                                            `abnt-${p.id}-${idx}`,
                                            formatSourceAsAbntNbr6023(ms)
                                          )
                                        }
                                        className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                                        title="Copiar referência formatada segundo ABNT NBR 6023"
                                      >
                                        {copiedId === `abnt-${p.id}-${idx}` ? 'NBR 6023 ✓' : 'NBR 6023'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCopySuggestion(
                                            `bib-${p.id}-${idx}`,
                                            formatSourceAsBibtex(ms)
                                          )
                                        }
                                        className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                                        title="Copiar entrada BibTeX"
                                      >
                                        {copiedId === `bib-${p.id}-${idx}` ? 'BibTeX ✓' : 'BibTeX'}
                                      </button>
                                      {getSafeExternalUrl(ms.url) && (
                                        <a
                                          href={getSafeExternalUrl(ms.url)!}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="p-1 rounded-md text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition flex items-center gap-1 text-[11px] font-medium"
                                          title="Abrir publicação externa"
                                        >
                                          <span>Acessar</span>
                                          <ExternalLink size={12} />
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: GUIA RÁPIDO DE NORMAS ABNT */}
          {activeTab === 'abnt-guide' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                  <BookOpen size={18} className="text-blue-600 dark:text-blue-400" />
                  <span>Manual Prático de Citações ABNT NBR 10520 & NBR 6023</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Resumo das principais normas exigidas pelas bancas avaliadoras de TCC no Brasil:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Citação Direta Curta */}
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                  <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    1. Citação Direta Curta (Até 3 linhas)
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Deve ser incorporada ao texto contínuo, entre aspas duplas, com indicação obrigatória do autor, ano e página.
                  </p>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    Segundo Silva (2020, p. 45), "a tecnologia transforma o acesso..."
                    <br />
                    OU
                    <br />
                    "A tecnologia transforma o acesso..." (SILVA, 2020, p. 45).
                  </div>
                </div>

                {/* 2. Citação Direta Longa */}
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                  <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    2. Citação Direta Longa (Mais de 3 linhas)
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Deve figurar em bloco isolado, com recuo de 4 cm da margem esquerda, tamanho de fonte 10, espaçamento simples e <strong>SEM aspas</strong>.
                  </p>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-[11px] text-slate-700 dark:text-slate-300 pl-6 border-l-4 border-blue-500">
                    O desenvolvimento contínuo de sistemas de informação demanda padronização documental... (SANTOS, 2021, p. 112).
                  </div>
                </div>

                {/* 3. Citação Indireta / Paráfrase */}
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                  <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    3. Citação Indireta (Paráfrase de Ideias)
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    O estudante expressa a ideia com as próprias palavras. A indicação de página é opcional, mas a citação do autor e ano é obrigatória.
                  </p>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    Para Vasconcelos (2019), os modelos de aprendizado profundo revolucionaram o processamento de linguagem natural.
                  </div>
                </div>

                {/* 4. Citação de Citação (Apud) */}
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
                  <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                    4. Citação de Citação (Apud = "citado por")
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Usada apenas quando a obra original não foi encontrada. Cita-se o autor original seguido de "apud" e a obra consultada.
                  </p>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    Segundo Turing (1950 apud VASCONCELOS, 2022, p. 30), o teste de inteligência...
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PARECER FORMAL DE ORIENTAÇÃO (IMPRIMÍVEL) */}
          {activeTab === 'opinion' && (
            <div className="space-y-4">
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 space-y-6 shadow-sm print:p-0 print:border-none">
                {/* Cabeçalho do Parecer */}
                <div className="border-b-2 border-slate-800 pb-4 text-center space-y-1">
                  <div className="text-[10px] uppercase font-bold tracking-widest text-slate-500">
                    WikiWorldWeb Repositório Acadêmico & Governança de TCC
                  </div>
                  <h3 className="text-lg md:text-xl font-bold font-serif-heading">
                    PARECER DE AUDITORIA DE INTEGRIDADE & CONFORMIDADE ABNT
                  </h3>
                  <p className="text-xs text-slate-500">
                    Relatório emitido pelo Módulo Antiplágio 4.1.1.8P.5
                  </p>
                </div>

                {/* Dados da Monografia */}
                <div className="grid grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Título da Obra:</span>
                    <strong>{effectiveReport.tccTitle}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Curso / Área:</span>
                    <strong>{effectiveReport.course || 'Graduação'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Orientando(a):</span>
                    <strong>{effectiveReport.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Orientador(a):</span>
                    <strong>{effectiveReport.advisorName}</strong>
                  </div>
                </div>

                {/* Resumo Quantitativo */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono tabular-nums">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Similaridade:</span>
                    <strong>
                      {effectiveReport.overallSimilarityScore !== null && effectiveReport.overallSimilarityScore !== undefined
                        ? `${effectiveReport.overallSimilarityScore}%`
                        : 'Não verificado'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Originalidade:</span>
                    <strong>
                      {effectiveReport.originalityScore !== null && effectiveReport.originalityScore !== undefined
                        ? `${effectiveReport.originalityScore}%`
                        : 'Não verificado'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Alertas Orientador:</span>
                    <strong>{effectiveReport.advisorAttentionCount}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Falhas ABNT:</span>
                    <strong>{effectiveReport.abntIssuesCount}</strong>
                  </div>
                </div>

                {/* Deliberação Acadêmica */}
                <div className="space-y-2 text-xs leading-relaxed">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Conclusão do Parecer:
                  </h4>
                  <p>
                    {effectiveReport.executiveSummary}
                  </p>
                  <p>
                    Recomenda-se ao estudante proceder com os ajustes listados na aba de parágrafos destacados antes da submissão final à banca examinadora, garantindo a integridade dos dados e a rigorosa observância das normas ABNT NBR 10520.
                  </p>
                </div>

                {/* Assinatura */}
                <div className="pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-8 text-center text-xs text-slate-500">
                  <div>
                    <div className="border-b border-slate-300 dark:border-slate-700 w-48 mx-auto mb-1" />
                    <span>{effectiveReport.advisorName}</span>
                    <span className="block text-[10px]">Orientador(a)</span>
                  </div>
                  <div>
                    <div className="border-b border-slate-300 dark:border-slate-700 w-48 mx-auto mb-1" />
                    <span>Comitê de Integridade WikiWorldWeb</span>
                    <span className="block text-[10px]">Validador ABNT</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  onClick={() => handleExportReport('html')}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown size={14} />
                  <span>Baixar HTML</span>
                </button>
                <button
                  onClick={() => handleExportReport('json')}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <FileCode size={14} />
                  <span>Baixar JSON</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer size={14} />
                  <span>Imprimir Parecer Oficial</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: BASES WEB & CRUZAMENTO DE FONTES (4.1.1.2HL.6) */}
          {activeTab === 'grounding' && (
            <div className="space-y-5">
              <div className={`p-5 rounded-2xl border space-y-2.5 ${
                effectiveReport.isFallback || effectiveReport.usedEngine === 'heuristic_syntax'
                  ? 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50'
                  : 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50'
              }`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className={`text-sm font-bold flex items-center gap-2 ${
                    effectiveReport.isFallback || effectiveReport.usedEngine === 'heuristic_syntax'
                      ? 'text-amber-900 dark:text-amber-100'
                      : 'text-blue-900 dark:text-blue-100'
                  }`}>
                    <Globe size={18} className={effectiveReport.isFallback || effectiveReport.usedEngine === 'heuristic_syntax' ? 'text-amber-600' : 'text-blue-600'} />
                    <span>Auditoria de Fontes e Cruzamento Web</span>
                  </h3>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md uppercase ${
                    effectiveReport.isFallback || effectiveReport.usedEngine === 'heuristic_syntax'
                      ? 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200'
                      : 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                  }`}>
                    {effectiveReport.engineLabel || (effectiveReport.usedEngine === 'gemini_search_grounding' ? 'Google Search Grounding + Gemini' : 'Motor Heurístico Local (Offline)')}
                  </span>
                </div>

                {effectiveReport.isFallback || effectiveReport.usedEngine === 'heuristic_syntax' ? (
                  <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1 leading-relaxed">
                    <p className="font-semibold">
                      ⚠️ O cruzamento web contra bases indexadas (Wikipédia, Crossref, OpenAlex, Semantic Scholar, arXiv) não ocorreu nesta análise.
                    </p>
                    <p className="text-[11px] text-amber-800/90 dark:text-amber-300/90">
                      O sistema operou em modo de fallback heurístico local. A auditoria cobriu regras ABNT (NBR 10520 e 6023) e duplicação interna. Nenhuma base externa foi consultada e nenhum percentual fictício é exibido.
                    </p>
                  </div>
                ) : (
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                    <p>
                      Cruzamento determinístico multi-tópico em duas passagens executado contra <strong>Wikipédia PT/EN, Acervo Wiki Firestore, Crossref, OpenAlex, SciELO PT, DOAJ, PubMed, Semantic Scholar, arXiv e Google Search Grounding</strong>.
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      As correspondências e fontes abaixo refletem os documentos comparados durante a análise dos blocos de texto do trabalho.
                    </p>
                    {uniqueDomains.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase mr-1">Domínios consultados:</span>
                        {uniqueDomains.map((dom, i) => (
                          <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-slate-700 dark:text-slate-300">
                            🌐 {dom}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Indicadores de Fontes & Similaridade Determinística */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Fontes Mapeadas
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {effectiveReport.groundingWebSources?.length || effectiveReport.webGroundingSourcesCount || 0}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {effectiveReport.isFallback || effectiveReport.usedEngine === 'heuristic_syntax'
                      ? 'Nenhuma consulta externa realizada'
                      : 'Fontes recuperadas e indexadas para comparação'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Similaridade Global Determinística
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                    {effectiveReport.overallSimilarityScore !== null && effectiveReport.overallSimilarityScore !== undefined
                      ? `${effectiveReport.overallSimilarityScore}%`
                      : 'Não verificado'}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {effectiveReport.weightedSimilarityScore !== undefined && effectiveReport.weightedSimilarityScore !== null
                      ? `Ponderação por palavras: ${effectiveReport.weightedSimilarityScore}%`
                      : effectiveReport.overallSimilarityScore !== null
                      ? 'Calculado estritamente por contenção de shingles (k=5)'
                      : 'Não aplicável sem consulta externa'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Status de Integridade
                  </span>
                  <span className={`text-base font-bold font-mono ${
                    effectiveReport.riskLevel === 'baixo' ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {effectiveReport.riskLevel === 'baixo' ? 'BAIXO RISCO EXTERNO' : 'REQUER AJUSTES DE CITAÇÃO'}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Conforme normas ABNT NBR 10520
                  </p>
                </div>
              </div>

              {/* Status das Fontes Reais Consultadas no Servidor */}
              {effectiveReport.queriedSourcesStatus && effectiveReport.queriedSourcesStatus.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers size={14} className="text-indigo-500" />
                      <span>Auditoria de Conexão com Fontes Reais:</span>
                    </h4>
                    <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                      Valores transparentes — sem dados inventados
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {effectiveReport.queriedSourcesStatus.map((srcStatus, sIdx) => {
                      const isSuccess = srcStatus.status === 'success';
                      const isNoMatches = srcStatus.status === 'no_matches';

                      return (
                        <div
                          key={sIdx}
                          className={`p-3.5 rounded-2xl border space-y-1.5 transition ${
                            isSuccess
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                              : isNoMatches
                              ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50'
                              : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                              {srcStatus.displayName}
                            </span>
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md uppercase shrink-0 ${
                              isSuccess
                                ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                                : isNoMatches
                                ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                                : 'bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200'
                            }`}>
                              {isSuccess ? '✓ Ativa' : isNoMatches ? '0 Coincidências' : '⚠️ ' + srcStatus.status}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                            <span>Itens recuperados:</span>
                            <strong className="text-slate-900 dark:text-white">{srcStatus.itemsCount} ({srcStatus.latencyMs}ms)</strong>
                          </div>

                          {srcStatus.error && (
                            <p className="text-[10px] text-amber-700 dark:text-amber-300 leading-snug">
                              {srcStatus.error}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Lista de Fontes Externas com Coincidência */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Publicações e Referências Consultadas:
                </h4>

                {(!effectiveReport.groundingWebSources || effectiveReport.groundingWebSources.length === 0) ? (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
                    Nenhuma coincidência textual direta detectada com as bases web consultadas.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {effectiveReport.groundingWebSources.map((src, idx) => {
                      const safeHref = getSafeExternalUrl(src.url);
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 shadow-2xs hover:border-blue-300 dark:hover:border-blue-700 transition"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 text-[10px] font-bold font-mono rounded-md bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 uppercase">
                                {src.domain || 'Base Científica'}
                              </span>
                              <h5 className="text-xs md:text-sm font-bold text-slate-900 dark:text-slate-100">
                                {src.title}
                              </h5>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {src.similarity !== undefined && (
                                <span className="text-xs font-mono tabular-nums font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                  ~{src.similarity}% de similaridade
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopySuggestion(`ground-abnt-${idx}`, formatSourceAsAbntNbr6023(src))
                                }
                                className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
                                title="Copiar referência no padrão ABNT NBR 6023"
                              >
                                {copiedId === `ground-abnt-${idx}` ? 'NBR 6023 ✓' : 'Copiar NBR 6023'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopySuggestion(`ground-bib-${idx}`, formatSourceAsBibtex(src))
                                }
                                className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
                                title="Copiar entrada BibTeX"
                              >
                                {copiedId === `ground-bib-${idx}` ? 'BibTeX ✓' : 'Copiar BibTeX'}
                              </button>
                              {safeHref && (
                                <a
                                  href={safeHref}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-3 py-1 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition flex items-center gap-1.5"
                                >
                                  <span>Acessar Fonte</span>
                                  <ExternalLink size={12} />
                                </a>
                              )}
                            </div>
                          </div>

                          {(src.authors?.length || src.publishedYear || src.doi) && (
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              {src.authors && src.authors.length > 0 ? src.authors.slice(0, 3).join('; ') : ''}
                              {src.publishedYear ? ` (${src.publishedYear})` : ''}
                              {src.doi ? ` • DOI: ${src.doi}` : ''}
                            </div>
                          )}

                          {src.snippet && (
                            <blockquote className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">
                              "{src.snippet}"
                            </blockquote>
                          )}

                          <div className="text-[11px] text-slate-400 flex items-center gap-2 font-mono">
                            <span className="truncate">URL: {safeHref || 'Documento-base local'}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: SUÍTES DE TESTES UNITÁRIOS (4.1.1.RW.5 & 4.1.1.20Z.6) */}
          {activeTab === 'tests' && (
            <div className="space-y-5">
              {/* Seletor de Suíte */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <button
                  onClick={() => setActiveTestSuiteTab('similarity')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    activeTestSuiteTab === 'similarity'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <TestTube2 size={13} />
                  <span>Motor Determinístico de Similaridade ({similaritySuiteReport.total} Testes)</span>
                </button>

                <button
                  onClick={() => setActiveTestSuiteTab('sanitization')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    activeTestSuiteTab === 'sanitization'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <FileCode size={13} />
                  <span>Sanitizador de Texto Acadêmico ({suiteReport.total} Testes)</span>
                </button>
              </div>

              {/* Aba: Testes do Motor de Similaridade Determinístico */}
              {activeTestSuiteTab === 'similarity' ? (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-100 flex items-center gap-2">
                        <TestTube2 size={18} className="text-indigo-600 dark:text-indigo-400" />
                        <span>Suíte de Testes Unitários do Motor Determinístico (4.1.1.RW.5)</span>
                      </h3>
                      <button
                        onClick={handleRunSimilarityTests}
                        disabled={isRunningTests}
                        className="px-3 py-1.5 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <RotateCcw size={13} className={isRunningTests ? 'animate-spin' : ''} />
                        <span>Reexecutar Bateria ({similaritySuiteReport.total} Testes)</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Validação formal de: Normalização de texto (minúsculas, sem acentos, sem pontuação), Shingles de 5 palavras (k=5), Winnowing com janela w=4, Métricas Jaccard e Containment, Isenção legítima ABNT NBR 10520, Extração de frases características e Cálculo ponderado por palavras.
                    </p>
                  </div>

                  {/* Métricas dos Testes */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Total de Testes</span>
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">{similaritySuiteReport.total}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">Aprovados</span>
                      <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{similaritySuiteReport.passedCount}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
                      <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300 block">Falhas</span>
                      <span className="text-2xl font-bold text-rose-600 dark:text-rose-400">{similaritySuiteReport.failedCount}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                      <span className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300 block">Taxa de Cobertura</span>
                      <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                        {Math.round((similaritySuiteReport.passedCount / similaritySuiteReport.total) * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Casos de Teste Detalhados */}
                  <div className="space-y-3">
                    {similaritySuiteReport.results.map((res, index) => (
                      <div
                        key={res.id}
                        className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                              {index + 1}
                            </span>
                            <h4 className="text-xs md:text-sm font-bold text-slate-900 dark:text-white">
                              {res.name}
                            </h4>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-400">
                              {res.durationMs}ms
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                              res.passed
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                            }`}>
                              {res.passed ? '✓ Aprovado (Pass)' : '✕ Falha (Fail)'}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {res.description}
                        </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] font-bold text-slate-400 block mb-1">Entrada / Parâmetros:</span>
                        <pre className="whitespace-pre-wrap text-[11px] text-slate-700 dark:text-slate-300 break-all">
                          {JSON.stringify(res.input)}
                        </pre>
                      </div>

                      <div className="p-2.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50">
                        <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 block mb-1">Resultado Determinístico:</span>
                        <pre className="whitespace-pre-wrap text-[11px] text-indigo-900 dark:text-indigo-300 break-all">
                          {JSON.stringify(res.output)}
                        </pre>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                      <span>{res.expectedExplanation}</span>
                    </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/50 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-purple-900 dark:text-purple-100 flex items-center gap-2">
                        <FileCode size={18} className="text-purple-600 dark:text-purple-400" />
                        <span>Suíte de Testes Unitários da Sanitização (4.1.1.20Z.6)</span>
                      </h3>
                      <button
                        onClick={handleRunUnitTests}
                        disabled={isRunningTests}
                        className="px-3 py-1.5 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <RotateCcw size={13} className={isRunningTests ? 'animate-spin' : ''} />
                        <span>Reexecutar Bateria ({suiteReport.total} Testes)</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Cobre exaustivamente edge cases da função de sanitização de texto acadêmico (<code>cleanExtractedText</code>): caracteres nulos (\x00), quebras de linha Windows/Mac, hifenizações complexas de fim de linha, remoção residual de blocos PDF, números soltos de página e preservação integral de citações e travessões da ABNT.
                    </p>
                  </div>

                  {/* Métricas dos Testes */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Total de Testes</span>
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">{suiteReport.total}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 block">Aprovados</span>
                      <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{suiteReport.passedCount}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
                      <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300 block">Falhas</span>
                      <span className="text-2xl font-bold text-rose-600 dark:text-rose-400">{suiteReport.failedCount}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                      <span className="text-[10px] font-bold uppercase text-blue-700 dark:text-blue-300 block">Taxa de Cobertura</span>
                      <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {Math.round((suiteReport.passedCount / suiteReport.total) * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Casos de Teste Detalhados */}
                  <div className="space-y-3">
                    {suiteReport.results.map((res, index) => (
                      <div
                        key={res.id}
                        className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                              {index + 1}
                            </span>
                            <h4 className="text-xs md:text-sm font-bold text-slate-900 dark:text-white">
                              {res.name}
                            </h4>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-slate-400">
                              {res.durationMs}ms
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase ${
                              res.passed
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                                : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                            }`}>
                              {res.passed ? '✓ Aprovado (Pass)' : '✕ Falha (Fail)'}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {res.description}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                            <span className="text-[10px] font-bold text-slate-400 block mb-1">Entrada Bruta com Artefato:</span>
                            <pre className="whitespace-pre-wrap text-[11px] text-slate-700 dark:text-slate-300 break-all">
                              {JSON.stringify(res.input)}
                            </pre>
                          </div>

                          <div className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50">
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 block mb-1">Resultado Sanitizado Limpo:</span>
                            <pre className="whitespace-pre-wrap text-[11px] text-emerald-900 dark:text-emerald-300 break-all">
                              {JSON.stringify(res.output)}
                            </pre>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                          <span>{res.expectedExplanation}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: HISTÓRICO DE AUDITORIAS SALVAS NO FIRESTORE */}
          {activeTab === 'history' && renderHistoryView()}
        </div>
      )}

      {/* Requisito 3: Modal de Consentimento LGPD (Lei Nº 13.709/2018) */}
      {showLgpdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <ShieldCheck size={22} />
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-mono">
                  LEI Nº 13.709/2018 (LGPD)
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif-heading mt-1">
                  Termo de Consentimento para Tratamento de Dados Textuais
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Transparência no processamento e envio do trabalho acadêmico a motores de busca e inteligência artificial.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-2.5 max-h-60 overflow-y-auto leading-relaxed">
              <p>
                Para a execução do serviço de auditoria de originalidade e integridade acadêmica (TCC), bem como verificação de normas técnicas ABNT (NBR 10520 e NBR 6023), o conteúdo textual submetido será transmitido e processado pelas seguintes entidades:
              </p>
              <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200 pl-1 font-medium">
                <li><strong>Bases Acadêmicas Públicas:</strong> Wikipédia Lusófona (MediaWiki), Crossref e OpenAlex (para cálculo determinístico de sobreposição de shingles e citações).</li>
                <li><strong>Inteligência Artificial (Google GenAI / Gemini):</strong> Processamento semântico de parágrafos para geração de apontamentos ao orientador e sugestões de reescrita nas normas ABNT.</li>
              </ul>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Garantias de Privacidade: O texto é utilizado exclusivamente para a emissão deste relatório e não é comercializado nem disponibilizado a terceiros para fins de marketing.
              </p>
            </div>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={lgpdConsentChecked}
                onChange={(e) => setLgpdConsentChecked(e.target.checked)}
                className="mt-0.5 rounded accent-blue-600 cursor-pointer"
              />
              <span className="text-slate-800 dark:text-slate-200 font-medium">
                Declaro que li, compreendi e autorizo expressamente o envio e processamento do texto acadêmico pelos serviços externos de busca e IA conforme a LGPD.
              </span>
            </label>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowLgpdModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmLgpdConsent}
                disabled={!lgpdConsentChecked}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
              >
                <Check size={14} />
                <span>Confirmar e Iniciar Auditoria</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

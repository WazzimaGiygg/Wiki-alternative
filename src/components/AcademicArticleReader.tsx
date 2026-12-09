import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Building,
  Check,
  Clock,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  Link as LinkIcon,
  Maximize2,
  MessageSquare,
  Minimize2,
  Plus,
  Printer,
  Quote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AcademicPeerReview,
  AcademicPublication,
  AcademicScholarReferenceItem,
} from '../types/academic';
import {
  fetchReferencesByDoi,
  searchOpenAlexWorks,
} from '../services/academicRepoService';
import { AcademicService } from '../services/academicService';
import { resolvePublicationByDoi } from '../services/googleScholarImportService';
import { sanitizeHtml } from '../utils/sanitizeHtml';
import {
  estimateReadingMetrics,
  sanitizeExternalAcademicUrl,
} from '../utils/scholarQuery';
import { generateAllReferenceFormats } from '../utils/citationFormatter';
import { ResearchEthicsBadge } from './ResearchEthicsBadge';

/* ============================================================================
 * 1. MODAL DE VISÃO RÁPIDA (QuickViewModal estilo SciELO / WazzimaGiygg)
 * ============================================================================ */

interface AcademicQuickViewModalProps {
  publication: AcademicPublication | null;
  onClose: () => void;
  onOpenFullReader: (pub: AcademicPublication) => void;
  onOpenCitationsModal: (pub: AcademicPublication) => void;
  onSelectAuthor: (authorName: string) => void;
}

export const AcademicQuickViewModal: React.FC<AcademicQuickViewModalProps> = ({
  publication,
  onClose,
  onOpenFullReader,
  onOpenCitationsModal,
  onSelectAuthor,
}) => {
  const [refs, setRefs] = useState<AcademicScholarReferenceItem[]>([]);
  const [loadingRefs, setLoadingRefs] = useState(false);
  const [refsLoadedForDoi, setRefsLoadedForDoi] = useState<string | null>(null);

  useEffect(() => {
    setRefs([]);
    setRefsLoadedForDoi(null);
  }, [publication?.id]);

  if (!publication) return null;

  const handleLoadRefs = async () => {
    if (!publication.doi) return;
    setLoadingRefs(true);
    try {
      const list = await fetchReferencesByDoi(publication.doi);
      setRefs(list);
      setRefsLoadedForDoi(publication.doi);
    } catch {
      setRefs([]);
      setRefsLoadedForDoi(publication.doi);
    } finally {
      setLoadingRefs(false);
    }
  };

  const pdfHref = sanitizeExternalAcademicUrl(publication.pdfUrl);
  const repoHref = sanitizeExternalAcademicUrl(publication.repositorioUrl);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 bg-slate-50 dark:bg-slate-950/60">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span>{publication.anoPublicacao}</span>
              {publication.fonteRepositorio && (
                <>
                  <span>·</span>
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    {publication.fonteRepositorio}
                  </span>
                </>
              )}
              {publication.doi && (
                <>
                  <span>·</span>
                  <span>doi:{publication.doi}</span>
                </>
              )}
            </div>
            <h2 className="text-lg font-serif font-bold text-slate-900 dark:text-slate-50 leading-snug">
              {publication.titulo}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 shrink-0"
            aria-label="Fechar pré-visualização"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Autores clicáveis */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <Users className="w-4 h-4 text-blue-600 shrink-0 mr-1" />
            {publication.autores.map((a, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onSelectAuthor(a.nome)}
                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
              >
                {a.nome}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-3">
            {publication.periodicoOuEvento && (
              <span className="inline-flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                <span>{publication.periodicoOuEvento}</span>
              </span>
            )}
            {publication.universidadeOuInstituicao && (
              <span className="inline-flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>{publication.universidadeOuInstituicao}</span>
              </span>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-2">
              Resumo / Abstract
            </h3>
            <p className="text-sm font-serif text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {publication.resumo || 'Resumo não disponível nos metadados originais.'}
            </p>
          </div>

          {/* Referências Citadas via Crossref */}
          {publication.doi && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  Referências Citadas no Artigo (Crossref)
                </h3>
                <button
                  type="button"
                  onClick={handleLoadRefs}
                  disabled={loadingRefs}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRefs ? 'animate-spin' : ''}`} />
                  <span>
                    {loadingRefs ? 'Consultando Crossref...' : 'Explorar Referências Citadas'}
                  </span>
                </button>
              </div>

              {refsLoadedForDoi && (
                refs.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    O editor deste DOI não disponibilizou lista aberta de referências no Crossref.
                  </p>
                ) : (
                  <div className="max-h-48 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                    {refs.map((ref, idx) => (
                      <div key={idx} className="p-2.5 text-xs bg-white dark:bg-slate-900">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {ref.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                          {ref.author && <span>{ref.author}</span>}
                          {ref.year && <span>({ref.year})</span>}
                          {ref.journal && <span className="italic">{ref.journal}</span>}
                          {ref.doi && (
                            <a
                              href={`https://doi.org/${encodeURIComponent(ref.doi)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-700 dark:text-blue-400 font-mono hover:underline"
                            >
                              doi:{ref.doi}
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenCitationsModal(publication)}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
            >
              <Quote className="w-3.5 h-3.5 text-blue-600" />
              <span>Citar</span>
            </button>
            {pdfHref && (
              <a
                href={pdfHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF Oficial</span>
              </a>
            )}
            {repoHref && (
              <a
                href={repoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
              >
                <span>Portal Original</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenFullReader(publication);
              onClose();
            }}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Abrir Leitor Completo</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. LEITOR ACADÊMICO COMPLETO (ArticleReader estilo SciELO / WazzimaGiygg)
 * ============================================================================ */

interface AcademicArticleReaderProps {
  publication: AcademicPublication;
  allPublications: AcademicPublication[];
  currentUser?: any;
  peerReviews: AcademicPeerReview[];
  showReviewForm: boolean;
  setShowReviewForm: (val: boolean) => void;
  newReviewTitle: string;
  setNewReviewTitle: (val: string) => void;
  newReviewText: string;
  setNewReviewText: (val: string) => void;
  newReviewDecision: AcademicPeerReview['parecerDecisao'];
  setNewReviewDecision: (val: AcademicPeerReview['parecerDecisao']) => void;
  reviewRating: number;
  setReviewRating: (val: number) => void;
  onSavePeerReview: (e: React.FormEvent) => void;
  onBack: () => void;
  onOpenPublication: (pub: AcademicPublication) => void;
  onOpenCitationsModal: (pub: AcademicPublication) => void;
  onOpenRegisterCitationModal: (pub: AcademicPublication) => void;
  onEditPublication: (pub: AcademicPublication) => void;
  onDeletePublication: (id: string) => Promise<void> | void;
  onSelectAuthor: (authorName: string) => void;
  onFilterByKeyword: (keyword: string) => void;
  onNavigateToArticle?: (title: string) => void;
}

export const AcademicArticleReader: React.FC<AcademicArticleReaderProps> = ({
  publication,
  allPublications,
  peerReviews,
  showReviewForm,
  setShowReviewForm,
  newReviewTitle,
  setNewReviewTitle,
  newReviewText,
  setNewReviewText,
  newReviewDecision,
  setNewReviewDecision,
  reviewRating,
  setReviewRating,
  onSavePeerReview,
  onBack,
  onOpenPublication,
  onOpenCitationsModal,
  onOpenRegisterCitationModal,
  onEditPublication,
  onDeletePublication,
  onSelectAuthor,
  onFilterByKeyword,
  onNavigateToArticle,
}) => {
  const [fontScale, setFontScale] = useState<'sm' | 'base' | 'lg'>('base');
  const [focusedReading, setFocusedReading] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [copiedQuick, setCopiedQuick] = useState<string | null>(null);

  // Bibliografia Crossref
  const [crossrefRefs, setCrossrefRefs] = useState<AcademicScholarReferenceItem[]>([]);
  const [loadingCrossrefRefs, setLoadingCrossrefRefs] = useState(false);
  const [resolvingDoi, setResolvingDoi] = useState<string | null>(null);

  // Drawer / Painel "Citado por" & "Relacionados"
  const [activeScholarPanel, setActiveScholarPanel] = useState<'none' | 'citedBy' | 'related'>('none');
  const [panelItems, setPanelItems] = useState<AcademicPublication[]>([]);
  const [loadingPanel, setLoadingPanel] = useState(false);

  // Incrementar visualização ao abrir
  useEffect(() => {
    AcademicService.incrementPublicationViews(publication.id);
    setActiveScholarPanel('none');
    setPanelItems([]);
    setConfirmDeleteOpen(false);
  }, [publication.id]);

  // Carregar referências Crossref quando houver DOI
  useEffect(() => {
    if (!publication.doi) {
      setCrossrefRefs([]);
      return;
    }
    let cancelled = false;
    setLoadingCrossrefRefs(true);
    fetchReferencesByDoi(publication.doi)
      .then((list) => {
        if (!cancelled) setCrossrefRefs(list);
      })
      .catch(() => {
        if (!cancelled) setCrossrefRefs([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCrossrefRefs(false);
      });
    return () => {
      cancelled = true;
    };
  }, [publication.doi]);

  // Extrair sumário (TOC) de cabeçalhos se houver HTML completo
  const sanitizedHtml = useMemo(
    () => (publication.conteudoCompletoHtml ? sanitizeHtml(publication.conteudoCompletoHtml) : ''),
    [publication.conteudoCompletoHtml]
  );

  const tocHeadings = useMemo(() => {
    if (!sanitizedHtml) return [];
    const items: Array<{ id: string; text: string; level: number }> = [];
    const regex = /<h([1-4])[^>]*>(.*?)<\/h\1>/gi;
    let match: RegExpExecArray | null;
    let idx = 0;
    while ((match = regex.exec(sanitizedHtml)) !== null) {
      const level = Number(match[1]);
      const rawText = match[2].replace(/<[^>]+>/g, '').trim();
      if (rawText) {
        items.push({ id: `sec-${idx}`, text: rawText, level });
        idx += 1;
      }
    }
    return items;
  }, [sanitizedHtml]);

  const readingMetrics = useMemo(
    () =>
      estimateReadingMetrics(
        `${publication.resumo} ${publication.resumoIngles || ''} ${publication.conteudoCompletoHtml || ''}`
      ),
    [publication]
  );

  // Publicações locais relacionadas por área ou palavras-chave
  const localRelated = useMemo(() => {
    const kwSet = new Set(publication.palavrasChave.map((k) => k.toLowerCase()));
    return allPublications
      .filter((p) => p.id !== publication.id)
      .map((p) => {
        let score = 0;
        if (p.areaConhecimentoCnpq === publication.areaConhecimentoCnpq) score += 2;
        for (const k of p.palavrasChave) {
          if (kwSet.has(k.toLowerCase())) score += 3;
        }
        return { pub: p, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((entry) => entry.pub);
  }, [allPublications, publication]);

  const allCitations = useMemo(() => generateAllReferenceFormats(publication), [publication]);

  const handleQuickCopy = (key: 'abnt' | 'apa' | 'bibtex') => {
    navigator.clipboard.writeText(allCitations[key] || '');
    setCopiedQuick(key);
    setTimeout(() => setCopiedQuick(null), 2000);
  };

  const handleOpenPanel = async (mode: 'citedBy' | 'related') => {
    if (activeScholarPanel === mode) {
      setActiveScholarPanel('none');
      return;
    }
    setActiveScholarPanel(mode);
    setLoadingPanel(true);
    try {
      if (mode === 'citedBy') {
        if (publication.openAlexId) {
          const res = await searchOpenAlexWorks({
            queryText: '',
            citedByOpenAlexId: publication.openAlexId,
            sortBy: 'citations',
            perPage: 10,
          });
          setPanelItems(res.items);
        } else {
          const res = await searchOpenAlexWorks({
            queryText: `"${publication.titulo.slice(0, 80)}"`,
            sortBy: 'citations',
            perPage: 8,
          });
          setPanelItems(res.items.filter((i) => i.titulo.toLowerCase() !== publication.titulo.toLowerCase()));
        }
      } else {
        if (publication.openAlexId) {
          const res = await searchOpenAlexWorks({
            queryText: '',
            relatedToOpenAlexId: publication.openAlexId,
            sortBy: 'relevance',
            perPage: 10,
          });
          setPanelItems(res.items);
        } else {
          setPanelItems(localRelated);
        }
      }
    } catch {
      setPanelItems(mode === 'related' ? localRelated : []);
    } finally {
      setLoadingPanel(false);
    }
  };

  const handleOpenReferenceDoi = async (doi: string) => {
    setResolvingDoi(doi);
    try {
      const resolved = await resolvePublicationByDoi(doi);
      if (resolved) {
        onOpenPublication(resolved);
      }
    } finally {
      setResolvingDoi(null);
    }
  };

  const pdfHref = sanitizeExternalAcademicUrl(publication.pdfUrl);
  const repoHref = sanitizeExternalAcademicUrl(publication.repositorioUrl);
  const citedByHref =
    sanitizeExternalAcademicUrl(publication.citadoPorUrl) ||
    `https://scholar.google.com/scholar?q=${encodeURIComponent(`"${publication.titulo}"`)}`;

  const fontClass =
    fontScale === 'sm' ? 'text-sm' : fontScale === 'lg' ? 'text-lg' : 'text-base';

  return (
    <div className="mt-6 space-y-4 animate-in fade-in print:mt-0">
      {/* Barra de Ferramentas do Leitor */}
      <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar ao Repositório</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Escala tipográfica */}
          <div className="flex items-center border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => setFontScale((prev) => (prev === 'lg' ? 'base' : 'sm'))}
              className="px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
              title="Diminuir fonte"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontScale((prev) => (prev === 'sm' ? 'base' : 'lg'))}
              className="px-2 py-1.5 border-l border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
              title="Aumentar fonte"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFocusedReading((v) => !v)}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1"
          >
            {focusedReading ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{focusedReading ? 'Mostrar Painel' : 'Leitura Focada'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir / PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCitationsModal(publication)}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 flex items-center gap-1"
          >
            <Quote className="w-3.5 h-3.5" />
            <span>Citar (10 Formatos)</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenRegisterCitationModal(publication)}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registrar Citação</span>
          </button>

          {pdfHref && (
            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </a>
          )}

          {repoHref && (
            <a
              href={repoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1"
            >
              <span>Fonte</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <button
            type="button"
            onClick={() => onEditPublication(publication)}
            className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
            title="Editar publicação"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="p-1.5 rounded-lg border border-rose-300 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600"
            title="Excluir publicação"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Confirmação inline de exclusão (substitui window.confirm) */}
      {confirmDeleteOpen && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-rose-800 dark:text-rose-200">
            Deseja remover permanentemente esta publicação científica do repositório e do Cloud Firestore?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmDeleteOpen(false);
                onDeletePublication(publication.id);
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold"
            >
              Confirmar Exclusão
            </button>
          </div>
        </div>
      )}

      {/* Barra de Métricas Google Acadêmico (Citado por + Relacionados) */}
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleOpenPanel('citedBy')}
            className={`px-3 py-1.5 rounded-lg font-semibold border transition-colors flex items-center gap-1.5 ${
              activeScholarPanel === 'citedBy'
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-blue-500'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span className="tabular-nums">Citado por {publication.totalCitacoes} (Consultar Rede)</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenPanel('related')}
            className={`px-3 py-1.5 rounded-lg font-semibold border transition-colors flex items-center gap-1.5 ${
              activeScholarPanel === 'related'
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-blue-500'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Artigos Relacionados</span>
          </button>

          <a
            href={citedByHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-700 dark:text-blue-400 hover:underline font-medium inline-flex items-center gap-1"
          >
            <span>Ver no Google Acadêmico</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 font-mono text-[11px] tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {readingMetrics.minutes} min leitura ({readingMetrics.words} palavras)
          </span>
          {publication.fonteRepositorio && (
            <span>Fonte: {publication.fonteRepositorio}</span>
          )}
        </div>
      </div>

      {/* Painel expansível "Citado por" / "Artigos Relacionados" */}
      {activeScholarPanel !== 'none' && (
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900 space-y-3 print:hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wide text-blue-800 dark:text-blue-300">
              {activeScholarPanel === 'citedBy'
                ? 'Trabalhos Científicos que Citam esta Obra (OpenAlex)'
                : 'Artigos Relacionados Tematicamente'}
            </h3>
            <button
              type="button"
              onClick={() => setActiveScholarPanel('none')}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {loadingPanel ? (
            <div className="py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
              <span>Consultando rede de citações científicas...</span>
            </div>
          ) : panelItems.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Nenhum registro aberto retornado para esta consulta. Utilize o link externo do Google Acadêmico acima.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              {panelItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenPublication(item)}
                      className="text-xs font-serif font-bold text-blue-700 dark:text-blue-400 hover:underline text-left"
                    >
                      {item.titulo}
                    </button>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.autores.map((a) => a.nome).slice(0, 3).join(', ')} · {item.anoPublicacao} ·{' '}
                      <span className="font-mono tabular-nums">{item.totalCitacoes} cit.</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenPublication(item)}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    Abrir
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Layout Principal do Leitor: Coluna de Leitura + Sidebar SciELO */}
      <div className={`grid grid-cols-1 ${focusedReading ? '' : 'lg:grid-cols-12'} gap-6 items-start`}>
        {/* Artigo Principal */}
        <article
          className={`${
            focusedReading ? 'max-w-4xl mx-auto w-full' : 'lg:col-span-8'
          } p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6`}
        >
          {/* Cabeçalho do Paper */}
          <header className="space-y-3 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <span className="uppercase font-semibold text-blue-700 dark:text-blue-400">
                {publication.periodicoOuEvento || publication.universidadeOuInstituicao || 'Publicação Científica'}
              </span>
              <span>·</span>
              <span>{publication.anoPublicacao}</span>
              {publication.volume && <span>· v. {publication.volume}</span>}
              {publication.fasciculo && <span>n. {publication.fasciculo}</span>}
              {publication.paginas && <span>p. {publication.paginas}</span>}
              {publication.statusAcesso === 'open_access' && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <Globe className="w-3 h-3" /> Acesso Aberto
                  </span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-slate-50 leading-tight">
              {publication.titulo}
            </h1>

            {publication.subtitulo && (
              <p className="text-base sm:text-lg font-serif italic text-slate-600 dark:text-slate-300">
                {publication.subtitulo}
              </p>
            )}

            {publication.tituloIngles && (
              <p className="text-sm text-slate-500 dark:text-slate-400 font-serif">
                {publication.tituloIngles}
              </p>
            )}

            {/* Autores clicáveis -> abre AuthorProfileModal */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
              {publication.autores.map((a, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <button
                    type="button"
                    onClick={() => onSelectAuthor(a.nome)}
                    className="font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 hover:underline text-left"
                  >
                    {a.nome}
                  </button>
                  {a.filiacao && (
                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                      ({a.filiacao})
                    </span>
                  )}
                  {a.orcid && (
                    <a
                      href={sanitizeExternalAcademicUrl(
                        a.orcid.startsWith('http') ? a.orcid : `https://orcid.org/${a.orcid}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      ORCID
                    </a>
                  )}
                </div>
              ))}
            </div>
          </header>

          {/* Resumo PT & Abstract EN */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600" />
                Resumo / Abstract
              </h2>
              <p className={`font-serif text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line ${fontClass}`}>
                {publication.resumo || 'Sem resumo textual registrado.'}
              </p>
            </div>

            {publication.resumoIngles && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Abstract (English)
                </h3>
                <p className="text-sm font-serif italic text-slate-600 dark:text-slate-400 leading-relaxed">
                  {publication.resumoIngles}
                </p>
              </div>
            )}
          </section>

          {/* Conteúdo Integral em HTML Sanitizado (quando importado) */}
          {sanitizedHtml && (
            <section className="pt-5 border-t border-slate-200 dark:border-slate-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Texto Integral Estruturado
              </h2>
              <div
                className={`prose dark:prose-invert max-w-none font-serif leading-relaxed ${fontClass}`}
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
              />
            </section>
          )}

          {/* Ética em Pesquisa */}
          {publication.comiteEtica && publication.comiteEtica.statusEtica !== 'nao_se_aplica' && (
            <div className="pt-2">
              <ResearchEthicsBadge info={publication.comiteEtica} variant="card" />
            </div>
          )}

          {/* Vínculo com Verbete WikiWorldWeb */}
          {publication.artigoWikiVinculadoTitulo && onNavigateToArticle && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-700 dark:text-slate-300">
                Verbete enciclopédico vinculado: <strong>{publication.artigoWikiVinculadoTitulo}</strong>
              </span>
              <button
                type="button"
                onClick={() => onNavigateToArticle(publication.artigoWikiVinculadoTitulo!)}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Abrir Verbete →
              </button>
            </div>
          )}

          {/* Referências Bibliográficas do Artigo (via Crossref DOI) */}
          {publication.doi && (
            <section className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <span>Referências Bibliográficas Citadas na Obra</span>
                {crossrefRefs.length > 0 && (
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    ({crossrefRefs.length})
                  </span>
                )}
              </h2>

              {loadingCrossrefRefs ? (
                <div className="text-xs text-slate-500 flex items-center gap-2 py-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Consultando lista de referências no Crossref...</span>
                </div>
              ) : crossrefRefs.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Lista bibliográfica aberta indisponível via Crossref para este DOI.
                </p>
              ) : (
                <ol className="space-y-2 text-xs list-decimal pl-5 text-slate-700 dark:text-slate-300">
                  {crossrefRefs.slice(0, 40).map((ref, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {ref.title}
                      </span>{' '}
                      {ref.author && <span>— {ref.author}</span>}
                      {ref.journal && <span className="italic"> ({ref.journal})</span>}
                      {ref.year && <span>, {ref.year}</span>}
                      {ref.doi && (
                        <span className="inline-flex items-center gap-2 ml-2">
                          <button
                            type="button"
                            onClick={() => handleOpenReferenceDoi(ref.doi!)}
                            disabled={resolvingDoi === ref.doi}
                            className="font-mono text-[11px] text-blue-700 dark:text-blue-400 hover:underline"
                          >
                            {resolvingDoi === ref.doi ? 'Abrindo...' : `doi:${ref.doi}`}
                          </button>
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}

          {/* Lista de Citações Registradas Localmente */}
          {publication.citacoesLista && publication.citacoesLista.length > 0 && (
            <section className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Citações Registradas no Wiki Universitário ({publication.citacoesLista.length})</span>
              </h2>
              <div className="space-y-2">
                {publication.citacoesLista.map((cit, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{cit.titulo}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {cit.autores ? `${cit.autores} · ` : ''}
                      {cit.veiculo} ({cit.ano})
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Revisão por Pares Aberta & Pareceres */}
          <section className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3 print:hidden">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Avaliação por Pares Aberta ({peerReviews.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100"
              >
                {showReviewForm ? 'Cancelar Parecer' : '+ Emitir Parecer Científico'}
              </button>
            </div>

            {showReviewForm && (
              <form
                onSubmit={onSavePeerReview}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3 text-xs"
              >
                <div>
                  <label className="block font-semibold mb-1">Título do Parecer</label>
                  <input
                    type="text"
                    value={newReviewTitle}
                    onChange={(e) => setNewReviewTitle(e.target.value)}
                    placeholder="Ex: Análise crítica sobre a metodologia e rigor amostral..."
                    className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Decisão Editorial</label>
                    <select
                      value={newReviewDecision}
                      onChange={(e) =>
                        setNewReviewDecision(e.target.value as AcademicPeerReview['parecerDecisao'])
                      }
                      className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                    >
                      <option value="recomendado">Recomendado para Publicação</option>
                      <option value="aceito_sem_restricoes">Aceito sem Restrições</option>
                      <option value="aceito_com_revisoes_menores">Aceito com Revisões Menores</option>
                      <option value="necessita_revisao_maior">Necessita Revisão Maior</option>
                      <option value="rejeitado">Não Recomendado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Rigor e Qualidade (1 a 5)</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                    >
                      <option value={5}>5/5 - Padrão Internacional</option>
                      <option value={4}>4/5 - Muito Consistente</option>
                      <option value={3}>3/5 - Satisfatório</option>
                      <option value={2}>2/5 - Falhas Metodológicas</option>
                      <option value={1}>1/5 - Insuficiente</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Texto do Parecer</label>
                  <textarea
                    rows={4}
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    placeholder="Descreva metodologia, reprodutibilidade e conclusões..."
                    className="w-full p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-serif"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-blue-700 text-white font-semibold"
                  >
                    Gravar Parecer
                  </button>
                </div>
              </form>
            )}

            {peerReviews.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Nenhum parecer emitido ainda.</p>
            ) : (
              <div className="space-y-3">
                {peerReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {rev.tituloParecer}
                      </div>
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {rev.notaRigorMetodologico}/5
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {rev.reviewerName} · {new Date(rev.createdAt).toLocaleDateString('pt-BR')}
                    </div>
                    <p className="mt-2 text-slate-700 dark:text-slate-300 leading-relaxed font-serif whitespace-pre-line">
                      {rev.parecerTexto}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </article>

        {/* Barra Lateral Técnica SciELO */}
        {!focusedReading && (
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-4 print:hidden">
            {/* Sumário se houver seções HTML */}
            {tocHeadings.length > 0 && (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                  Sumário do Artigo
                </h3>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {tocHeadings.map((h) => (
                    <li
                      key={h.id}
                      style={{ paddingLeft: `${Math.max(0, h.level - 1) * 10}px` }}
                      className="truncate"
                    >
                      {h.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Citação Rápida */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                  Como Citar (Cópia Rápida)
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenCitationsModal(publication)}
                  className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  Ver todos (10)
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['abnt', 'apa', 'bibtex'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => handleQuickCopy(fmt)}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1 uppercase"
                  >
                    {copiedQuick === fmt ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedQuick === fmt ? 'Copiado' : fmt}</span>
                  </button>
                ))}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] font-serif text-slate-700 dark:text-slate-300 leading-relaxed">
                {allCitations.abnt}
              </div>
            </div>

            {/* Ficha Técnica */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Ficha Bibliográfica
              </h3>
              <dl className="space-y-1.5 text-slate-700 dark:text-slate-300">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Área CNPq</dt>
                  <dd className="font-medium text-right">{publication.areaConhecimentoCnpq}</dd>
                </div>
                {publication.doi && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">DOI</dt>
                    <dd className="font-mono text-right break-all">
                      <a
                        href={`https://doi.org/${encodeURIComponent(publication.doi)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 dark:text-blue-400 hover:underline"
                      >
                        {publication.doi}
                      </a>
                    </dd>
                  </div>
                )}
                {publication.arxivId && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">arXiv</dt>
                    <dd className="font-mono text-right">{publication.arxivId}</dd>
                  </div>
                )}
                {(publication.issn || publication.isbn) && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{publication.issn ? 'ISSN' : 'ISBN'}</dt>
                    <dd className="font-mono text-right">{publication.issn || publication.isbn}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Licença</dt>
                  <dd className="text-right">{publication.licenca || 'CC-BY 4.0'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Visualizações</dt>
                  <dd className="font-mono tabular-nums">{publication.visualizacoes || 0}</dd>
                </div>
              </dl>
            </div>

            {/* Palavras-chave clicáveis */}
            {publication.palavrasChave.length > 0 && (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-blue-600" />
                  <span>Palavras-chave (Filtrar Catálogo)</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {publication.palavrasChave.map((kw, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => onFilterByKeyword(kw)}
                      className="text-[11px] px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Artigos Relacionados Locais */}
            {localRelated.length > 0 && (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                  Relacionados no Acervo
                </h3>
                <div className="space-y-2">
                  {localRelated.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onOpenPublication(rel)}
                      className="block w-full text-left p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-50 dark:hover:bg-blue-950/30 border border-slate-200 dark:border-slate-700/60 transition-colors"
                    >
                      <div className="text-xs font-serif font-semibold text-blue-700 dark:text-blue-400 line-clamp-2">
                        {rel.titulo}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {rel.anoPublicacao} · {rel.totalCitacoes} cit.
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};

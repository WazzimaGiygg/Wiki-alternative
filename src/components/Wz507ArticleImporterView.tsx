import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Sparkles,
  Globe,
  Ban,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Download,
  FileText,
  ExternalLink,
  RefreshCw,
  ArrowLeft,
  Send,
  Edit3,
  Layers,
  Quote,
  GraduationCap,
  ShieldCheck,
  Database,
  Eye,
  Code2,
  BookmarkCheck,
  Crown,
} from 'lucide-react';
import { UserProfile, WikiArticle, WikiPage } from '../types';
import { StorageService } from '../services/storageService';
import { parseWikitext } from '../utils/wikitextParser';
import { sanitizeHtml } from '../utils/sanitizeHtml';
import {
  AllReferenceFormats,
  ReferenceFormatKey,
  REFERENCE_FORMAT_LABELS,
  generateAllReferenceFormats,
} from '../utils/citationFormatter';
import {
  isBlockedWikipediaUrl,
  standardizeToWikiMarkdown,
} from '../utils/wikiMarkdownStandardizer';
import {
  CORE_SCHOLAR_PACKS,
  ExternalWikiFetchResult,
  ScientificRepositoryId,
  TrendingScientificWork,
  TrendingSortMode,
  adaptArticleLocallyStandardized,
  adaptArticleWithGemini,
  downloadCitationFile,
  externalWikiToSourceInput,
  fetchExternalWikiArticle,
  fetchTrendingScientificArticles,
  scientificWorkToSourceInput,
} from '../services/wz507ImporterService';

export interface Wz507ArticleImporterViewProps {
  currentUser: UserProfile | null;
  pages?: WikiPage[];
  embeddedInAdmin?: boolean;
  onNavigateBack?: () => void;
  onNavigateToAcademic?: () => void;
  onLoginClick?: () => void;
  onPublishArticle?: (
    articleData: Partial<WikiArticle> & { titulo: string; pageUid: string; descricao: string },
    editSummary: string
  ) => Promise<void>;
  onOpenInEditor?: (draft: Partial<WikiArticle> & { titulo: string; pageUid: string; descricao: string }) => void;
  onSelectArticle?: (articleId: string) => void;
}

type ImporterTab = 'scientific' | 'external-wiki' | 'studio';

const REPOSITORY_TABS: Array<{ id: ScientificRepositoryId; label: string; hint: string }> = [
  { id: 'all', label: 'Todos Repositórios', hint: 'SciELO + OpenAlex + Crossref + Europe PMC + DOAJ' },
  { id: 'scielo', label: 'SciELO Brasil / Global', hint: 'Periódicos SciELO indexados em tempo real' },
  { id: 'openalex', label: 'OpenAlex', hint: 'Grafo científico global por citações' },
  { id: 'crossref', label: 'Crossref', hint: 'DOIs e periódicos revisados por pares' },
  { id: 'europe_pmc', label: 'Europe PMC', hint: 'Ciências da vida e biomedicina abertas' },
  { id: 'doaj', label: 'DOAJ', hint: 'Diretório de periódicos de acesso aberto' },
];

const REFERENCE_FORMAT_ORDER: ReferenceFormatKey[] = [
  'abnt',
  'apa',
  'vancouver',
  'ieee',
  'mla',
  'chicago',
  'harvard',
  'bibtex',
  'ris',
  'wikiMarkup',
];

export const Wz507ArticleImporterView: React.FC<Wz507ArticleImporterViewProps> = ({
  currentUser,
  pages: propPages,
  embeddedInAdmin = false,
  onNavigateBack,
  onNavigateToAcademic,
  onLoginClick,
  onPublishArticle,
  onOpenInEditor,
  onSelectArticle,
}) => {
  const [activeTab, setActiveTab] = useState<ImporterTab>('scientific');
  const [availablePages, setAvailablePages] = useState<WikiPage[]>(propPages || []);

  // Estado Científico (WZ5.07.1KW.00)
  const [sciQuery, setSciQuery] = useState('inteligencia artificial ciencia aberta');
  const [sciRepo, setSciRepo] = useState<ScientificRepositoryId>('all');
  const [sciSort, setSciSort] = useState<TrendingSortMode>('cited_by_count');
  const [sciLoading, setSciLoading] = useState(false);
  const [sciError, setSciError] = useState<string | null>(null);
  const [sciWorks, setSciWorks] = useState<TrendingScientificWork[]>([]);
  const [sciSourcesChecked, setSciSourcesChecked] = useState<string[]>([]);
  const [sciFetchedAt, setSciFetchedAt] = useState<string | null>(null);
  const [quickCiteWork, setQuickCiteWork] = useState<TrendingScientificWork | null>(null);

  // Estado Wiki Externa (WZ5.07.PA.00)
  const [wikiUrl, setWikiUrl] = useState('');
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState<string | null>(null);
  const [fetchedWiki, setFetchedWiki] = useState<ExternalWikiFetchResult | null>(null);

  // Estado Gemini & Estúdio Wiki Markdown (WZ5.07.22H.00 + WZ5.07.LY.00 + WZ5.07.MH.00)
  const [adaptingId, setAdaptingId] = useState<string | null>(null);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [studioNotice, setStudioNotice] = useState<string | null>(null);
  const [studioEngineLabel, setStudioEngineLabel] = useState<'gemini-ai-studio' | 'local-standardizer' | null>(null);
  const [studioModelUsed, setStudioModelUsed] = useState<string | null>(null);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftCategory, setDraftCategory] = useState('Ciência & Academia');
  const [draftLanguage, setDraftLanguage] = useState('Português');
  const [draftPageUid, setDraftPageUid] = useState('wikiworldweb_info');
  const [draftTagsText, setDraftTagsText] = useState('WZ5.07, Biblioteca Científica');
  const [draftMarkdown, setDraftMarkdown] = useState('');
  const [draftReferences, setDraftReferences] = useState<AllReferenceFormats | null>(null);
  const [studioViewMode, setStudioViewMode] = useState<'split' | 'markdown' | 'preview'>('split');

  // Estado de Cópia e Publicação
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedArticleId, setPublishedArticleId] = useState<string | null>(null);

  const isBureaucratOrAdmin = useMemo(() => {
    if (!currentUser || currentUser.isGuest) return false;
    return (
      currentUser.role === 'admin' ||
      currentUser.role === 'moderador' ||
      currentUser.email === 'pedrohenriquecardonaperes@gmail.com' ||
      Boolean(currentUser.group && (currentUser.group.includes('burocrata') || currentUser.group.includes('moderador')))
    );
  }, [currentUser]);

  const wikiUrlIsBlockedWikipedia = useMemo(() => {
    return wikiUrl.trim().length > 0 && isBlockedWikipediaUrl(wikiUrl.trim());
  }, [wikiUrl]);

  // Carrega coleções disponíveis caso não passadas por prop
  useEffect(() => {
    if (propPages && propPages.length > 0) {
      setAvailablePages(propPages);
      setDraftPageUid((prev) => propPages[0]?.uid || prev);
      return;
    }
    StorageService.getPages()
      .then((list) => {
        if (list.length > 0) {
          setAvailablePages(list);
          setDraftPageUid((prev) => list[0]?.uid || prev);
        }
      })
      .catch(() => {});
  }, [propPages]);

  // Carrega artigos mais acessados iniciais no carregamento
  const runTrendingSearch = async (
    overrideQuery?: string,
    overrideRepo?: ScientificRepositoryId,
    overrideSort?: TrendingSortMode
  ) => {
    setSciLoading(true);
    setSciError(null);
    try {
      const res = await fetchTrendingScientificArticles({
        query: overrideQuery !== undefined ? overrideQuery : sciQuery,
        repository: overrideRepo !== undefined ? overrideRepo : sciRepo,
        sortBy: overrideSort !== undefined ? overrideSort : sciSort,
        limit: 18,
      });
      setSciWorks(res.works || []);
      setSciSourcesChecked(res.sourcesChecked || []);
      setSciFetchedAt(res.fetchedAt || new Date().toISOString());
    } catch (err: any) {
      setSciError(err?.message || 'Erro ao consultar repositórios científicos em tempo real.');
    } finally {
      setSciLoading(false);
    }
  };

  useEffect(() => {
    runTrendingSearch('ciencia aberta educacao brasil', 'all', 'cited_by_count');
  }, []);

  const handleFetchExternalWiki = async (e: React.FormEvent) => {
    e.preventDefault();
    setWikiError(null);
    setFetchedWiki(null);
    if (wikiUrlIsBlockedWikipedia) {
      setWikiError(
        'Regra WZ5.07.PA.00: Fontes da Wikipédia e projetos da Fundação Wikimedia são bloqueadas. Utilize outra wiki técnica, acadêmica ou comunitária.'
      );
      return;
    }
    setWikiLoading(true);
    try {
      const result = await fetchExternalWikiArticle(wikiUrl);
      setFetchedWiki(result);
    } catch (err: any) {
      setWikiError(err?.message || 'Não foi possível importar esta wiki externa.');
    } finally {
      setWikiLoading(false);
    }
  };

  const applyStudioDraft = (payload: {
    title: string;
    summary: string;
    category: string;
    language: string;
    tags: string[];
    wikiMarkdown: string;
    references: AllReferenceFormats;
    engine: 'gemini-ai-studio' | 'local-standardizer';
    modelUsed?: string;
    notice: string;
  }) => {
    setDraftTitle(payload.title);
    setDraftSummary(payload.summary);
    setDraftCategory(payload.category);
    setDraftLanguage(payload.language);
    setDraftTagsText(payload.tags.join(', '));
    setDraftMarkdown(payload.wikiMarkdown);
    setDraftReferences(payload.references);
    setStudioEngineLabel(payload.engine);
    setStudioModelUsed(payload.modelUsed || null);
    setStudioError(null);
    setStudioNotice(payload.notice);
    setPublishedArticleId(null);
    setActiveTab('studio');
  };

  const handleImportScientificWithGemini = async (work: TrendingScientificWork, categoryOverride?: string) => {
    setAdaptingId(work.id);
    setStudioError(null);
    const sourceMeta = scientificWorkToSourceInput(work);
    const rawContent = [
      `Título original: ${work.title}`,
      work.authors.length ? `Autores: ${work.authors.join('; ')}` : '',
      work.journal ? `Periódico/Fonte: ${work.journal} (${work.year})` : `Ano: ${work.year}`,
      work.doi ? `DOI: ${work.doi}` : '',
      `URL: ${work.url}`,
      work.concepts?.length ? `Conceitos-chave: ${work.concepts.join(', ')}` : '',
      `\nResumo / Abstract:\n${work.abstract || 'Conteúdo indexado em repositório científico aberto.'}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const res = await adaptArticleWithGemini({
        sourceKind: 'scientific',
        title: work.title,
        rawContent,
        sourceMeta,
        targetCategory: categoryOverride || work.concepts?.[0] || 'Ciência & Academia',
        targetLanguage: 'Português',
      });
      const usedFallback = res.modelUsed.includes('fallback');
      applyStudioDraft({
        title: res.title,
        summary: res.summary,
        category: res.category,
        language: res.language,
        tags: res.tags,
        wikiMarkdown: res.wikiMarkdown,
        references: res.references,
        engine: usedFallback ? 'local-standardizer' : 'gemini-ai-studio',
        modelUsed: usedFallback ? undefined : res.modelUsed,
        notice: usedFallback
          ? 'Artigo importado e adaptado para Wiki Markdown pelo padronizador local WZ5.07 (modo estático/gratuito) com referências em todos os formatos.'
          : `Artigo importado e adaptado para Wiki Markdown via Gemini (${res.modelUsed}) com referências em todos os formatos.`,
      });
    } catch (err: any) {
      setSciError(err?.message || 'Erro ao adaptar com Gemini. Você também pode usar a padronização local.');
      setStudioError(err?.message || null);
    } finally {
      setAdaptingId(null);
    }
  };

  const handleImportScientificLocal = (work: TrendingScientificWork) => {
    const sourceMeta = scientificWorkToSourceInput(work);
    const res = adaptArticleLocallyStandardized({
      title: work.title,
      bodyText: `== Síntese do Estudo ==\n${work.abstract || 'Artigo científico indexado em tempo real.'}\n\n== Dados Bibliográficos ==\nPublicado em ${work.year}${work.journal ? ` no periódico '''${work.journal}'''` : ''}${work.doi ? ` (DOI: ${work.doi})` : ''}.`,
      summary: work.abstract?.slice(0, 220),
      category: work.concepts?.[0] || 'Ciência & Academia',
      language: 'Português',
      repositoryTag: work.repositoryLabel,
      sourceMeta,
    });
    applyStudioDraft({
      title: res.title,
      summary: res.summary,
      category: res.category,
      language: res.language,
      tags: res.tags,
      wikiMarkdown: res.wikiMarkdown,
      references: res.references,
      engine: 'local-standardizer',
      notice: 'Artigo padronizado determinísticamente para Wiki Markdown + todos os formatos de citação.',
    });
  };

  const handleImportWikiWithGemini = async (wiki: ExternalWikiFetchResult) => {
    setAdaptingId('external-wiki');
    setWikiError(null);
    setStudioError(null);
    try {
      const res = await adaptArticleWithGemini({
        sourceKind: 'external_wiki',
        title: wiki.title,
        rawContent: wiki.textContent,
        sourceMeta: externalWikiToSourceInput(wiki),
        targetCategory: wiki.categories[0] || 'Conhecimento & Wikis Externas',
        targetLanguage: 'Português',
      });
      const usedFallback = res.modelUsed.includes('fallback');
      applyStudioDraft({
        title: res.title,
        summary: res.summary,
        category: res.category,
        language: res.language,
        tags: res.tags,
        wikiMarkdown: res.wikiMarkdown,
        references: res.references,
        engine: usedFallback ? 'local-standardizer' : 'gemini-ai-studio',
        modelUsed: usedFallback ? undefined : res.modelUsed,
        notice: usedFallback
          ? `Wiki externa (${wiki.siteName}) padronizada localmente para Wiki Markdown (modo estático/gratuito).`
          : `Wiki externa (${wiki.siteName}) adaptada via Gemini (${res.modelUsed}) para Wiki Markdown.`,
      });
    } catch (err: any) {
      setWikiError(err?.message || 'Erro ao adaptar wiki externa com Gemini.');
      setStudioError(err?.message || null);
    } finally {
      setAdaptingId(null);
    }
  };

  const handleImportWikiLocal = (wiki: ExternalWikiFetchResult) => {
    const sourceMeta = externalWikiToSourceInput(wiki);
    const res = adaptArticleLocallyStandardized({
      title: wiki.title,
      bodyText: wiki.textContent,
      summary: wiki.summary,
      category: wiki.categories[0] || 'Conhecimento & Wikis Externas',
      language: 'Português',
      repositoryTag: wiki.siteName,
      sourceMeta,
    });
    applyStudioDraft({
      title: res.title,
      summary: res.summary,
      category: res.category,
      language: res.language,
      tags: res.tags,
      wikiMarkdown: res.wikiMarkdown,
      references: res.references,
      engine: 'local-standardizer',
      notice: `Wiki externa (${wiki.siteName}) padronizada localmente para Wiki Markdown.`,
    });
  };

  const handleReStandardizeDraft = () => {
    if (!draftTitle.trim() && !draftMarkdown.trim()) return;
    const standardized = standardizeToWikiMarkdown({
      rawContent: draftMarkdown,
      title: draftTitle || 'Artigo Importado',
      category: draftCategory || 'Geral',
      references: draftReferences || undefined,
      extraCategories: draftTagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setDraftMarkdown(standardized.wikitext);
    setDraftReferences(standardized.references);
    setStudioNotice('Texto padronizado segundo a gramática oficial WikiWorldWeb (WZ5.07.LY.00).');
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePublishToWiki = async () => {
    if (!currentUser || currentUser.isGuest) {
      setStudioError('Faça login para publicar este artigo na WikiWorldWeb.');
      if (onLoginClick) onLoginClick();
      return;
    }
    if (!draftTitle.trim() || !draftMarkdown.trim()) {
      setStudioError('Preencha o título e o conteúdo Wiki Markdown antes de publicar.');
      return;
    }

    setIsPublishing(true);
    setStudioError(null);
    try {
      const cleanTitle = draftTitle.trim();
      const extraTags = draftTagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const ensured = standardizeToWikiMarkdown({
        rawContent: draftMarkdown,
        title: cleanTitle,
        category: draftCategory.trim() || 'Ciência & Academia',
        references: draftReferences || undefined,
        extraCategories: extraTags,
      });

      const articlePayload: Partial<WikiArticle> & {
        titulo: string;
        pageUid: string;
        descricao: string;
      } = {
        titulo: cleanTitle,
        pageUid: draftPageUid || availablePages[0]?.uid || 'wikiworldweb_info',
        descricao: ensured.wikitext,
        resumo: draftSummary.trim() || ensured.wikitext.slice(0, 180),
        categoria: draftCategory.trim() || ensured.categories[0] || 'Ciência & Academia',
        idioma: draftLanguage.trim() || 'Português',
        tags: Array.from(new Set([...ensured.categories, ...extraTags])),
      };

      const editSummary = `Importação & Adaptação WZ5.07 (${
        studioEngineLabel === 'gemini-ai-studio' ? 'Gemini AI Studio' : 'Padronizador Wiki'
      })`;

      if (onPublishArticle) {
        await onPublishArticle(articlePayload, editSummary);
      } else {
        const saved = await StorageService.saveArticle(articlePayload, currentUser, editSummary, false);
        setPublishedArticleId(saved.id);
      }

      setStudioNotice(`Artigo "${cleanTitle}" publicado com sucesso na WikiWorldWeb!`);
    } catch (err: any) {
      setStudioError(err?.message || 'Não foi possível publicar o artigo.');
    } finally {
      setIsPublishing(false);
    }
  };

  const renderedPreviewHtml = useMemo(() => {
    if (!draftMarkdown.trim()) return '';
    try {
      const parsed = parseWikitext(draftMarkdown, undefined, draftTitle || 'Pré-visualização');
      return sanitizeHtml(parsed.html);
    } catch {
      return '';
    }
  }, [draftMarkdown, draftTitle]);

  const complianceChecks = useMemo(() => {
    const md = draftMarkdown || '';
    const hasHeading = /^={1,6}\s*[^=\n]+\s*={1,6}$/m.test(md);
    const hasRawMarkdownHash = /^#\s+\S+/m.test(md);
    const hasRefs = /\{\{Reflist\}\}/i.test(md) || /==\s*Refer[êe]ncias\s*==/i.test(md);
    const hasAllRefFormats = /ABNT/i.test(md) && /APA/i.test(md) && /BibTeX/i.test(md) && /Vancouver/i.test(md);
    const hasNoWikipediaLink = !/https?:\/\/([a-z0-9-]+\.)?wikipedia\.org/i.test(md);
    return {
      hasHeading,
      hasRawMarkdownHash,
      hasRefs,
      hasAllRefFormats,
      hasNoWikipediaLink,
    };
  }, [draftMarkdown]);

  const quickCiteFormats = useMemo(() => {
    if (!quickCiteWork) return null;
    return generateAllReferenceFormats(scientificWorkToSourceInput(quickCiteWork));
  }, [quickCiteWork]);

  return (
    <div
      id="wz507-article-importer"
      className={
        embeddedInAdmin
          ? 'max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-slate-900 dark:text-slate-100'
          : 'max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-slate-900 dark:text-slate-100'
      }
    >
      {/* Cabeçalho Institucional espelhando Biblioteca Científica WazzimaGiygg Acadêmico */}
      <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-slate-900 dark:bg-blue-700 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  Update WZ5.07 do WikiWorldWeb
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-700 dark:text-slate-300">
                  Biblioteca Científica — WazzimaGiygg Acadêmico
                </span>
                {isBureaucratOrAdmin && (
                  <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 font-semibold text-purple-800 dark:text-purple-300">
                    <Crown className="w-3 h-3" />
                    Modo Burocrata Ativo
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-bold tracking-tight text-slate-900 dark:text-white mt-1">
                Central de Importação Científica, Wikis Externas & Adaptação Gemini
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
                Consulte em tempo real os artigos mais acessados de SciELO, OpenAlex, Crossref, Europe PMC e DOAJ ou importe de wikis externas (com bloqueio estrito da Wikipédia), adaptando automaticamente com Gemini para Wiki Markdown e referências completas.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onNavigateToAcademic && (
              <button
                type="button"
                onClick={onNavigateToAcademic}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                <span>Wiki Universitário</span>
              </button>
            )}
            {onNavigateBack && !embeddedInAdmin && (
              <button
                type="button"
                onClick={onNavigateBack}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar</span>
              </button>
            )}
          </div>
        </div>

        {/* Navegação de Módulos WZ5.07 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('scientific')}
            className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
              activeTab === 'scientific'
                ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-950 dark:text-blue-100'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Database className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">SciELO & Repositórios Científicos</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Artigos mais acessados em tempo real
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
              {sciWorks.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('external-wiki')}
            className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
              activeTab === 'external-wiki'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-950 dark:text-emerald-100'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Wikis Externas (Sem Wikipédia)</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Importação direta com filtro anti-Wikimedia
                </div>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
              FILTRO
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
              activeTab === 'studio'
                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-950 dark:text-indigo-100'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Estúdio Wiki Markdown & Referências</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Gemini AI Studio + 10 formatos de citação
                </div>
              </div>
            </div>
            <span className="text-xs font-mono font-bold tabular-nums px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
              {draftMarkdown ? 'Pronto' : 'Vazio'}
            </span>
          </button>
        </div>
      </header>

      {/* ================================================================= */}
      {/* ABA 1: REPOSITÓRIOS CIENTÍFICOS EM TEMPO REAL (WZ5.07.1KW.00)     */}
      {/* ================================================================= */}
      {activeTab === 'scientific' && (
        <section className="space-y-5">
          {/* Painel de Busca e Pacotes Temáticos (Biblioteca Científica) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runTrendingSearch();
              }}
              className="flex flex-col md:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={sciQuery}
                  onChange={(e) => setSciQuery(e.target.value)}
                  placeholder="Buscar por tema, DOI, autor, título ou palavra-chave no SciELO / OpenAlex / Crossref..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={sciSort}
                onChange={(e) => {
                  const val = e.target.value as TrendingSortMode;
                  setSciSort(val);
                  runTrendingSearch(sciQuery, sciRepo, val);
                }}
                className="px-3 py-2.5 text-xs font-semibold rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="cited_by_count">Mais Acessados / Citados</option>
                <option value="recency">Publicações Mais Recentes</option>
              </select>

              <button
                type="submit"
                disabled={sciLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap shrink-0 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${sciLoading ? 'animate-spin' : ''}`} />
                <span>{sciLoading ? 'Consultando APIs...' : 'Consultar em Tempo Real'}</span>
              </button>
            </form>

            {/* Seletor de Repositório */}
            <div className="flex flex-wrap gap-1.5">
              {REPOSITORY_TABS.map((repo) => (
                <button
                  key={repo.id}
                  type="button"
                  title={repo.hint}
                  onClick={() => {
                    setSciRepo(repo.id);
                    runTrendingSearch(sciQuery, repo.id, sciSort);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition whitespace-nowrap shrink-0 ${
                    sciRepo === repo.id
                      ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {repo.label}
                </button>
              ))}
            </div>

            {/* Coleções Temáticas Curadas (WazzimaGiygg Acadêmico) */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Coleções Temáticas Rápidas (Espelho WazzimaGiygg Acadêmico):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {CORE_SCHOLAR_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => {
                      setSciQuery(pack.query);
                      setSciRepo(pack.repository);
                      runTrendingSearch(pack.query, pack.repository, sciSort);
                    }}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-blue-50/60 dark:hover:bg-blue-950/30 hover:border-blue-400 text-left transition"
                  >
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      {pack.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {pack.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {sciSourcesChecked.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-2">
                <span>
                  Bases consultadas em tempo real: <strong>{sciSourcesChecked.join(', ')}</strong>
                </span>
                {sciFetchedAt && (
                  <span className="tabular-nums">
                    Atualizado em {new Date(sciFetchedAt).toLocaleTimeString('pt-BR')}
                  </span>
                )}
              </div>
            )}
          </div>

          {sciError && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">{sciError}</div>
            </div>
          )}

          {/* Lista de Trabalhos Científicos */}
          {sciLoading ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
              <RefreshCw className="w-7 h-7 animate-spin text-blue-600 mx-auto" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Consultando SciELO, OpenAlex, Crossref, Europe PMC e DOAJ em tempo real...
              </p>
            </div>
          ) : sciWorks.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-xs text-slate-500">
              Nenhum artigo encontrado para esta consulta. Tente termos mais amplos ou selecione outro repositório.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {sciWorks.map((work) => {
                const isAdaptingThis = adaptingId === work.id;
                return (
                  <article
                    key={work.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-blue-400 dark:hover:border-blue-600 transition"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 font-bold">
                            {work.repositoryLabel}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {work.year}
                          </span>
                          {work.isOpenAccess && (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-semibold">
                              Acesso Aberto
                            </span>
                          )}
                        </div>
                        <span className="font-mono font-bold tabular-nums text-slate-700 dark:text-slate-300">
                          {work.citedByCount.toLocaleString('pt-BR')} citações
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-serif font-bold text-slate-900 dark:text-white leading-snug">
                        {work.title}
                      </h3>

                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        {work.authors.length > 0 ? work.authors.slice(0, 4).join('; ') : 'Autor institucional'}
                        {work.authors.length > 4 ? ' et al.' : ''}
                        {work.journal ? ` — ${work.journal}` : ''}
                      </div>

                      {work.doi && (
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                          DOI: {work.doi}
                        </div>
                      )}

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                        {work.abstract || 'Resumo não fornecido pela API de origem; metadados bibliográficos disponíveis.'}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setQuickCiteWork(work)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                        >
                          <Quote className="w-3.5 h-3.5 text-blue-600" />
                          <span>Citar (10 Formatos)</span>
                        </button>
                        <a
                          href={work.pdfUrl || work.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{work.pdfUrl ? 'PDF Original' : 'Fonte'}</span>
                        </a>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleImportScientificLocal(work)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                          title="Gerar rascunho Wiki Markdown padronizado localmente sem IA"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Wiki Markdown</span>
                        </button>
                        <button
                          type="button"
                          disabled={isAdaptingThis}
                          onClick={() => handleImportScientificWithGemini(work)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-[11px] font-bold whitespace-nowrap shrink-0 transition"
                        >
                          {isAdaptingThis ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>{isAdaptingThis ? 'Adaptando...' : 'Adaptar via Gemini'}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* ABA 2: WIKIS EXTERNAS — EXCETO WIKIPÉDIA (WZ5.07.PA.00)           */}
      {/* ================================================================= */}
      {activeTab === 'external-wiki' && (
        <section className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                  Importador de Wikis Externas (Exceto Wikipédia & Wikimedia)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Importe artigos técnicos e enciclopédicos de wikis independentes (ex.: ArchWiki, MDN, Fandom, Wikis universitárias MediaWiki/DokuWiki) e converta-os diretamente para a gramática e citações do WikiWorldWeb. Domínios da Wikipédia/Wikimedia são estritamente bloqueados.
                </p>
              </div>
            </div>

            <form onSubmit={handleFetchExternalWiki} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="url"
                value={wikiUrl}
                onChange={(e) => {
                  setWikiUrl(e.target.value);
                  setWikiError(null);
                }}
                placeholder="https://wiki.archlinux.org/title/... ou outro artigo de wiki externa (não-Wikipédia)"
                className="flex-1 px-4 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={wikiLoading || wikiUrlIsBlockedWikipedia || !wikiUrl.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap shrink-0 transition"
              >
                {wikiLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{wikiLoading ? 'Extraindo Wiki...' : 'Importar Artigo'}</span>
              </button>
            </form>

            {wikiUrlIsBlockedWikipedia && (
              <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 text-xs flex items-start gap-2.5">
                <Ban className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Domínio bloqueado (Regra WZ5.07.PA.00):</strong> Artigos da Wikipédia e projetos da Fundação Wikimedia (wikipedia.org, wikimedia.org, wikidata.org, wiktionary.org, etc.) não podem ser importados nesta ferramenta.
                </div>
              </div>
            )}

            {wikiError && !wikiUrlIsBlockedWikipedia && (
              <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>{wikiError}</div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Exemplos compatíveis:</span>
              {[
                { label: 'ArchWiki (Linux)', url: 'https://wiki.archlinux.org/title/Linux' },
                { label: 'MDN Docs (JavaScript)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
                { label: 'Wiki.js Docs', url: 'https://docs.requarks.io/en/home' },
              ].map((ex) => (
                <button
                  key={ex.url}
                  type="button"
                  onClick={() => {
                    setWikiUrl(ex.url);
                    setWikiError(null);
                  }}
                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium text-slate-700 dark:text-slate-300"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          {fetchedWiki && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 flex-wrap text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold">
                      {fetchedWiki.siteName}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-600 dark:text-slate-300">
                      Motor: {fetchedWiki.engineGuess}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {fetchedWiki.wordCount} palavras
                    </span>
                  </div>
                  <h3 className="text-lg font-serif font-bold text-slate-900 dark:text-white mt-1.5">
                    {fetchedWiki.title}
                  </h3>
                  <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                    {fetchedWiki.canonicalUrl}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleImportWikiLocal(fetchedWiki)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Padronizar Localmente</span>
                  </button>
                  <button
                    type="button"
                    disabled={adaptingId === 'external-wiki'}
                    onClick={() => handleImportWikiWithGemini(fetchedWiki)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap shrink-0 transition"
                  >
                    {adaptingId === 'external-wiki' ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {adaptingId === 'external-wiki' ? 'Adaptando com Gemini...' : 'Adaptar via Gemini AI Studio'}
                    </span>
                  </button>
                </div>
              </div>

              {fetchedWiki.headings.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                    Estrutura de Seções Detectada ({fetchedWiki.headings.length}):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {fetchedWiki.headings.slice(0, 14).map((h, i) => (
                      <span
                        key={`${h.text}-${i}`}
                        className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      >
                        {h.text}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 max-h-72 overflow-y-auto text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-sans">
                {fetchedWiki.textContent.slice(0, 4500)}
                {fetchedWiki.textContent.length > 4500 ? '\n\n[... prévia truncada no visor; o conteúdo integral será usado na adaptação ...]' : ''}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* ABA 3: ESTÚDIO WIKI MARKDOWN & TODAS AS REFERÊNCIAS (WZ5.07.LY/MH)*/}
      {/* ================================================================= */}
      {activeTab === 'studio' && (
        <section className="space-y-5">
          {studioNotice && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{studioNotice}</span>
              </div>
              {publishedArticleId && onSelectArticle && (
                <button
                  type="button"
                  onClick={() => onSelectArticle(publishedArticleId)}
                  className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold whitespace-nowrap shrink-0"
                >
                  Abrir Artigo Publicado
                </button>
              )}
            </div>
          )}

          {studioError && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{studioError}</span>
            </div>
          )}

          {/* Barra de Metadados + Checklist de Padronização WZ5.07.LY.00 */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 flex-wrap">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Padronização Canônica Wiki Markdown & Publicação
                </h2>
                {studioEngineLabel && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300">
                    {studioEngineLabel === 'gemini-ai-studio'
                      ? `Gemini Inside AI Studio (${studioModelUsed || 'gemini-4-hydrogen'})`
                      : 'Padronizador Determinístico Local'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleReStandardizeDraft}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Reaplicar Padrão Wiki</span>
                </button>
                {onOpenInEditor && (
                  <button
                    type="button"
                    disabled={!draftTitle.trim() && !draftMarkdown.trim()}
                    onClick={() =>
                      onOpenInEditor({
                        titulo: draftTitle || 'Artigo Importado WZ5.07',
                        pageUid: draftPageUid || availablePages[0]?.uid || 'wikiworldweb_info',
                        descricao: draftMarkdown,
                        resumo: draftSummary,
                        categoria: draftCategory,
                        idioma: draftLanguage,
                        tags: draftTagsText
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Abrir no Editor Completo</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isPublishing || !draftTitle.trim() || !draftMarkdown.trim()}
                  onClick={handlePublishToWiki}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap shrink-0 transition"
                >
                  {isPublishing ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{isPublishing ? 'Publicando...' : 'Publicar no Wiki-Site'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Título do Verbete
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Título padronizado na Wiki"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Coleção de Destino
                </label>
                <select
                  value={draftPageUid}
                  onChange={(e) => setDraftPageUid(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {availablePages.length === 0 ? (
                    <option value="wikiworldweb_info">wikiworldweb_info</option>
                  ) : (
                    availablePages.map((p) => (
                      <option key={p.uid} value={p.uid}>
                        {p.titulo} ({p.uid})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Categoria Principal
                </label>
                <input
                  type="text"
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Tags (separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={draftTagsText}
                  onChange={(e) => setDraftTagsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Indicadores de Conformidade Automática */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] pt-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold ${
                  complianceChecks.hasHeading && !complianceChecks.hasRawMarkdownHash
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Sintaxe Wiki (= Seção = sem # solto)</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold ${
                  complianceChecks.hasRefs && complianceChecks.hasAllRefFormats
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Referências Multiformato + Reflist</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold ${
                  complianceChecks.hasNoWikipediaLink
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                }`}
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Livre de Wikipédia</span>
              </span>

              <div className="ml-auto flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-800">
                {(
                  [
                    { id: 'split', label: 'Dividido', icon: Layers },
                    { id: 'markdown', label: 'Wikitext', icon: Code2 },
                    { id: 'preview', label: 'Prévia Wiki', icon: Eye },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setStudioViewMode(mode.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                        studioViewMode === mode.id
                          ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 border border-slate-200 dark:border-slate-700'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editor Wikitext + Preview Sanitized */}
            <div
              className={`grid gap-4 ${
                studioViewMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {(studioViewMode === 'split' || studioViewMode === 'markdown') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>Código Fonte Wiki Markdown / Wikitext</span>
                    <button
                      type="button"
                      onClick={() => handleCopyText('studio-md', draftMarkdown)}
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {copiedKey === 'studio-md' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === 'studio-md' ? 'Copiado!' : 'Copiar Wikitext'}</span>
                    </button>
                  </div>
                  <textarea
                    value={draftMarkdown}
                    onChange={(e) => setDraftMarkdown(e.target.value)}
                    rows={18}
                    placeholder="Selecione um artigo científico ou wiki externa para gerar o Wikitext padronizado..."
                    className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono text-xs text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {(studioViewMode === 'split' || studioViewMode === 'preview') && (
                <div className="space-y-1.5 min-w-0">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Renderização Oficial WikiWorldWeb (parseWikitext)
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 h-[438px] overflow-y-auto">
                    {renderedPreviewHtml ? (
                      <div
                        className="wiki-rendered-content font-wiki-body text-sm leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: renderedPreviewHtml }}
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        Nenhum conteúdo para pré-visualizar ainda.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Painel Completo de Referências em Todos os Formatos (WZ5.07.MH.00) */}
          {draftReferences && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Quote className="w-4 h-4 text-blue-600" />
                    <span>Referências Geradas em Todos os Formatos (WZ5.07.MH.00)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    ABNT NBR 6023, APA 7ª, Vancouver, IEEE, MLA 9ª, Chicago, Harvard, BibTeX, RIS e Wiki Markup.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadCitationFile(
                        draftReferences.bibtex,
                        `${(draftTitle || 'referencia').slice(0, 32).replace(/\W+/g, '_')}.bib`
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Baixar .bib</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCitationFile(
                        draftReferences.ris,
                        `${(draftTitle || 'referencia').slice(0, 32).replace(/\W+/g, '_')}.ris`,
                        'application/x-research-info-systems;charset=utf-8'
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-600" />
                    <span>Baixar .ris</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {REFERENCE_FORMAT_ORDER.map((fmtKey) => {
                  const meta = REFERENCE_FORMAT_LABELS[fmtKey];
                  const val = draftReferences[fmtKey];
                  const isMono = fmtKey === 'bibtex' || fmtKey === 'ris' || fmtKey === 'wikiMarkup';
                  return (
                    <div
                      key={fmtKey}
                      className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-blue-700 dark:text-blue-400">
                          {meta.label}{' '}
                          <span className="font-normal text-[10px] text-slate-500">({meta.hint})</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(`studio-${fmtKey}`, val)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 whitespace-nowrap shrink-0"
                        >
                          {copiedKey === `studio-${fmtKey}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === `studio-${fmtKey}` ? 'Copiado!' : 'Copiar'}</span>
                        </button>
                      </div>
                      {isMono ? (
                        <pre className="font-mono text-[11px] text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-pre-wrap select-all">
                          {val}
                        </pre>
                      ) : (
                        <div className="font-serif text-slate-800 dark:text-slate-200 leading-relaxed select-all">
                          {val}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* MODAL RÁPIDO DE TODOS OS FORMATOS DE REFERÊNCIA (CARD CIENTÍFICO) */}
      {/* ================================================================= */}
      {quickCiteWork && quickCiteFormats && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="min-w-0 pr-4">
                <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white truncate">
                  Referências Bibliográficas Completas
                </h3>
                <p className="text-xs text-slate-500 truncate">{quickCiteWork.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setQuickCiteWork(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
              >
                Fechar
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 pb-2">
                <button
                  type="button"
                  onClick={() => downloadCitationFile(quickCiteFormats.bibtex, 'artigo_wz507.bib')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Baixar .bib</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCitationFile(
                      quickCiteFormats.ris,
                      'artigo_wz507.ris',
                      'application/x-research-info-systems;charset=utf-8'
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="w-3.5 h-3.5 text-blue-600" />
                  <span>Baixar .ris</span>
                </button>
              </div>

              {REFERENCE_FORMAT_ORDER.map((fmtKey) => {
                const meta = REFERENCE_FORMAT_LABELS[fmtKey];
                const val = quickCiteFormats[fmtKey];
                const isMono = fmtKey === 'bibtex' || fmtKey === 'ris' || fmtKey === 'wikiMarkup';
                return (
                  <div
                    key={fmtKey}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-blue-700 dark:text-blue-400">
                        {meta.label} <span className="font-normal text-[10px] text-slate-500">({meta.hint})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText(`modal-${fmtKey}`, val)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600"
                      >
                        {copiedKey === `modal-${fmtKey}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedKey === `modal-${fmtKey}` ? 'Copiado!' : 'Copiar'}</span>
                      </button>
                    </div>
                    {isMono ? (
                      <pre className="font-mono text-[11px] bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-pre-wrap select-all">
                        {val}
                      </pre>
                    ) : (
                      <div className="font-serif text-slate-800 dark:text-slate-200 leading-relaxed select-all">
                        {val}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import {
  Bot,
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Lock,
  Play,
  FileText,
  Eye,
  Code2,
  ExternalLink,
  ArrowLeft,
  CheckSquare,
  Square,
  Loader2,
  SlidersHorizontal,
  PlusCircle,
  Ban,
  Tags,
  Link2,
  BookCheck,
  ShieldAlert,
  Sparkles,
  LogIn,
} from 'lucide-react';
import {
  WikiArticle,
  WikiPage,
  UserProfile,
} from '../types';
import {
  WikiBotId,
  BotSeverity,
  ManualArticleAuditResult,
  ManualIrregularityFinding,
  ApplyIrregularityNoticesResult,
} from '../types/bots';
import { BotAgentService } from '../services/botAgentService';
import { parseWikitext } from '../utils/wikitextParser';
import { sanitizeHtml } from '../utils/sanitizeHtml';

interface BotIrregularitiesAuditViewProps {
  articles: WikiArticle[];
  pages: WikiPage[];
  currentUser?: UserProfile | null;
  onArticlesUpdated?: () => Promise<void> | void;
  onSelectArticle?: (articleId: string) => void;
  onOpenEditor?: (article: WikiArticle) => void;
  onNavigateToBotDashboard?: () => void;
  onNavigateBack?: () => void;
  onLoginClick?: () => void;
}

const INSPECTABLE_BOTS: Array<{
  id: WikiBotId;
  label: string;
  templateLabel: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'citation-verifier',
    label: 'Verificador de Citações',
    templateLabel: '{{Sem-fontes}} / {{Mais fontes}}',
    description: 'Detecta artigos extensos sem referências (<ref>) ou com domínios suspeitos.',
    icon: <BookCheck size={14} className="text-amber-600 dark:text-amber-400" />,
  },
  {
    id: 'quality-audit',
    label: 'Auditoria de Qualidade',
    templateLabel: '{{Esboço}} / {{Revisão}}',
    description: 'Identifica esboços curtos, falta de seções e marcação wikitexto desbalanceada.',
    icon: <Sparkles size={14} className="text-blue-600 dark:text-blue-400" />,
  },
  {
    id: 'broken-links',
    label: 'Links Externos',
    templateLabel: '{{Links-quebrados}}',
    description: 'Aponta URLs HTTP não criptografadas ou com pontuação anexada por engano.',
    icon: <Link2 size={14} className="text-orange-600 dark:text-orange-400" />,
  },
  {
    id: 'categorization',
    label: 'Categorização',
    templateLabel: '{{Sem-categoria}}',
    description: 'Sinaliza artigos classificados apenas como Geral sem categoria temática.',
    icon: <Tags size={14} className="text-indigo-600 dark:text-indigo-400" />,
  },
  {
    id: 'anti-vandalism',
    label: 'Anti-Vandalismo',
    templateLabel: '{{Aviso-vandalismo}}',
    description: 'Detecta flood de caracteres repetidos ou padrões anômalos de texto de teste.',
    icon: <ShieldAlert size={14} className="text-rose-600 dark:text-rose-400" />,
  },
  {
    id: 'lgpd-moderator',
    label: 'Conformidade LGPD',
    templateLabel: '{{Alerta-LGPD}}',
    description: 'Verifica possível exposição de CPF, CNPJ, cartão ou e-mail pessoal privado.',
    icon: <Lock size={14} className="text-rose-700 dark:text-rose-400" />,
  },
  {
    id: 'spam-links',
    label: 'Anti-Spam: Links',
    templateLabel: '{{Suspeita de spam}}',
    description: 'Detecta excesso de URLs externas, encurtadores, TLDs suspeitos e links de afiliado.',
    icon: <Link2 size={14} className="text-rose-600 dark:text-rose-400" />,
  },
  {
    id: 'spam-promo',
    label: 'Anti-Spam: Promoção',
    templateLabel: '{{Suspeita de spam}}',
    description: 'Identifica linguagem comercial/publicitária, chamadas para WhatsApp/Telegram e caça-cliques.',
    icon: <ShieldAlert size={14} className="text-rose-600 dark:text-rose-400" />,
  },
  {
    id: 'spam-content',
    label: 'Anti-Spam: Conteúdo',
    templateLabel: '{{Suspeita de spam}}',
    description: 'Aponta parágrafos duplicados, keyword stuffing, flood ou páginas de propaganda curta.',
    icon: <Sparkles size={14} className="text-rose-600 dark:text-rose-400" />,
  },
];

type ResultStatusFilter = 'all' | 'missing_notice' | 'already_covered' | 'clean' | 'locked';

export const BotIrregularitiesAuditView: React.FC<BotIrregularitiesAuditViewProps> = ({
  articles,
  pages,
  currentUser,
  onArticlesUpdated,
  onSelectArticle,
  onOpenEditor,
  onNavigateToBotDashboard,
  onNavigateBack,
  onLoginClick,
}) => {
  const [selectedBots, setSelectedBots] = useState<WikiBotId[]>(
    INSPECTABLE_BOTS.map((b) => b.id)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [pageUidFilter, setPageUidFilter] = useState('all');
  const [minSeverity, setMinSeverity] = useState<BotSeverity>('info');
  const [targetScope, setTargetScope] = useState<'filtered' | 'selected'>('filtered');
  const [preSelectedArticleIds, setPreSelectedArticleIds] = useState<Set<string>>(new Set());

  const [auditResults, setAuditResults] = useState<ManualArticleAuditResult[] | null>(null);
  const [statusFilter, setStatusFilter] = useState<ResultStatusFilter>('all');
  const [inspectedArticleId, setInspectedArticleId] = useState<string | null>(null);

  // Per-article irregularity toggles (key = `${articleId}:${finding.id}`)
  const [uncheckedFindingKeys, setUncheckedFindingKeys] = useState<Set<string>>(new Set());
  const [batchCheckedArticleIds, setBatchCheckedArticleIds] = useState<Set<string>>(new Set());

  const [previewMode, setPreviewMode] = useState<'rendered' | 'wikitext'>('rendered');
  const [isApplyingId, setIsApplyingId] = useState<string | null>(null);
  const [isBatchApplying, setIsBatchApplying] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);
  const [applyLogs, setApplyLogs] = useState<ApplyIrregularityNoticesResult[]>([]);

  const isGuestOrLoggedOut = !currentUser || currentUser.isGuest;
  const isBanned = !!currentUser?.isBanned;
  const canWriteArticles = !isGuestOrLoggedOut && !isBanned && currentUser?.permissions?.canEdit !== false;

  const categoriesList = useMemo(() => {
    const set = new Set<string>();
    articles.forEach((a) => {
      if (a.categoria && a.categoria.trim()) set.add(a.categoria.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [articles]);

  const articleById = useMemo(
    () => new Map<string, WikiArticle>(articles.map((a) => [a.id, a])),
    [articles]
  );

  const pageTitleByUid = useMemo(
    () => new Map<string, string>(pages.map((p) => [p.uid, p.titulo])),
    [pages]
  );

  const candidateArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      if (categoryFilter !== 'all' && (a.categoria || 'Geral') !== categoryFilter) return false;
      if (pageUidFilter !== 'all' && a.pageUid !== pageUidFilter) return false;
      if (q) {
        const hay = `${a.titulo} ${a.categoria || ''} ${a.descricao || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, searchQuery, categoryFilter, pageUidFilter]);

  const toggleBot = (botId: WikiBotId) => {
    setSelectedBots((prev) =>
      prev.includes(botId) ? prev.filter((id) => id !== botId) : [...prev, botId]
    );
  };

  const togglePreSelectArticle = (articleId: string) => {
    setPreSelectedArticleIds((prev) => {
      const next = new Set(prev);
      if (next.has(articleId)) next.delete(articleId);
      else next.add(articleId);
      return next;
    });
  };

  const handleRunManualVerification = () => {
    if (selectedBots.length === 0) {
      setActionFeedback({
        type: 'warning',
        message: 'Selecione pelo menos um bot verificador antes de iniciar a auditoria manual.',
      });
      return;
    }

    const pool =
      targetScope === 'selected' && preSelectedArticleIds.size > 0
        ? candidateArticles.filter((a) => preSelectedArticleIds.has(a.id))
        : candidateArticles;

    if (pool.length === 0) {
      setActionFeedback({
        type: 'warning',
        message: 'Nenhum artigo corresponde aos filtros ou seleção atual.',
      });
      return;
    }

    const results = BotAgentService.inspectArticlesManual(pool, {
      selectedBots,
      minSeverity,
      pages,
      currentUser,
    });

    // Order with missing notices first, then already covered, then clean
    results.sort((a, b) => {
      if (b.missingCount !== a.missingCount) return b.missingCount - a.missingCount;
      if (b.irregularities.length !== a.irregularities.length) {
        return b.irregularities.length - a.irregularities.length;
      }
      return a.articleTitle.localeCompare(b.articleTitle, 'pt-BR');
    });

    setAuditResults(results);
    setUncheckedFindingKeys(new Set());
    const autoBatchIds = new Set(
      results
        .filter((r) => r.missingCount > 0 && !r.isLockedForCurrentUser)
        .map((r) => r.articleId)
    );
    setBatchCheckedArticleIds(autoBatchIds);

    const firstWithFindings =
      results.find((r) => r.missingCount > 0) ||
      results.find((r) => r.irregularities.length > 0) ||
      results[0] ||
      null;
    setInspectedArticleId(firstWithFindings ? firstWithFindings.articleId : null);

    const totalMissing = results.reduce((acc, r) => acc + r.missingCount, 0);
    const totalCovered = results.reduce((acc, r) => acc + r.alreadyCoveredCount, 0);
    setActionFeedback({
      type: totalMissing > 0 ? 'warning' : 'success',
      message: `Verificação manual concluída em ${results.length} artigo(s): ${totalMissing} irregularidade(s) sem pré-definição na página e ${totalCovered} já coberta(s) por aviso existente.`,
    });
  };

  const reInspectArticlesInResults = (updatedArticlesList: WikiArticle[]) => {
    if (!auditResults) return;
    const auditedIds = new Set(auditResults.map((r) => r.articleId));
    const pool = updatedArticlesList.filter((a) => auditedIds.has(a.id));
    const refreshed = BotAgentService.inspectArticlesManual(pool, {
      selectedBots,
      minSeverity,
      pages,
      currentUser,
    });
    refreshed.sort((a, b) => {
      if (b.missingCount !== a.missingCount) return b.missingCount - a.missingCount;
      if (b.irregularities.length !== a.irregularities.length) {
        return b.irregularities.length - a.irregularities.length;
      }
      return a.articleTitle.localeCompare(b.articleTitle, 'pt-BR');
    });
    setAuditResults(refreshed);
    setBatchCheckedArticleIds(
      new Set(
        refreshed
          .filter((r) => r.missingCount > 0 && !r.isLockedForCurrentUser)
          .map((r) => r.articleId)
      )
    );
  };

  const auditStats = useMemo(() => {
    if (!auditResults) {
      return {
        totalAudited: 0,
        withIrregularities: 0,
        totalMissingNotices: 0,
        totalAlreadyCovered: 0,
        articlesNeedingInsertion: 0,
      };
    }
    return {
      totalAudited: auditResults.length,
      withIrregularities: auditResults.filter((r) => r.irregularities.length > 0).length,
      totalMissingNotices: auditResults.reduce((acc, r) => acc + r.missingCount, 0),
      totalAlreadyCovered: auditResults.reduce((acc, r) => acc + r.alreadyCoveredCount, 0),
      articlesNeedingInsertion: auditResults.filter((r) => r.missingCount > 0).length,
    };
  }, [auditResults]);

  const filteredResults = useMemo(() => {
    if (!auditResults) return [];
    return auditResults.filter((r) => {
      if (statusFilter === 'missing_notice') return r.missingCount > 0;
      if (statusFilter === 'already_covered') return r.irregularities.length > 0 && r.missingCount === 0;
      if (statusFilter === 'clean') return r.irregularities.length === 0;
      if (statusFilter === 'locked') return r.isLockedForCurrentUser;
      return true;
    });
  }, [auditResults, statusFilter]);

  const inspectedResult = useMemo(() => {
    if (!auditResults || !inspectedArticleId) return null;
    return auditResults.find((r) => r.articleId === inspectedArticleId) || null;
  }, [auditResults, inspectedArticleId]);

  const inspectedArticle = useMemo(() => {
    if (!inspectedResult) return null;
    return articleById.get(inspectedResult.articleId) || null;
  }, [inspectedResult, articleById]);

  const selectedIrregularitiesForInspected = useMemo(() => {
    if (!inspectedResult) return [];
    return inspectedResult.irregularities.filter(
      (item) =>
        !item.alreadyHasNotice &&
        !uncheckedFindingKeys.has(`${inspectedResult.articleId}:${item.finding.id}`)
    );
  }, [inspectedResult, uncheckedFindingKeys]);

  const inspectedPreviewBuild = useMemo(() => {
    if (!inspectedArticle || !inspectedResult) {
      return { updatedContent: '', insertedTemplates: [], skippedAlreadyPresent: [] };
    }
    return BotAgentService.buildArticleWithInsertedNotices(
      inspectedArticle.descricao || '',
      selectedIrregularitiesForInspected
    );
  }, [inspectedArticle, inspectedResult, selectedIrregularitiesForInspected]);

  const renderedPreviewHtml = useMemo(() => {
    if (!inspectedArticle) return '';
    const sourceText =
      inspectedPreviewBuild.insertedTemplates.length > 0
        ? inspectedPreviewBuild.updatedContent
        : inspectedArticle.descricao || '';
    const parsed = parseWikitext(sourceText, undefined, inspectedArticle.titulo);
    return sanitizeHtml(parsed.html);
  }, [inspectedArticle, inspectedPreviewBuild]);

  const toggleFindingSelection = (articleId: string, findingId: string) => {
    const key = `${articleId}:${findingId}`;
    setUncheckedFindingKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleBatchArticle = (articleId: string) => {
    setBatchCheckedArticleIds((prev) => {
      const next = new Set(prev);
      if (next.has(articleId)) next.delete(articleId);
      else next.add(articleId);
      return next;
    });
  };

  const handleApplySingleArticle = async (
    result: ManualArticleAuditResult,
    specificIrregularities?: ManualIrregularityFinding[]
  ) => {
    const article = articleById.get(result.articleId);
    if (!article) return;

    if (!canWriteArticles) {
      setActionFeedback({
        type: 'error',
        message: isGuestOrLoggedOut
          ? 'Faça login em sua conta para inserir pré-definições de aviso nas páginas dos artigos.'
          : 'Sua conta não possui permissão ativa para editar páginas.',
      });
      return;
    }

    if (result.isLockedForCurrentUser) {
      setActionFeedback({
        type: 'error',
        message: `O artigo "${article.titulo}" está protegido (${result.lockReason || 'Moderação'}) e exige perfil de moderador ou administrador.`,
      });
      return;
    }

    const toApply =
      specificIrregularities ||
      result.irregularities.filter(
        (it) => !it.alreadyHasNotice && !uncheckedFindingKeys.has(`${result.articleId}:${it.finding.id}`)
      );

    if (toApply.length === 0) {
      setActionFeedback({
        type: 'warning',
        message: `Nenhuma pré-definição nova selecionada para "${article.titulo}" (ou todas as irregularidades já possuem aviso na página).`,
      });
      return;
    }

    setIsApplyingId(article.id);
    try {
      const applyRes = await BotAgentService.applyMissingIrregularityNotices(article, toApply, currentUser);
      setApplyLogs((prev) => [applyRes, ...prev].slice(0, 40));

      if (applyRes.error) {
        setActionFeedback({
          type: 'error',
          message: `Falha ao atualizar "${article.titulo}": ${applyRes.error}`,
        });
      } else if (!applyRes.updated) {
        setActionFeedback({
          type: 'warning',
          message: `Nenhuma alteração necessária em "${article.titulo}": a pré-definição correspondente já estava presente.`,
        });
      } else {
        setActionFeedback({
          type: 'success',
          message: `Pré-definição(ões) inserida(s) em "${article.titulo}": ${applyRes.insertedTemplates.join(' ')}`,
        });
        if (onArticlesUpdated) {
          await onArticlesUpdated();
        }
        // Refresh local audit view against updated articles snapshot
        const updatedSnapshot = articles.map((a) =>
          a.id === article.id ? { ...a, descricao: applyRes.previewAfter, versao: (a.versao || 1) + 1 } : a
        );
        reInspectArticlesInResults(updatedSnapshot);
      }
    } finally {
      setIsApplyingId(null);
    }
  };

  const handleBatchApplySelected = async () => {
    if (!auditResults) return;
    if (!canWriteArticles) {
      setActionFeedback({
        type: 'error',
        message: 'É necessário estar conectado com permissão de edição para aplicar avisos em lote.',
      });
      return;
    }

    const targets = auditResults.filter(
      (r) =>
        batchCheckedArticleIds.has(r.articleId) &&
        r.missingCount > 0 &&
        !r.isLockedForCurrentUser
    );

    if (targets.length === 0) {
      setActionFeedback({
        type: 'warning',
        message: 'Nenhum artigo selecionado possui pré-definições faltantes editáveis.',
      });
      return;
    }

    setIsBatchApplying(true);
    setBatchProgress({ done: 0, total: targets.length });

    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    const updatedMap = new Map<string, string>();
    const newLogs: ApplyIrregularityNoticesResult[] = [];

    try {
      for (let i = 0; i < targets.length; i++) {
        const item = targets[i];
        const art = articleById.get(item.articleId);
        if (!art) {
          setBatchProgress({ done: i + 1, total: targets.length });
          continue;
        }
        const missingItems = item.irregularities.filter((it) => !it.alreadyHasNotice);
        const res = await BotAgentService.applyMissingIrregularityNotices(art, missingItems, currentUser);
        newLogs.push(res);

        if (res.error) errorCount++;
        else if (res.updated) {
          updatedCount++;
          updatedMap.set(art.id, res.previewAfter);
        } else {
          skippedCount++;
        }
        setBatchProgress({ done: i + 1, total: targets.length });
      }

      if (newLogs.length > 0) {
        setApplyLogs((prev) => [...newLogs, ...prev].slice(0, 60));
      }

      if (updatedCount > 0 && onArticlesUpdated) {
        await onArticlesUpdated();
      }

      const updatedSnapshot = articles.map((a) =>
        updatedMap.has(a.id)
          ? { ...a, descricao: updatedMap.get(a.id)!, versao: (a.versao || 1) + 1 }
          : a
      );
      reInspectArticlesInResults(updatedSnapshot);

      setActionFeedback({
        type: errorCount > 0 ? 'warning' : 'success',
        message: `Aplicação em lote concluída: ${updatedCount} página(s) atualizada(s), ${skippedCount} já possuía(m) aviso, ${errorCount} erro(s).`,
      });
    } finally {
      setIsBatchApplying(false);
      setBatchProgress(null);
    }
  };

  const eligibleBatchCount = useMemo(() => {
    if (!auditResults) return 0;
    return auditResults.filter(
      (r) =>
        batchCheckedArticleIds.has(r.articleId) &&
        r.missingCount > 0 &&
        !r.isLockedForCurrentUser
    ).length;
  }, [auditResults, batchCheckedArticleIds,]);

  const severityLabel = (sev: BotSeverity) => {
    if (sev === 'critical') return 'Crítico';
    if (sev === 'warning') return 'Aviso';
    return 'Informativo';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5 font-sans">
      {/* Top Bar Contract: Breadcrumb + Title on left, max 2 primary actions on right */}
      <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <nav className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={onNavigateBack}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
            >
              WikiWorldWeb
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={onNavigateToBotDashboard || onNavigateBack}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
            >
              Special:Bots
            </button>
            <span>/</span>
            <span className="text-slate-800 dark:text-slate-200 font-semibold">
              Special:BotIrregularidades
            </span>
          </nav>

          <div className="flex items-center gap-2.5">
            <Bot size={20} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Verificação Manual de Irregularidades & Pré-definições de Aviso
            </h1>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
            Inspecione artigos manualmente pelos robôs verificadores. Quando uma irregularidade for detectada e a página ainda não possuir uma pré-definição de aviso equivalente, insira o marcador diretamente no verbete sem duplicações.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onNavigateToBotDashboard && (
            <button
              type="button"
              onClick={onNavigateToBotDashboard}
              className="whitespace-nowrap shrink-0 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Painel de Bots</span>
            </button>
          )}

          <button
            id="btn-run-manual-bot-audit"
            type="button"
            onClick={handleRunManualVerification}
            disabled={selectedBots.length === 0 || candidateArticles.length === 0}
            className="whitespace-nowrap shrink-0 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer"
          >
            <Play size={14} />
            <span>Executar Verificação Manual</span>
          </button>
        </div>
      </header>

      {/* Authentication / Feedback Banner */}
      {isGuestOrLoggedOut && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <Lock size={15} className="text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              Modo leitura: você pode executar todas as verificações manuais e pré-visualizar os avisos, mas é necessário entrar em uma conta para gravar pré-definições nas páginas.
            </span>
          </div>
          {onLoginClick && (
            <button
              type="button"
              onClick={onLoginClick}
              className="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogIn size={13} />
              <span>Entrar na Conta</span>
            </button>
          )}
        </div>
      )}

      {actionFeedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
            actionFeedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : actionFeedback.type === 'warning'
              ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {actionFeedback.type === 'success' ? (
              <CheckCircle2 size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : actionFeedback.type === 'warning' ? (
              <AlertTriangle size={15} className="text-amber-600 dark:text-amber-400 shrink-0" />
            ) : (
              <AlertCircle size={15} className="text-rose-600 dark:text-rose-400 shrink-0" />
            )}
            <span className="break-words">{actionFeedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="text-[11px] font-semibold opacity-75 hover:opacity-100 shrink-0 cursor-pointer"
          >
            Dispensar
          </button>
        </div>
      )}

      {/* Control Strip: Bots & Article Scope */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {/* Bot Selection Row */}
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
              <SlidersHorizontal size={14} className="text-indigo-600 dark:text-indigo-400" />
              <span>1. Selecionar Bots Verificadores & Regras de Pré-definição</span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <button
                type="button"
                onClick={() => setSelectedBots(INSPECTABLE_BOTS.map((b) => b.id))}
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
              >
                Marcar todos
              </button>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <button
                type="button"
                onClick={() => setSelectedBots([])}
                className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold cursor-pointer"
              >
                Limpar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {INSPECTABLE_BOTS.map((bot) => {
              const active = selectedBots.includes(bot.id);
              return (
                <button
                  key={bot.id}
                  type="button"
                  onClick={() => toggleBot(bot.id)}
                  className={`p-3 rounded-lg border text-left transition cursor-pointer flex items-start gap-2.5 ${
                    active
                      ? 'border-indigo-500 dark:border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 opacity-75'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {active ? (
                      <CheckSquare size={15} className="text-indigo-600 dark:text-indigo-400" />
                    ) : (
                      <Square size={15} className="text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      {bot.icon}
                      <span className="truncate">{bot.label}</span>
                    </div>
                    <div className="font-mono text-[10px] text-indigo-700 dark:text-indigo-300 truncate">
                      {bot.templateLabel}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {bot.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scope & Filter Row */}
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-900 dark:text-white">
              2. Escopo da Verificação Manual ({candidateArticles.length}{' '}
              {candidateArticles.length === 1 ? 'artigo elegível' : 'artigos elegíveis'})
            </span>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-[11px]">
              <button
                type="button"
                onClick={() => setTargetScope('filtered')}
                className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                  targetScope === 'filtered'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Todos os Filtrados ({candidateArticles.length})
              </button>
              <button
                type="button"
                onClick={() => setTargetScope('selected')}
                className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                  targetScope === 'selected'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Seleção Específica ({preSelectedArticleIds.size})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar título ou conteúdo..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={pageUidFilter}
              onChange={(e) => setPageUidFilter(e.target.value)}
              aria-label="Filtrar por coleção"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            >
              <option value="all">Todas as coleções</option>
              {pages.map((p) => (
                <option key={p.uid} value={p.uid}>
                  {p.titulo} ({p.uid})
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filtrar por categoria"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            >
              <option value="all">Todas as categorias</option>
              {categoriesList.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={minSeverity}
              onChange={(e) => setMinSeverity(e.target.value as BotSeverity)}
              aria-label="Severidade mínima"
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            >
              <option value="info">Severidade: Todas (Info+)</option>
              <option value="warning">Severidade: Aviso e Crítico</option>
              <option value="critical">Severidade: Somente Crítico</option>
            </select>
          </div>

          {targetScope === 'selected' && (
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {candidateArticles.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Nenhum artigo encontrado com os filtros informados.
                </div>
              ) : (
                candidateArticles.map((art) => {
                  const checked = preSelectedArticleIds.has(art.id);
                  return (
                    <label
                      key={art.id}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePreSelectArticle(art.id)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {art.titulo}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono shrink-0 tabular-nums">
                        {art.categoria || 'Geral'} · v{art.versao || 1}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          )}
        </div>
      </section>

      {/* Pre-execution Empty State or Audit Results Workspace */}
      {!auditResults ? (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
            <ShieldCheck size={24} />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Pronto para verificação manual de irregularidades
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              O motor analisará cada verbete contra os bots selecionados, checará se a página já possui pré-definições de aviso equivalentes (como <code className="font-mono">{'{{Sem-fontes}}'}</code>, <code className="font-mono">{'{{Revisão}}'}</code>, <code className="font-mono">{'{{Esboço}}'}</code> ou <code className="font-mono">{'{{Ambox}}'}</code>) e preparará apenas as inserções faltantes.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunManualVerification}
            disabled={selectedBots.length === 0 || candidateArticles.length === 0}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer"
          >
            <Play size={14} />
            <span>Verificar {targetScope === 'selected' && preSelectedArticleIds.size > 0 ? preSelectedArticleIds.size : candidateArticles.length} Artigo(s) Agora</span>
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {/* Flat Summary Strip (tabular numerals, hairline dividers, zero nested cards) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="p-4">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Artigos Auditados
              </div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {auditStats.totalAudited}
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Com Irregularidades
              </div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {auditStats.withIrregularities}
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                Sem Pré-definição (Faltantes)
              </div>
              <div className="mt-1 text-xl font-bold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                {auditStats.totalMissingNotices}
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                Já Cobertas por Aviso Existente
              </div>
              <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                {auditStats.totalAlreadyCovered}
              </div>
            </div>
          </div>

          {/* Filter & Batch Toolbar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(
                [
                  { id: 'all', label: `Todos (${auditResults.length})` },
                  {
                    id: 'missing_notice',
                    label: `Faltando Aviso (${auditStats.articlesNeedingInsertion})`,
                  },
                  {
                    id: 'already_covered',
                    label: `Já Sinalizados (${auditResults.filter((r) => r.irregularities.length > 0 && r.missingCount === 0).length})`,
                  },
                  {
                    id: 'clean',
                    label: `Regulares (${auditResults.filter((r) => r.irregularities.length === 0).length})`,
                  },
                  {
                    id: 'locked',
                    label: `Protegidos (${auditResults.filter((r) => r.isLockedForCurrentUser).length})`,
                  },
                ] as Array<{ id: ResultStatusFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer tabular-nums ${
                    statusFilter === tab.id
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              id="btn-batch-insert-notices"
              type="button"
              onClick={handleBatchApplySelected}
              disabled={isBatchApplying || !canWriteArticles || eligibleBatchCount === 0}
              className="whitespace-nowrap shrink-0 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer tabular-nums"
            >
              {isBatchApplying ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>
                    Aplicando {batchProgress ? `${batchProgress.done}/${batchProgress.total}` : '...'}
                  </span>
                </>
              ) : (
                <>
                  <PlusCircle size={14} />
                  <span>Inserir Faltantes nos Selecionados ({eligibleBatchCount})</span>
                </>
              )}
            </button>
          </div>

          {/* Master-Detail Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left: High-density audit results table */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {filteredResults.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Nenhum artigo encontrado nesta categoria de status.
                </div>
              ) : (
                <div className="overflow-x-auto max-h-[680px] overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="py-2.5 pl-3 pr-2 w-8">
                          <span className="sr-only">Selecionar</span>
                        </th>
                        <th className="py-2.5 px-2">Artigo</th>
                        <th className="py-2.5 px-2 text-right whitespace-nowrap">Achados</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">Estado da Página</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {filteredResults.map((r) => {
                        const isSelectedRow = inspectedArticleId === r.articleId;
                        const canBatchSelect = r.missingCount > 0 && !r.isLockedForCurrentUser;
                        return (
                          <tr
                            key={r.articleId}
                            onClick={() => setInspectedArticleId(r.articleId)}
                            className={`cursor-pointer transition ${
                              isSelectedRow
                                ? 'bg-indigo-50/70 dark:bg-indigo-950/30'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            <td
                              className="py-2.5 pl-3 pr-2 align-middle"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                disabled={!canBatchSelect}
                                checked={canBatchSelect && batchCheckedArticleIds.has(r.articleId)}
                                onChange={() => toggleBatchArticle(r.articleId)}
                                aria-label={`Selecionar ${r.articleTitle}`}
                                className="rounded border-slate-300 text-indigo-600 disabled:opacity-30 cursor-pointer"
                              />
                            </td>

                            <td className="py-2.5 px-2 min-w-0">
                              <div className="font-semibold text-slate-900 dark:text-white truncate max-w-[230px] sm:max-w-[260px]">
                                {r.articleTitle}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[250px] tabular-nums">
                                {pageTitleByUid.get(r.pageUid) || r.pageUid} · {r.categoria || 'Geral'} · v{r.versao || 1}
                              </div>
                            </td>

                            <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                              {r.irregularities.length}
                            </td>

                            <td className="py-2.5 px-3 text-right whitespace-nowrap font-semibold text-[11px] tabular-nums">
                              {r.isLockedForCurrentUser ? (
                                <span className="text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                                  <Lock size={11} /> Protegido
                                </span>
                              ) : r.missingCount > 0 ? (
                                <span className="text-amber-700 dark:text-amber-400">
                                  Falta{r.missingCount > 1 ? 'm' : ''} {r.missingCount} aviso{r.missingCount > 1 ? 's' : ''}
                                </span>
                              ) : r.alreadyCoveredCount > 0 ? (
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  Aviso já presente ({r.alreadyCoveredCount})
                                </span>
                              ) : (
                                <span className="text-slate-400 dark:text-slate-500">Regular</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right: Detailed Article Irregularity & Predefinition Inspector */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {!inspectedResult || !inspectedArticle ? (
                <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  Selecione um artigo na tabela ao lado para inspecionar irregularidades e pré-definições de aviso.
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {/* Article Header */}
                  <div className="p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white break-words">
                        {inspectedArticle.titulo}
                      </h2>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        Autor: {inspectedArticle.autor || 'Desconhecido'} · Coleção:{' '}
                        {pageTitleByUid.get(inspectedArticle.pageUid) || inspectedArticle.pageUid} · Versão{' '}
                        {inspectedArticle.versao || 1}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onSelectArticle && (
                        <button
                          type="button"
                          onClick={() => onSelectArticle(inspectedArticle.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ExternalLink size={12} />
                          <span>Abrir</span>
                        </button>
                      )}
                      {onOpenEditor && (
                        <button
                          type="button"
                          onClick={() => onOpenEditor(inspectedArticle)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <FileText size={12} />
                          <span>Editar</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Irregularities List */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        Irregularidades Detectadas ({inspectedResult.irregularities.length})
                      </span>
                      {inspectedResult.isLockedForCurrentUser && (
                        <span className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold inline-flex items-center gap-1">
                          <Lock size={12} /> {inspectedResult.lockReason || 'Protegido'}
                        </span>
                      )}
                    </div>

                    {inspectedResult.irregularities.length === 0 ? (
                      <div className="p-4 rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/20 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                        <CheckCircle2 size={16} className="shrink-0" />
                        <span>
                          Nenhuma irregularidade encontrada pelos bots selecionados neste artigo.
                        </span>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                        {inspectedResult.irregularities.map((item) => {
                          const key = `${inspectedResult.articleId}:${item.finding.id}`;
                          const isChecked = !item.alreadyHasNotice && !uncheckedFindingKeys.has(key);

                          return (
                            <div key={item.finding.id} className="p-3 space-y-2 text-xs">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2 min-w-0">
                                  {item.alreadyHasNotice ? (
                                    <CheckCircle2
                                      size={15}
                                      className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                                    />
                                  ) : (
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() =>
                                        toggleFindingSelection(inspectedResult.articleId, item.finding.id)
                                      }
                                      className="mt-0.5 rounded border-slate-300 text-indigo-600 cursor-pointer"
                                    />
                                  )}

                                  <div className="min-w-0 space-y-0.5">
                                    <div className="font-bold text-slate-900 dark:text-white">
                                      {item.finding.summary}
                                    </div>
                                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                      {item.rule.label} · {severityLabel(item.finding.severity)} · Bot:{' '}
                                      <span className="font-mono">{item.finding.botId}</span>
                                    </div>
                                  </div>
                                </div>

                                <span
                                  className={`text-[11px] font-semibold shrink-0 ${
                                    item.alreadyHasNotice
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'text-amber-700 dark:text-amber-400'
                                  }`}
                                >
                                  {item.alreadyHasNotice ? 'Já existe aviso' : 'Inserir aviso'}
                                </span>
                              </div>

                              {item.finding.details && (
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 pl-6 leading-relaxed">
                                  {item.finding.details}
                                </p>
                              )}

                              {item.alreadyHasNotice ? (
                                <div className="ml-6 px-2.5 py-1.5 rounded bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-[11px] text-emerald-900 dark:text-emerald-200 font-mono break-all">
                                  Pré-definição já encontrada na página: {item.matchedExistingTemplate}
                                </div>
                              ) : (
                                <div className="ml-6 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-indigo-700 dark:text-indigo-300 font-mono break-all">
                                  Será inserido ({item.rule.placement === 'top' ? 'topo' : 'rodapé'}):{' '}
                                  {item.proposedTemplateWikitext}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Preview & Insert Action Footer */}
                  {inspectedResult.missingCount > 0 && (
                    <div className="p-4 space-y-3 bg-slate-50/60 dark:bg-slate-950/40">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          Pré-visualização da Página Após Inserção
                        </span>

                        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 rounded-lg text-[11px]">
                          <button
                            type="button"
                            onClick={() => setPreviewMode('rendered')}
                            className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${
                              previewMode === 'rendered'
                                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                                : 'text-slate-500'
                            }`}
                          >
                            <Eye size={12} />
                            <span>Renderizado</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewMode('wikitext')}
                            className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer ${
                              previewMode === 'wikitext'
                                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                                : 'text-slate-500'
                            }`}
                          >
                            <Code2 size={12} />
                            <span>Wikitexto</span>
                          </button>
                        </div>
                      </div>

                      {previewMode === 'wikitext' ? (
                        <pre className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-mono text-slate-800 dark:text-slate-200 max-h-60 overflow-y-auto whitespace-pre-wrap break-words">
                          {inspectedPreviewBuild.insertedTemplates.length > 0
                            ? inspectedPreviewBuild.updatedContent
                            : inspectedArticle.descricao}
                        </pre>
                      ) : (
                        <div
                          className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 max-h-72 overflow-y-auto text-xs prose dark:prose-invert max-w-none"
                          dangerouslySetInnerHTML={{ __html: renderedPreviewHtml }}
                        />
                      )}

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {inspectedPreviewBuild.insertedTemplates.length} pré-definição(ões) nova(s) selecionada(s)
                        </span>

                        <button
                          id="btn-apply-single-article-notices"
                          type="button"
                          onClick={() =>
                            handleApplySingleArticle(
                              inspectedResult,
                              selectedIrregularitiesForInspected
                            )
                          }
                          disabled={
                            !canWriteArticles ||
                            inspectedResult.isLockedForCurrentUser ||
                            inspectedPreviewBuild.insertedTemplates.length === 0 ||
                            isApplyingId === inspectedResult.articleId
                          }
                          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                          {isApplyingId === inspectedResult.articleId ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              <span>Inserindo na Página...</span>
                            </>
                          ) : (
                            <>
                              <PlusCircle size={14} />
                              <span>Inserir Pré-definições na Página</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Session Insertion History Log */}
          {applyLogs.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 dark:text-white">
                  Registro de Inserções Executadas nesta Sessão ({applyLogs.length})
                </span>
                <button
                  type="button"
                  onClick={() => setApplyLogs([])}
                  className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  Limpar lista
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {applyLogs.map((log, idx) => (
                  <div
                    key={`${log.articleId}-${idx}`}
                    className="py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {log.articleTitle}
                      </span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      {log.error ? (
                        <span className="text-rose-600 dark:text-rose-400">{log.error}</span>
                      ) : log.updated ? (
                        <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                          Inserido: {log.insertedTemplates.join(', ')}
                        </span>
                      ) : (
                        <span className="text-slate-500">
                          Ignorado (pré-definição já existente na página)
                        </span>
                      )}
                    </div>
                    {log.updated ? (
                      <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        Página atualizada
                      </span>
                    ) : log.error ? (
                      <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 shrink-0 inline-flex items-center gap-1">
                        <Ban size={11} /> Não aplicado
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                        Sem duplicação
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

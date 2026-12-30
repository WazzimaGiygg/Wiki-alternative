import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sparkles,
  Search,
  Filter,
  Plus,
  Calendar,
  Tag,
  CheckCircle2,
  Cpu,
  Smartphone,
  ShieldCheck,
  Server,
  Palette,
  Wrench,
  Layers,
  ArrowRight,
  ExternalLink,
  Code2,
  User,
  Clock,
  RefreshCw,
  Trash2,
  Check,
  Copy,
  Info,
  Terminal,
  Share2,
  FileText,
  UploadCloud,
  FileCode,
  Download,
  AlertCircle,
  Eye,
  Sliders,
  X,
  Database,
  GitCommit,
  GitPullRequest,
  GitBranch,
  GitCompare,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  SlidersHorizontal,
  Zap,
  Bell,
  Wifi,
  Activity,
} from 'lucide-react';
import { SystemUpdateEntry, UserProfile } from '../types';
import { StorageService } from '../services/storageService';
import { useLanguage } from '../context/LanguageContext';
import {
  siteAutoUpdateService,
  SiteAutoUpdateConfig,
} from '../services/siteAutoUpdateService';
import {
  FirebaseExtensionSyncService,
  ExtensionVerificationResult,
  ExtensionRealtimeChangeEvent,
  SyncStateStatus,
} from '../services/firebaseExtensionSyncService';
import {
  GitHubDiffService,
  GitHubCommitSummary,
  GitHubCompareResult,
  GITHUB_REPO_CONFIG,
} from '../services/githubDiffService';
import { GitHubDiffViewer } from './GitHubDiffViewer';
import {
  exportGitHubUpdatesToPdf,
  sortCommitsByClassification,
  GitHubPdfClassificationMode,
} from '../utils/githubUpdatesPdfExport';
import { IMPLEMENTED_UPDATE_SPECS } from '../data/implementedUpdateSpecs';
import {
  BACKGROUND_LOG_TXT_UPDATE_ID,
  BACKGROUND_LOG_UPDATE_ID,
  backgroundLogService,
  openBackgroundLogModal,
} from '../services/backgroundLogService';

function isSafePdfUrl(url: string | undefined): url is string {
  if (!url) return false;
  return /^\/(?!\/)/.test(url) || /^https:\/\//i.test(url);
}

function renderHighlightWithUpdateId(text: string): React.ReactNode {
  const m = text.match(/^((?:WAL|WZ)[A-Za-z0-9._-]+(?:\s*&\s*(?:WAL|WZ)[A-Za-z0-9._-]+)*)\s*:\s*([\s\S]+)$/);
  if (!m) return text;
  return (
    <span className="leading-snug">
      <span className="inline-block font-mono text-[10px] font-bold px-1.5 py-0.5 mr-1.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 align-middle">
        {m[1]}
      </span>
      {m[2]}
    </span>
  );
}

interface SiteUpdatesViewProps {
  currentUser: UserProfile | null;
  onNavigateHome: () => void;
  onSelectSpecialPage?: (page: string) => void;
}

export const SiteUpdatesView: React.FC<SiteUpdatesViewProps> = ({
  currentUser,
  onNavigateHome,
}) => {
  const { t } = useLanguage();
  const [updates, setUpdates] = useState<SystemUpdateEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Aba principal ativa: 'github-diffs' | 'compare-diffs' | 'release-notes' | 'auto-update-settings' (3.05.11)
  const [activeMainTab, setActiveMainTab] = useState<'github-diffs' | 'compare-diffs' | 'release-notes' | 'auto-update-settings'>('github-diffs');

  // Estados do Módulo de Auto-Atualização conforme o uso & Firebase em Tempo Real (3.05.11)
  const [autoUpdateConfig, setAutoUpdateConfig] = useState<SiteAutoUpdateConfig>(() =>
    siteAutoUpdateService.getConfig()
  );
  const [autoUpdateStatus, setAutoUpdateStatus] = useState(() =>
    siteAutoUpdateService.getStatus()
  );
  const [firebaseSyncStatus, setFirebaseSyncStatus] = useState<SyncStateStatus>(() =>
    FirebaseExtensionSyncService.getInstance().getSyncStatus()
  );
  const [firebaseVerificationResult, setFirebaseVerificationResult] = useState<ExtensionVerificationResult | null>(null);
  const [isVerifyingFirebase, setIsVerifyingFirebase] = useState(false);
  const [isCheckingSiteUpdate, setIsCheckingSiteUpdate] = useState(false);
  const [firebaseEvents, setFirebaseEvents] = useState<ExtensionRealtimeChangeEvent[]>(() =>
    FirebaseExtensionSyncService.getInstance().getChangeHistory()
  );

  // Estados de Commits e Diffs do GitHub (WazzimaGiygg/Wiki-alternative)
  const [gitCommits, setGitCommits] = useState<GitHubCommitSummary[]>([]);
  const [loadingGitCommits, setLoadingGitCommits] = useState(true);
  const [gitSource, setGitSource] = useState<'github_api' | 'local_cache' | 'seed'>('seed');
  const [rateLimitRemaining, setRateLimitRemaining] = useState<number | undefined>();
  const [isRefreshingGitHub, setIsRefreshingGitHub] = useState(false);
  const [gitSearchQuery, setGitSearchQuery] = useState('');

  // Estados de Diffs expandidos por SHA
  const [expandedCommitShas, setExpandedCommitShas] = useState<Record<string, boolean>>({
    'e3e28bc5bc20086a4ff66db25eed67035ab16532': true, // Abre o commit mais recente por padrão
  });
  const [detailedCommitData, setDetailedCommitData] = useState<Record<string, GitHubCommitSummary>>({});
  const [loadingShaDiff, setLoadingShaDiff] = useState<string | null>(null);

  // Estados do Comparador de Diffs
  const [compareBaseSha, setCompareBaseSha] = useState<string>('');
  const [compareHeadSha, setCompareHeadSha] = useState<string>('');
  const [compareResult, setCompareResult] = useState<GitHubCompareResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  // Estados de Classificação e Exportação em PDF de Mudanças do GitHub
  const [gitSortMode, setGitSortMode] = useState<GitHubPdfClassificationMode>('date-desc');
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfClassification, setPdfClassification] = useState<GitHubPdfClassificationMode>('date-desc');
  const [pdfIncludeFiles, setPdfIncludeFiles] = useState(true);
  const [pdfIncludeStats, setPdfIncludeStats] = useState(true);
  const [pdfIncludeReleases, setPdfIncludeReleases] = useState(true);
  const [pdfOrientation, setPdfOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [previewPdf, setPreviewPdf] = useState<{ url: string; label: string; title: string } | null>(null);

  // Exporta as mudanças do GitHub e atualizações em PDF
  const handleExportPdf = async (customClassification?: GitHubPdfClassificationMode) => {
    setIsExportingPdf(true);
    try {
      const mode = customClassification || pdfClassification;
      await exportGitHubUpdatesToPdf(gitCommits, updates, {
        classification: mode,
        includeFiles: pdfIncludeFiles,
        includeStats: pdfIncludeStats,
        includeReleases: pdfIncludeReleases,
        orientation: pdfOrientation,
        generatedBy: currentUser?.displayName || currentUser?.username || 'WikiWorldWeb Usuário',
        filterQuery: gitSearchQuery,
      });
      showToast('✅ Relatório em PDF gerado e baixado com sucesso!');
      setShowPdfModal(false);
    } catch (err: any) {
      console.error('Erro ao exportar PDF de atualizações:', err);
      showToast('Falha ao gerar o relatório em PDF. Tente novamente.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // New Update Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalMode, setModalMode] = useState<'json' | 'manual'>('json');

  // Manual Form State
  const [newVersion, setNewVersion] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<SystemUpdateEntry['category']>('improvement');
  const [newSummary, setNewSummary] = useState('');
  const [newHighlightsText, setNewHighlightsText] = useState('');
  const [newComponentsText, setNewComponentsText] = useState('');
  const [newBadge, setNewBadge] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // JSON File & Text Import States
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [jsonInputText, setJsonInputText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [notifyUsersOnImport, setNotifyUsersOnImport] = useState(true);
  const [replaceAllExisting, setReplaceAllExisting] = useState(false);
  const [isImportingJson, setIsImportingJson] = useState(false);
  const [jsonActiveSubTab, setJsonActiveSubTab] = useState<'upload' | 'raw'>('upload');

  const [isSyncingFirebase, setIsSyncingFirebase] = useState(false);

  // Apenas administradores e o superadmin do sistema podem gerenciar e registrar atualizações
  const isAdmin = StorageService.canManageSystemUpdates(currentUser);

  // Interpretação e validação do JSON em tempo real
  const parsedJsonResult = useMemo(() => {
    if (!jsonInputText.trim()) return null;
    return StorageService.parseSystemUpdatesJson(jsonInputText);
  }, [jsonInputText]);

  const loadUpdates = async () => {
    setLoading(true);
    try {
      const data = await StorageService.getSystemUpdates();
      setUpdates(data);
    } catch (err) {
      console.warn('Erro ao carregar atualizações do sistema:', err);
    } finally {
      setLoading(false);
    }
  };

  // Carrega commits da API do GitHub
  const loadGitHubCommits = async (forceRefresh = false) => {
    if (forceRefresh) setIsRefreshingGitHub(true);
    try {
      const res = await GitHubDiffService.getRecentCommits(30, forceRefresh);
      setGitCommits(res.commits);
      setGitSource(res.source);
      if (res.rateLimitRemaining !== undefined) {
        setRateLimitRemaining(res.rateLimitRemaining);
      }
      if (res.commits.length >= 2) {
        if (!compareHeadSha) setCompareHeadSha(res.commits[0].sha);
        if (!compareBaseSha) setCompareBaseSha(res.commits[1].sha);
      }
      if (forceRefresh) {
        showToast('Commits e diffs do GitHub sincronizados.');
      }
    } catch (err: any) {
      console.warn('Erro ao buscar commits do GitHub:', err);
    } finally {
      setLoadingGitCommits(false);
      setIsRefreshingGitHub(false);
    }
  };

  useEffect(() => {
    loadUpdates();
    loadGitHubCommits();

    // Carrega antecipadamente os detalhes do commit principal para renderização imediata do diff
    GitHubDiffService.getCommitDetails('e3e28bc5bc20086a4ff66db25eed67035ab16532')
      .then((det) => {
        setDetailedCommitData((prev) => ({
          ...prev,
          ['e3e28bc5bc20086a4ff66db25eed67035ab16532']: det,
        }));
      })
      .catch(() => {});

    const unsub = StorageService.subscribeToSystemUpdates((liveUpdates) => {
      if (liveUpdates && liveUpdates.length > 0) {
        setUpdates(liveUpdates);
      }
    });

    // 3.05.11: Assinatura de configurações e status de auto-atualização e Firebase
    const unsubAutoUpdateConfig = siteAutoUpdateService.subscribeConfig((cfg) => {
      setAutoUpdateConfig(cfg);
    });

    const unsubAutoUpdateStatus = siteAutoUpdateService.subscribeStatus((st) => {
      setAutoUpdateStatus(st);
    });

    const unsubFirebase = FirebaseExtensionSyncService.getInstance().subscribeStatus((st) => {
      setFirebaseSyncStatus(st);
    });

    const unsubChangeEvents = FirebaseExtensionSyncService.getInstance().subscribeChangeEvents(() => {
      setFirebaseEvents(FirebaseExtensionSyncService.getInstance().getChangeHistory());
    });

    return () => {
      unsub();
      unsubAutoUpdateConfig();
      unsubAutoUpdateStatus();
      unsubFirebase();
      unsubChangeEvents();
    };
  }, []);

  // 3.05.11: Manipuladores para configuração de Auto-Atualização e Firebase
  const handleUpdateConfig = (patch: Partial<SiteAutoUpdateConfig>) => {
    const updated = siteAutoUpdateService.updateConfig(patch);
    setAutoUpdateConfig(updated);
    showToast('Configuração de auto-atualização atualizada com sucesso.');
  };

  const handleCheckSiteUpdateNow = async () => {
    setIsCheckingSiteUpdate(true);
    try {
      const res = await siteAutoUpdateService.checkForUpdates('manual');
      showToast(res.message);
    } catch (err: any) {
      showToast(`Erro ao checar atualizações: ${err?.message || 'Falha de rede'}`);
    } finally {
      setIsCheckingSiteUpdate(false);
    }
  };

  const handleVerifyFirebaseNow = async () => {
    setIsVerifyingFirebase(true);
    try {
      const res = await siteAutoUpdateService.verifyExtensionsOnFirebase('manual_dashboard');
      setFirebaseVerificationResult(res);
      setFirebaseEvents(FirebaseExtensionSyncService.getInstance().getChangeHistory());
      showToast(res.message);
    } catch (err: any) {
      showToast(`Erro na verificação do Firebase: ${err?.message || 'Falha'}`);
    } finally {
      setIsVerifyingFirebase(false);
    }
  };

  const handleSimulateUpdateNow = () => {
    siteAutoUpdateService.simulateUpdateFound();
    showToast('Simulação de atualização disparada! Veja o banner/toast de notificação na tela.');
  };

  const toggleCommitDiff = async (sha: string) => {
    const willOpen = !expandedCommitShas[sha];
    setExpandedCommitShas((prev) => ({ ...prev, [sha]: willOpen }));

    if (willOpen && !detailedCommitData[sha]?.loadedDetailedDiff) {
      setLoadingShaDiff(sha);
      try {
        const fullDetails = await GitHubDiffService.getCommitDetails(sha);
        setDetailedCommitData((prev) => ({ ...prev, [sha]: fullDetails }));
        setGitCommits((prev) =>
          prev.map((c) => (c.sha === sha ? { ...c, ...fullDetails } : c))
        );
      } catch (err) {
        console.error('Erro ao obter diffs do commit:', err);
        showToast('Não foi possível carregar os patches deste commit.');
      } finally {
        setLoadingShaDiff(null);
      }
    }
  };

  const handleRunCompare = async () => {
    if (!compareBaseSha || !compareHeadSha) return;
    setIsComparing(true);
    setCompareError(null);
    try {
      const res = await GitHubDiffService.compareCommits(compareBaseSha, compareHeadSha);
      setCompareResult(res);
    } catch (err: any) {
      setCompareError(err?.message || 'Erro ao comparar diffs no GitHub.');
    } finally {
      setIsComparing(false);
    }
  };

  const handleViewCommitDiffInGitHubTab = async (commitHash: string) => {
    setActiveMainTab('github-diffs');
    setExpandedCommitShas((prev) => ({ ...prev, [commitHash]: true }));
    if (!detailedCommitData[commitHash]?.loadedDetailedDiff) {
      setLoadingShaDiff(commitHash);
      try {
        const fullDetails = await GitHubDiffService.getCommitDetails(commitHash);
        setDetailedCommitData((prev) => ({ ...prev, [commitHash]: fullDetails }));
      } catch {
        // Fallback silencioso
      } finally {
        setLoadingShaDiff(null);
      }
    }
    // Rola a tela até o commit caso esteja visível
    setTimeout(() => {
      const el = document.getElementById(`git-commit-${commitHash}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const data = await StorageService.getSystemUpdates();
      setUpdates(data);
      showToast('Histórico de atualizações sincronizado com sucesso.');
    } catch (err) {
      console.warn('Erro na atualização:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSyncFirebase = async () => {
    if (!isAdmin) return;
    setIsSyncingFirebase(true);
    try {
      const res = await StorageService.syncAllSystemUpdatesToFirebase();
      if (res.success) {
        showToast(`✅ Firebase sincronizado: ${res.count} nota(s) confirmadas no Cloud Firestore.`);
      } else {
        showToast(`⚠️ Sincronização parcial com Firebase: ${res.error || 'Verifique a conexão'}`);
      }
    } catch (err: any) {
      showToast(`Erro ao sincronizar com Firebase: ${err?.message || 'Erro de rede'}`);
    } finally {
      setIsSyncingFirebase(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCopyHash = (hash?: string, id?: string) => {
    if (!hash) return;
    navigator.clipboard.writeText(hash);
    if (id) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
    showToast(`Identificador do commit copiado: ${hash}`);
  };

  const handleAddUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVersion.trim() || !newTitle.trim() || !newSummary.trim()) {
      alert('Por favor, preencha os campos obrigatórios: Versão, Título e Resumo.');
      return;
    }

    setIsSubmitting(true);
    try {
      const highlights = newHighlightsText
        .split('\n')
        .map((h) => h.trim())
        .filter((h) => h.length > 0);

      const affectedComponents = newComponentsText
        .split(',')
        .map((c) => c.trim())
        .filter((c) => c.length > 0);

      const created = await StorageService.addSystemUpdate({
        version: newVersion.startsWith('v') ? newVersion : `v${newVersion}`,
        title: newTitle,
        category: newCategory,
        author: currentUser?.displayName || currentUser?.username || 'Desenvolvedor / Administrador',
        authorRole: currentUser?.role === 'admin' ? 'Administrador do Sistema' : 'Editor de Engenharia',
        summary: newSummary,
        highlights: highlights.length > 0 ? highlights : [newSummary],
        badge: newBadge.trim() || undefined,
        affectedComponents: affectedComponents.length > 0 ? affectedComponents : undefined,
      });

      setUpdates((prev) => [created, ...prev.map((u) => ({ ...u, isLatest: false }))]);
      setShowAddModal(false);
      // Reset form
      setNewVersion('');
      setNewTitle('');
      setNewSummary('');
      setNewHighlightsText('');
      setNewComponentsText('');
      setNewBadge('');
      showToast(`Atualização ${created.version} registrada com sucesso na WikiWorldWeb!`);
    } catch (err) {
      console.error('Erro ao adicionar atualização:', err);
      alert('Não foi possível salvar a atualização. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUpdate = async (id: string, version: string) => {
    if (!window.confirm(`Tem certeza de que deseja remover o registro da versão ${version}?`)) {
      return;
    }
    try {
      await StorageService.deleteSystemUpdate(id);
      setUpdates((prev) => (Array.isArray(prev) ? prev : []).filter((u) => u && u.id !== id));
      showToast(`Registro de atualização ${version} removido.`);
    } catch (err) {
      console.error('Erro ao deletar:', err);
    }
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(updates, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `wikiworldweb_atualizacoes_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Histórico de atualizações exportado em JSON.');
  };

  const handleFileSelected = (file: File) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json') && file.type && !file.type.includes('json')) {
      alert('Por favor, selecione um arquivo válido no formato JSON (.json).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = (e.target?.result as string) || '';
      setJsonInputText(content);
      setUploadedFileName(file.name);
      const sizeStr = file.size > 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${file.size} B`;
      setUploadedFileSize(sizeStr);
      showToast(`Arquivo "${file.name}" carregado e interpretado.`);
    };
    reader.onerror = () => {
      alert('Erro ao ler o arquivo JSON selecionado.');
    };
    reader.readAsText(file);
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
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleDownloadTemplate = () => {
    const templateStr = StorageService.getSystemUpdateJsonTemplate();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(templateStr);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'template_notas_atualizacao_wikiworldweb.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Modelo de arquivo JSON baixado com sucesso.');
  };

  const handleLoadSampleJson = () => {
    const templateStr = StorageService.getSystemUpdateJsonTemplate();
    setJsonInputText(templateStr);
    setUploadedFileName('modelo_oficial_exemplo.json');
    setUploadedFileSize('1.9 KB');
    showToast('Exemplo oficial carregado no interpretador.');
  };

  const handleClearJson = () => {
    setJsonInputText('');
    setUploadedFileName(null);
    setUploadedFileSize(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    showToast('Editor de JSON limpo.');
  };

  const handleConfirmJsonImport = async () => {
    if (!isAdmin) {
      alert('Acesso restrito: Apenas administradores do sistema podem registrar e sincronizar notas de atualização no Firebase.');
      return;
    }

    if (!parsedJsonResult || !parsedJsonResult.valid || parsedJsonResult.entries.length === 0) {
      alert('Nenhuma nota válida encontrada para publicação. Verifique as mensagens de erro abaixo.');
      return;
    }

    if (
      replaceAllExisting &&
      !window.confirm(
        '⚠️ ATENÇÃO: Você selecionou "Substituir histórico existente". Todas as notas anteriores no Firebase Firestore serão substituídas por este arquivo JSON. Deseja continuar?'
      )
    ) {
      return;
    }

    setIsImportingJson(true);
    try {
      const res = await StorageService.addSystemUpdatesBatch(parsedJsonResult.entries, {
        replaceAll: replaceAllExisting,
        notifyUsers: notifyUsersOnImport,
        authorFallback: currentUser?.displayName || currentUser?.username || 'Administração da WikiWorldWeb',
      });

      const updatedList = await StorageService.getSystemUpdates();
      setUpdates(updatedList);
      setShowAddModal(false);
      handleClearJson();

      if (res.firebaseSynced) {
        showToast(`🎉 Sucesso! ${res.count} nota(s) registradas e sincronizadas no Firebase Firestore (${res.firebaseSyncedCount} docs).`);
      } else {
        showToast(`⚠️ ${res.count} nota(s) salvas no cache local. Alerta Firebase: ${res.firebaseError || 'Aguardando rede'}`);
      }
    } catch (err: any) {
      console.error('Erro ao importar JSON de atualizações:', err);
      alert(`Falha ao persistir notas de atualização: ${err?.message || 'Erro desconhecido'}`);
    } finally {
      setIsImportingJson(false);
    }
  };

  // Filter updates
  const filteredUpdates = useMemo(() => {
    return (updates || []).filter((item) => {
      if (!item) return false;
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const matchesSearch =
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.version && item.version.toLowerCase().includes(q)) ||
        (item.summary && item.summary.toLowerCase().includes(q)) ||
        (item.author && item.author.toLowerCase().includes(q)) ||
        (item.highlights && item.highlights.some((h) => h && h.toLowerCase().includes(q))) ||
        (item.affectedComponents && item.affectedComponents.some((c) => c && c.toLowerCase().includes(q)));

      return matchesCategory && matchesSearch;
    });
  }, [updates, selectedCategory, searchQuery]);

  // Commits filtrados e ordenados de acordo com a classificação selecionada
  const filteredGitCommits = useMemo(() => {
    const list = (gitCommits || []).filter((c) => {
      if (!c) return false;
      const q = gitSearchQuery.toLowerCase().trim();
      if (!q) return true;
      const matchMessage = c.message && c.message.toLowerCase().includes(q);
      const matchAuthor =
        (c.authorName && c.authorName.toLowerCase().includes(q)) ||
        (c.authorLogin && c.authorLogin.toLowerCase().includes(q));
      const matchSha =
        (c.sha && c.sha.toLowerCase().includes(q)) || (c.shortSha && c.shortSha.toLowerCase().includes(q));
      const matchFiles =
        c.files && c.files.some((f) => f && f.filename && f.filename.toLowerCase().includes(q));
      return matchMessage || matchAuthor || matchSha || matchFiles;
    });

    return sortCommitsByClassification(list, gitSortMode);
  }, [gitCommits, gitSearchQuery, gitSortMode]);

  const latestVersion = updates.length > 0 ? updates[0].version : 'v3.3.0';

  const getCategoryConfig = (category: SystemUpdateEntry['category']) => {
    switch (category) {
      case 'feature':
        return {
          label: 'Novidade',
          icon: Sparkles,
          badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
          dotBg: 'bg-emerald-500',
        };
      case 'mobile':
        return {
          label: 'Mobile & Touch',
          icon: Smartphone,
          badgeBg: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
          dotBg: 'bg-blue-500',
        };
      case 'security':
      case 'compliance':
        return {
          label: 'Segurança & LGPD',
          icon: ShieldCheck,
          badgeBg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
          dotBg: 'bg-amber-500',
        };
      case 'backend':
        return {
          label: 'Backend & Nuvem',
          icon: Server,
          badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
          dotBg: 'bg-indigo-500',
        };
      case 'design':
        return {
          label: 'Interface & Design',
          icon: Palette,
          badgeBg: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
          dotBg: 'bg-purple-500',
        };
      case 'fix':
        return {
          label: 'Correção',
          icon: Wrench,
          badgeBg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
          dotBg: 'bg-rose-500',
        };
      case 'improvement':
      default:
        return {
          label: 'Melhoria',
          icon: Cpu,
          badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800',
          dotBg: 'bg-cyan-500',
        };
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-18 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl border border-slate-700 text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-top-2 duration-150">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <button
          onClick={onNavigateHome}
          className="hover:text-blue-600 dark:hover:text-blue-400 transition"
        >
          Início
        </button>
        <span>/</span>
        <span className="text-slate-900 dark:text-white font-medium">Especial</span>
        <span>/</span>
        <span className="text-slate-900 dark:text-white font-semibold">
          Atualizações do Site & Notas de Versão
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-6 sm:p-8 shadow-lg relative overflow-hidden border border-slate-800">
        {/* Background Subtle Accent */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-blue-500/10 pointer-events-none blur-3xl" />
        <div className="absolute -right-8 -bottom-8 opacity-10 text-white pointer-events-none">
          <Layers size={220} />
        </div>

        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 backdrop-blur-xs font-mono">
              <Sparkles size={13} className="text-amber-300 animate-pulse" />
              WikiWorldWeb V4.1
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-400/30 backdrop-blur-xs">
              Changelog & Diffs
            </span>
            <a
              href={GITHUB_REPO_CONFIG.repoUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition"
              title="Abrir repositório oficial no GitHub"
            >
              <Terminal size={12} className="text-blue-400" />
              <span>{GITHUB_REPO_CONFIG.owner}/{GITHUB_REPO_CONFIG.repo}</span>
              <ArrowUpRight size={12} className="text-slate-300" />
            </a>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <GitBranch size={12} />
              {GITHUB_REPO_CONFIG.branch}
            </span>
            <button
              type="button"
              onClick={() => setShowPdfModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-400/40 transition cursor-pointer shadow-xs"
              title="Exportar recentes atualizações e mudanças no GitHub em PDF"
            >
              <Download size={12} className="text-red-300" />
              <span>Exportar PDF</span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif-heading font-bold text-white tracking-tight">
            Histórico de Atualizações & Mudanças no GitHub
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed font-sans max-w-3xl">
            Visualize diretamente as mudanças nos <strong>DIFFS</strong> de código presentes no repositório oficial{' '}
            <a
              href={GITHUB_REPO_CONFIG.repoUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="text-blue-400 hover:underline font-mono inline-flex items-center gap-0.5"
            >
              {GITHUB_REPO_CONFIG.owner}/{GITHUB_REPO_CONFIG.repo}
            </a>
            . Monitore adições (+), deleções (-) e patches unificados com total transparência em tempo real.
          </p>

          {/* Quick Metrics Bar */}
          <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white/5 backdrop-blur-xs rounded-xl p-3 border border-white/10">
              <div className="text-[10px] uppercase font-bold text-blue-300 tracking-wider flex items-center gap-1">
                <GitCommit size={12} />
                Commits no GitHub
              </div>
              <div className="text-lg font-bold font-mono text-white mt-0.5">
                {gitCommits.length} commits
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xs rounded-xl p-3 border border-white/10">
              <div className="text-[10px] uppercase font-bold text-blue-300 tracking-wider flex items-center gap-1">
                <Clock size={12} />
                Última Mudança
              </div>
              <div className="text-xs font-semibold text-white mt-1 truncate">
                {gitCommits.length > 0 ? formatDate(gitCommits[0].date) : 'Recente'}
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xs rounded-xl p-3 border border-white/10">
              <div className="text-[10px] uppercase font-bold text-blue-300 tracking-wider flex items-center gap-1">
                <ShieldCheck size={12} />
                Status da Conexão
              </div>
              <div className="text-xs font-semibold text-emerald-300 mt-1 flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                {gitSource === 'github_api' ? 'GitHub API Online' : 'Cache / Espelho'}
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xs rounded-xl p-3 border border-white/10">
              <div className="text-[10px] uppercase font-bold text-blue-300 tracking-wider flex items-center gap-1">
                <Database size={12} />
                Releases Estruturadas
              </div>
              <div className="text-xs font-semibold text-white mt-1 truncate">
                {updates.length} notas no Firestore
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto text-sm font-semibold">
        <button
          onClick={() => setActiveMainTab('github-diffs')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition whitespace-nowrap ${
            activeMainTab === 'github-diffs'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <GitCommit size={16} />
          <span>Diffs de Código no GitHub</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
              activeMainTab === 'github-diffs'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {gitCommits.length}
          </span>
        </button>

        <button
          onClick={() => setActiveMainTab('compare-diffs')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition whitespace-nowrap ${
            activeMainTab === 'compare-diffs'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <GitCompare size={16} />
          <span>Comparador de Diffs (Compare)</span>
        </button>

        <button
          onClick={() => setActiveMainTab('release-notes')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition whitespace-nowrap ${
            activeMainTab === 'release-notes'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Sparkles size={16} />
          <span>Notas de Release & Changelog</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
              activeMainTab === 'release-notes'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {updates.length}
          </span>
        </button>

        <button
          onClick={() => setActiveMainTab('auto-update-settings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition whitespace-nowrap ${
            activeMainTab === 'auto-update-settings'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Zap size={16} />
          <span>Auto-Atualização & Firebase</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${
              activeMainTab === 'auto-update-settings'
                ? 'bg-white/20 text-white'
                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300/40'
            }`}
          >
            v3.05.11
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ABA 1: DIFFS DE CÓDIGO NO GITHUB (WazzimaGiygg/Wiki-alternative)         */}
      {/* ========================================================================= */}
      {activeMainTab === 'github-diffs' && (
        <div className="space-y-4">
          {/* GitHub Repository Banner & Control Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
                    <Terminal size={17} className="text-blue-600 dark:text-blue-400" />
                    Repositório Oficial: WazzimaGiygg / Wiki-alternative
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    branch: {GITHUB_REPO_CONFIG.branch}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Visualização direta e unificada dos patches e commits do Git. Clique em qualquer atualização para inspecionar os arquivos e diffs.
                </p>
              </div>

              {/* Ações Rápidas do GitHub */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => loadGitHubCommits(true)}
                  disabled={isRefreshingGitHub}
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition disabled:opacity-50"
                  title="Consultar API pública do GitHub para buscar novos commits"
                >
                  <RefreshCw size={14} className={isRefreshingGitHub ? 'animate-spin text-blue-600' : ''} />
                  <span>{isRefreshingGitHub ? 'Sincronizando...' : 'Atualizar do GitHub'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPdfModal(true)}
                  className="px-3.5 py-2 text-xs font-bold rounded-lg bg-red-600 hover:bg-red-700 text-white flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                  title="Exportar recentes atualizações e mudanças no GitHub em PDF classificados por data ou atualização"
                >
                  <Download size={14} />
                  <span>Exportar em PDF</span>
                </button>

                <a
                  href={GITHUB_REPO_CONFIG.repoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white flex items-center gap-1.5 shadow-xs transition"
                  title="Abrir repositório completo diretamente no GitHub"
                >
                  <span>Abrir no GitHub</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>

            {/* Barra de Busca de Commits e Classificação */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={gitSearchQuery}
                  onChange={(e) => setGitSearchQuery(e.target.value)}
                  placeholder="Pesquisar por mensagem de commit, autor, SHA (ex: e3e28bc, emergency, firestore)..."
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
                />
                {gitSearchQuery && (
                  <button
                    onClick={() => setGitSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Seletor de Classificação / Ordenação das Mudanças */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs">
                  <SlidersHorizontal size={13} className="text-blue-500 shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">Classificar:</span>
                  <select
                    value={gitSortMode}
                    onChange={(e) => {
                      const mode = e.target.value as GitHubPdfClassificationMode;
                      setGitSortMode(mode);
                      setPdfClassification(mode);
                    }}
                    className="bg-transparent border-none text-slate-800 dark:text-slate-200 font-semibold focus:outline-hidden cursor-pointer text-xs"
                    title="Selecione o critério de classificação para exibição e exportação"
                  >
                    <option value="date-desc">📅 Por Data (Mais Recente Primeiro)</option>
                    <option value="date-asc">⏳ Por Data (Mais Antiga Primeiro)</option>
                    <option value="update-type">🏷️ Por Atualização (Tipo / Categoria)</option>
                    <option value="update-impact">⚡ Por Atualização (Maior Impacto / Diffs)</option>
                    <option value="update-title">🔤 Por Atualização (Título A-Z)</option>
                  </select>
                </div>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>
                  Exibindo <strong>{filteredGitCommits.length}</strong> de <strong>{gitCommits.length}</strong> commits
                </span>
                {rateLimitRemaining !== undefined && (
                  <span className="hidden sm:inline text-[11px] text-slate-400 font-mono">
                    (Quota API: {rateLimitRemaining}/60 req)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Timeline de Commits e Visualizador Direto de DIFFS */}
          <div className="space-y-4">
            {loadingGitCommits ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <RefreshCw size={26} className="animate-spin text-blue-600 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Carregando commits e árvore de mudanças diretamente do GitHub...
                </p>
              </div>
            ) : filteredGitCommits.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <Info size={32} className="text-slate-400 mx-auto" />
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  Nenhum commit encontrado para este filtro
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Tente buscar por outro termo, autor ou limpe a pesquisa.
                </p>
                <button
                  onClick={() => setGitSearchQuery('')}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition"
                >
                  Ver todos os commits
                </button>
              </div>
            ) : (
              <div className="relative pl-4 sm:pl-6 border-l-2 border-blue-500/30 dark:border-blue-500/20 space-y-6 ml-2 sm:ml-4">
                {filteredGitCommits.map((commit, index) => {
                  const isExpanded = !!expandedCommitShas[commit.sha];
                  const hasLoadedDetails = !!detailedCommitData[commit.sha]?.loadedDetailedDiff;
                  const currentFiles = detailedCommitData[commit.sha]?.files || commit.files || [];
                  const isLatest = index === 0;

                  return (
                    <div
                      key={commit.sha}
                      id={`git-commit-${commit.sha}`}
                      className="relative group"
                    >
                      {/* Ponto da Linha do Tempo */}
                      <div
                        className={`absolute -left-[23px] sm:-left-[31px] top-4 w-4 h-4 rounded-full border-2 border-white dark:border-slate-950 ${
                          isLatest ? 'bg-emerald-500 ring-4 ring-emerald-500/20' : 'bg-blue-600'
                        } shadow-xs flex items-center justify-center`}
                      >
                        <GitCommit size={10} className="text-white" />
                      </div>

                      {/* Card Principal do Commit */}
                      <article
                        className={`bg-white dark:bg-slate-900 rounded-2xl border ${
                          isLatest
                            ? 'border-blue-400/80 dark:border-blue-600/80 shadow-md ring-1 ring-blue-500/20'
                            : 'border-slate-200 dark:border-slate-800 shadow-2xs'
                        } p-5 sm:p-6 transition hover:border-slate-300 dark:hover:border-slate-700 space-y-4`}
                      >
                        {/* Header do Commit */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            {/* SHA Badge Clicável */}
                            <button
                              type="button"
                              onClick={() => handleCopyHash(commit.sha, commit.sha)}
                              className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-slate-900 dark:bg-slate-800 text-white hover:bg-blue-700 transition flex items-center gap-1 shadow-2xs"
                              title="Copiar SHA completo do commit"
                            >
                              <Terminal size={11} className="text-blue-400" />
                              <span>{commit.shortSha}</span>
                              {copiedId === commit.sha ? (
                                <Check size={11} className="text-emerald-400 ml-1" />
                              ) : (
                                <Copy size={11} className="text-slate-400 ml-1" />
                              )}
                            </button>

                            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold flex items-center gap-1">
                              <GitBranch size={10} />
                              main
                            </span>

                            {isLatest && (
                              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500 text-white shadow-xs">
                                Mais Recente
                              </span>
                            )}
                          </div>

                          {/* Autor, Data e Link Externo */}
                          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1.5 font-medium">
                              {commit.authorAvatar ? (
                                <img
                                  src={commit.authorAvatar}
                                  alt={commit.authorName}
                                  className="w-4 h-4 rounded-full border border-slate-200 dark:border-slate-700"
                                />
                              ) : (
                                <User size={13} />
                              )}
                              <span>{commit.authorName}</span>
                            </span>

                            <span className="flex items-center gap-1" title={commit.date}>
                              <Calendar size={13} />
                              {formatDate(commit.date)}
                            </span>

                            <a
                              href={commit.htmlUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="p-1 rounded text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
                              title="Ver este commit no GitHub"
                            >
                              <ExternalLink size={14} />
                            </a>
                          </div>
                        </div>

                        {/* Mensagem do Commit */}
                        <div className="space-y-1.5">
                          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-mono leading-snug">
                            {commit.headline}
                          </h2>
                          {commit.body && (
                            <div className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800 font-sans leading-relaxed">
                              {commit.body}
                            </div>
                          )}
                        </div>

                        {/* Barra de Ação & Visualização do DIFF */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                          {/* Resumo de Arquivos e Linhas Alteradas */}
                          <div className="flex items-center gap-2 flex-wrap text-xs">
                            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <Code2 size={13} />
                              <strong>{commit.filesCount || currentFiles.length || 'Arquivos'}</strong> alterados
                            </span>
                            {commit.stats && (
                              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  +{commit.stats.additions}
                                </span>
                                <span className="text-slate-400">/</span>
                                <span className="text-rose-600 dark:text-rose-400">
                                  -{commit.stats.deletions}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Botão de Expansão do DIFF */}
                          <button
                            type="button"
                            onClick={() => toggleCommitDiff(commit.sha)}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs ${
                              isExpanded
                                ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-700'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                          >
                            <Code2 size={14} />
                            <span>{isExpanded ? 'Recolher Diffs' : 'Visualizar Diffs de Código (DIFF)'}</span>
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </button>
                        </div>

                        {/* Área Expandida com os DIFFS e Patches Unificados */}
                        {isExpanded && (
                          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                            <GitHubDiffViewer
                              files={currentFiles}
                              commitSha={commit.sha}
                              isDetailedLoading={loadingShaDiff === commit.sha}
                            />
                          </div>
                        )}
                      </article>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 2: COMPARADOR DE DIFFS (COMPARE DE COMMITS)                           */}
      {/* ========================================================================= */}
      {activeMainTab === 'compare-diffs' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GitCompare size={18} className="text-blue-600" />
                Comparar Mudanças Entre Dois Commits (Diff Comparison)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Selecione o commit base (ponto de partida) e o commit de destino (head) para inspecionar todas as alterações agregadas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Commit Base (Anterior / Referência):
                </label>
                <select
                  value={compareBaseSha}
                  onChange={(e) => setCompareBaseSha(e.target.value)}
                  className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                >
                  {gitCommits.map((c) => (
                    <option key={c.sha} value={c.sha}>
                      {c.shortSha} - {c.headline.slice(0, 50)} ({formatDate(c.date)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Commit Head (Destino / Mais Recente):
                </label>
                <select
                  value={compareHeadSha}
                  onChange={(e) => setCompareHeadSha(e.target.value)}
                  className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                >
                  {gitCommits.map((c) => (
                    <option key={c.sha} value={c.sha}>
                      {c.shortSha} - {c.headline.slice(0, 50)} ({formatDate(c.date)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex-wrap">
              <div className="text-xs text-slate-500">
                Comparação: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{compareBaseSha.slice(0, 7)}</span>...<span className="font-mono font-bold text-slate-700 dark:text-slate-300">{compareHeadSha.slice(0, 7)}</span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`${GITHUB_REPO_CONFIG.repoUrl}/compare/${compareBaseSha}...${compareHeadSha}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition flex items-center gap-1"
                >
                  <span>Ver Compare no GitHub</span>
                  <ExternalLink size={12} />
                </a>

                <button
                  type="button"
                  onClick={handleRunCompare}
                  disabled={isComparing || !compareBaseSha || !compareHeadSha}
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  <GitCompare size={14} />
                  <span>{isComparing ? 'Comparando...' : 'Executar Comparação de Diffs'}</span>
                </button>
              </div>
            </div>

            {compareError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300">
                {compareError}
              </div>
            )}
          </div>

          {/* Resultado da Comparação */}
          {compareResult && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Resultado da Comparação: {compareResult.files.length} arquivos alterados
                  </h3>
                  <p className="text-xs text-slate-500">
                    O commit de destino está à frente por {compareResult.ahead_by} commit(s).
                  </p>
                </div>
              </div>

              <GitHubDiffViewer files={compareResult.files} />
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 3: NOTAS DE RELEASE E CHANGELOG ESTRUTURADO                          */}
      {/* ========================================================================= */}
      {activeMainTab === 'release-notes' && (
        <div className="space-y-4">
          {/* Control Bar: Search, Category Filters & Actions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Search Input */}
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="input-search-updates"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por versão, título, componente (ex: Mobile, LGPD, v3.2.0)..."
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  id="btn-refresh-updates"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition disabled:opacity-50"
                  title="Atualizar lista"
                >
                  <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                  <span>Sincronizar</span>
                </button>

                <button
                  id="btn-export-updates"
                  onClick={handleExportJSON}
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition"
                  title="Exportar dados estruturados"
                >
                  <FileText size={14} />
                  <span className="hidden xs:inline">Exportar</span> JSON
                </button>

                <button
                  id="btn-updates-open-background-log"
                  type="button"
                  onClick={openBackgroundLogModal}
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 flex items-center gap-1.5 transition cursor-pointer"
                  title={`Abrir visualizador completo do log de fundo (${BACKGROUND_LOG_UPDATE_ID})`}
                >
                  <Activity size={14} />
                  <span>Log de Fundo</span>
                </button>

                <button
                  id="btn-updates-download-log-txt"
                  type="button"
                  onClick={() => backgroundLogService.downloadAsTxt()}
                  className="px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                  title={`Baixar log de fundo em .txt (${BACKGROUND_LOG_TXT_UPDATE_ID})`}
                >
                  <Download size={14} />
                  <span>Log .txt</span>
                </button>

                {isAdmin && (
                  <>
                    <button
                      id="btn-sync-firebase-updates"
                      onClick={handleSyncFirebase}
                      disabled={isSyncingFirebase}
                      className="px-3 py-2 text-xs font-bold rounded-lg border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 flex items-center gap-1.5 shadow-xs transition disabled:opacity-50"
                      title="Sincronizar todos os registros de atualização com o Firebase Firestore"
                    >
                      <RefreshCw size={14} className={isSyncingFirebase ? 'animate-spin' : ''} />
                      <span>{isSyncingFirebase ? 'Sincronizando...' : 'Sincronizar no Firebase'}</span>
                    </button>

                    <button
                      id="btn-open-json-import"
                      onClick={() => {
                        setModalMode('json');
                        setShowAddModal(true);
                      }}
                      className="px-3 py-2 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-xs transition active:scale-95"
                      title="Importar e registrar notas de atualização em JSON sincronizadas no Firebase Firestore"
                    >
                      <FileCode size={15} />
                      <span>Registrar JSON (Admin)</span>
                    </button>

                    <button
                      id="btn-open-add-update"
                      onClick={() => {
                        setModalMode('manual');
                        setShowAddModal(true);
                      }}
                      className="px-3 py-2 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-xs transition active:scale-95"
                      title="Registrar manualmente uma melhoria no sistema"
                    >
                      <Plus size={15} />
                      <span className="hidden sm:inline">Registrar Manual</span>
                      <span className="sm:hidden">Manual</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Category Pills Filter */}
            <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-[11px] font-bold text-slate-400 mr-1 flex items-center gap-1">
                <Filter size={12} /> Categoria:
              </span>
              {[
                { id: 'all', label: 'Todas as Atualizações' },
                { id: 'feature', label: '✨ Novidades' },
                { id: 'mobile', label: '📱 Mobile & Touch' },
                { id: 'improvement', label: '⚡ Melhorias' },
                { id: 'compliance', label: '🔒 Segurança & LGPD' },
                { id: 'backend', label: '☁️ Backend & Firestore' },
                { id: 'design', label: '🎨 Design & i18n' },
                { id: 'fix', label: '🛠️ Correções' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
                    selectedCategory === cat.id
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline List of System Updates */}
          <div className="space-y-4">
            {loading ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <RefreshCw size={24} className="animate-spin text-blue-600 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Carregando notas de versão e melhorias do sistema...
                </p>
              </div>
            ) : filteredUpdates.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <Info size={32} className="text-slate-400 mx-auto" />
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  Nenhuma atualização encontrada para este filtro
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Tente redefinir o termo de pesquisa ou selecionar outra categoria acima.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition"
                >
                  Ver todas as atualizações
                </button>
              </div>
            ) : (
              <div className="relative pl-4 sm:pl-6 border-l-2 border-slate-200 dark:border-slate-800 space-y-6 ml-2 sm:ml-4">
                {filteredUpdates.map((item, index) => {
                  const catConfig = getCategoryConfig(item.category);
                  const CatIcon = catConfig.icon;

                  return (
                    <div key={item.id} className="relative group">
                      {/* Timeline Dot */}
                      <div
                        className={`absolute -left-[23px] sm:-left-[31px] top-4 w-4 h-4 rounded-full border-2 border-white dark:border-slate-950 ${catConfig.dotBg} shadow-xs flex items-center justify-center`}
                      >
                        {item.isLatest && (
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        )}
                      </div>

                      {/* Main Card */}
                      <article
                        id={`update-card-${item.id}`}
                        className={`bg-white dark:bg-slate-900 rounded-xl border ${
                          item.isLatest
                            ? 'border-blue-300 dark:border-blue-700/80 shadow-md ring-1 ring-blue-500/20'
                            : 'border-slate-200 dark:border-slate-800 shadow-xs'
                        } p-5 sm:p-6 transition hover:border-slate-300 dark:hover:border-slate-700 space-y-4`}
                      >
                        {/* Card Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            {/* Version Badge */}
                            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900">
                              {item.version}
                            </span>

                            {/* Category Badge */}
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${catConfig.badgeBg}`}
                            >
                              <CatIcon size={12} />
                              <span>{catConfig.label}</span>
                            </span>

                            {/* Special Badges */}
                            {item.badge && (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 border border-blue-200 dark:border-blue-700">
                                {item.badge}
                              </span>
                            )}

                            {item.isLatest && (
                              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500 text-white shadow-xs">
                                Recente
                              </span>
                            )}
                          </div>

                          {/* Date & Meta Info */}
                          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1" title={item.date}>
                              <Calendar size={13} />
                              {formatDate(item.date)}
                            </span>
                            {item.author && (
                              <span className="hidden sm:flex items-center gap-1">
                                <User size={13} />
                                {item.author}
                              </span>
                            )}

                            {isAdmin && (
                              <button
                                onClick={() => handleDeleteUpdate(item.id, item.version)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded transition opacity-0 group-hover:opacity-100"
                                title="Excluir este registro"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Title & Summary */}
                        <div className="space-y-2">
                          <h2 className="text-base sm:text-lg font-serif-heading font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.summary}
                          </p>
                        </div>

                        {/* Update IDs & Origin PDF Link (WAL.1E.C.130426.7EA & WAL.1E.C.1311.7EA) */}
                        {((item.updateIds && item.updateIds.length > 0) || isSafePdfUrl(item.sourcePdfUrl)) && (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {item.updateIds && item.updateIds.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  IDs Update:
                                </span>
                                {item.updateIds.map((uid) => (
                                  <span
                                    key={uid}
                                    className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                  >
                                    {uid}
                                  </span>
                                ))}
                              </div>
                            )}
                            {isSafePdfUrl(item.sourcePdfUrl) && (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewPdf({
                                      url: item.sourcePdfUrl!,
                                      label: item.sourcePdfLabel || 'PDF do update',
                                      title: item.title,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition cursor-pointer"
                                >
                                  <Eye size={12} />
                                  <span>Ver PDF do update</span>
                                </button>
                                <a
                                  href={item.sourcePdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                                >
                                  <FileText size={12} />
                                  <span>Abrir PDF</span>
                                  <ExternalLink size={11} />
                                </a>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Highlights List */}
                        {item.highlights && item.highlights.length > 0 && (
                          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3.5 border border-slate-100 dark:border-slate-800 space-y-2">
                            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                              <CheckCircle2 size={13} className="text-blue-500" />
                              Principais Recursos e Melhorias Implementadas:
                            </div>
                            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                              {item.highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-blue-500 font-bold mt-0.5">•</span>
                                  <span className="leading-snug">{renderHighlightWithUpdateId(h)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Footer Row: Affected Components & Commit ID with Direct GitHub DIFF Link */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px]">
                          {/* Affected Components */}
                          {item.affectedComponents && item.affectedComponents.length > 0 ? (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-slate-400 font-medium flex items-center gap-1">
                                <Code2 size={12} /> Módulos:
                              </span>
                              {item.affectedComponents.map((comp, ci) => (
                                <span
                                  key={ci}
                                  className="font-mono text-[10px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-700"
                                >
                                  {comp}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <div />
                          )}

                          {/* Commit Reference, Direct DIFF & Copy */}
                          {item.commitHash && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => handleViewCommitDiffInGitHubTab(item.commitHash!)}
                                className="flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/80 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-800 transition shadow-2xs"
                                title="Visualizar diretamente o DIFF deste commit na aba do GitHub"
                              >
                                <Code2 size={12} />
                                <span>Ver DIFF no GitHub</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCopyHash(item.commitHash, item.id)}
                                className="flex items-center gap-1 font-mono text-[10px] text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded transition"
                                title="Copiar referência do commit"
                              >
                                <Terminal size={11} />
                                <span>{item.commitHash.substring(0, 12)}...</span>
                                {copiedId === item.id ? (
                                  <Check size={11} className="text-emerald-500" />
                                ) : (
                                  <Copy size={11} />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recursos Implementados por ID Update + Link do PDF de origem (WAL.1E.C.130426.7EA & WAL.1E.C.1311.7EA) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Tag size={15} className="text-emerald-600 dark:text-emerald-400" />
                  <span>Recursos Implementados por ID Update</span>
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    WAL.1E.C.130426.7EA
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Rastreamento direto entre cada recurso entregue, seu ID Update e o PDF de origem do relatório.
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {IMPLEMENTED_UPDATE_SPECS.length} registro(s)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {IMPLEMENTED_UPDATE_SPECS.map((spec) => (
                <div
                  key={spec.updateId}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
                        {spec.updateId}
                      </span>
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                          {spec.category}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 font-mono">
                          {spec.registeredAt}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {spec.title}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      {spec.summary}
                    </p>
                    <ul className="list-disc pl-4 text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                      {spec.features.map((feat, fi) => (
                        <li key={fi}>{feat}</li>
                      ))}
                    </ul>
                  </div>

                  {isSafePdfUrl(spec.sourcePdfUrl) && (
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewPdf({
                            url: spec.sourcePdfUrl!,
                            label: spec.sourcePdfLabel || 'PDF do update',
                            title: `${spec.updateId} — ${spec.title}`,
                          })
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-md bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition cursor-pointer"
                      >
                        <Eye size={12} />
                        <span>Ver PDF de origem</span>
                      </button>
                      <a
                        href={spec.sourcePdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline font-mono truncate max-w-[220px]"
                      >
                        <FileText size={11} className="shrink-0" />
                        <span className="truncate">{spec.sourcePdfLabel || 'Relatório PDF'}</span>
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 4: AUTO-ATUALIZAÇÃO CONFORME O USO & FIREBASE EM TEMPO REAL (3.05.11)  */}
      {/* ========================================================================= */}
      {activeMainTab === 'auto-update-settings' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header Banner do Módulo 3.05.11 */}
          <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-blue-500/30 relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-200 border border-blue-400/30 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Zap size={13} className="text-amber-400" />
                    Requisito 3.05.11
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-mono text-xs font-semibold">
                    Service Worker & Firestore Real-Time
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-serif-heading tracking-tight">
                  Auto-Atualização Conforme o Uso & Extensões em Tempo Real
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Gerencie a frequência e o modo de aplicação de novas versões do site e do PWA baseados na atividade do usuário,
                  além de monitorar e verificar mudanças instantâneas nos módulos e extensões armazenados no Firebase Firestore.
                </p>
              </div>

              {/* Botões de Ação Imediata */}
              <div className="flex flex-wrap sm:flex-nowrap lg:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCheckSiteUpdateNow}
                  disabled={isCheckingSiteUpdate}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw size={14} className={isCheckingSiteUpdate ? 'animate-spin' : ''} />
                  <span>{isCheckingSiteUpdate ? 'Checando Versão...' : 'Checar Atualização do Site'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleVerifyFirebaseNow}
                  disabled={isVerifyingFirebase}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Activity size={14} className={isVerifyingFirebase ? 'animate-spin text-amber-400' : 'text-emerald-400'} />
                  <span>{isVerifyingFirebase ? 'Consultando Firebase...' : 'Verificar Extensões no Firebase'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSimulateUpdateNow}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 border border-white/20 font-semibold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
                  title="Dispara a simulação de uma atualização recém-baixada para testar o toast de notificação"
                >
                  <Sparkles size={14} className="text-amber-300" />
                  <span>Simular Atualização (Teste UI)</span>
                </button>
              </div>
            </div>

            {/* Status Bar Rápido */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10 text-xs">
              <div>
                <span className="text-slate-400 text-[11px] block">Modo de Auto-Atualização:</span>
                <span className="font-semibold text-white capitalize font-mono">
                  {autoUpdateConfig.mode === 'prompt' ? 'Perguntar (Toast)' : autoUpdateConfig.mode === 'silent_on_idle' ? 'Silencioso no Ócio' : 'Imediato'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Status do Usuário:</span>
                <span className={`font-semibold font-mono flex items-center gap-1.5 ${autoUpdateStatus.isIdle ? 'text-amber-300' : 'text-emerald-300'}`}>
                  <span className={`w-2 h-2 rounded-full ${autoUpdateStatus.isIdle ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
                  {autoUpdateStatus.isIdle ? 'Ocioso (Inativo)' : 'Ativo Navegando'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Conexão com Firestore:</span>
                <span className={`font-semibold font-mono flex items-center gap-1.5 ${firebaseSyncStatus === 'connected' ? 'text-emerald-300' : firebaseSyncStatus === 'connecting' ? 'text-blue-300' : 'text-rose-300'}`}>
                  <span className={`w-2 h-2 rounded-full ${firebaseSyncStatus === 'connected' ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'}`} />
                  {firebaseSyncStatus === 'connected' ? 'Tempo Real Ativo' : firebaseSyncStatus === 'connecting' ? 'Conectando...' : 'Desconectado'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">Checagens nesta Sessão:</span>
                <span className="font-semibold text-white font-mono">
                  {autoUpdateStatus.checksCount} verificações
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* SEÇÃO 1: CONFIGURAÇÃO DE AUTO-ATUALIZAÇÃO CONFORME O USO DO SITE */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                    <RefreshCw size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      Auto-Atualização Conforme o Uso
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Políticas de checagem do Service Worker e PWA
                    </p>
                  </div>
                </div>

                {/* Alternador Principal */}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoUpdateConfig.enabled}
                    onChange={(e) => handleUpdateConfig({ enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Modos de Aplicação da Atualização */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                  Modo de Aplicação da Atualização:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Modo Prompt */}
                  <div
                    onClick={() => handleUpdateConfig({ mode: 'prompt' })}
                    className={`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                      autoUpdateConfig.mode === 'prompt'
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs">Perguntar</span>
                        <Bell size={14} className={autoUpdateConfig.mode === 'prompt' ? 'text-blue-600' : 'text-slate-400'} />
                      </div>
                      <p className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                        Exibe banner flutuante para você decidir o momento de reiniciar.
                      </p>
                    </div>
                    {autoUpdateConfig.mode === 'prompt' && (
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1">
                        <Check size={11} /> Selecionado
                      </span>
                    )}
                  </div>

                  {/* Modo Silent on Idle */}
                  <div
                    onClick={() => handleUpdateConfig({ mode: 'silent_on_idle' })}
                    className={`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                      autoUpdateConfig.mode === 'silent_on_idle'
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs">No Ócio</span>
                        <Clock size={14} className={autoUpdateConfig.mode === 'silent_on_idle' ? 'text-blue-600' : 'text-slate-400'} />
                      </div>
                      <p className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                        Atualiza silenciosamente quando você parar de interagir com o site.
                      </p>
                    </div>
                    {autoUpdateConfig.mode === 'silent_on_idle' && (
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1">
                        <Check size={11} /> Selecionado
                      </span>
                    )}
                  </div>

                  {/* Modo Immediate */}
                  <div
                    onClick={() => handleUpdateConfig({ mode: 'immediate' })}
                    className={`p-3 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                      autoUpdateConfig.mode === 'immediate'
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs">Imediato</span>
                        <Zap size={14} className={autoUpdateConfig.mode === 'immediate' ? 'text-blue-600' : 'text-slate-400'} />
                      </div>
                      <p className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                        Recarrega e aplica a nova versão no instante exato em que for baixada.
                      </p>
                    </div>
                    {autoUpdateConfig.mode === 'immediate' && (
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1">
                        <Check size={11} /> Selecionado
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Gatilhos Inteligentes Baseados no Uso */}
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                  Gatilhos de Verificação Inteligente:
                </label>
                
                <div className="space-y-2 text-xs">
                  <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      Verificar ao navegar entre artigos e páginas
                    </span>
                    <input
                      type="checkbox"
                      checked={autoUpdateConfig.checkOnNavigation}
                      onChange={(e) => handleUpdateConfig({ checkOnNavigation: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      Verificar ao focar ou retornar para a aba da enciclopédia
                    </span>
                    <input
                      type="checkbox"
                      checked={autoUpdateConfig.checkOnTabFocus}
                      onChange={(e) => handleUpdateConfig({ checkOnTabFocus: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      Verificar ao restabelecer a conexão de rede (online)
                    </span>
                    <input
                      type="checkbox"
                      checked={autoUpdateConfig.checkOnOnline}
                      onChange={(e) => handleUpdateConfig({ checkOnOnline: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      Exibir notificação visual flutuante quando nova versão estiver pronta
                    </span>
                    <input
                      type="checkbox"
                      checked={autoUpdateConfig.notifyOnUpdateAvailable}
                      onChange={(e) => handleUpdateConfig({ notifyOnUpdateAvailable: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Ajustes de Intervalo e Ociosidade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Intervalo Durante Uso Ativo:
                  </label>
                  <select
                    value={autoUpdateConfig.checkIntervalMinutes}
                    onChange={(e) => handleUpdateConfig({ checkIntervalMinutes: Number(e.target.value) })}
                    className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={5}>A cada 5 minutos (Uso Intensivo)</option>
                    <option value={10}>A cada 10 minutos</option>
                    <option value={15}>A cada 15 minutos (Recomendado)</option>
                    <option value={30}>A cada 30 minutos</option>
                    <option value={60}>A cada 1 hora</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Limiar de Ociosidade (Modo Silencioso):
                  </label>
                  <select
                    value={autoUpdateConfig.idleThresholdSeconds}
                    onChange={(e) => handleUpdateConfig({ idleThresholdSeconds: Number(e.target.value) })}
                    className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={30}>30 segundos sem atividade</option>
                    <option value={60}>60 segundos (1 minuto - Padrão)</option>
                    <option value={120}>120 segundos (2 minutos)</option>
                    <option value={300}>300 segundos (5 minutos)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SEÇÃO 2: VERIFICAÇÃO AUTOMÁTICA EM TEMPO REAL DE EXTENSÕES NO FIREBASE */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5 flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                      <Database size={18} />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                        Extensões no Firebase Firestore
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Monitoramento contínuo de coleções em tempo real
                      </p>
                    </div>
                  </div>

                  {/* Alternador de Escuta Contínua */}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoUpdateConfig.realtimeExtensionsSyncEnabled}
                      onChange={(e) => handleUpdateConfig({ realtimeExtensionsSyncEnabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-amber-600"></div>
                  </label>
                </div>

                {/* Gatilhos de Verificação de Extensões */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                    Gatilhos de Verificação das Extensões:
                  </label>

                  <div className="space-y-2 text-xs">
                    <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        Re-verificar extensões no Firebase ao navegar na enciclopédia
                      </span>
                      <input
                        type="checkbox"
                        checked={autoUpdateConfig.verifyExtensionsOnNavigation}
                        onChange={(e) => handleUpdateConfig({ verifyExtensionsOnNavigation: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        Re-verificar extensões ao retornar ou focar na aba
                      </span>
                      <input
                        type="checkbox"
                        checked={autoUpdateConfig.verifyExtensionsOnTabFocus}
                        onChange={(e) => handleUpdateConfig({ verifyExtensionsOnTabFocus: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        Exibir toasts imediatos quando extensões forem ativadas/alteradas na nuvem
                      </span>
                      <input
                        type="checkbox"
                        checked={autoUpdateConfig.showExtensionChangeToasts}
                        onChange={(e) => handleUpdateConfig({ showExtensionChangeToasts: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        Recarregar automaticamente se extensão crítica (tema/segurança) mudar
                      </span>
                      <input
                        type="checkbox"
                        checked={autoUpdateConfig.autoReloadOnCriticalExtensionChange}
                        onChange={(e) => handleUpdateConfig({ autoReloadOnCriticalExtensionChange: e.target.checked })}
                        className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                {/* Resultado da Última Verificação Manual/Automática */}
                {firebaseVerificationResult && (
                  <div className="bg-slate-50 dark:bg-slate-800/80 rounded-xl p-3.5 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <CheckCircle2 size={13} className="text-emerald-500" />
                        Última Verificação ao Vivo:
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        Latência: {firebaseVerificationResult.latencyMs}ms
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      {firebaseVerificationResult.message}
                    </p>
                    {firebaseVerificationResult.changesSummary.length > 0 && (
                      <div className="space-y-1 pt-1 border-t border-slate-200 dark:border-slate-700">
                        <span className="font-bold text-[10px] text-amber-600 dark:text-amber-400 uppercase">
                          Diferenças Detectadas ({firebaseVerificationResult.differencesDetected}):
                        </span>
                        {firebaseVerificationResult.changesSummary.map((diff, i) => (
                          <div key={i} className="text-[11px] text-slate-700 dark:text-slate-300 font-mono">
                            • {diff}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Histórico em Tempo Real de Mudanças nas Extensões */}
              <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity size={13} className="text-blue-500" />
                    Log de Eventos em Tempo Real ({firebaseEvents.length})
                  </span>
                  <span className="text-[10px] text-slate-400">Atualiza instantaneamente</span>
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {firebaseEvents.length === 0 ? (
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-center text-xs text-slate-400">
                      Nenhuma alteração remota recente detectada nas coleções do Firestore.
                    </div>
                  ) : (
                    firebaseEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              evt.type === 'state_toggled'
                                ? evt.newValue
                                  ? 'bg-emerald-500'
                                  : 'bg-rose-500'
                                : evt.type === 'extension_added'
                                ? 'bg-blue-500'
                                : 'bg-amber-500'
                            }`}
                          />
                          <div className="truncate">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {evt.extensionName}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400 ml-1 text-[11px]">
                              {evt.type === 'state_toggled'
                                ? evt.newValue ? 'ativada' : 'desativada'
                                : evt.type === 'settings_modified'
                                ? 'configuração alterada'
                                : evt.type === 'extension_added'
                                ? 'adicionada'
                                : 'removida'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-2 font-mono">
                          {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Transparency & Open Source Notice */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 text-xs text-slate-600 dark:text-slate-400 space-y-2">
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
          <Info size={15} className="text-blue-500" />
          <span>Diretrizes de Ciclo de Desenvolvimento & Transparência</span>
        </div>
        <p className="leading-relaxed">
          O sistema <strong>WikiWorldWeb / WazzimaGiygg</strong> adota práticas de entrega contínua com
          documentação detalhada de cada módulo. Todas as alterações na arquitetura, segurança,
          leis de privacidade (LGPD/Marco Civil da Internet) e usabilidade são registradas
          nesta página para consulta pública da comunidade.
        </p>
      </div>

      {/* Modal: Adicionar Notas de Atualização (Administração) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in zoom-in-95 duration-150 my-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`p-2 rounded-lg ${
                    modalMode === 'json'
                      ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                      : 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                  }`}
                >
                  {modalMode === 'json' ? <FileCode size={20} /> : <Plus size={20} />}
                </div>
                <div>
                  <h3 className="font-serif-heading font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                    Gestão de Notas de Atualização
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
                      Administração
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Publique melhorias no changelog público da WikiWorldWeb interpretando arquivos JSON ou preenchendo manualmente
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                ✕
              </button>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <button
                type="button"
                onClick={() => setModalMode('json')}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition ${
                  modalMode === 'json'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <FileCode size={14} />
                <span>Arquivo JSON (Interpretação Inteligente)</span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-mono">Recomendado</span>
              </button>

              <button
                type="button"
                onClick={() => setModalMode('manual')}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition ${
                  modalMode === 'manual'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Plus size={14} />
                <span>Formulário Manual</span>
              </button>
            </div>

            {/* TAB 1: JSON IMPORT & INTERPRETATION */}
            {modalMode === 'json' && (
              <div className="space-y-4 text-xs">
                {/* Drag and Drop Upload Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
                    isDragging
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 scale-[1.01]'
                      : uploadedFileName
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/20 dark:bg-emerald-950/10 hover:border-emerald-400'
                      : 'border-slate-300 dark:border-slate-700 hover:border-emerald-400 bg-slate-50/50 dark:bg-slate-800/50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileSelected(e.target.files[0])}
                  />
                  <div className="p-2.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                    <UploadCloud size={24} />
                  </div>
                  <div>
                    <p className="font-bold text-xs text-slate-800 dark:text-slate-200">
                      {uploadedFileName
                        ? `Arquivo selecionado: ${uploadedFileName}`
                        : 'Arraste e solte o arquivo .json de atualização aqui ou clique para selecionar'}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {uploadedFileSize
                        ? `Tamanho: ${uploadedFileSize} • Dados prontos para interpretação`
                        : 'Suporta objetos únicos de atualização ou arrays completos com múltiplas versões'}
                    </p>
                  </div>
                  {uploadedFileName && (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold underline mt-1">
                      Clique para trocar de arquivo
                    </span>
                  )}
                </div>

                {/* Editor / Visualizador do Código JSON com Ações */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                      <Code2 size={13} />
                      <span>Conteúdo JSON Interpretado:</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleLoadSampleJson}
                        className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                      >
                        Carregar Exemplo Modelo
                      </button>
                      <span className="text-slate-300 dark:text-slate-700">|</span>
                      <button
                        type="button"
                        onClick={handleDownloadTemplate}
                        className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1"
                        title="Baixar arquivo JSON modelo para preenchimento"
                      >
                        <Download size={12} />
                        <span>Baixar Modelo (.json)</span>
                      </button>
                      {jsonInputText && (
                        <>
                          <span className="text-slate-300 dark:text-slate-700">|</span>
                          <button
                            type="button"
                            onClick={handleClearJson}
                            className="text-[11px] text-rose-500 hover:underline font-semibold"
                          >
                            Limpar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={5}
                    value={jsonInputText}
                    onChange={(e) => setJsonInputText(e.target.value)}
                    placeholder='Cole aqui seu JSON de notas de atualização ou carregue um arquivo .json acima...'
                    className="w-full p-2.5 bg-slate-950 text-slate-100 font-mono text-[11px] leading-relaxed border border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                {/* Feedback de Interpretação e Validação */}
                {!jsonInputText.trim() && (
                  <div className="p-3 bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-lg text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2.5">
                    <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Interpretação automática de esquemas:</span>
                      <p className="text-[11px] text-blue-700 dark:text-blue-300 mt-0.5 leading-relaxed">
                        O site interpreta chaves tanto em inglês (<code>version</code>, <code>title</code>, <code>summary</code>, <code>highlights</code>) quanto em português (<code>versao</code>, <code>titulo</code>, <code>resumo</code>, <code>destaques</code>). Você pode fazer upload de um arquivo ou clicar em <strong>"Carregar Exemplo Modelo"</strong>.
                      </p>
                    </div>
                  </div>
                )}

                {parsedJsonResult && !parsedJsonResult.valid && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-lg text-xs text-rose-800 dark:text-rose-300 space-y-1.5 animate-in fade-in duration-150">
                    <div className="flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-200">
                      <AlertCircle size={15} />
                      <span>Erros encontrados na interpretação do JSON:</span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                      {parsedJsonResult.errors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {parsedJsonResult && parsedJsonResult.valid && (
                  <div className="space-y-2.5 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between text-xs p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-300">
                      <div className="flex items-center gap-2 font-bold">
                        <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
                        <span>
                          {parsedJsonResult.entries.length} nota(s) de atualização interpretada(s) com sucesso!
                        </span>
                      </div>
                      <span className="text-[11px] font-mono bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded text-emerald-800 dark:text-emerald-200 font-bold">
                        Schema Válido
                      </span>
                    </div>

                    {/* Preview Cards das Notas Interpretadas */}
                    <div className="max-h-56 overflow-y-auto space-y-2 pr-1 border border-slate-200 dark:border-slate-800 rounded-lg p-2 bg-slate-50/50 dark:bg-slate-900/50">
                      <div className="text-[10px] uppercase font-bold text-slate-400 px-1">
                        Pré-visualização das Notas que serão publicadas:
                      </div>
                      {parsedJsonResult.entries.map((entry, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg space-y-1.5 shadow-2xs"
                        >
                          <div className="flex items-center justify-between flex-wrap gap-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {entry.version}
                              </span>
                              <span className="font-bold text-slate-900 dark:text-white">
                                {entry.title}
                              </span>
                              {entry.badge && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                  {entry.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {entry.date} • Categoria: {entry.category}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                            {entry.summary}
                          </p>

                          {entry.highlights && entry.highlights.length > 0 && (
                            <div className="pt-1 border-t border-slate-100 dark:border-slate-700 space-y-0.5">
                              <span className="text-[10px] font-bold text-slate-400">
                                Destaques ({entry.highlights.length}):
                              </span>
                              <ul className="text-[11px] text-slate-700 dark:text-slate-300 space-y-0.5 list-disc pl-4">
                                {entry.highlights.slice(0, 3).map((hl, hidx) => (
                                  <li key={hidx} className="line-clamp-1">{hl}</li>
                                ))}
                                {entry.highlights.length > 3 && (
                                  <li className="text-[10px] text-slate-400 list-none italic font-semibold">
                                    + mais {entry.highlights.length - 3} item(ns)...
                                  </li>
                                )}
                              </ul>
                            </div>
                          )}

                          {entry.affectedComponents && entry.affectedComponents.length > 0 && (
                            <div className="flex items-center gap-1 flex-wrap pt-0.5">
                              <span className="text-[10px] text-slate-400 font-bold">Módulos:</span>
                              {entry.affectedComponents.map((comp, cidx) => (
                                <span
                                  key={cidx}
                                  className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-mono"
                                >
                                  {comp}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Opções de Publicação */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  {/* Banner de Sincronização Firebase */}
                  <div className="p-2.5 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                    <Database size={15} className="text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>
                      <strong>Sincronização Firebase Firestore:</strong> As notas deste arquivo JSON serão gravadas diretamente na coleção <code>system_updates</code> pelo Administrador, com replicação e subscrição reativa para todos os usuários.
                    </span>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={notifyUsersOnImport}
                      onChange={(e) => setNotifyUsersOnImport(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span className="font-medium">
                      🔔 Disparar notificação comunitária para todos os usuários da WikiWorldWeb
                    </span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={replaceAllExisting}
                      onChange={(e) => setReplaceAllExisting(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500"
                    />
                    <span className="font-medium text-amber-700 dark:text-amber-400">
                      ⚠️ Substituir todo o histórico existente por este arquivo JSON (caso desmarcado, adiciona/mescla)
                    </span>
                  </label>
                </div>

                {/* Botões de Ação */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmJsonImport}
                    disabled={!parsedJsonResult?.valid || isImportingJson}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-xs transition disabled:opacity-50"
                  >
                    <CheckCircle2 size={15} />
                    <span>
                      {isImportingJson
                        ? 'Registrando no Firebase...'
                        : `Registrar ${parsedJsonResult?.valid ? parsedJsonResult.entries.length : ''} Nota(s) no Firebase`}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: MANUAL FORM */}
            {modalMode === 'manual' && (
              <form onSubmit={handleAddUpdateSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Versão */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Versão <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: v3.3.1 ou v3.4.0"
                      value={newVersion}
                      onChange={(e) => setNewVersion(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>

                  {/* Categoria */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Categoria <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    >
                      <option value="feature">✨ Novidade (Feature)</option>
                      <option value="mobile">📱 Mobile & Touch</option>
                      <option value="improvement">⚡ Melhoria Geral</option>
                      <option value="compliance">🔒 Segurança & LGPD</option>
                      <option value="backend">☁️ Backend & Firestore</option>
                      <option value="design">🎨 Design & i18n</option>
                      <option value="fix">🛠️ Correção de Erro (Fix)</option>
                    </select>
                  </div>
                </div>

                {/* Título */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    Título da Atualização <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Otimização de Performance e Cache Offline no PWA"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                {/* Resumo */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    Resumo Explicativo <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Breve descrição do que foi modificado e benefícios para o usuário..."
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                </div>

                {/* Destaques (um por linha) */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    Itens Implementados (um por linha)
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Ex:&#10;Implementação do cache local IndexedDB&#10;Novo botão de sincronização manual&#10;Correção de bug de rolagem no Safari"
                    value={newHighlightsText}
                    onChange={(e) => setNewHighlightsText(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-mono"
                  />
                </div>

                {/* Componentes Afetados & Badge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Componentes Afetados (separados por vírgula)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Header.tsx, storageService.ts"
                      value={newComponentsText}
                      onChange={(e) => setNewComponentsText(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Tag / Selo Opcional
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Destaque, Performance, Hotfix"
                      value={newBadge}
                      onChange={(e) => setNewBadge(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 shadow-xs transition disabled:opacity-50"
                  >
                    <CheckCircle2 size={15} />
                    <span>{isSubmitting ? 'Salvando...' : 'Salvar e Publicar'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* MODAL: EXPORTAR ATUALIZAÇÕES E MUDANÇAS NO GITHUB EM PDF                 */}
      {/* ========================================================================= */}
      {showPdfModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center border border-red-200 dark:border-red-800/60 shadow-xs">
                  <Download size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
                    Exportar Mudanças do GitHub em PDF
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Gere um documento PDF profissional classificado por atualização ou data.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Repositório & Branch Info */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <Terminal size={14} className="text-blue-500" />
                <span>{GITHUB_REPO_CONFIG.owner}/{GITHUB_REPO_CONFIG.repo}</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                branch: {GITHUB_REPO_CONFIG.branch}
              </span>
            </div>

            {/* SEÇÃO 1: MODO DE CLASSIFICAÇÃO */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                1. Critério de Classificação
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Opção A: Por Data (Recente) */}
                <button
                  type="button"
                  onClick={() => setPdfClassification('date-desc')}
                  className={`p-3 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                    pdfClassification === 'date-desc'
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      📅 Por Data (Recente)
                    </span>
                    {pdfClassification === 'date-desc' && (
                      <CheckCircle2 size={14} className="text-blue-600 dark:text-blue-400" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    Do commit mais recente para o mais antigo (ordem cronológica padrão).
                  </span>
                </button>

                {/* Opção B: Por Data (Antiga) */}
                <button
                  type="button"
                  onClick={() => setPdfClassification('date-asc')}
                  className={`p-3 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                    pdfClassification === 'date-asc'
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      ⏳ Por Data (Antiga)
                    </span>
                    {pdfClassification === 'date-asc' && (
                      <CheckCircle2 size={14} className="text-blue-600 dark:text-blue-400" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    Do commit mais antigo ao mais novo (evolução histórica crescente).
                  </span>
                </button>

                {/* Opção C: Por Atualização (Tipo / Categoria) */}
                <button
                  type="button"
                  onClick={() => setPdfClassification('update-type')}
                  className={`p-3 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                    pdfClassification === 'update-type'
                      ? 'bg-purple-50/80 dark:bg-purple-950/40 border-purple-500 ring-2 ring-purple-500/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      🏷️ Por Atualização (Tipo)
                    </span>
                    {pdfClassification === 'update-type' && (
                      <CheckCircle2 size={14} className="text-purple-600 dark:text-purple-400" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    Agrupado em Novidades, Correções, Melhorias, Segurança e Design.
                  </span>
                </button>

                {/* Opção D: Por Atualização (Impacto / Diffs) */}
                <button
                  type="button"
                  onClick={() => setPdfClassification('update-impact')}
                  className={`p-3 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer ${
                    pdfClassification === 'update-impact'
                      ? 'bg-purple-50/80 dark:bg-purple-950/40 border-purple-500 ring-2 ring-purple-500/20'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      ⚡ Por Atualização (Impacto)
                    </span>
                    {pdfClassification === 'update-impact' && (
                      <CheckCircle2 size={14} className="text-purple-600 dark:text-purple-400" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                    Classificado por maior volume de diffs (+ adições / - deleções).
                  </span>
                </button>
              </div>
            </div>

            {/* SEÇÃO 2: OPÇÕES DE CONTEÚDO E PÁGINA */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                2. Opções do Relatório
              </label>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfIncludeStats}
                    onChange={(e) => setPdfIncludeStats(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>Incluir estatísticas de diff (+ adições / - deleções)</span>
                </label>

                <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfIncludeFiles}
                    onChange={(e) => setPdfIncludeFiles(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>Incluir lista de arquivos impactados por commit</span>
                </label>

                <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfIncludeReleases}
                    onChange={(e) => setPdfIncludeReleases(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>Incluir notas de release oficiais do sistema</span>
                </label>
              </div>

              {/* Orientação da página */}
              <div className="flex items-center gap-3 pt-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">Orientação:</span>
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="radio"
                    name="pdf-orientation"
                    checked={pdfOrientation === 'portrait'}
                    onChange={() => setPdfOrientation('portrait')}
                    className="text-blue-600"
                  />
                  <span>Retrato (A4 Vertical)</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="radio"
                    name="pdf-orientation"
                    checked={pdfOrientation === 'landscape'}
                    onChange={() => setPdfOrientation('landscape')}
                    className="text-blue-600"
                  />
                  <span>Paisagem (A4 Horizontal)</span>
                </label>
              </div>
            </div>

            {/* SEÇÃO 3: AÇÕES DE EXPORTAÇÃO */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowPdfModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Cancelar
                </button>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Atalho Rápido por Data */}
                  <button
                    type="button"
                    onClick={() => handleExportPdf('date-desc')}
                    disabled={isExportingPdf}
                    className="px-3 py-2 text-xs font-bold rounded-xl border border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition cursor-pointer disabled:opacity-50"
                    title="Exportar imediatamente com classificação por data recente"
                  >
                    <span>📅 Baixar por Data</span>
                  </button>

                  {/* Atalho Rápido por Atualização */}
                  <button
                    type="button"
                    onClick={() => handleExportPdf('update-type')}
                    disabled={isExportingPdf}
                    className="px-3 py-2 text-xs font-bold rounded-xl border border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/50 transition cursor-pointer disabled:opacity-50"
                    title="Exportar imediatamente com classificação por tipo de atualização"
                  >
                    <span>🏷️ Baixar por Atualização</span>
                  </button>

                  {/* Botão de Exportação Principal */}
                  <button
                    type="button"
                    onClick={() => handleExportPdf()}
                    disabled={isExportingPdf}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 shadow-md transition cursor-pointer disabled:opacity-50"
                  >
                    <Download size={14} className={isExportingPdf ? 'animate-bounce' : ''} />
                    <span>{isExportingPdf ? 'Gerando PDF...' : 'Gerar e Baixar PDF'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Visualização do PDF de Origem do Update (WAL.1E.C.1311.7EA) */}
      {previewPdf && isSafePdfUrl(previewPdf.url) && (
        <div
          id="update-source-pdf-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Visualizar PDF de origem do update"
          className="fixed inset-0 z-[130] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewPdf(null);
          }}
        >
          <div className="w-full max-w-5xl h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 py-3 bg-slate-950 text-white border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileText size={16} className="text-rose-400 shrink-0" />
                  <h3 className="text-sm font-bold truncate">{previewPdf.title}</h3>
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 shrink-0">
                    WAL.1E.C.1311.7EA
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono truncate">{previewPdf.label}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewPdf.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition"
                >
                  <ExternalLink size={13} />
                  <span className="hidden sm:inline">Abrir aba</span>
                </a>
                <a
                  href={previewPdf.url}
                  download={previewPdf.label}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white transition"
                >
                  <Download size={13} />
                  <span className="hidden sm:inline">Baixar PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewPdf(null)}
                  aria-label="Fechar visualizador de PDF"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 bg-slate-200 dark:bg-slate-950">
              <iframe
                src={previewPdf.url}
                title={previewPdf.title}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Crown,
  Users,
  ShieldAlert,
  Unlock,
  Scale,
  Vote,
  Search,
  Database,
  ArrowLeft,
  RefreshCw,
  Sparkles,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
  History,
  CheckCircle2,
  Lock,
  Puzzle,
  Braces,
  BookOpen,
  FolderOpen,
  LayoutGrid,
  ArrowUpLeft,
  Folder,
  Bell,
  FileEdit,
  FileJson,
  Music,
  Paintbrush,
  Film,
} from 'lucide-react';
import { UserProfile, WikiArticle, WikiPage } from '../types';
import { StorageService } from '../services/storageService';
import { ExtensionManager } from '../core/ExtensionManager';
import { TemplateService } from '../services/templateService';
import { ModuleLoadingFallback } from './ModuleLoadingFallback';
import { OsFileExplorer, OsExplorerNode } from './OsFileExplorer';

const AdminUsersManagementView = React.lazy(() =>
  import('./AdminUsersManagementView').then((m) => ({ default: m.AdminUsersManagementView }))
);
const AdminCouncilView = React.lazy(() =>
  import('./AdminCouncilView').then((m) => ({ default: m.AdminCouncilView }))
);
const AdminDataRemovalRequestsView = React.lazy(() =>
  import('./AdminDataRemovalRequestsView').then((m) => ({ default: m.AdminDataRemovalRequestsView }))
);
const UnblockRequestsView = React.lazy(() =>
  import('./UnblockRequestsView').then((m) => ({ default: m.UnblockRequestsView }))
);
const AdminExtensionsManagementView = React.lazy(() =>
  import('./AdminExtensionsManagementView').then((m) => ({ default: m.AdminExtensionsManagementView }))
);
const AdminTemplatesView = React.lazy(() =>
  import('./AdminTemplatesView').then((m) => ({ default: m.AdminTemplatesView }))
);
const AdminNotificationsView = React.lazy(() =>
  import('./AdminNotificationsView').then((m) => ({ default: m.AdminNotificationsView }))
);
const Wz507ArticleImporterView = React.lazy(() =>
  import('./Wz507ArticleImporterView').then((m) => ({ default: m.Wz507ArticleImporterView }))
);

export type AdminDashboardTab =
  | 'users'
  | 'council'
  | 'notifications'
  | 'data-removal'
  | 'unblock-requests'
  | 'extensions'
  | 'templates'
  | 'wz507-importer';

export interface UnifiedAdminDashboardProps {
  currentUser: UserProfile | null;
  pages?: WikiPage[];
  initialTab?: AdminDashboardTab;
  onNavigateToUser: (identifier: string) => void;
  onNavigateToCheckUser?: (username: string) => void;
  onNavigateToPromotionRequests?: () => void;
  onNavigateToArbitration?: () => void;
  onNavigateToContactAdmin?: () => void;
  onNavigateToUCoC?: () => void;
  onNavigateToFirebaseAdmin?: () => void;
  onNavigateToAcademic?: () => void;
  onLoginClick?: () => void;
  onPublishArticle?: (
    articleData: Partial<WikiArticle> & { titulo: string; pageUid: string; descricao: string },
    editSummary: string
  ) => Promise<void>;
  onOpenInEditor?: (draft: Partial<WikiArticle> & { titulo: string; pageUid: string; descricao: string }) => void;
  onSelectArticle?: (articleId: string) => void;
  onOpenApplication?: (app: 'folder' | 'text' | 'gimp' | 'json-image' | 'midi' | 'video') => void;
  onBack?: () => void;
}

export const UnifiedAdminDashboard: React.FC<UnifiedAdminDashboardProps> = ({
  currentUser,
  pages,
  initialTab = 'users',
  onNavigateToUser,
  onNavigateToCheckUser,
  onNavigateToPromotionRequests,
  onNavigateToArbitration,
  onNavigateToContactAdmin,
  onNavigateToUCoC,
  onNavigateToFirebaseAdmin,
  onNavigateToAcademic,
  onLoginClick,
  onPublishArticle,
  onOpenInEditor,
  onSelectArticle,
  onOpenApplication,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<AdminDashboardTab>(initialTab);
  const [displayMode, setDisplayMode] = useState<'explorer' | 'tabs'>('explorer');
  const [isExplorerHome, setIsExplorerHome] = useState<boolean>(
    initialTab === 'users' || !initialTab
  );
  const [isRefreshingStats, setIsRefreshingStats] = useState<boolean>(false);

  // Live Stats for Tab Badges & Notification Indicators
  const [stats, setStats] = useState({
    totalUsers: 0,
    operatorsCount: 0,
    pendingLgpdCount: 0,
    pendingUnblockCount: 0,
    pendingPromotionCount: 0,
    bannedUsersCount: 0,
    activeExtensionsCount: 0,
    totalExtensionsCount: 0,
    unseenNotificationsCount: 0,
    templatesCount: TemplateService.getCachedTemplatesSync().length,
  });

  const loadSummaryStats = async () => {
    setIsRefreshingStats(true);
    try {
      const [allUsers, lgpdReqs, unblockReqs, promoReqs, templatesList] = await Promise.all([
        StorageService.getCommunityUsers().catch(() => []),
        StorageService.getLgpdDeletionRequests().catch(() => []),
        StorageService.getUnblockRequests().catch(() => []),
        StorageService.getPromotionRequests().catch(() => []),
        TemplateService.refreshFromFirestore(false).catch(() => TemplateService.getCachedTemplatesSync()),
      ]);

      const operators = allUsers.filter(
        (u) =>
          u.role === 'admin' ||
          u.role === 'moderador' ||
          u.email === 'pedrohenriquecardonaperes@gmail.com' ||
          (u.group && (u.group.includes('burocrata') || u.group.includes('moderador')))
      );

      const banned = allUsers.filter((u) => u.isBanned);
      const pendingLgpd = lgpdReqs.filter((r) => r.status === 'pendente');
      const pendingUnblock = unblockReqs.filter((r) => r.status === 'em_analise');
      const pendingPromo = promoReqs.filter((r) => r.status === 'em_votacao');

      const allExts = ExtensionManager.getInstance().getAllInstalledExtensions();
      const activeExts = allExts.filter((e) => e.enabled).length;

      setStats((prev) => ({
        ...prev,
        totalUsers: allUsers.length,
        operatorsCount: operators.length,
        pendingLgpdCount: pendingLgpd.length,
        pendingUnblockCount: pendingUnblock.length,
        pendingPromotionCount: pendingPromo.length,
        bannedUsersCount: banned.length,
        activeExtensionsCount: activeExts,
        totalExtensionsCount: allExts.length,
        templatesCount: templatesList.length,
      }));
    } catch (err) {
      console.error('[UnifiedAdminDashboard] Erro ao carregar métricas:', err);
    } finally {
      setIsRefreshingStats(false);
    }
  };

  useEffect(() => {
    loadSummaryStats();
    const unsubTemplates = TemplateService.subscribe((list) => {
      setStats((prev) => ({ ...prev, templatesCount: list.length }));
    });
    const unsubAdminNotifs = StorageService.subscribeToAllNotificationsForAdmin((list) => {
      const unseen = list.filter((n) => !n.seen).length;
      setStats((prev) => ({ ...prev, unseenNotificationsCount: unseen }));
    });
    return () => {
      unsubTemplates();
      if (typeof unsubAdminNotifs === 'function') unsubAdminNotifs();
    };
  }, []);

  // Update active tab if initialTab prop changes externally
  useEffect(() => {
    if (initialTab && initialTab !== activeTab) {
      setActiveTab(initialTab);
      setIsExplorerHome(false);
    }
  }, [initialTab]);

  const handleTabChange = (tab: AdminDashboardTab) => {
    setActiveTab(tab);
    setIsExplorerHome(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isSuperAdminOrChief =
    currentUser?.email === 'pedrohenriquecardonaperes@gmail.com' || currentUser?.role === 'admin';

  const activeConfigBreadcrumb = useMemo(() => {
    switch (activeTab) {
      case 'users':
        return ['usuários-e-comunidade', 'Gestão de Usuários'];
      case 'council':
        return ['usuários-e-comunidade', 'Conselho e Burocratas'];
      case 'notifications':
        return ['governança-e-recursos', 'Notificações e Alertas'];
      case 'data-removal':
        return ['governança-e-recursos', 'Remoção LGPD'];
      case 'unblock-requests':
        return ['governança-e-recursos', 'Fila de Desbloqueios'];
      case 'extensions':
        return ['sistema', 'extensões', 'extensões'];
      case 'templates':
        return ['conteúdo-e-modelos', 'Pré-Definições'];
      case 'wz507-importer':
        return ['conteúdo-e-modelos', 'Importador WZ5.07'];
    }
  }, [activeTab]);

  const adminExplorerNodes = useMemo<OsExplorerNode[]>(() => {
    const communityChildren: OsExplorerNode[] = [
      {
        id: 'cfg-users',
        name: 'Gestão de Usuários',
        kind: 'config',
        typeLabel: 'Configuração do sistema',
        description: 'Diretório completo de usuários, cargos, permissões, bloqueios e medalhas.',
        categoryLabel: 'Usuários',
        sizeLabel: `${stats.totalUsers} usuários`,
        statusLabel: stats.bannedUsersCount > 0 ? `${stats.bannedUsersCount} susp.` : 'Normal',
        statusTone: stats.bannedUsersCount > 0 ? 'warning' : 'success',
        icon: <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />,
        onOpen: () => handleTabChange('users'),
      },
      {
        id: 'cfg-council',
        name: 'Conselho e Burocratas',
        kind: 'config',
        typeLabel: 'Configuração do sistema',
        description: 'Flags administrativas, governança comunitária e diretrizes de ética.',
        categoryLabel: 'Governança',
        sizeLabel: `${stats.operatorsCount} operadores`,
        statusLabel: 'Ativo',
        statusTone: 'success',
        icon: <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
        onOpen: () => handleTabChange('council'),
      },
    ];

    if (onNavigateToCheckUser) {
      communityChildren.push({
        id: 'shortcut-checkuser',
        name: 'CheckUser (Auditoria)',
        kind: 'shortcut',
        typeLabel: 'Atalho do sistema',
        description: 'Auditoria de contas duplicadas (sockpuppets) e registros de IP.',
        categoryLabel: 'Segurança',
        icon: <Search className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
        onOpen: () => onNavigateToCheckUser('Usuario_Suspeito'),
      });
    }

    if (onNavigateToPromotionRequests) {
      communityChildren.push({
        id: 'shortcut-rfa',
        name: 'Votações RfA',
        kind: 'shortcut',
        typeLabel: 'Atalho do sistema',
        description: 'Eleições comunitárias e solicitações de promoção de cargo.',
        categoryLabel: 'Comunidade',
        sizeLabel: `${stats.pendingPromotionCount} em votação`,
        statusLabel: stats.pendingPromotionCount > 0 ? 'Aberto' : 'Sem pendências',
        statusTone: stats.pendingPromotionCount > 0 ? 'warning' : 'neutral',
        icon: <Vote className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
        onOpen: onNavigateToPromotionRequests,
      });
    }

    if (onNavigateToArbitration) {
      communityChildren.push({
        id: 'shortcut-arbcom',
        name: 'Comitê de Arbitragem',
        kind: 'shortcut',
        typeLabel: 'Atalho do sistema',
        description: 'Corte editorial e resolução de disputas (ArbCom).',
        categoryLabel: 'Justiça',
        icon: <Scale className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
        onOpen: onNavigateToArbitration,
      });
    }

    const governanceChildren: OsExplorerNode[] = [
      {
        id: 'cfg-notifications',
        name: 'Notificações e Alertas',
        kind: 'config',
        typeLabel: 'Configuração do sistema',
        description: 'Alertas de spam, menções e status "Visto" sincronizado com os usuários.',
        categoryLabel: 'Moderação',
        sizeLabel: `${stats.unseenNotificationsCount} não vistos`,
        statusLabel:
          stats.unseenNotificationsCount > 0
            ? `${stats.unseenNotificationsCount} não visto(s)`
            : 'Em dia',
        statusTone: stats.unseenNotificationsCount > 0 ? 'danger' : 'success',
        icon: <Bell className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
        onOpen: () => handleTabChange('notifications'),
      },
      {
        id: 'cfg-lgpd',
        name: 'Remoção LGPD',
        kind: 'config',
        typeLabel: 'Configuração do sistema',
        description: 'Solicitações de exclusão de conta e anonimização conforme LGPD.',
        categoryLabel: 'Privacidade',
        sizeLabel: `${stats.pendingLgpdCount} pendentes`,
        statusLabel: stats.pendingLgpdCount > 0 ? `${stats.pendingLgpdCount} pendente(s)` : 'Em dia',
        statusTone: stats.pendingLgpdCount > 0 ? 'danger' : 'success',
        icon: <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
        onOpen: () => handleTabChange('data-removal'),
      },
      {
        id: 'cfg-unblock',
        name: 'Fila de Desbloqueios',
        kind: 'config',
        typeLabel: 'Configuração do sistema',
        description: 'Análise de recursos contra suspensão e bloqueio editorial.',
        categoryLabel: 'Moderação',
        sizeLabel: `${stats.pendingUnblockCount} pendentes`,
        statusLabel: stats.pendingUnblockCount > 0 ? `${stats.pendingUnblockCount} pendente(s)` : 'Em dia',
        statusTone: stats.pendingUnblockCount > 0 ? 'warning' : 'success',
        icon: <Unlock className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
        onOpen: () => handleTabChange('unblock-requests'),
      },
    ];

    const systemChildren: OsExplorerNode[] = [
      {
        id: 'extensoes-parent',
        name: 'extensões',
        kind: 'folder',
        typeLabel: 'Pasta',
        description: 'Pasta raiz de extensões dentro de sistema.',
        categoryLabel: 'Sistema',
        children: [
          {
            id: 'extensoes-dir',
            name: 'extensões',
            kind: 'folder',
            typeLabel: 'Pasta',
            description: 'Pasta contendo as extensões classificadas como arquivos de aplicações editáveis.',
            categoryLabel: 'Extensões',
            sizeLabel: `${stats.totalExtensionsCount} aplicações`,
            statusLabel: `${stats.activeExtensionsCount} ativas`,
            statusTone: 'success',
            children: [
              {
                id: 'open-extensions-manager',
                name: 'Gerenciador de Extensões',
                kind: 'editable-app',
                typeLabel: 'Arquivo de aplicação editável',
                description: 'Abre o navegador de arquivos completo de todas as extensões da Wiki.',
                categoryLabel: 'Extensões',
                sizeLabel: `${stats.totalExtensionsCount} arquivos`,
                statusLabel: `${stats.activeExtensionsCount} ativas`,
                statusTone: 'success',
                icon: <Puzzle className="w-4 h-4 text-purple-600 dark:text-purple-400" />,
                onOpen: () => handleTabChange('extensions'),
              },
            ],
          },
        ],
      },
    ];

    if (onNavigateToFirebaseAdmin) {
      systemChildren.push({
        id: 'shortcut-firebase',
        name: 'Banco de Dados Firebase',
        kind: 'shortcut',
        typeLabel: 'Atalho do sistema',
        description: 'Gerenciamento do Firestore, coleções (pastas) e arquivos JSON (arquivos de texto).',
        categoryLabel: 'Banco de Dados',
        icon: <Database className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
        onOpen: onNavigateToFirebaseAdmin,
      });
    }

    const contentChildren: OsExplorerNode[] = [
      {
        id: 'cfg-templates',
        name: 'Pré-Definições',
        kind: 'config',
        typeLabel: 'Configuração do sistema',
        description: 'Modelos {{...}} reutilizáveis em artigos e páginas de discussão.',
        categoryLabel: 'Modelos',
        sizeLabel: `${stats.templatesCount} modelos`,
        statusLabel: 'Ativo',
        statusTone: 'success',
        icon: <Braces className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
        onOpen: () => handleTabChange('templates'),
      },
      {
        id: 'cfg-wz507',
        name: 'Importador WZ5.07',
        kind: 'config',
        typeLabel: 'Configuração do sistema',
        description: 'Central de importação científica (SciELO, Gemini e wikis externas).',
        categoryLabel: 'Importação',
        modifiedLabel: 'WZ5.07',
        icon: <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
        onOpen: () => handleTabChange('wz507-importer'),
      },
    ];

    return [
      {
        id: 'sistema',
        name: 'sistema',
        kind: 'folder',
        typeLabel: 'Pasta',
        description: 'Pasta principal do sistema contendo extensões e gerenciamento do banco de dados.',
        categoryLabel: 'Sistema',
        children: systemChildren,
      },
      {
        id: 'usuarios-comunidade',
        name: 'usuários-e-comunidade',
        kind: 'folder',
        typeLabel: 'Pasta',
        description: 'Gestão de usuários, conselho, burocratas e ferramentas de auditoria comunitária.',
        categoryLabel: 'Comunidade',
        children: communityChildren,
      },
      {
        id: 'governanca-recursos',
        name: 'governança-e-recursos',
        kind: 'folder',
        typeLabel: 'Pasta',
        description: 'Solicitações de remoção LGPD e recursos de desbloqueio de contas.',
        categoryLabel: 'Governança',
        statusLabel:
          stats.pendingLgpdCount + stats.pendingUnblockCount > 0
            ? `${stats.pendingLgpdCount + stats.pendingUnblockCount} pend.`
            : 'Em dia',
        statusTone:
          stats.pendingLgpdCount + stats.pendingUnblockCount > 0 ? 'warning' : 'success',
        children: governanceChildren,
      },
      {
        id: 'conteudo-modelos',
        name: 'conteúdo-e-modelos',
        kind: 'folder',
        typeLabel: 'Pasta',
        description: 'Pré-definições MediaWiki e importadores científicos de conteúdo.',
        categoryLabel: 'Conteúdo',
        children: contentChildren,
      },
      {
        id: 'aplicativos',
        name: 'aplicativos',
        kind: 'folder',
        typeLabel: 'Pasta',
        description: 'Editores de texto, imagem (GIMP Studio e JSON), MIDI e vídeo (Alpha Player V1) reunidos em uma única pasta.',
        categoryLabel: 'Aplicativos',
        statusLabel: '5 editores',
        statusTone: 'accent',
        children: [
          {
            id: 'app-editor-texto',
            name: 'Editor de Texto.app',
            kind: 'editable-app',
            typeLabel: 'Aplicativo · Texto',
            description: 'Editor de texto e documentos com formatação rica inspirado no LibreOffice Writer.',
            categoryLabel: 'Editores',
            sizeLabel: 'Writer',
            icon: <FileEdit className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
            onOpen: () => onOpenApplication?.('text'),
          },
          {
            id: 'app-editor-gimp',
            name: 'Editor de Imagem (GIMP Studio).app',
            kind: 'editable-app',
            typeLabel: 'Aplicativo · Imagem',
            description: 'Editor raster com camadas, 18 ferramentas, seleções, histórico, histograma RGB e filtros.',
            categoryLabel: 'Editores',
            sizeLabel: 'GIMP Studio',
            icon: <Paintbrush className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
            onOpen: () => onOpenApplication?.('gimp'),
          },
          {
            id: 'app-editor-imagem-json',
            name: 'Editor de Imagens JSON.app',
            kind: 'editable-app',
            typeLabel: 'Aplicativo · Imagem JSON',
            description: 'Editor para imagens estruturadas e categorias anexadas em JSON.',
            categoryLabel: 'Editores',
            sizeLabel: 'WAL.15.C',
            icon: <FileJson className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
            onOpen: () => onOpenApplication?.('json-image'),
          },
          {
            id: 'app-editor-midi',
            name: 'Editor MIDI.app',
            kind: 'editable-app',
            typeLabel: 'Aplicativo · Áudio & MIDI',
            description: 'Estúdio MIDI com Piano Roll, Web Audio e exportação de arquivo .mid.',
            categoryLabel: 'Editores',
            sizeLabel: 'SMF .mid',
            icon: <Music className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
            onOpen: () => onOpenApplication?.('midi'),
          },
          {
            id: 'app-editor-video',
            name: 'Editor de Vídeo (Alpha Player V1).app',
            kind: 'editable-app',
            typeLabel: 'Aplicativo · Vídeo',
            description: 'Editor de vídeo multifaixa com timeline, transições, keyframes, efeitos e exportação MP4/WebM.',
            categoryLabel: 'Editores',
            sizeLabel: 'Alpha V1',
            icon: <Film className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />,
            onOpen: () => onOpenApplication?.('video'),
          },
        ],
      },
    ];
  }, [
    stats,
    onNavigateToCheckUser,
    onNavigateToPromotionRequests,
    onNavigateToArbitration,
    onNavigateToFirebaseAdmin,
    onOpenApplication,
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Master Admin Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-xs sticky top-0 z-30 backdrop-blur-md bg-white/95 dark:bg-slate-800/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Identity & Breadcrumb */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-md shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-purple-700 dark:text-purple-300">
                    Console Central de Governança
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 font-mono border border-purple-200 dark:border-purple-800">
                    Special:AdminDashboard
                  </span>
                  {isSuperAdminOrChief && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-800">
                      Pleno Acesso Sysop
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  Painel Unificado de Administração
                </h1>
              </div>
            </div>

            {/* Quick Action Toolbar */}
            <div className="flex items-center gap-2 flex-wrap">
              {onNavigateToCheckUser && (
                <button
                  type="button"
                  onClick={() => onNavigateToCheckUser('Usuario_Suspeito')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                  title="Auditoria de Sockpuppets & IPs (Special:CheckUser)"
                >
                  <Search className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="hidden sm:inline">CheckUser</span>
                </button>
              )}

              {onNavigateToPromotionRequests && (
                <button
                  type="button"
                  onClick={onNavigateToPromotionRequests}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                  title="Eleições & Votações Comunitárias (RfA)"
                >
                  <Vote className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">Votações RfA</span>
                  {stats.pendingPromotionCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] flex items-center justify-center font-bold">
                      {stats.pendingPromotionCount}
                    </span>
                  )}
                </button>
              )}

              {onNavigateToArbitration && (
                <button
                  type="button"
                  onClick={onNavigateToArbitration}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                  title="Corte e Comitê de Arbitragem (ArbCom)"
                >
                  <Scale className="w-3.5 h-3.5 text-blue-500" />
                  <span className="hidden sm:inline">Arbitragem</span>
                </button>
              )}

              {onNavigateToFirebaseAdmin && (
                <button
                  type="button"
                  onClick={onNavigateToFirebaseAdmin}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                  title="Painel Firestore / Autenticação"
                >
                  <Database className="w-3.5 h-3.5 text-amber-600" />
                  <span className="hidden md:inline">Firebase DB</span>
                </button>
              )}

              {/* Display Mode Switcher: Navegador de Arquivos (SO) vs Abas Clássicas */}
              <div className="inline-flex items-center p-0.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-700/60 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setDisplayMode('explorer');
                    setIsExplorerHome(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    displayMode === 'explorer'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Exibir configurações como navegador de arquivos de sistema operacional"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Navegador</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDisplayMode('tabs');
                    setIsExplorerHome(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    displayMode === 'tabs'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Exibir em abas clássicas"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Abas</span>
                </button>
              </div>

              <button
                type="button"
                onClick={loadSummaryStats}
                disabled={isRefreshingStats}
                className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 transition"
                title="Recarregar indicadores administrativos"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshingStats ? 'animate-spin' : ''}`} />
              </button>

              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar à Wiki
                </button>
              )}
            </div>
          </div>

          {/* Primary Tab Navigation Strip (classic mode only) */}
          {displayMode === 'tabs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-4">
            {/* Tab 1: Users Management */}
            <button
              type="button"
              onClick={() => handleTabChange('users')}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                activeTab === 'users'
                  ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 dark:border-purple-600 ring-2 ring-purple-500/20 text-purple-900 dark:text-purple-100 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    activeTab === 'users'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-purple-600'
                  }`}
                >
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">1. Gestão de Usuários</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Diretório, cargos e medalhas
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                {stats.totalUsers}
              </span>
            </button>

            {/* Tab 2: Council & Bureaucrats */}
            <button
              type="button"
              onClick={() => handleTabChange('council')}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                activeTab === 'council'
                  ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 dark:border-purple-600 ring-2 ring-purple-500/20 text-purple-900 dark:text-purple-100 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    activeTab === 'council'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-purple-600'
                  }`}
                >
                  <Crown className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">2. Conselho & Burocratas</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Flags, governança e ética
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                {stats.operatorsCount}
              </span>
            </button>

            {/* Tab 2b: Admin & Bureaucrat Notifications */}
            <button
              type="button"
              onClick={() => handleTabChange('notifications')}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                activeTab === 'notifications'
                  ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 dark:border-rose-600 ring-2 ring-rose-500/20 text-rose-950 dark:text-rose-100 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    activeTab === 'notifications'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-rose-600'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">Notificações</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Spam & status Visto
                  </div>
                </div>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md shrink-0 ${
                  stats.unseenNotificationsCount > 0
                    ? 'bg-rose-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                {stats.unseenNotificationsCount}
              </span>
            </button>

            {/* Tab 3: Data Removal (LGPD) */}
            <button
              type="button"
              onClick={() => handleTabChange('data-removal')}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                activeTab === 'data-removal'
                  ? 'bg-red-50 dark:bg-red-950/60 border-red-500 dark:border-red-600 ring-2 ring-red-500/20 text-red-950 dark:text-red-100 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    activeTab === 'data-removal'
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-red-600'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">3. Remoção LGPD</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Exclusão e anonimização
                  </div>
                </div>
              </div>
              {stats.pendingLgpdCount > 0 ? (
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-red-600 text-white shrink-0 animate-pulse">
                  {stats.pendingLgpdCount} pend.
                </span>
              ) : (
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 shrink-0">
                  0 pend.
                </span>
              )}
            </button>

            {/* Tab 4: Unblock Requests */}
            <button
              type="button"
              onClick={() => handleTabChange('unblock-requests')}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                activeTab === 'unblock-requests'
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-500 dark:border-amber-600 ring-2 ring-amber-500/20 text-amber-950 dark:text-amber-100 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    activeTab === 'unblock-requests'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-amber-600'
                  }`}
                >
                  <Unlock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">4. Fila de Desbloqueios</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Recursos contra suspensão
                  </div>
                </div>
              </div>
              {stats.pendingUnblockCount > 0 ? (
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-amber-600 text-white shrink-0 animate-pulse">
                  {stats.pendingUnblockCount} pend.
                </span>
              ) : (
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 shrink-0">
                  0 pend.
                </span>
              )}
            </button>

            {/* Tab 5: Extensions Management */}
            <button
              type="button"
              onClick={() => handleTabChange('extensions')}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                activeTab === 'extensions'
                  ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 dark:border-purple-600 ring-2 ring-purple-500/20 text-purple-900 dark:text-purple-100 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    activeTab === 'extensions'
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-purple-600'
                  }`}
                >
                  <Puzzle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">5. Extensões da Wiki</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Burocratas & ganchos
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                {stats.activeExtensionsCount} ativas
              </span>
            </button>

            {/* Tab 6: MediaWiki Templates */}
            <button
              type="button"
              onClick={() => handleTabChange('templates')}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                activeTab === 'templates'
                  ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 dark:border-blue-600 ring-2 ring-blue-500/20 text-blue-900 dark:text-blue-100 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    activeTab === 'templates'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-blue-600'
                  }`}
                >
                  <Braces className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">6. Pré-Definições</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Modelos {'{{...}}'} do sistema
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono font-bold tabular-nums px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                {stats.templatesCount}
              </span>
            </button>

            {/* Tab 7: WZ5.07 Scientific & External Wiki Importer */}
            <button
              type="button"
              onClick={() => handleTabChange('wz507-importer')}
              className={`p-3 rounded-xl border text-left transition flex items-center justify-between group ${
                activeTab === 'wz507-importer'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 dark:border-emerald-600 ring-2 ring-emerald-500/20 text-emerald-950 dark:text-emerald-100 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    activeTab === 'wz507-importer'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-emerald-600'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">7. Importador WZ5.07</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    SciELO, Gemini & Wikis
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                WZ5.07
              </span>
            </button>
          </div>
          )}
        </div>
      </header>

      {/* Active Tab Viewport Area */}
      <main className="w-full">
        {displayMode === 'explorer' && isExplorerHome ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 animate-in fade-in duration-200">
            <OsFileExplorer
              rootLabel="administração"
              nodes={adminExplorerNodes}
              defaultViewMode="list"
              onRefresh={loadSummaryStats}
              isRefreshing={isRefreshingStats}
              searchPlaceholder="Pesquisar categorias e configurações..."
            />
          </div>
        ) : (
          <>
            {displayMode === 'explorer' && !isExplorerHome && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0 overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => setIsExplorerHome(true)}
                      className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowUpLeft className="w-3.5 h-3.5" />
                      <span>administração</span>
                    </button>
                    {activeConfigBreadcrumb.map((seg, i) => (
                      <React.Fragment key={`${seg}-${i}`}>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span
                          className={`whitespace-nowrap shrink-0 flex items-center gap-1 ${
                            i === activeConfigBreadcrumb.length - 1
                              ? 'font-semibold text-slate-900 dark:text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {i < activeConfigBreadcrumb.length - 1 && (
                            <Folder className="w-3 h-3 text-amber-500" />
                          )}
                          {seg}
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsExplorerHome(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Voltar ao Navegador</span>
                  </button>
                </div>
              </div>
            )}

        <React.Suspense fallback={<ModuleLoadingFallback label="Carregando painel administrativo..." />}>
        {activeTab === 'users' && (
          <div className="animate-in fade-in duration-200">
            <AdminUsersManagementView
              currentUser={currentUser}
              onNavigateToUser={onNavigateToUser}
              onNavigateToCheckUser={onNavigateToCheckUser}
              onNavigateToUnblockRequests={() => handleTabChange('unblock-requests')}
              onNavigateToPromotionRequests={onNavigateToPromotionRequests}
              onNavigateToAdminCouncil={() => handleTabChange('council')}
              onNavigateToContactAdmin={onNavigateToContactAdmin}
              onBack={onBack}
            />
          </div>
        )}

        {activeTab === 'council' && (
          <div className="animate-in fade-in duration-200">
            <AdminCouncilView
              currentUser={currentUser}
              onNavigateToUser={onNavigateToUser}
              onNavigateToCheckUser={onNavigateToCheckUser}
              onNavigateToUnblockRequests={() => handleTabChange('unblock-requests')}
              onNavigateToPromotionRequests={onNavigateToPromotionRequests}
              onNavigateToUsersList={() => handleTabChange('users')}
              onNavigateToArbitration={onNavigateToArbitration}
              onNavigateToUCoC={onNavigateToUCoC}
              onBack={onBack}
            />
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="animate-in fade-in duration-200">
            <AdminNotificationsView
              currentUser={currentUser}
              onNavigateToUser={onNavigateToUser}
              onSelectArticle={onSelectArticle}
              onBack={onBack}
            />
          </div>
        )}

        {activeTab === 'data-removal' && (
          <div className="animate-in fade-in duration-200">
            <AdminDataRemovalRequestsView
              currentUser={currentUser}
              onNavigateToUser={onNavigateToUser}
              onNavigateToUsersList={() => handleTabChange('users')}
              onBack={onBack}
            />
          </div>
        )}

        {activeTab === 'unblock-requests' && (
          <div className="animate-in fade-in duration-200">
            <UnblockRequestsView
              currentUser={currentUser}
              onNavigateToUser={onNavigateToUser}
              onNavigateToCheckUser={onNavigateToCheckUser}
              onBack={onBack}
            />
          </div>
        )}

        {activeTab === 'extensions' && (
          <div className="animate-in fade-in duration-200">
            <AdminExtensionsManagementView
              currentUser={currentUser}
              onNavigateToUser={onNavigateToUser}
              onBack={onBack}
            />
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="animate-in fade-in duration-200">
            <AdminTemplatesView
              currentUser={currentUser}
              onNavigateToUser={onNavigateToUser}
              onBack={onBack}
            />
          </div>
        )}

        {activeTab === 'wz507-importer' && (
          <div className="animate-in fade-in duration-200">
            <Wz507ArticleImporterView
              currentUser={currentUser}
              pages={pages}
              embeddedInAdmin
              onNavigateBack={onBack}
              onNavigateToAcademic={onNavigateToAcademic}
              onLoginClick={onLoginClick}
              onPublishArticle={onPublishArticle}
              onOpenInEditor={onOpenInEditor}
              onSelectArticle={onSelectArticle}
            />
          </div>
        )}
        </React.Suspense>
          </>
        )}
      </main>
    </div>
  );
};

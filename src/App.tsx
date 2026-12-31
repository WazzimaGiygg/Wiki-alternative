import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, X } from 'lucide-react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { WikiHub } from './components/WikiHub';
import { PermissionService } from './services/PermissionService';
import { CookieBanner } from './components/CookieBanner';
import { BannedOverlay } from './components/BannedOverlay';
import { useLanguage } from './context/LanguageContext';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileSearchModal } from './components/MobileSearchModal';
import { MobileDrawerMenu } from './components/MobileDrawerMenu';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CustomContextMenu } from './components/CustomContextMenu';
import { UserChatFloatingButton } from './components/UserChatFloatingButton';
import { FullTextSearchService } from './services/fullTextSearchService';
import { JsonImageService } from './services/jsonImageService';
import { findTaxonomyItem } from './data/collectionsTaxonomy';
import {
  buildMentionExcerpt,
  diffNewMentionedUsers,
  parseUserTargetFromWikiLink,
} from './utils/userMentions';

// Lazy-loaded routes, modals and heavy views to keep initial bundle < 1 MB
const LazyFallbackSpinner = () => (
  <div className="flex flex-col items-center justify-center p-12 min-h-[300px] text-slate-500 dark:text-slate-400 font-sans">
    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
    <span className="text-xs font-medium">Carregando módulo...</span>
  </div>
);

const RecentChanges = React.lazy(() => import('./components/RecentChanges').then((m) => ({ default: m.RecentChanges })));
const ArticleViewer = React.lazy(() => import('./components/ArticleViewer').then((m) => ({ default: m.ArticleViewer })));
const CategoryListView = React.lazy(() => import('./components/CategoryListView').then((m) => ({ default: m.CategoryListView })));
const CollectionsDirectoryView = React.lazy(() => import('./components/CollectionsDirectoryView').then((m) => ({ default: m.CollectionsDirectoryView })));
const NotificationsView = React.lazy(() => import('./components/NotificationsView').then((m) => ({ default: m.NotificationsView })));
const WikitextEditor = React.lazy(() => import('./components/WikitextEditor').then((m) => ({ default: m.WikitextEditor })));
const SpecialPagesView = React.lazy(() => import('./components/SpecialPagesView').then((m) => ({ default: m.SpecialPagesView })));
const UserPageView = React.lazy(() => import('./components/UserPageView').then((m) => ({ default: m.UserPageView })));
const UnifiedAdminDashboard = React.lazy(() => import('./components/UnifiedAdminDashboard').then((m) => ({ default: m.UnifiedAdminDashboard })));
const AdminUsersManagementView = React.lazy(() => import('./components/AdminUsersManagementView').then((m) => ({ default: m.AdminUsersManagementView })));
const AdminCouncilView = React.lazy(() => import('./components/AdminCouncilView').then((m) => ({ default: m.AdminCouncilView })));
const AdminDataRemovalRequestsView = React.lazy(() => import('./components/AdminDataRemovalRequestsView').then((m) => ({ default: m.AdminDataRemovalRequestsView })));
const CheckUserView = React.lazy(() => import('./components/CheckUserView').then((m) => ({ default: m.CheckUserView })));
const UnblockRequestsView = React.lazy(() => import('./components/UnblockRequestsView').then((m) => ({ default: m.UnblockRequestsView })));
const PromotionRequestsView = React.lazy(() => import('./components/PromotionRequestsView').then((m) => ({ default: m.PromotionRequestsView })));
const ContactAdminView = React.lazy(() => import('./components/ContactAdminView').then((m) => ({ default: m.ContactAdminView })));
const EmergencyContactView = React.lazy(() => import('./components/EmergencyContactView').then((m) => ({ default: m.EmergencyContactView })));
const FirebaseAdminDashboard = React.lazy(() => import('./components/FirebaseAdminDashboard').then((m) => ({ default: m.FirebaseAdminDashboard })));
const VpnSecurityChecker = React.lazy(() => import('./components/VpnSecurityChecker').then((m) => ({ default: m.VpnSecurityChecker })));
const CreatePageModal = React.lazy(() => import('./components/CreatePageModal').then((m) => ({ default: m.CreatePageModal })));
const GeminiChatbotDrawer = React.lazy(() => import('./components/GeminiChatbotDrawer').then((m) => ({ default: m.GeminiChatbotDrawer })));
const GeminiPremiumModal = React.lazy(() => import('./components/GeminiPremiumModal').then((m) => ({ default: m.GeminiPremiumModal })));
const GeminiNotebook = React.lazy(() => import('./components/GeminiNotebook').then((m) => ({ default: m.GeminiNotebook })));

const LgpdConsentModal = React.lazy(() => import('./components/LgpdConsentModal').then((m) => ({ default: m.LgpdConsentModal })));
const MyDataModal = React.lazy(() => import('./components/MyDataModal').then((m) => ({ default: m.MyDataModal })));
const BackgroundLogModal = React.lazy(() =>
  import('./components/BackgroundLogModal').then((m) => ({ default: m.BackgroundLogModal }))
);
import { backgroundLogService } from './services/backgroundLogService';
const LanguageModal = React.lazy(() => import('./components/LanguageModal').then((m) => ({ default: m.LanguageModal })));

const SecurityView = React.lazy(() => import('./components/InformativeViews').then((m) => ({ default: m.SecurityView })));
const DonationView = React.lazy(() => import('./components/InformativeViews').then((m) => ({ default: m.DonationView })));
const PrivacyPolicyView = React.lazy(() => import('./components/InformativeViews').then((m) => ({ default: m.PrivacyPolicyView })));
const TermsOfUseView = React.lazy(() => import('./components/InformativeViews').then((m) => ({ default: m.TermsOfUseView })));
const BetaModeView = React.lazy(() => import('./components/InformativeViews').then((m) => ({ default: m.BetaModeView })));
const OfflineModeView = React.lazy(() => import('./components/InformativeViews').then((m) => ({ default: m.OfflineModeView })));

const EditingEthicsView = React.lazy(() => import('./components/EditingEthicsView').then((m) => ({ default: m.EditingEthicsView })));
const AIEthicsView = React.lazy(() => import('./components/AIEthicsView').then((m) => ({ default: m.AIEthicsView })));
const FirebaseGovernanceEthicsView = React.lazy(() => import('./components/FirebaseGovernanceEthicsView').then((m) => ({ default: m.FirebaseGovernanceEthicsView })));
const RealNamesLgpdEthicsView = React.lazy(() => import('./components/RealNamesLgpdEthicsView').then((m) => ({ default: m.RealNamesLgpdEthicsView })));
const SiteUpdatesView = React.lazy(() => import('./components/SiteUpdatesView').then((m) => ({ default: m.SiteUpdatesView })));
const FileUploadView = React.lazy(() => import('./components/FileUploadView').then((m) => ({ default: m.FileUploadView })));
const FilePageView = React.lazy(() => import('./components/FilePageView').then((m) => ({ default: m.FilePageView })));
const FilesGalleryView = React.lazy(() => import('./components/FilesGalleryView').then((m) => ({ default: m.FilesGalleryView })));
const ArbitrationCommitteeView = React.lazy(() => import('./components/ArbitrationCommitteeView').then((m) => ({ default: m.ArbitrationCommitteeView })));
const UcocView = React.lazy(() => import('./components/UcocView').then((m) => ({ default: m.UcocView })));
const LoginModal = React.lazy(() => import('./components/LoginModal').then((m) => ({ default: m.LoginModal })));
const UnsavedChangesModal = React.lazy(() => import('./components/UnsavedChangesModal').then((m) => ({ default: m.UnsavedChangesModal })));
const ChromeRecommendationModal = React.lazy(() => import('./components/ChromeRecommendationModal').then((m) => ({ default: m.ChromeRecommendationModal })));

const SmartTVView = React.lazy(() => import('./components/SmartTVView').then((m) => ({ default: m.SmartTVView })));
const SmartTVInstallModal = React.lazy(() => import('./components/SmartTVInstallModal').then((m) => ({ default: m.SmartTVInstallModal })));
const AppearanceSettingsView = React.lazy(() => import('./components/AppearanceSettingsView').then((m) => ({ default: m.AppearanceSettingsView })));
const OtherRulesView = React.lazy(() => import('./components/OtherRulesView').then((m) => ({ default: m.OtherRulesView })));

const WindowsXPBootScreen = React.lazy(() => import('./components/WindowsXPBootScreen').then((m) => ({ default: m.WindowsXPBootScreen })));
const Windows7BootScreen = React.lazy(() => import('./components/Windows7BootScreen').then((m) => ({ default: m.Windows7BootScreen })));
const Windows10BootScreen = React.lazy(() => import('./components/Windows10BootScreen').then((m) => ({ default: m.Windows10BootScreen })));
const Windows95BootScreen = React.lazy(() => import('./components/Windows95BootScreen').then((m) => ({ default: m.Windows95BootScreen })));
const Windows31BootScreen = React.lazy(() => import('./components/Windows31BootScreen').then((m) => ({ default: m.Windows31BootScreen })));
const Windows95Bot = React.lazy(() => import('./components/Windows95Bot').then((m) => ({ default: m.Windows95Bot })));

const AdvancedSearchView = React.lazy(() => import('./components/AdvancedSearchView').then((m) => ({ default: m.AdvancedSearchView })));
const WikiCompetitorComparisonView = React.lazy(() => import('./components/WikiCompetitorComparisonView').then((m) => ({ default: m.WikiCompetitorComparisonView })));
const AboutWikiWorldWebView = React.lazy(() => import('./components/AboutWikiWorldWebView').then((m) => ({ default: m.AboutWikiWorldWebView })));
const WazzimaGiyggProfileView = React.lazy(() => import('./components/WazzimaGiyggProfileView').then((m) => ({ default: m.WazzimaGiyggProfileView })));
const NotFoundView = React.lazy(() => import('./components/NotFoundView').then((m) => ({ default: m.NotFoundView })));
const ToolsView = React.lazy(() => import('./components/ToolsView').then((m) => ({ default: m.ToolsView })));
const LibraryCatalogView = React.lazy(() => import('./components/LibraryCatalogView').then((m) => ({ default: m.LibraryCatalogView })));
const AcademicCatalogView = React.lazy(() => import('./components/AcademicCatalogView').then((m) => ({ default: m.AcademicCatalogView })));
const JornalNewsView = React.lazy(() => import('./components/JornalNewsView').then((m) => ({ default: m.JornalNewsView })));

const AntiplagiarismTccView = React.lazy(() =>
  import('./components/AntiplagiarismTccView').then((m) => ({
    default: m.AntiplagiarismTccView,
  }))
);
const Wz507ArticleImporterView = React.lazy(() =>
  import('./components/Wz507ArticleImporterView').then((m) => ({
    default: m.Wz507ArticleImporterView,
  }))
);
const BotIrregularitiesAuditView = React.lazy(() =>
  import('./components/BotIrregularitiesAuditView').then((m) => ({
    default: m.BotIrregularitiesAuditView,
  }))
);
const AuthorizedAccessView = React.lazy(() =>
  import('./components/AuthorizedAccessView').then((m) => ({
    default: m.AuthorizedAccessView,
  }))
);
const FirstVisitNewsPopupModal = React.lazy(() => import('./components/FirstVisitNewsPopupModal').then((m) => ({ default: m.FirstVisitNewsPopupModal })));
const UserChatModal = React.lazy(() => import('./components/UserChatModal').then((m) => ({ default: m.UserChatModal })));
const WikiGeneralHelpModal = React.lazy(() => import('./components/WikiGeneralHelpModal').then((m) => ({ default: m.WikiGeneralHelpModal })));
const DailyChecklistModal = React.lazy(() => import('./components/DailyChecklistModal').then((m) => ({ default: m.DailyChecklistModal })));
const BrowserCompatibilityChecker = React.lazy(() => import('./components/BrowserCompatibilityChecker').then((m) => ({ default: m.BrowserCompatibilityChecker })));

import type { PendingTwoFactorState } from './components/LoginModal';
import { getAuthSafe } from './services/firebase';
import { getTwoFactorStatus, isSessionTwoFactorVerified } from './services/totpAuthService';
import { dailyChecklistService } from './services/dailyChecklistService';
import { fullscreenManager } from './utils/fullscreenManager';
import { CURATED_FEATURED_ARTICLES } from './components/WikiFeaturedArticle';
import { updateSEO } from './utils/seoManager';
import { RecentlyReadService } from './utils/recentlyReadService';
import { StorageService } from './services/storageService';
import { ExtensionManager } from './core/ExtensionManager';
import { WikiSecurityGatekeeper } from './components/WikiSecurityGatekeeper';
import { siteAutoUpdateService } from './services/siteAutoUpdateService';
import {
  findCategoryArticle,
  normalizeTitleKey,
  parseCategoryPageTitle,
} from './utils/categoryResolver';
import {
  WikiPage,
  WikiArticle,
  UserProfile,
  NotificationItem,
  CookieConsent,
  ViewMode,
  ArticleHistoryItem,
  DeviceMode,
  AppTheme,
} from './types';
import {
  getUidFromUrl,
  setBrowserUid,
  getCanonicalUid,
  resolveNavigationUid,
  getFriendlyUidLabel,
  buildUidPermalink,
} from './utils/urlRouter';
import { buildDiffUid } from './utils/diffLinks';

export default function App() {
  const { currentLanguage, setLanguage, isRTL } = useLanguage();

  // === STATE MANAGEMENT ===
  const [pages, setPages] = useState<WikiPage[]>([]);
  const [articles, setArticles] = useState<WikiArticle[]>([]);

  // 3.05.6.d: Histórico de Navegação e Traversal por UID (Retornar e Avançar)
  const [uidHistory, setUidHistory] = useState<string[]>(() => {
    try {
      const initial = getUidFromUrl();
      const canonicalInitial = initial || 'hub';
      const stored = sessionStorage.getItem('wikizero_uid_history');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      return [canonicalInitial];
    } catch (_) {
      return ['hub'];
    }
  });

  const [uidHistoryIndex, setUidHistoryIndex] = useState<number>(() => {
    try {
      const stored = sessionStorage.getItem('wikizero_uid_history_index');
      if (stored !== null) {
        const idx = parseInt(stored, 10);
        if (!isNaN(idx) && idx >= 0) {
          return idx;
        }
      }
    } catch (_) {}
    return 0;
  });

  const isTraversingHistoryRef = React.useRef<boolean>(false);

  useEffect(() => {
    try {
      sessionStorage.setItem('wikizero_uid_history', JSON.stringify(uidHistory));
      sessionStorage.setItem('wikizero_uid_history_index', uidHistoryIndex.toString());
    } catch (_) {}
  }, [uidHistory, uidHistoryIndex]);

  // Acervo enciclopédico consolidado (combina artigos persistidos e artigos editoriais de referência)
  const allEncyclopediaArticles = useMemo(() => {
    const list: WikiArticle[] = [...articles];
    for (const c of CURATED_FEATURED_ARTICLES) {
      if (!list.some((a) => a.id.toLowerCase() === c.id.toLowerCase())) {
        list.push(c);
      }
    }
    return list;
  }, [articles]);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [cookieConsent, setCookieConsent] = useState<CookieConsent | null>(null);
  const [showLgpdModal, setShowLgpdModal] = useState<boolean>(false);
  const [showCreatePageModal, setShowCreatePageModal] = useState<boolean>(false);
  const [createPageInitialParentUid, setCreatePageInitialParentUid] = useState<string | null>(null);
  const [showMyDataModal, setShowMyDataModal] = useState<boolean>(false);
  const [showLanguageModal, setShowLanguageModal] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [pendingTwoFactorLogin, setPendingTwoFactorLogin] = useState<PendingTwoFactorState | null>(null);
  const [showSmartTVModal, setShowSmartTVModal] = useState<boolean>(false);
  const [showGeminiChatbot, setShowGeminiChatbot] = useState<boolean>(false);
  const [isGeminiExtensionActive, setIsGeminiExtensionActive] = useState<boolean>(() =>
    ExtensionManager.getInstance().isExtensionLoaded('GeminiAssistantToolExtension')
  );

  const [currentView, setCurrentView] = useState<ViewMode>(() => {
    try {
      const saved = sessionStorage.getItem('wikizero_last_view') as ViewMode | null;
      if (saved) {
        sessionStorage.removeItem('wikizero_last_view');
        return saved;
      }
    } catch (_) {}
    return 'hub';
  });

  const [showPremiumModal, setShowPremiumModal] = useState<boolean>(false);
  const [premiumQuotaType, setPremiumQuotaType] = useState<'chats' | 'images' | 'notebook' | undefined>();
  const [showNotebookModal, setShowNotebookModal] = useState<boolean>(false);

  // Chat em Tempo Real entre Usuários Registrados (3.09.a)
  const [showUserChatModal, setShowUserChatModal] = useState<boolean>(false);
  const [userChatInitialTarget, setUserChatInitialTarget] = useState<UserProfile | null>(null);

  const handleOpenUserChat = (targetUser?: UserProfile | null) => {
    setUserChatInitialTarget(targetUser || null);
    setShowUserChatModal(true);
  };

  // Ajuda Geral da Wiki (3.05.7.b & 3.05.3.ad) e Tela Cheia (3.05.8.b)
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => fullscreenManager.isFullscreen());
  const [keyNotice, setKeyNotice] = useState<{ message: string; type: 'info' | 'warning' | 'error' | 'success'; id: number } | null>(null);

  // Checklist Diário & Pontos Mensais (3.05.3.af & 3.05.8.b)
  const [showChecklistModal, setShowChecklistModal] = useState<boolean>(false);

  useEffect(() => {
    const unsub = fullscreenManager.subscribe((fs) => setIsFullscreen(fs));
    return unsub;
  }, []);

  // 3.05.8.b.a: Concede 1 ponto diário pelo primeiro login no Wiki-Site
  useEffect(() => {
    if (user && !user.isGuest && ExtensionManager.getInstance().isDailyChecklistEnabled()) {
      dailyChecklistService.recordDailyLogin(user).then((res) => {
        if (res.awarded) {
          setKeyNotice({
            message: '🎯 Meta Diária Concluída! Você ganhou +1.0 ponto pelo login diário no Wiki-Site!',
            type: 'success',
            id: Date.now(),
          });
        }
      }).catch((e) => console.warn('[App] Erro ao registrar pontos de login diário:', e));
    }
  }, [user?.uid]);

  // Bloqueio de Teclas F7, F11, F12 (3.05.7.a) e Interceptação de F1 (3.05.7.b & 3.05.3.ad)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // 3.05.7.a: Bloquear F7 (Caret Browsing / Navegação por Cursor)
      if (e.key === 'F7' || e.code === 'F7') {
        e.preventDefault();
        e.stopPropagation();
        setKeyNotice({
          message: '🔒 Tecla F7 (Navegação por Cursor) bloqueada pelo WikiWorldWeb para evitar desconfigurações visuais de leitura.',
          type: 'warning',
          id: Date.now(),
        });
        return;
      }

      // 3.05.7.a & 3.05.8.b: Bloquear F11 padrão do browser e acionar Tela Cheia nativa do Wiki-Site
      if (e.key === 'F11' || e.code === 'F11') {
        e.preventDefault();
        e.stopPropagation();
        fullscreenManager.toggleFullscreen().then((newFs) => {
          setKeyNotice({
            message: newFs
              ? '🖥️ Modo Tela Cheia do Wiki-Site ativado (Pressione F11 ou Esc para sair)'
              : 'Modo Normal de Janela restaurado',
            type: 'info',
            id: Date.now(),
          });
        });
        return;
      }

      // 3.05.7.a: Bloquear F12 (Ferramentas de Desenvolvedor / DevTools)
      if (e.key === 'F12' || e.code === 'F12') {
        e.preventDefault();
        e.stopPropagation();
        setKeyNotice({
          message: '🛡️ Tecla F12 (Ferramentas de Desenvolvedor) bloqueada pelas diretrizes de segurança da Wiki.',
          type: 'warning',
          id: Date.now(),
        });
        return;
      }

      // 3.05.7.b & 3.05.3.ad: Tecla F1 abre Ajuda Geral se habilitada pelo Burocrata
      if (e.key === 'F1' || e.code === 'F1') {
        e.preventDefault();
        e.stopPropagation();
        const extManager = ExtensionManager.getInstance();
        if (extManager.isGeneralHelpEnabled() && extManager.isF1ShortcutEnabled()) {
          setShowHelpModal((prev) => !prev);
        } else {
          setKeyNotice({
            message: '⚠️ A Central de Ajuda Geral (F1) está suspensa no momento pelo Conselho de Burocratas (GeneralHelpExtension).',
            type: 'warning',
            id: Date.now(),
          });
        }
        return;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown, true);
    };
  }, []);

  // Fechamento automático do aviso de teclas
  useEffect(() => {
    if (!keyNotice) return;
    const timer = setTimeout(() => {
      setKeyNotice(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [keyNotice]);

  const [isVectorTabTransitioning, setIsVectorTabTransitioning] = useState<boolean>(false);

  const [showBackgroundLogModal, setShowBackgroundLogModal] = useState<boolean>(false);

  useEffect(() => {
    const onOpenLog = () => setShowBackgroundLogModal(true);
    window.addEventListener('wikizero:open-background-log', onOpenLog);
    return () => window.removeEventListener('wikizero:open-background-log', onOpenLog);
  }, []);

  useEffect(() => {
    setIsVectorTabTransitioning(true);
    const timer = setTimeout(() => setIsVectorTabTransitioning(false), 350);
    // 3.05.11: Registra a navegação no serviço de auto-atualização e verificação de extensões
    siteAutoUpdateService.recordNavigation(currentView);
    backgroundLogService.record('navegacao', 'info', `Visualização alterada para: ${currentView}`, {
      view: currentView,
    });
    return () => clearTimeout(timer);
  }, [currentView]);
  const [selectedPageUid, setSelectedPageUid] = useState<string | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [pendingDiffTarget, setPendingDiffTarget] = useState<{
    articleId: string;
    oldId?: string;
    newId: string;
  } | null>(null);
  const [activeDiffUid, setActiveDiffUid] = useState<string | null>(null);
  const [selectedCategoryName, setSelectedCategoryName] = useState<string>('');
  const [editingArticle, setEditingArticle] = useState<WikiArticle | null>(null);
  const [editorHasUnsavedChanges, setEditorHasUnsavedChanges] = useState<boolean>(false);
  const [editorIsNewArticle, setEditorIsNewArticle] = useState<boolean>(false);
  const [showExitEditorConfirmModal, setShowExitEditorConfirmModal] = useState<boolean>(false);
  const [showChromeRecommendationModal, setShowChromeRecommendationModal] = useState<boolean>(false);
  const [pendingNavigationAction, setPendingNavigationAction] = useState<(() => void) | null>(null);
  const [targetUserIdentifier, setTargetUserIdentifier] = useState<string>('WazzimaGiygg');
  const [userPageInitialTab, setUserPageInitialTab] = useState<'profile' | 'talk' | 'contributions' | 'admin'>('profile');
  const [selectedFileName, setSelectedFileName] = useState<string>('Logo_WikiWorldWeb.svg');
  const [uploadInitialTargetName, setUploadInitialTargetName] = useState<string>('');
  const [ucocInitialTab, setUcocInitialTab] = useState<'principles' | 'new-report' | 'track' | 'cases'>('principles');
  const [ucocInitialProtocol, setUcocInitialProtocol] = useState<string>('');
  const [toolsInitialTab, setToolsInitialTab] = useState<'aplicativos' | 'gimp-editor' | 'midi-editor' | 'video-editor' | 'identifier-lookup' | 'weather' | 'scholar' | 'calculator' | 'world-clock' | 'keyboard-checker' | 'chrome-app' | 'bot-agent' | 'anti-plagio' | 'image-editor' | 'libreoffice'>('weather');
  const [imageEditorInitialFileName, setImageEditorInitialFileName] = useState<string | null>(null);
  const [identifierLookupInitialQuery, setIdentifierLookupInitialQuery] = useState<string>('');
  const [libreOfficeInitialApp, setLibreOfficeInitialApp] = useState<'home' | 'writer' | 'calc' | 'impress' | 'draw' | 'math' | 'base'>('home');
  const [editingEthicsInitialTab, setEditingEthicsInitialTab] = useState<'principles' | 'lgpd' | 'gdpr' | 'free_expression' | 'bpv' | 'enforcement' | 'checklist'>('principles');
  const [firebaseEthicsInitialTab, setFirebaseEthicsInitialTab] = useState<'firebase_ethics' | 'firebase_terms' | 'no_wikimedia' | 'chronus_abuses' | 'checklist'>('firebase_ethics');
  const [realNamesLgpdInitialTab, setRealNamesLgpdInitialTab] = useState<'prohibition' | 'lgpd_alignment' | 'anonymization' | 'checklist'>('prohibition');
  const [aboutWikiWorldWebInitialTab, setAboutWikiWorldWebInitialTab] = useState<'commercial' | 'script' | 'kit'>('commercial');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [notFoundQuery, setNotFoundQuery] = useState<string>('');
  const [notFoundType, setNotFoundType] = useState<'article' | 'page' | 'file' | 'user' | 'special' | 'generic'>('generic');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState<boolean>(false);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>(() => {
    const saved = localStorage.getItem('wikizero_device_mode');
    if (saved === 'mobile' || saved === 'desktop' || saved === 'auto' || saved === 'tv') {
      return saved as DeviceMode;
    }
    return 'auto';
  });

  const hooks = ExtensionManager.getInstance().getHooks();
  const isMobileAllowed = hooks.applyFilters<boolean>('mobile:is_enabled', true);
  const effectiveDeviceMode = hooks.applyFilters<DeviceMode>('mobile:forced_device_mode', deviceMode);

  const handleToggleDeviceMode = (mode: DeviceMode) => {
    const isAllowed = ExtensionManager.getInstance().getHooks().applyFilters<boolean>('mobile:is_enabled', true);
    if (!isAllowed && mode === 'mobile') {
      setDeviceMode('desktop');
      localStorage.setItem('wikizero_device_mode', 'desktop');
      return;
    }
    setDeviceMode(mode);
    localStorage.setItem('wikizero_device_mode', mode);
    if (mode === 'tv') {
      setCurrentView('smart-tv');
    }
  };

  // Custom right-click context menu (Bloqueio do menu nativo e menu alternativo por símbolos)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; isOpen: boolean }>({
    x: 0,
    y: 0,
    isOpen: false,
  });

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      // Bloqueio do botão direito no Wiki
      e.preventDefault();
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        isOpen: true,
      });
    };

    // Use capture: true para garantir que o bloqueio intercepte qualquer clique com botão direito
    window.addEventListener('contextmenu', handleContextMenu, { capture: true });
    return () => {
      window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
    };
  }, []);

  // Multi-theme state supporting light, dark, google, google-dark, win95, winxp, win7, win10, win31, genshin, android15, android23, stardew, repo, minecraft, roblox, nokia3310, win1, halflife
  const [theme, setTheme] = useState<AppTheme>(() => {
    // 3.05.3.l: Se a personalização de aparência estiver desativada pelo burocrata, força tema claro com contraste adaptado
    if (!ExtensionManager.getInstance().isAppearanceCustomizationAllowed()) {
      return 'light';
    }
    const saved = localStorage.getItem('wikizero_theme_v3') as AppTheme | null;
    if (saved && ExtensionManager.getInstance().isThemeAvailable(saved)) {
      return saved;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [, setAppExtensionTick] = useState(0);

  useEffect(() => {
    const unsub = ExtensionManager.getInstance().subscribe(() => {
      setIsGeminiExtensionActive(
        ExtensionManager.getInstance().isExtensionLoaded('GeminiAssistantToolExtension')
      );
      setAppExtensionTick((prev) => prev + 1);

      // 3.05.3.l: Se aparência foi bloqueada na nuvem ou desativada, força a aparência padrão do Wiki
      if (!ExtensionManager.getInstance().isAppearanceCustomizationAllowed()) {
        setTheme('light');
      } else {
        // 3.05.3.l.I: Se o tema atual foi desativado nas extensões, volta para o padrão claro
        setTheme((current) => {
          if (!ExtensionManager.getInstance().isThemeAvailable(current)) {
            return 'light';
          }
          return current;
        });
      }
    });
    return unsub;
  }, []);

  // Flash message após recarga automática
  useEffect(() => {
    try {
      const flash = sessionStorage.getItem('wikizero_flash_msg');
      if (flash) {
        sessionStorage.removeItem('wikizero_flash_msg');
        handleNotify(flash, 'success');
      }
    } catch (_) {}

    // 3.05.11: Escuta alterações em tempo real nas extensões originadas do Firebase
    const handleExtensionCloudChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const cfg = siteAutoUpdateService.getConfig();
      if (cfg.showExtensionChangeToasts && detail) {
        if (detail.type === 'state_toggled') {
          const stateLabel = detail.newValue ? 'ATIVADA' : 'DESATIVADA';
          handleNotify(
            `⚡ [Firebase em Tempo Real] Extensão "${detail.extensionName}" foi ${stateLabel} na nuvem por ${detail.updatedBy || 'Burocrata'}.`,
            detail.newValue ? 'info' : 'warning'
          );
        } else if (detail.type === 'settings_modified') {
          handleNotify(
            `⚙️ [Firebase em Tempo Real] Parâmetros de "${detail.extensionName}" foram atualizados na nuvem por ${detail.updatedBy || 'Burocrata'}.`,
            'info'
          );
        } else if (detail.type === 'extension_added') {
          handleNotify(
            `📦 [Firebase em Tempo Real] Nova extensão "${detail.extensionName}" registrada na nuvem.`,
            'success'
          );
        }
      }

      if (cfg.autoReloadOnCriticalExtensionChange && detail?.isCritical) {
        handleNotify(
          `🔄 [Reinício Automático] Módulo crítico alterado na nuvem. Recarregando em instantes...`,
          'info'
        );
        setTimeout(() => {
          window.location.reload();
        }, 1800);
      }
    };

    window.addEventListener('wikizero:extension-cloud-changed', handleExtensionCloudChange);
    return () => {
      window.removeEventListener('wikizero:extension-cloud-changed', handleExtensionCloudChange);
    };
  }, []);

  // Controls classic Windows 3.1 boot startup animation
  const [showWin31Boot, setShowWin31Boot] = useState<boolean>(() => {
    const saved = localStorage.getItem('wikizero_theme_v3');
    return saved === 'win31';
  });

  // Controls classic Windows 95 boot startup animation
  const [showWin95Boot, setShowWin95Boot] = useState<boolean>(() => {
    const saved = localStorage.getItem('wikizero_theme_v3');
    return saved === 'win95';
  });

  // Controls classic Windows XP boot startup animation
  const [showWinXPBoot, setShowWinXPBoot] = useState<boolean>(() => {
    const saved = localStorage.getItem('wikizero_theme_v3');
    return saved === 'winxp';
  });

  // Controls Windows 7 boot startup animation (convergence of 4 colored light orbs & chime)
  const [showWin7Boot, setShowWin7Boot] = useState<boolean>(() => {
    const saved = localStorage.getItem('wikizero_theme_v3');
    return saved === 'win7';
  });

  // Controls Windows 10 boot startup animation (angled logo & circular dots spinner)
  const [showWin10Boot, setShowWin10Boot] = useState<boolean>(() => {
    const saved = localStorage.getItem('wikizero_theme_v3');
    return saved === 'win10';
  });

  const customThemeObj = useMemo(() => {
    return ExtensionManager.getInstance().getActiveThemes().find((t) => t.themeId === theme);
  }, [theme]);

  const isDark =
    theme === 'dark' ||
    theme === 'google-dark' ||
    theme === 'win10' ||
    theme === 'genshin' ||
    theme === 'android15' ||
    theme === 'android23' ||
    theme === 'repo' ||
    theme === 'minecraft' ||
    theme === 'roblox' ||
    theme === 'halflife' ||
    Boolean(customThemeObj && (customThemeObj.baseTheme === 'dark' || customThemeObj.baseTheme === 'cyberpunk'));

  // Apply appropriate theme classes to document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(
      'dark',
      'theme-google',
      'theme-google-dark',
      'theme-win95',
      'theme-winxp',
      'theme-win7',
      'theme-win10',
      'theme-win31',
      'theme-wikidiota',
      'theme-genshin',
      'theme-android15',
      'theme-android23',
      'theme-stardew',
      'theme-repo',
      'theme-minecraft',
      'theme-roblox',
      'theme-nokia3310',
      'theme-win1',
      'theme-halflife'
    );

    // Remove any previously set custom theme classes or style properties
    Array.from(root.classList)
      .filter((cls) => cls.startsWith('theme-custom-') || cls.startsWith('theme-ext-'))
      .forEach((cls) => root.classList.remove(cls));

    root.style.removeProperty('--theme-accent');
    root.style.removeProperty('--theme-bg');
    root.style.removeProperty('--theme-text');
    root.style.removeProperty('--theme-font');

    // 3.05.3.l.1: Garante aplicação explícita do contraste adaptado para o modo claro
    root.classList.toggle('dark', isDark);
    root.classList.toggle('light', !isDark);
    root.classList.toggle('theme-light', theme === 'light');
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-color-mode', isDark ? 'dark' : 'light');

    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'google') {
      root.classList.add('theme-google');
    } else if (theme === 'google-dark') {
      root.classList.add('dark', 'theme-google', 'theme-google-dark');
    } else if (theme === 'win95') {
      root.classList.add('theme-win95');
    } else if (theme === 'winxp') {
      root.classList.add('theme-winxp');
    } else if (theme === 'win7') {
      root.classList.add('theme-win7');
    } else if (theme === 'win10') {
      root.classList.add('dark', 'theme-win10');
    } else if (theme === 'win31') {
      root.classList.add('theme-win31');
    } else if (theme === 'wikidiota') {
      root.classList.add('theme-wikidiota');
    } else if (theme === 'genshin') {
      root.classList.add('dark', 'theme-genshin');
    } else if (theme === 'android15') {
      root.classList.add('dark', 'theme-android15');
    } else if (theme === 'android23') {
      root.classList.add('dark', 'theme-android23');
    } else if (theme === 'stardew') {
      root.classList.add('theme-stardew');
    } else if (theme === 'repo') {
      root.classList.add('dark', 'theme-repo');
    } else if (theme === 'minecraft') {
      root.classList.add('dark', 'theme-minecraft');
    } else if (theme === 'roblox') {
      root.classList.add('dark', 'theme-roblox');
    } else if (theme === 'nokia3310') {
      root.classList.add('theme-nokia3310');
    } else if (theme === 'win1') {
      root.classList.add('theme-win1');
    } else if (theme === 'halflife') {
      root.classList.add('dark', 'theme-halflife');
    } else if (customThemeObj) {
      if (customThemeObj.baseTheme === 'dark' || customThemeObj.baseTheme === 'cyberpunk') {
        root.classList.add('dark');
      }
      root.classList.add(`theme-custom-${customThemeObj.themeId}`);
      if (customThemeObj.accentColor) {
        root.style.setProperty('--theme-accent', customThemeObj.accentColor);
      }
      if (customThemeObj.backgroundColor) {
        root.style.setProperty('--theme-bg', customThemeObj.backgroundColor);
      }
      if (customThemeObj.textColor) {
        root.style.setProperty('--theme-text', customThemeObj.textColor);
      }
      if (customThemeObj.fontFamily) {
        root.style.setProperty('--theme-font', customThemeObj.fontFamily);
      }
    }

    localStorage.setItem('wikizero_theme_v3', theme);
  }, [theme, customThemeObj]);

  const handleShowNotFound = (
    query: string,
    type: 'article' | 'page' | 'file' | 'user' | 'special' | 'generic' = 'generic'
  ) => {
    setNotFoundQuery(query);
    setNotFoundType(type);
    setCurrentView('not-found');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate to any page/article/view/user/file by UID
  const handleNavigateByUid = (rawUid: string, mode: 'push' | 'replace' = 'push') => {
    if (!rawUid || !rawUid.trim()) {
      handleNavigate('hub');
      return;
    }

    const target = resolveNavigationUid(rawUid, allEncyclopediaArticles, pages);

    switch (target.type) {
      case 'not-found':
        handleShowNotFound(target.query, 'generic');
        break;
      case 'article':
        setPendingDiffTarget(null);
        setActiveDiffUid(null);
        setSelectedArticleId(target.articleId);
        StorageService.incrementArticleViews(target.articleId);
        setCurrentView('article');
        break;

      case 'diff': {
        const diffArticle = allEncyclopediaArticles.find(
          (a) => a.id.toLowerCase() === target.articleId.toLowerCase()
        );
        if (!diffArticle) {
          handleShowNotFound(target.articleId, 'article');
          break;
        }
        setSelectedArticleId(diffArticle.id);
        setPendingDiffTarget({
          articleId: diffArticle.id,
          oldId: target.oldRevisionId,
          newId: target.newRevisionId,
        });
        setActiveDiffUid(
          buildDiffUid(
            diffArticle.id,
            target.oldRevisionId || target.newRevisionId,
            target.newRevisionId
          )
        );
        setCurrentView('article');
        break;
      }

      case 'category':
        setSelectedCategoryName(target.categoryName);
        setCurrentView('category');
        break;

      case 'article-title':
        handleNavigateToArticleByTitle(target.title);
        break;

      case 'page':
        handleSelectPage(target.pageUid);
        break;

      case 'view':
        if (target.view === 'ucoc') {
          if (target.initialProtocol) {
            setUcocInitialProtocol(target.initialProtocol);
            setUcocInitialTab('track');
          } else if (target.initialTab) {
            setUcocInitialTab(target.initialTab as any);
          }
        }
        if (target.view === 'tools' && target.initialTab) {
          setToolsInitialTab(target.initialTab as any);
        }
        if (target.view === 'editing-ethics' && target.initialTab) {
          setEditingEthicsInitialTab(target.initialTab as any);
        }
        if (target.view === 'firebase-ethics' && target.initialTab) {
          setFirebaseEthicsInitialTab(target.initialTab as any);
        }
        if (target.view === 'real-names-lgpd' && target.initialTab) {
          setRealNamesLgpdInitialTab(target.initialTab as any);
        }
        if (target.view === 'about-wikiworldweb' && target.initialTab) {
          setAboutWikiWorldWebInitialTab(target.initialTab as any);
        }
        handleNavigate(target.view);
        break;

      case 'user':
        handleNavigateToUser(target.username, target.initialTab || 'profile');
        break;

      case 'file':
        handleNavigateToFile(target.fileName);
        break;

      case 'upload':
        handleNavigateToUpload(target.targetName);
        break;

      case 'checkuser':
        handleNavigateToCheckUser(target.target);
        break;

      case 'arbitration-case':
        setCurrentView('arbitration');
        break;

      case 'create-page':
        setShowCreatePageModal(true);
        break;

      case 'editor':
        if (target.articleId) {
          const art = articles.find((a) => a.id === target.articleId);
          if (art) {
            handleOpenEditorForEdit(art);
          } else {
            handleOpenNewEditor();
          }
        } else {
          handleOpenNewEditor(target.pageUid);
        }
        break;

      default:
        setCurrentView('hub');
        break;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Load initial data and resolve URL query ?uid=
  useEffect(() => {
    const loadData = async () => {
      const p = await StorageService.getPages();
      const a = await StorageService.getArticles();
      const u = StorageService.getCurrentUser();
      const n = StorageService.getNotifications();
      const c = StorageService.getCookieConsent();
      const lgpdAccepted = StorageService.isLgpdTermsAccepted();

      setPages(Array.isArray(p) ? p : []);
      setArticles(Array.isArray(a) ? a : []);
      setNotifications(Array.isArray(n) ? n : []);
      setCookieConsent(c);

      // Sincroniza imagens JSON (wiki_json_images) no catálogo local para renderizar [[Arquivo:Nome.json]] em artigos e páginas
      void JsonImageService.listJsonImages().catch(() => {});

      // Verificar banimento, convidados e Google Autenticador obrigatório ao carregar sessão
      await verifyAndHydrateUserSession(u);

      // Trigger LGPD term modal if not yet accepted
      if (!lgpdAccepted) {
        setShowLgpdModal(true);
      } else {
        // Se LGPD já foi aceito e o usuário está entrando pela primeira vez, dar aviso de recomendação do Chrome
        if (!StorageService.isChromeRecommendationNoticed()) {
          setShowChromeRecommendationModal(true);
        }
      }

      // Check URL for ?uid= on first boot
      const initialUid = getUidFromUrl();
      if (initialUid) {
        const target = resolveNavigationUid(initialUid, a, p);
        switch (target.type) {
          case 'not-found':
            handleShowNotFound(target.query, 'generic');
            break;
          case 'article':
            setPendingDiffTarget(null);
            setActiveDiffUid(null);
            setSelectedArticleId(target.articleId);
            StorageService.incrementArticleViews(target.articleId);
            setCurrentView('article');
            break;
          case 'diff': {
            const diffArt = (a || []).find(
              (item) => item && item.id.toLowerCase() === target.articleId.toLowerCase()
            );
            if (!diffArt) {
              handleShowNotFound(target.articleId, 'article');
              break;
            }
            setSelectedArticleId(diffArt.id);
            setPendingDiffTarget({
              articleId: diffArt.id,
              oldId: target.oldRevisionId,
              newId: target.newRevisionId,
            });
            setActiveDiffUid(
              buildDiffUid(
                diffArt.id,
                target.oldRevisionId || target.newRevisionId,
                target.newRevisionId
              )
            );
            setCurrentView('article');
            break;
          }
          case 'category':
            setSelectedCategoryName(target.categoryName);
            setCurrentView('category');
            break;
          case 'article-title': {
            const catFromTitle = parseCategoryPageTitle(target.title);
            if (catFromTitle) {
              setSelectedCategoryName(catFromTitle);
              setCurrentView('category');
              break;
            }
            const matchArt = await StorageService.getArticleByTitle(target.title);
            if (matchArt) {
              setSelectedArticleId(matchArt.id);
              StorageService.incrementArticleViews(matchArt.id);
              setCurrentView('article');
            } else {
              handleShowNotFound(target.title, 'article');
            }
            break;
          }
          case 'page':
            setSelectedPageUid(target.pageUid);
            const pageArticles = (a || []).filter((item) => item && item.pageUid === target.pageUid);
            if (pageArticles.length > 0) {
              setSelectedArticleId(pageArticles[0].id);
              setCurrentView('article');
            } else {
              setCurrentView('editor');
            }
            break;
          case 'view':
            if (target.view === 'ucoc') {
              if (target.initialProtocol) {
                setUcocInitialProtocol(target.initialProtocol);
                setUcocInitialTab('track');
              } else if (target.initialTab) {
                setUcocInitialTab(target.initialTab as any);
              }
            }
            if (target.view === 'tools' && target.initialTab) {
              setToolsInitialTab(target.initialTab as any);
            }
            if (target.view === 'editing-ethics' && target.initialTab) {
              setEditingEthicsInitialTab(target.initialTab as any);
            }
            if (target.view === 'firebase-ethics' && target.initialTab) {
              setFirebaseEthicsInitialTab(target.initialTab as any);
            }
            if (target.view === 'real-names-lgpd' && target.initialTab) {
              setRealNamesLgpdInitialTab(target.initialTab as any);
            }
            if (target.view === 'about-wikiworldweb' && target.initialTab) {
              setAboutWikiWorldWebInitialTab(target.initialTab as any);
            }
            setCurrentView(target.view);
            break;
          case 'user':
            setTargetUserIdentifier(target.username);
            setUserPageInitialTab(target.initialTab || 'profile');
            setCurrentView('user-page');
            break;
          case 'file':
            setSelectedFileName(target.fileName);
            setCurrentView('file-page');
            break;
          case 'upload':
            setUploadInitialTargetName(target.targetName || '');
            setCurrentView('upload');
            break;
          case 'checkuser':
            setTargetUserIdentifier(target.target);
            setCurrentView('checkuser');
            break;
          case 'arbitration-case':
            setCurrentView('arbitration');
            break;
          case 'create-page':
            setShowCreatePageModal(true);
            break;
          case 'editor':
            setCurrentView('editor');
            break;
          default:
            break;
        }
      }
    };
    loadData();

    // Inscrição em tempo real com o Firestore para sincronização entre múltiplos navegadores e sessões anônimas
    const unsubArticles = StorageService.subscribeToArticles((updatedArticles) => {
      if (Array.isArray(updatedArticles)) {
        setArticles(updatedArticles);
      }
    });
    const unsubPages = StorageService.subscribeToPages((updatedPages) => {
      if (Array.isArray(updatedPages)) {
        setPages(updatedPages);
      }
    });

    return () => {
      unsubArticles();
      unsubPages();
    };
  }, []);

  // Sincroniza índice de busca em texto completo com MiniSearch
  useEffect(() => {
    if (Array.isArray(articles) && articles.length > 0) {
      FullTextSearchService.getInstance().indexArticles(articles);
    }
  }, [articles]);

  // Sincronização em tempo real de avatar removido sob LGPD
  useEffect(() => {
    const handleAvatarUpdated = (e: Event) => {
      const customEvt = e as CustomEvent<UserProfile>;
      const updatedProfile = customEvt.detail;
      if (updatedProfile) {
        setUser((prev) => {
          if (!prev) return null;
          if (prev.uid === updatedProfile.uid || (prev.email && prev.email === updatedProfile.email)) {
            const copy = {
              ...prev,
              ...updatedProfile,
              photoURL: undefined,
              avatarRemovedByAdmin: true,
            };
            delete (copy as any).photoURL;
            return copy;
          }
          return prev;
        });
      }
    };

    window.addEventListener('wikizero:user-avatar-updated', handleAvatarUpdated);
    return () => {
      window.removeEventListener('wikizero:user-avatar-updated', handleAvatarUpdated);
    };
  }, []);

  // 3.05.6.d: Escuta eventos de retorno/avanço do navegador (popstate) e navegação por UID
  useEffect(() => {
    const handleUrlChange = () => {
      // Se houver edições não salvas no editor, cancela a saída e exibe aviso
      if (currentView === 'editor' && editorHasUnsavedChanges) {
        window.history.pushState(null, '', window.location.href);
        setShowExitEditorConfirmModal(true);
        return;
      }

      const uid = getUidFromUrl() || 'hub';
      isTraversingHistoryRef.current = true;

      setUidHistory((prevHistory) => {
        // Se o usuário retornou (passo anterior no histórico)
        if (uidHistoryIndex > 0 && prevHistory[uidHistoryIndex - 1] === uid) {
          setUidHistoryIndex(uidHistoryIndex - 1);
          return prevHistory;
        }
        // Se o usuário avançou (passo seguinte no histórico)
        if (uidHistoryIndex < prevHistory.length - 1 && prevHistory[uidHistoryIndex + 1] === uid) {
          setUidHistoryIndex(uidHistoryIndex + 1);
          return prevHistory;
        }
        // Se o UID já está em algum outro ponto do histórico
        const existingIdx = prevHistory.lastIndexOf(uid);
        if (existingIdx !== -1) {
          setUidHistoryIndex(existingIdx);
          return prevHistory;
        }
        // Novo UID vindo externamente
        const updated = [...prevHistory.slice(0, uidHistoryIndex + 1), uid];
        setUidHistoryIndex(updated.length - 1);
        return updated;
      });

      handleNavigateByUid(uid, 'replace');
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, [articles, pages, currentView, editorHasUnsavedChanges, uidHistoryIndex]);

  // Keep browser URL query string ?uid= synchronized with current application view and state
  useEffect(() => {
    if (pages.length === 0 && allEncyclopediaArticles.length === 0) return;
    const currentActiveArticle = currentView === 'article'
      ? (allEncyclopediaArticles.find((a) => a.id === selectedArticleId) || allEncyclopediaArticles[0])
      : null;

    const canonicalUid = getCanonicalUid(currentView, {
      selectedArticle: currentActiveArticle,
      selectedPageUid,
      selectedCategoryName,
      targetUserIdentifier,
      selectedFileName,
      uploadInitialTargetName,
      notFoundQuery,
      activeDiffUid,
    });

    if (isTraversingHistoryRef.current) {
      isTraversingHistoryRef.current = false;
      setBrowserUid(canonicalUid, 'replace');
      return;
    }

    setUidHistory((prevHistory) => {
      const currentEntry = prevHistory[uidHistoryIndex];
      if (currentEntry === canonicalUid) {
        setBrowserUid(canonicalUid, 'replace');
        return prevHistory;
      }

      const newHistory = [...prevHistory.slice(0, uidHistoryIndex + 1), canonicalUid];
      const newIndex = newHistory.length - 1;
      setUidHistoryIndex(newIndex);
      setBrowserUid(canonicalUid, 'push');
      return newHistory;
    });
  }, [
    currentView,
    selectedArticleId,
    selectedPageUid,
    selectedCategoryName,
    targetUserIdentifier,
    selectedFileName,
    uploadInitialTargetName,
    notFoundQuery,
    allEncyclopediaArticles,
    pages,
    uidHistoryIndex,
    activeDiffUid,
  ]);

  // 3.05.6.d: Controles de Navegação por UID (Retornar e Avançar)
  const canGoBack = uidHistoryIndex > 0;
  const canGoForward = uidHistoryIndex < uidHistory.length - 1;
  const previousUid = canGoBack ? uidHistory[uidHistoryIndex - 1] : null;
  const nextUid = canGoForward ? uidHistory[uidHistoryIndex + 1] : null;

  const currentActiveArticle = currentView === 'article'
    ? (allEncyclopediaArticles.find((a) => a.id === selectedArticleId) || allEncyclopediaArticles[0])
    : null;

  const currentCanonicalUid = getCanonicalUid(currentView, {
    selectedArticle: currentActiveArticle,
    selectedPageUid,
    selectedCategoryName,
    targetUserIdentifier,
    selectedFileName,
    uploadInitialTargetName,
    notFoundQuery,
    activeDiffUid,
  });

  const handleGoBack = () => {
    confirmNavigationIfDirty(() => {
      if (!canGoBack || !previousUid) return;
      isTraversingHistoryRef.current = true;
      const targetUid = previousUid;
      setUidHistoryIndex((prev) => Math.max(0, prev - 1));
      setBrowserUid(targetUid, 'replace');
      handleNavigateByUid(targetUid, 'replace');
    });
  };

  const handleGoForward = () => {
    confirmNavigationIfDirty(() => {
      if (!canGoForward || !nextUid) return;
      isTraversingHistoryRef.current = true;
      const targetUid = nextUid;
      setUidHistoryIndex((prev) => Math.min(uidHistory.length - 1, prev + 1));
      setBrowserUid(targetUid, 'replace');
      handleNavigateByUid(targetUid, 'replace');
    });
  };

  // Keep SEO, document title, meta tags, OpenGraph and Schema.org JSON-LD dynamically in sync
  useEffect(() => {
    const currentActiveArticle =
      currentView === 'article'
        ? allEncyclopediaArticles.find((a) => a.id === selectedArticleId) || null
        : null;

    const currentActivePage = selectedPageUid
      ? pages.find((p) => p.uid === selectedPageUid) || null
      : null;

    updateSEO({
      view: currentView,
      article: currentActiveArticle,
      page: currentActivePage,
      breadcrumbs: currentActiveArticle
        ? [
            { name: 'Início', url: '/?uid=hub' },
            { name: currentActivePage?.titulo || 'Coleção', url: `/?uid=${currentActiveArticle.pageUid}` },
            { name: currentActiveArticle.titulo, url: `/?uid=${currentActiveArticle.id}` },
          ]
        : undefined,
    });
  }, [currentView, selectedArticleId, selectedPageUid, allEncyclopediaArticles, pages]);

  // === HANDLERS ===
  const handleSetTheme = (newTheme: AppTheme) => {
    // 3.05.3.l: Bloqueio de mudança de aparência pelo burocrata
    if (!ExtensionManager.getInstance().isAppearanceCustomizationAllowed()) {
      handleNotify('A mudança de aparência está desabilitada pelo burocrata. A aparência padrão do Wiki está fixada.', 'warning');
      setTheme('light');
      return;
    }
    // 3.05.3.l.I: Se o tema específico estiver desativado como extensão
    if (!ExtensionManager.getInstance().isThemeAvailable(newTheme)) {
      handleNotify(`O tema "${newTheme}" faz parte de uma extensão desativada pelo Conselho de Burocratas.`, 'warning');
      return;
    }
    if (newTheme === 'win31') {
      setShowWin31Boot(true);
    } else if (newTheme === 'win95') {
      setShowWin95Boot(true);
    } else if (newTheme === 'winxp') {
      setShowWinXPBoot(true);
    } else if (newTheme === 'win7') {
      setShowWin7Boot(true);
    } else if (newTheme === 'win10') {
      setShowWin10Boot(true);
    }
    setTheme(newTheme);
  };

  const handleToggleTheme = () => {
    // 3.05.3.l: Se personalização de aparência estiver desativada pelo burocrata, bloqueia e mantém claro padrão
    if (!ExtensionManager.getInstance().isAppearanceCustomizationAllowed()) {
      handleNotify('A mudança de aparência está desabilitada pelo burocrata. A aparência padrão do Wiki está fixada.', 'warning');
      setTheme('light');
      return;
    }
    if (theme === 'google') {
      setTheme('google-dark');
    } else if (theme === 'google-dark') {
      setTheme('google');
    } else if (theme === 'dark' || isDark) {
      setTheme('light');
      handleNotify('Tema Claro (Contraste Adaptado) ativado.', 'info');
    } else {
      setTheme('dark');
      handleNotify('Tema Escuro ativado.', 'info');
    }
  };

  // Guardião para navegação quando há alterações não salvas no editor
  const confirmNavigationIfDirty = (action: () => void) => {
    if (currentView === 'editor' && editorHasUnsavedChanges) {
      setPendingNavigationAction(() => action);
      setShowExitEditorConfirmModal(true);
      return false;
    }
    action();
    return true;
  };

  const handleConfirmDiscardFromApp = () => {
    setShowExitEditorConfirmModal(false);
    setEditorHasUnsavedChanges(false);
    StorageService.clearDraft();
    handleNotify('Alterações descartadas: Você saiu da edição sem salvar o artigo.', 'warning');
    if (pendingNavigationAction) {
      pendingNavigationAction();
      setPendingNavigationAction(null);
    }
  };

  const handleStayInEditorFromApp = () => {
    setShowExitEditorConfirmModal(false);
    setPendingNavigationAction(null);
  };

  const handleNavigate = (view: ViewMode) => {
    confirmNavigationIfDirty(() => {
      if (view === 'user-page' && user) {
        setTargetUserIdentifier(user.uid || user.displayName || user.username);
        setUserPageInitialTab('profile');
      }
      setCurrentView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleNavigateToFile = (fileName: string) => {
    confirmNavigationIfDirty(() => {
      const sanitized = fileName.replace(/^(?:Arquivo|Ficheiro|File|Imagem|Image):/i, '').replace(/\s+/g, '_');
      setSelectedFileName(sanitized);
      setCurrentView('file-page');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleNavigateToUpload = (targetName?: string) => {
    confirmNavigationIfDirty(() => {
      if (targetName) {
        const sanitized = targetName.replace(/^(?:Arquivo|Ficheiro|File|Imagem|Image):/i, '').replace(/\s+/g, '_');
        setUploadInitialTargetName(sanitized);
      } else {
        setUploadInitialTargetName('');
      }
      setCurrentView('upload');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleNotify = (message: string, type: 'success' | 'warning' | 'info' = 'info') => {
    StorageService.addNotification({
      title: type === 'success' ? '✅ Sucesso' : type === 'warning' ? '⚠️ Atenção' : 'ℹ️ Informação',
      message,
      type,
    });
    setNotifications(StorageService.getNotifications());
  };

  const handleNavigateToUser = (identifier: string, initialTab: 'profile' | 'talk' | 'contributions' | 'admin' = 'profile') => {
    confirmNavigationIfDirty(() => {
      setTargetUserIdentifier(identifier);
      setUserPageInitialTab(initialTab);
      setCurrentView('user-page');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleNavigateToCheckUser = (identifier: string) => {
    confirmNavigationIfDirty(() => {
      setTargetUserIdentifier(identifier);
      setCurrentView('checkuser');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  // Handlers para o menu alternativo do botão direito (por símbolos)
  const handleContextMenuRefresh = async () => {
    try {
      const [a, p, n] = await Promise.all([
        StorageService.getArticles(),
        StorageService.getPages(),
        Promise.resolve(StorageService.getNotifications()),
      ]);
      setArticles(Array.isArray(a) ? a : []);
      setPages(Array.isArray(p) ? p : []);
      setNotifications(Array.isArray(n) ? n : []);
      handleNotify('Wiki atualizado e sincronizado com sucesso.', 'info');
    } catch (err) {
      console.warn('Erro na atualização via context menu:', err);
      window.location.reload();
    }
  };

  const handleContextMenuHome = () => {
    setSelectedArticleId(null);
    setSelectedPageUid(null);
    handleNavigate('hub');
  };

  const handleContextMenuTools = () => {
    handleNavigate('tools');
  };

  const handleSelectPage = (pageUid: string) => {
    confirmNavigationIfDirty(() => {
      const existingPage = pages.find((p) => p.uid.toLowerCase() === pageUid.toLowerCase());
      if (!existingPage) {
        handleShowNotFound(pageUid, 'page');
        return;
      }
      setSelectedPageUid(existingPage.uid);
      const pageArticles = (articles || []).filter((a) => a && a.pageUid === existingPage.uid);
      if (pageArticles.length > 0) {
        setSelectedArticleId(pageArticles[0].id);
        StorageService.incrementArticleViews(pageArticles[0].id);
        setCurrentView('article');
      } else {
        // Prompt to create an article in this collection
        setEditingArticle({
          id: '',
          pageUid: existingPage.uid,
          titulo: `Novo artigo em ${existingPage.titulo}`,
          descricao: `= Artigo em ${existingPage.titulo} =\nInicie a escrita deste verbete para a coleção.`,
          categoria: 'Geral',
          idioma: 'Português',
          dataCriacao: new Date().toISOString(),
        });
        setCurrentView('editor');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleSelectArticle = (articleId: string) => {
    confirmNavigationIfDirty(() => {
      let art = articles.find((a) => a.id.toLowerCase() === articleId.toLowerCase());
      if (!art) {
        const curated = CURATED_FEATURED_ARTICLES.find(
          (c) => c.id.toLowerCase() === articleId.toLowerCase()
        );
        if (curated) {
          art = curated;
          StorageService.saveArticle(curated);
          setArticles((prev) => [curated, ...prev.filter((p) => p.id !== curated.id)]);
        }
      }
      if (!art) {
        handleShowNotFound(articleId, 'article');
        return;
      }
      setPendingDiffTarget(null);
      setActiveDiffUid(null);
      setSelectedArticleId(art.id);
      StorageService.incrementArticleViews(art.id);
      setCurrentView('article');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleOpenArticleDiff = (
    articleId: string,
    oldRevisionId: string,
    newRevisionId: string
  ) => {
    confirmNavigationIfDirty(() => {
      const art = allEncyclopediaArticles.find(
        (a) => a.id.toLowerCase() === articleId.toLowerCase()
      );
      if (!art) {
        handleShowNotFound(articleId, 'article');
        return;
      }
      setSelectedArticleId(art.id);
      setPendingDiffTarget({
        articleId: art.id,
        oldId: oldRevisionId,
        newId: newRevisionId,
      });
      setActiveDiffUid(buildDiffUid(art.id, oldRevisionId, newRevisionId));
      setCurrentView('article');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleNavigateToArticleByTitle = async (title: string) => {
    confirmNavigationIfDirty(async () => {
      const cleanRaw = title.trim().replace(/^:\s*/, '').replace(/_/g, ' ');

      // Handle User namespace navigation (Usuário:... / User:... / Usuario:...)
      const mentionedUserTarget = parseUserTargetFromWikiLink(cleanRaw);
      if (mentionedUserTarget) {
        setTargetUserIdentifier(mentionedUserTarget);
        setUserPageInitialTab('profile');
        setCurrentView('user-page');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Handle Category namespace navigation (Categoria:... / Category:...)
      const categoryName = parseCategoryPageTitle(cleanRaw);
      if (categoryName) {
        const existingCatArticle =
          findCategoryArticle(categoryName, allEncyclopediaArticles) ||
          (await StorageService.getArticleByTitle(cleanRaw));
        if (existingCatArticle) {
          setSelectedArticleId(existingCatArticle.id);
          StorageService.incrementArticleViews(existingCatArticle.id);
          setCurrentView('article');
        } else {
          setSelectedCategoryName(categoryName);
          setCurrentView('category');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const normTarget = normalizeTitleKey(cleanRaw);
      let art =
        allEncyclopediaArticles.find((a) => normalizeTitleKey(a.titulo) === normTarget) ||
        (await StorageService.getArticleByTitle(cleanRaw));

      if (!art) {
        const cleanTitle = cleanRaw.toLowerCase();
        const curated = CURATED_FEATURED_ARTICLES.find(
          (c) => c.titulo.toLowerCase() === cleanTitle || c.id.toLowerCase() === cleanTitle
        );
        if (curated) {
          art = curated;
          StorageService.saveArticle(curated);
          setArticles((prev) => [curated, ...prev.filter((p) => p.id !== curated.id)]);
        }
      }
      if (art) {
        setSelectedArticleId(art.id);
        StorageService.incrementArticleViews(art.id);
        setCurrentView('article');
      } else {
        // Se o artigo não existe, direciona para a página 404 personalizada!
        handleShowNotFound(title, 'article');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleRandomPage = () => {
    if (articles.length > 0) {
      const randomIndex = Math.floor(Math.random() * articles.length);
      const randomArticle = articles[randomIndex];
      handleSelectArticle(randomArticle.id);
    }
  };

  const handleSearchSubmit = () => {
    if (!searchQuery.trim()) {
      setCurrentView('search');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const query = searchQuery.trim();

    // Check if query is a UID parameter, prefix, or special route
    if (
      query.startsWith('?') ||
      /^uid=/i.test(query) ||
      /^(?:Special|User|File|Arquivo|Case|Page|CheckUser|Categoria|Category):/i.test(query) ||
      query.startsWith('@')
    ) {
      handleNavigateByUid(query);
      return;
    }

    // Direct match on article ID (e.g. art-1, art-wiki-001, curated-wazzimagiygg-biography)
    const matchById = allEncyclopediaArticles.find((a) => a.id.toLowerCase() === query.toLowerCase());
    if (matchById) {
      handleSelectArticle(matchById.id);
      return;
    }

    // Direct match on page collection UID (e.g. ferrovias)
    const matchPage = pages.find(
      (p) => p.uid.toLowerCase() === query.toLowerCase() || p.titulo.toLowerCase() === query.toLowerCase()
    );
    if (matchPage) {
      handleSelectPage(matchPage.uid);
      return;
    }

    // Direct match on exact article title (case-insensitive)
    const matchExactTitle = allEncyclopediaArticles.find(
      (a) => a.titulo.toLowerCase() === query.toLowerCase()
    );
    if (matchExactTitle) {
      handleSelectArticle(matchExactTitle.id);
      return;
    }

    // Check if query has special lookup prefixes: "artigo:", "pagina:", "page:"
    const prefixLookupMatch = query.match(/^(?:artigo|pagina|page|p):(.*)$/i);
    if (prefixLookupMatch) {
      const targetTitle = prefixLookupMatch[1].trim();
      handleNavigateToArticleByTitle(targetTitle);
      return;
    }

    // Check if any articles or pages match the query in title or description
    const cleanQ = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const hasArticleMatches = allEncyclopediaArticles.some((a) => {
      const t = (a.titulo || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const d = (a.descricao || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const c = (a.categoria || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return t.includes(cleanQ) || d.includes(cleanQ) || c.includes(cleanQ);
    });
    const hasPageMatches = pages.some((p) => {
      const pt = (p.titulo || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const pd = (p.descricao || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return pt.includes(cleanQ) || pd.includes(cleanQ);
    });

    if (!hasArticleMatches && !hasPageMatches) {
      // Quando o usuário tenta buscar uma página/artigo que não existe, direciona para a página 404!
      handleShowNotFound(query, 'generic');
      return;
    }

    // Navigate to Advanced Search View with results, filters, and highlighters
    setCurrentView('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auth & 2FA Hydration Helper
  const verifyAndHydrateUserSession = async (u: UserProfile | null) => {
    if (!u) {
      setUser(null);
      setPendingTwoFactorLogin(null);
      return;
    }
    if (u.isGuest || u.role === 'convidado') {
      StorageService.clearUser();
      setUser(null);
      setPendingTwoFactorLogin(null);
      console.warn('[App] Sessão revogada: login de convidados não é permitido.');
      return;
    }
    const banCheck = await StorageService.getUserBanStatus(
      u.uid,
      u.email,
      u.username || u.displayName
    );
    if (banCheck.isBanned || u.isBanned) {
      await StorageService.logout();
      setUser(null);
      setPendingTwoFactorLogin(null);
      console.warn('[App] Sessão revogada: usuário bloqueado por decisão administrativa.');
      return;
    }

    try {
      const authInstance = getAuthSafe();
      if (authInstance && typeof (authInstance as any).authStateReady === 'function') {
        await (authInstance as any).authStateReady();
      }
    } catch {
      // ignora se Auth não estiver pronto
    }

    const twoFactorStatus = await getTwoFactorStatus(u.uid);
    if (twoFactorStatus.enrolled && !isSessionTwoFactorVerified(u.uid, twoFactorStatus.record?.enrolledAt)) {
      setUser(null);
      setPendingTwoFactorLogin({
        user: {
          ...u,
          twoFactorEnabled: true,
          twoFactorEnrolledAt: twoFactorStatus.record?.enrolledAt || u.twoFactorEnrolledAt,
        },
        mode: 'verify',
        isNewAccount: false,
        isLegacyAccount: false,
      });
      setShowLoginModal(true);
      return;
    }

    const hydratedUser: UserProfile = {
      ...u,
      twoFactorEnabled: twoFactorStatus.enrolled,
      twoFactorEnrolledAt: twoFactorStatus.enrolled
        ? twoFactorStatus.record?.enrolledAt || u.twoFactorEnrolledAt
        : undefined,
    };
    setPendingTwoFactorLogin(null);
    setUser(hydratedUser);
    StorageService.ensureUserPage(hydratedUser)
      .then((verified) => {
        setUser({
          ...verified,
          twoFactorEnabled: twoFactorStatus.enrolled,
          twoFactorEnrolledAt: twoFactorStatus.enrolled
            ? hydratedUser.twoFactorEnrolledAt || verified.twoFactorEnrolledAt
            : undefined,
        });
      })
      .catch((e) => console.warn('[App] ensureUserPage error on boot:', e));
  };

  // Auth Handlers
  const handleLoginClick = () => {
    setShowLoginModal(true);
  };

  const handleLoginSuccess = async (loggedUser: UserProfile) => {
    if (loggedUser.isGuest || loggedUser.role === 'convidado') {
      await StorageService.logout();
      setUser(null);
      alert('Acesso negado: O login de contas de convidados sem autenticação está desabilitado.');
      return;
    }
    const banCheck = await StorageService.getUserBanStatus(
      loggedUser.uid,
      loggedUser.email,
      loggedUser.username || loggedUser.displayName
    );
    if (banCheck.isBanned || loggedUser.isBanned) {
      await StorageService.logout();
      setUser(null);
      alert(
        `Acesso Recusado: Usuários bloqueados não podem realizar login na WikiWorldWeb.\n\nMotivo: ${
          banCheck.reason || loggedUser.banReason || 'Decisão administrativa.'
        }`
      );
      return;
    }
    const twoFactorStatus = await getTwoFactorStatus(loggedUser.uid);
    if (twoFactorStatus.enrolled && !isSessionTwoFactorVerified(loggedUser.uid, twoFactorStatus.record?.enrolledAt)) {
      setUser(null);
      setPendingTwoFactorLogin({
        user: loggedUser,
        mode: 'verify',
        isNewAccount: false,
        isLegacyAccount: false,
      });
      setShowLoginModal(true);
      return;
    }
    setPendingTwoFactorLogin(null);
    const verified = await StorageService.ensureUserPage({
      ...loggedUser,
      twoFactorEnabled: twoFactorStatus.enrolled,
      twoFactorEnrolledAt: twoFactorStatus.enrolled
        ? twoFactorStatus.record?.enrolledAt || loggedUser.twoFactorEnrolledAt
        : undefined,
    });
    setUser(verified);
    setTargetUserIdentifier(verified.uid);
  };

  const handleLogout = async () => {
    setPendingTwoFactorLogin(null);
    await StorageService.logout();
    setUser(null);
  };

  // Sincronização em tempo real de notificações do usuário (incluindo menções em artigos)
  useEffect(() => {
    const activeUid = user && !user.isGuest ? user.uid : undefined;
    const unsubscribe = StorageService.subscribeToNotifications((list) => {
      setNotifications(list);
    }, activeUid);
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [user?.uid, user?.isGuest]);

  // Notifications
  const handleMarkNotificationsAsRead = () => {
    const updated = StorageService.markNotificationsAsRead(user && !user.isGuest ? user.uid : undefined);
    setNotifications(updated);
  };

  const handleMarkSingleNotificationRead = async (notificationId: string) => {
    const updated = await StorageService.markNotificationRead(
      notificationId,
      user && !user.isGuest ? user.uid : undefined
    );
    setNotifications(updated);
  };

  const handleMarkSingleNotificationSeen = async (notificationId: string) => {
    const updated = await StorageService.markNotificationSeen(notificationId, user);
    setNotifications(updated);
  };

  const handleNotificationClick = (notif: NotificationItem) => {
    if (!notif.read) {
      void handleMarkSingleNotificationRead(notif.id);
    }
    if (notif.articleId) {
      handleSelectArticle(notif.articleId);
      return;
    }
    if (notif.link) {
      if (notif.link === '#mydata' || notif.link === 'mydata') {
        setShowMyDataModal(true);
        return;
      }
      if (notif.link === '#privacy' || notif.link === 'privacy') {
        setCurrentView('privacy');
        return;
      }
      if (notif.link === 'recentchanges' || notif.link === '#recentchanges' || notif.link === 'recent-changes') {
        setCurrentView('recent-changes');
        return;
      }
      if (notif.link === 'site-updates' || notif.link === '#site-updates') {
        setCurrentView('site-updates');
        return;
      }
      handleNavigateToArticleByTitle(notif.link);
    }
  };

  // Cookie & LGPD Handlers
  const handleAcceptAllCookies = () => {
    const saved = StorageService.saveCookieConsent({
      essential: true,
      analytics: true,
      advertising: true,
    });
    setCookieConsent(saved);
  };

  const handleRejectCookies = () => {
    const saved = StorageService.saveCookieConsent({
      essential: true,
      analytics: false,
      advertising: false,
    });
    setCookieConsent(saved);
  };

  const handleSaveCustomCookies = (consentData: Omit<CookieConsent, 'timestamp' | 'version'>) => {
    const saved = StorageService.saveCookieConsent(consentData);
    setCookieConsent(saved);
  };

  const handleAcceptLgpd = (birthdate: string) => {
    const res = StorageService.saveLgpdTermsAccepted(birthdate);
    if (res.success) {
      setShowLgpdModal(false);
      const u = StorageService.getCurrentUser();
      void verifyAndHydrateUserSession(u);
      setNotifications(StorageService.getNotifications());

      // Na primeira entrada, logo após o aceite de termos, exibir aviso de preferência e recomendação pelo Google Chrome
      if (!StorageService.isChromeRecommendationNoticed()) {
        setShowChromeRecommendationModal(true);
      }
    }
  };

  const handleDeclineLgpd = () => {
    // Keep modal in blocking barrier state
  };

  const handleRevokeConsent = () => {
    StorageService.revokeConsent();
    setCookieConsent(null);
    setShowLgpdModal(true);
    setShowMyDataModal(false);
    setNotifications(StorageService.getNotifications());
  };

  const handleRequestDeletion = () => {
    if (confirm('Tem certeza que deseja solicitar a anonimização e exclusão total dos seus dados conforme o Art. 18 da LGPD?')) {
      StorageService.clearUser();
      setUser(null);
      setShowMyDataModal(false);
      alert('Sua solicitação foi registrada. Seus dados pessoais vinculados foram desassociados e serão anonimizados em até 30 dias.');
    }
  };

  // Content Handlers
  const ensureTaxonomyHierarchyPersisted = async (targetUid: string) => {
    const taxonomyItem = findTaxonomyItem(targetUid);
    if (!taxonomyItem) return;
    if (taxonomyItem.parentUid) {
      const parentTpl = findTaxonomyItem(taxonomyItem.parentUid);
      if (parentTpl && !pages.some((p) => p.uid.toLowerCase() === parentTpl.uid.toLowerCase())) {
        await StorageService.ensureCollection({
          uid: parentTpl.uid,
          titulo: parentTpl.titulo,
          descricao: parentTpl.descricao,
          categoria: parentTpl.categoria,
          icon: parentTpl.icon,
          tags: parentTpl.tags,
          ordem: parentTpl.ordem,
          isSubcollection: false,
          autor: user?.displayName || user?.username || 'Colaborador WikiWorldWeb',
          status: 'ativo',
        });
      }
    }
    if (!pages.some((p) => p.uid.toLowerCase() === taxonomyItem.uid.toLowerCase())) {
      await StorageService.ensureCollection({
        uid: taxonomyItem.uid,
        titulo: taxonomyItem.titulo,
        descricao: taxonomyItem.descricao,
        categoria: taxonomyItem.categoria,
        icon: taxonomyItem.icon,
        tags: taxonomyItem.tags,
        parentUid: taxonomyItem.parentUid,
        isSubcollection: Boolean(taxonomyItem.isSubcollection),
        ordem: taxonomyItem.ordem,
        autor: user?.displayName || user?.username || 'Colaborador WikiWorldWeb',
        status: 'ativo',
      });
    }
  };

  const handlePublishTaxonomyBatch = async (
    items: Omit<WikiPage, 'criadoEm' | 'articleCount'>[]
  ): Promise<number> => {
    let published = 0;
    // Garante que coleções principais sejam criadas antes das subcoleções
    const ordered = [...items].sort(
      (a, b) => Number(Boolean(a.parentUid)) - Number(Boolean(b.parentUid))
    );
    for (const item of ordered) {
      await StorageService.ensureCollection(item);
      published += 1;
    }
    const updatedPages = await StorageService.getPages();
    setPages(updatedPages);
    handleNotify(`${published} coleção(ões) e subcoleção(ões) publicadas com sucesso.`, 'success');
    return published;
  };

  const handleCreatePage = async (pageData: Omit<WikiPage, 'criadoEm' | 'articleCount'>) => {
    // Se for subcoleção vinculada a uma raiz padrão ainda não persistida, cria a raiz primeiro
    if (pageData.parentUid) {
      await ensureTaxonomyHierarchyPersisted(pageData.parentUid);
    }
    const newPage = await StorageService.createPage(pageData);
    const updatedPages = await StorageService.getPages();
    setPages(updatedPages);
    setSelectedPageUid(newPage.uid);
    setCreatePageInitialParentUid(null);
    setEditingArticle(null);
    setCurrentView('editor');
  };

  const handleCreateArticleInCollection = (collection: WikiPage) => {
    handleOpenNewEditor(collection.uid);
  };

  const handleSaveArticle = async (
    articleData: Partial<WikiArticle> & { titulo: string; pageUid: string; descricao: string },
    editSummary: string,
    isMinor?: boolean,
    conflictOptions?: {
      baseVersion?: number;
      baseContent?: string;
      forceOverwrite?: boolean;
    }
  ) => {
    const previousArticle =
      (articleData.id
        ? articles.find((a) => a.id === articleData.id) || editingArticle
        : null) || null;
    const previousWikitext = previousArticle?.descricao || '';

    await ensureTaxonomyHierarchyPersisted(articleData.pageUid);
    const saved = await StorageService.saveArticle(articleData, user, editSummary, isMinor, conflictOptions);
    const updatedArticles = await StorageService.getArticles();
    const updatedPages = await StorageService.getPages();

    setArticles(updatedArticles);
    setPages(updatedPages);
    setSelectedArticleId(saved.id);
    setSelectedPageUid(saved.pageUid);
    setEditingArticle(null);
    setEditorHasUnsavedChanges(false);
    setCurrentView('article');

    // Dispara notificações automáticas para usuários recém-referenciados neste artigo
    if (user && !user.isGuest && /@|usu[aá]rio:|user:/i.test(articleData.descricao || '')) {
      StorageService.getCommunityUsers()
        .then(async (communityUsers) => {
          const newlyMentioned = diffNewMentionedUsers(
            previousWikitext,
            articleData.descricao || '',
            communityUsers,
            user.uid
          );
          if (newlyMentioned.length === 0) return;

          let sentCount = 0;
          for (const recipient of newlyMentioned) {
            try {
              const excerpt = buildMentionExcerpt(articleData.descricao || '', recipient);
              const sent = await StorageService.sendUserMentionNotification({
                recipient,
                sender: user,
                articleId: saved.id,
                articleTitle: saved.titulo,
                excerpt,
              });
              if (sent) sentCount += 1;
            } catch (err) {
              console.warn('[App] Erro ao notificar usuário mencionado:', recipient.uid, err);
            }
          }
          if (sentCount > 0) {
            handleNotify(
              `${sentCount} usuário(s) referenciado(s) foram notificados sobre este artigo.`,
              'success'
            );
          }
        })
        .catch((e) => console.warn('[App] Erro ao processar menções de usuários:', e));
    }

    // 3.05.8.b.b: Concede 0.20 pontos por contribuição (edição ou criação de verbete)
    if (user && !user.isGuest && ExtensionManager.getInstance().isDailyChecklistEnabled()) {
      dailyChecklistService.recordContribution(user, saved.titulo).then((res) => {
        if (res.awarded) {
          setKeyNotice({
            message: `✍️ Contribuição Registrada! +0.20 pontos adicionados ao seu checklist mensal!`,
            type: 'success',
            id: Date.now(),
          });
        }
      }).catch((e) => console.warn('[App] Erro ao registrar pontos de contribuição:', e));
    }
  };

  const handleRestoreRevision = async (historyItem: ArticleHistoryItem) => {
    if (!activeArticle) return;
    const restoredText = historyItem.conteudo || activeArticle.descricao;
    const confirmRestore = confirm(
      `Deseja realmente reverter o artigo "${activeArticle.titulo}" para a revisão de ${new Date(historyItem.data).toLocaleString('pt-BR')} feita por ${historyItem.autor}?`
    );
    if (!confirmRestore) return;

    await handleSaveArticle(
      {
        id: activeArticle.id,
        titulo: activeArticle.titulo,
        pageUid: activeArticle.pageUid,
        categoria: activeArticle.categoria,
        idioma: activeArticle.idioma,
        descricao: restoredText,
      },
      `Reversão para a revisão de ${new Date(historyItem.data).toLocaleDateString('pt-BR')} (${historyItem.autor})`,
      false
    );
  };

  const handleDeleteArticle = async (articleId: string) => {
    await StorageService.deleteArticle(articleId);
    const updatedArticles = await StorageService.getArticles();
    const updatedPages = await StorageService.getPages();
    setArticles(updatedArticles);
    setPages(updatedPages);
    setCurrentView('hub');
  };

  const handleOpenEditorForEdit = (article: WikiArticle) => {
    confirmNavigationIfDirty(() => {
      const editPerm = PermissionService.getEditPermissionStatus(user, article);
      if (!editPerm.allowed) {
        if (editPerm.requiresLogin) {
          handleNotify(editPerm.message, 'warning');
          setShowLoginModal(true);
          return;
        }
        handleNotify(editPerm.message, 'warning');
        return;
      }
      setEditingArticle(article);
      setEditorHasUnsavedChanges(false);
      setCurrentView('editor');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleOpenNewEditor = (defaultUid?: string) => {
    confirmNavigationIfDirty(() => {
      const targetPage = defaultUid ? pages.find((p) => p.uid.toLowerCase() === defaultUid.toLowerCase()) : null;
      const editPerm = PermissionService.getEditPermissionStatus(user, targetPage ? { ...targetPage, namespace: 'main' } : null);
      if (!editPerm.allowed) {
        if (editPerm.requiresLogin) {
          handleNotify(editPerm.message, 'warning');
          setShowLoginModal(true);
          return;
        }
        handleNotify(editPerm.message, 'warning');
        return;
      }
      setEditingArticle(null);
      setEditorHasUnsavedChanges(false);
      if (defaultUid) setSelectedPageUid(defaultUid);
      setCurrentView('editor');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  // Gemini Premium & Notebook Handlers
  const handleOpenPremiumModal = (quotaType?: 'chats' | 'images' | 'notebook') => {
    setPremiumQuotaType(quotaType);
    setShowPremiumModal(true);
  };

  const handleOpenNotebookModal = () => {
    setShowNotebookModal(true);
  };

  const handleInsertFromNotebook = (articleData: {
    titulo: string;
    categoria: string;
    pageUid: string;
    descricao: string;
    resumo: string;
  }) => {
    setSelectedArticleId(null);
    setEditingArticle({
      id: '',
      titulo: articleData.titulo,
      categoria: articleData.categoria,
      pageUid: articleData.pageUid,
      idioma: 'Português',
      descricao: articleData.descricao,
      resumo: articleData.resumo,
      autor: user?.displayName || user?.username || 'Editor Gemini Notebook',
      dataCriacao: new Date().toISOString(),
      dataModificacao: new Date().toISOString(),
      versao: 1,
    } as WikiArticle);
    setSelectedPageUid(articleData.pageUid);
    setCurrentView('editor');
    setShowNotebookModal(false);
    handleNotify(`Artigo "${articleData.titulo}" gerado pelo Gemini Notebook e inserido no editor!`, 'success');
  };

  // Find active article and page
  const activeArticle =
    allEncyclopediaArticles.find((a) => a.id === selectedArticleId) ||
    allEncyclopediaArticles[0] ||
    articles[0];
  const activePage = pages.find((p) => p.uid === (activeArticle?.pageUid || selectedPageUid)) || pages[0];

  // Automatically track last visited articles in RecentlyReadService (localStorage)
  useEffect(() => {
    if (currentView === 'article' && activeArticle && activeArticle.id) {
      RecentlyReadService.addArticle({
        id: activeArticle.id,
        title: activeArticle.titulo,
        category: activeArticle.categoria,
      });
    }
  }, [currentView, activeArticle?.id, activeArticle?.titulo]);

  return (
    <WikiSecurityGatekeeper
      currentUser={user}
      onOpenExtensionsPanel={() => handleNavigate('admin-extensions')}
      onOpenLogin={() => handleLoginClick()}
    >
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors w-full max-w-full overflow-x-clip">
      {/* 1.0 RTL Safety Alert Banner (Árabe, Persa, Hebraico) */}
      {(currentLanguage.dir === 'rtl' || isRTL) && (
        <aside
          dir="ltr"
          id="rtl-language-emergency-bar"
          aria-label="Aviso de idioma RTL e atalho de retorno"
          className="sticky top-0 z-50 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-slate-950 px-3 py-1.5 shadow-md flex items-center justify-between gap-2 border-b border-amber-700 text-xs font-sans select-none no-print print:hidden"
        >
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="text-base shrink-0">{currentLanguage.flag}</span>
            <span className="truncate">
              Idioma ativo: <strong>{currentLanguage.nativeName} ({currentLanguage.name})</strong> — Escrita da direita para a esquerda (RTL)
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setLanguage('pt')}
              className="px-2.5 py-1 rounded bg-blue-700 hover:bg-blue-800 text-white font-bold text-[11px] shadow-xs cursor-pointer flex items-center gap-1 transition active:scale-95"
              title="Restaurar Português como idioma padrão"
            >
              <span>🇧🇷</span>
              <span>Voltar para Português</span>
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-900 font-bold text-[11px] shadow-xs cursor-pointer flex items-center gap-1 transition active:scale-95"
              title="Switch to English"
            >
              <span>🇺🇸</span>
              <span>English</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLanguageModal(true)}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-black text-white font-bold text-[11px] shadow-xs cursor-pointer flex items-center gap-1 transition active:scale-95"
              title="Abrir seletor com mais de 45 idiomas"
            >
              <span>🌐</span>
              <span className="hidden sm:inline">Todos os Idiomas</span>
            </button>
          </div>
        </aside>
      )}

      {/* 1. Top Header */}
      <Header
        user={user}
        notifications={notifications}
        currentView={currentView}
        searchQuery={searchQuery}
        isDark={isDark}
        theme={theme}
        deviceMode={effectiveDeviceMode}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onRandomPage={handleRandomPage}
        onNavigate={handleNavigate}
        onNavigateToUser={handleNavigateToUser}
        onLoginClick={handleLoginClick}
        onLogoutClick={handleLogout}
        onToggleTheme={handleToggleTheme}
        onSetTheme={handleSetTheme}
        onToggleDeviceMode={handleToggleDeviceMode}
        onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
        onOpenMobileSearch={() => setIsMobileSearchOpen(true)}
        onMarkNotificationsAsRead={handleMarkNotificationsAsRead}
        onMarkNotificationSeen={(id) => {
          void handleMarkSingleNotificationSeen(id);
        }}
        onNotificationClick={handleNotificationClick}
        onOpenLanguagesModal={() => setShowLanguageModal(true)}
        onOpenSmartTVModal={() => setShowSmartTVModal(true)}
        onOpenUserChat={handleOpenUserChat}
        onRebootWin7={() => setShowWin7Boot(true)}
        onRebootWin10={() => setShowWin10Boot(true)}
        onRebootWinXP={() => setShowWinXPBoot(true)}
        onRebootWin95={() => setShowWin95Boot(true)}
        onRebootWin31={() => setShowWin31Boot(true)}
        onOpenHelp={() => setShowHelpModal(true)}
        onOpenChecklist={() => setShowChecklistModal(true)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => fullscreenManager.toggleFullscreen()}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        previousUid={previousUid}
        nextUid={nextUid}
        currentUid={currentCanonicalUid}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
        onNotify={handleNotify}
        onSelectArticle={handleSelectArticle}
      />

      {/* 2. Main Workspace Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-2.5 sm:px-6 lg:px-8 py-3 sm:py-6 gap-3 lg:gap-6 min-w-0">
        {/* Collapsible Navigation Sidebar */}
        <Sidebar
          currentView={currentView}
          isCollapsed={isSidebarCollapsed}
          theme={theme}
          isDark={isDark}
          deviceMode={effectiveDeviceMode}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          onNavigate={handleNavigate}
          onRandomPage={handleRandomPage}
          onCreatePageClick={() => setShowCreatePageModal(true)}
          totalPages={pages.length}
          totalArticles={articles.length}
          onSetTheme={handleSetTheme}
          onOpenLanguagesModal={() => setShowLanguageModal(true)}
          onOpenSmartTVModal={() => setShowSmartTVModal(true)}
          onOpenGeminiChatbot={() => setShowGeminiChatbot(true)}
          onOpenGeminiNotebook={handleOpenNotebookModal}
          onOpenGeminiPremium={() => handleOpenPremiumModal()}
          onSelectArticle={handleSelectArticle}
          onOpenHelp={() => setShowHelpModal(true)}
          onOpenChecklist={() => setShowChecklistModal(true)}
          onOpenApplications={() => {
            setToolsInitialTab('aplicativos');
            handleNavigate('tools');
          }}
          unreadNotificationsCount={notifications.filter((n) => !n.read).length}
        />

        {/* Content Body Container */}
        <main className="flex-1 min-w-0 w-full max-w-full overflow-x-clip">
          {/* Wikidiota Native Wikipedia Vector Tabs & Wikiomite Foundation Notice */}
          {theme === 'wikidiota' && (
            <div className="wikidiota-vector-header mb-4 select-none">
              {/* Vector Tabs Navigation Bar */}
              <div className="flex items-end justify-between border-b border-[#a7d7f9] text-xs font-sans overflow-x-auto scrollbar-none max-w-full">
                {/* Left Tabs (Namespaces) */}
                <div className="flex items-center gap-1 -mb-px">
                  <button
                    onClick={() => {
                      if (currentView !== 'article' && currentView !== 'hub') {
                        handleNavigate('hub');
                      }
                    }}
                    className={`px-3 py-1.5 border border-b-0 rounded-t-xs font-medium text-[13px] transition ${
                      currentView === 'article' || currentView === 'hub'
                        ? 'bg-white border-[#a7d7f9] text-[#202122] font-semibold shadow-2xs'
                        : 'bg-[#f6f6f6] border-transparent text-[#0645ad] hover:text-[#0b0080]'
                    }`}
                  >
                    Artigo
                  </button>
                  <button
                    onClick={() => {
                      handleNotify('Discussão arquivada pela Wikiomite Foundation. Nenhum consenso sensato alcançado.', 'info');
                      alert('Discussão da Wikidiota: Nenhum consenso alcançado ainda pela Wikiomite Foundation!');
                    }}
                    className="px-3 py-1.5 border border-transparent border-b-0 text-[#0645ad] hover:text-[#0b0080] hover:bg-[#f0f0f0] rounded-t-xs transition text-[13px]"
                  >
                    Discussão
                  </button>
                </div>

                {/* Right Tabs (Views & Actions) */}
                <div className="flex items-center gap-1 -mb-px">
                  <button
                    onClick={() => {
                      if (currentView === 'editor') {
                        if (activeArticle) setCurrentView('article');
                        else setCurrentView('hub');
                      }
                    }}
                    className={`px-3 py-1.5 border border-b-0 rounded-t-xs text-[13px] transition ${
                      currentView !== 'editor'
                        ? 'bg-white border-[#a7d7f9] text-[#202122] font-semibold shadow-2xs'
                        : 'bg-[#f6f6f6] border-transparent text-[#0645ad] hover:text-[#0b0080]'
                    }`}
                  >
                    Ler
                  </button>
                  <button
                    onClick={() => {
                      if (activeArticle) {
                        handleOpenEditorForEdit(activeArticle);
                      } else {
                        handleOpenNewEditor();
                      }
                    }}
                    className={`px-3 py-1.5 border border-b-0 rounded-t-xs text-[13px] transition ${
                      currentView === 'editor'
                        ? 'bg-white border-[#a7d7f9] text-[#202122] font-semibold shadow-2xs'
                        : 'bg-[#f6f6f6] border-transparent text-[#0645ad] hover:text-[#0b0080]'
                    }`}
                  >
                    Editar código-fonte
                  </button>
                  <button
                    onClick={() => handleNavigate('recent-changes')}
                    className="px-2.5 py-1.5 border border-transparent border-b-0 text-[#0645ad] hover:text-[#0b0080] rounded-t-xs transition text-[13px] hidden sm:inline"
                  >
                    Ver histórico
                  </button>
                  <span
                    className="px-2 py-1.5 text-[#f59e0b] cursor-pointer hover:scale-110 transition text-sm"
                    title="Vigiar esta página (Wikiomite Foundation)"
                  >
                    ★
                  </span>
                </div>
              </div>

              {/* Subtle loading bar animation below the tabs when switching view modes */}
              <div className="h-[2px] w-full bg-[#f0f8ff] overflow-hidden">
                {isVectorTabTransitioning ? (
                  <div className="h-full bg-[#3366cc] animate-pulse w-full transition-all duration-300" />
                ) : (
                  <div className="h-full bg-transparent w-full" />
                )}
              </div>

              {/* Humorous Wikipedia / Wikiomite Foundation Notice Box */}
              <div className="wikidiota-notice-box flex items-center justify-between gap-3 mt-2 rounded-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">⚠️</span>
                  <div className="text-xs text-[#202122]">
                    <strong className="text-[#ba0000]">Wikidiota: Verificabilidade duvidosa.</strong>{' '}
                    <span>
                      Esta página é mantida pela <strong>Wikiomite Foundation</strong>. Qualquer idiota pode editar e melhorar o conteúdo sem necessidade de bom senso acadêmico.
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-[#72777d] font-mono shrink-0 hidden md:inline">
                  [carece de fontes confiáveis]
                </span>
              </div>
            </div>
          )}

          <React.Suspense fallback={<LazyFallbackSpinner />}>
          {currentView === 'hub' && (
            <WikiHub
              pages={pages}
              articles={allEncyclopediaArticles}
              user={user}
              searchQuery={searchQuery}
              onSelectPage={handleSelectPage}
              onSelectArticle={handleSelectArticle}
              onCreatePageClick={() => setShowCreatePageModal(true)}
              onCreateArticleClick={(uid) => handleOpenNewEditor(uid)}
              onOpenEditor={() => handleOpenNewEditor()}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'recent-changes' && (
            <RecentChanges
              articles={articles}
              pages={pages}
              currentUser={user}
              onSelectArticle={handleSelectArticle}
              onSelectPage={handleSelectPage}
              onOpenEditorForEdit={handleOpenEditorForEdit}
              onOpenNewEditor={(uid) => handleOpenNewEditor(uid)}
              onCreatePageClick={() => setShowCreatePageModal(true)}
              onNavigateToUser={handleNavigateToUser}
              onOpenArticleDiff={handleOpenArticleDiff}
            />
          )}

          {currentView === 'article' && (
            activeArticle ? (
              <ArticleViewer
                article={activeArticle}
                page={activePage}
                user={user}
                allArticles={allEncyclopediaArticles}
                allPages={pages}
                onEdit={handleOpenEditorForEdit}
                onDelete={handleDeleteArticle}
                onNavigateToPage={handleSelectPage}
                onNavigateToArticleByTitle={handleNavigateToArticleByTitle}
                onNavigateToArticleById={handleSelectArticle}
                onNavigateToUser={handleNavigateToUser}
                onBack={() => handleNavigate('hub')}
                onRestoreRevision={handleRestoreRevision}
                onArticleUpdated={(updated) =>
                  setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
                }
                onOpenLanguagesModal={() => setShowLanguageModal(true)}
                onOpenLoginModal={handleLoginClick}
                initialTab={
                  pendingDiffTarget && pendingDiffTarget.articleId === activeArticle.id
                    ? 'history'
                    : undefined
                }
                initialDiffOldId={
                  pendingDiffTarget && pendingDiffTarget.articleId === activeArticle.id
                    ? pendingDiffTarget.oldId
                    : undefined
                }
                initialDiffNewId={
                  pendingDiffTarget && pendingDiffTarget.articleId === activeArticle.id
                    ? pendingDiffTarget.newId
                    : undefined
                }
                initialHistorySubView={
                  pendingDiffTarget && pendingDiffTarget.articleId === activeArticle.id
                    ? 'diff'
                    : undefined
                }
                onDiffSelectionChange={(oldId, newId, isViewingDiff) => {
                  if (isViewingDiff) {
                    setActiveDiffUid(buildDiffUid(activeArticle.id, oldId, newId));
                  } else {
                    setPendingDiffTarget(null);
                    setActiveDiffUid(null);
                  }
                }}
              />
            ) : (
              <NotFoundView
                query={selectedArticleId || 'Artigo'}
                notFoundType="article"
                articles={articles}
                pages={pages}
                theme={theme}
                onSearch={(newQuery) => {
                  setSearchQuery(newQuery);
                  const norm = newQuery.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
                  const found = articles.some((a) => {
                    const t = (a.titulo || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                    const d = (a.descricao || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                    return t.includes(norm) || d.includes(norm);
                  });
                  if (found) {
                    setCurrentView('search');
                  } else {
                    handleShowNotFound(newQuery, 'generic');
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenEditor={(title) => {
                  setEditingArticle({
                    id: '',
                    pageUid: pages[0]?.uid || 'wikiworldweb_info',
                    titulo: title || 'Novo Artigo',
                    descricao: `= ${title || 'Novo Artigo'} =\nEste artigo ainda não foi escrito na enciclopédia livre WikiWorldWeb. Seja o primeiro a contribuir com seu conhecimento!`,
                    categoria: 'Geral',
                    idioma: 'Português',
                    dataCriacao: new Date().toISOString(),
                  });
                  setCurrentView('editor');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateHome={() => handleNavigate('hub')}
                onRandomPage={handleRandomPage}
                onSelectArticle={handleSelectArticle}
                onSelectPage={handleSelectPage}
                onNavigateSpecialPages={() => handleNavigate('special-pages')}
              />
            )
          )}

          {currentView === 'category' && (
            <CategoryListView
              categoryName={selectedCategoryName || 'Geral'}
              allArticles={allEncyclopediaArticles}
              onNavigateToArticle={handleNavigateToArticleByTitle}
              onNavigateToArticleById={handleSelectArticle}
              onCreateCategoryPage={(catName) => {
                confirmNavigationIfDirty(() => {
                  const editPerm = PermissionService.getEditPermissionStatus(user, null);
                  if (!editPerm.allowed) {
                    if (editPerm.requiresLogin) {
                      handleNotify(editPerm.message, 'warning');
                      setShowLoginModal(true);
                      return;
                    }
                    handleNotify(editPerm.message, 'warning');
                    return;
                  }
                  setEditingArticle({
                    id: '',
                    pageUid: pages[0]?.uid || 'wikiworldweb_info',
                    titulo: `Categoria:${catName}`,
                    descricao: `= Categoria:${catName} =\nEsta página reúne automaticamente, em ordem alfabética, todos os artigos marcados com a categoria '''${catName}'''.\n\nEscreva aqui uma introdução ou descrição sobre este tema.`,
                    categoria: catName,
                    idioma: 'Português',
                    dataCriacao: new Date().toISOString(),
                  });
                  setEditorHasUnsavedChanges(false);
                  setCurrentView('editor');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                });
              }}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'collections' && (
            <CollectionsDirectoryView
              pages={pages}
              articles={allEncyclopediaArticles}
              user={user}
              onBack={() => handleNavigate('hub')}
              onSelectArticle={handleSelectArticle}
              onSelectPage={handleSelectPage}
              onCreateArticleInCollection={handleCreateArticleInCollection}
              onOpenCreateCollectionModal={(parentUid) => {
                setCreatePageInitialParentUid(parentUid || null);
                setShowCreatePageModal(true);
              }}
              onPublishTaxonomy={handlePublishTaxonomyBatch}
              onRequireLogin={(msg) => {
                handleNotify(msg, 'warning');
                setShowLoginModal(true);
              }}
            />
          )}

          {currentView === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              user={user}
              onBack={() => handleNavigate('hub')}
              onMarkAllRead={handleMarkNotificationsAsRead}
              onMarkRead={(id) => {
                void handleMarkSingleNotificationRead(id);
              }}
              onMarkSeen={(id) => {
                void handleMarkSingleNotificationSeen(id);
              }}
              onNotificationClick={handleNotificationClick}
              onOpenUserPage={(identifier) => handleNavigateToUser(identifier, 'profile')}
              onOpenLoginModal={() => setShowLoginModal(true)}
              onOpenMyData={() => setShowMyDataModal(true)}
            />
          )}

          {currentView === 'special-pages' && (
            <SpecialPagesView
              articles={articles}
              pages={pages}
              user={user}
              onNavigateToArticle={handleSelectArticle}
              onNavigateToPage={handleSelectPage}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToContactAdmin={() => handleNavigate('contact-admin')}
              onNavigateToEmergencyContact={() => handleNavigate('emergency-contact')}
              onNavigateToUcoc={() => handleNavigate('ucoc')}
              onNavigateToEditingEthics={(tab) => {
                if (tab) setEditingEthicsInitialTab(tab);
                handleNavigate('editing-ethics');
              }}
              onNavigateToAIEthics={() => handleNavigate('ai-ethics')}
              onNavigateToFirebaseEthics={(tab) => {
                if (tab) setFirebaseEthicsInitialTab(tab);
                handleNavigate('firebase-ethics');
              }}
              onNavigateToRealNamesLgpd={(tab) => {
                if (tab) setRealNamesLgpdInitialTab(tab);
                handleNavigate('real-names-lgpd');
              }}
              onNavigateToPromotionRequests={() => handleNavigate('promotion-requests')}
              onNavigateToUnblockRequests={() => handleNavigate('unblock-requests')}
              onNavigateToDataRemovalRequests={() => handleNavigate('admin-data-removal')}
              onNavigateToCheckUser={handleNavigateToCheckUser}
              onNavigateToAdminDashboard={() => handleNavigate('admin-dashboard')}
              onNavigateToUsersList={() => handleNavigate('admin-users')}
              onNavigateToAdminCouncil={() => handleNavigate('admin-council')}
              onNavigateToExtensions={() => handleNavigate('admin-extensions')}
              onNavigateToTemplates={() => handleNavigate('admin-templates')}
              onNavigateToUpload={() => handleNavigateToUpload()}
              onNavigateToFilesList={() => handleNavigate('files-list')}
              onNavigateToArbitration={() => handleNavigate('arbitration')}
              onNavigateToAppearance={() => handleNavigate('appearance')}
              onNavigateToAdminFirebase={() => handleNavigate('admin-firebase')}
              onNavigateToNotFound={() => handleShowNotFound('Special:NotFound', 'generic')}
              onNavigateToTools={() => handleNavigate('tools')}
              onNavigateToLibrary={() => handleNavigate('library')}
              onNavigateToAcademic={() => handleNavigate('academic')}
              onNavigateToNews={() => handleNavigate('news')}
              onNavigateToAntiplagio={() => handleNavigate('antiplagio')}
              onNavigateToBotAudit={() => handleNavigate('bot-audit')}
              onNavigateToAboutWikiWorldWeb={(tab) => {
                if (tab) setAboutWikiWorldWebInitialTab(tab);
                handleNavigate('about-wikiworldweb');
              }}
              onNavigateToCategory={(cat) => handleNavigateToArticleByTitle(`Categoria:${cat}`)}
              initialTab="all"
            />
          )}

          {currentView === 'watchlist' && (
            <SpecialPagesView
              articles={articles}
              pages={pages}
              user={user}
              onNavigateToArticle={handleSelectArticle}
              onNavigateToPage={handleSelectPage}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToContactAdmin={() => handleNavigate('contact-admin')}
              onNavigateToEmergencyContact={() => handleNavigate('emergency-contact')}
              onNavigateToUcoc={() => handleNavigate('ucoc')}
              onNavigateToEditingEthics={(tab) => {
                if (tab) setEditingEthicsInitialTab(tab);
                handleNavigate('editing-ethics');
              }}
              onNavigateToAIEthics={() => handleNavigate('ai-ethics')}
              onNavigateToFirebaseEthics={(tab) => {
                if (tab) setFirebaseEthicsInitialTab(tab);
                handleNavigate('firebase-ethics');
              }}
              onNavigateToRealNamesLgpd={(tab) => {
                if (tab) setRealNamesLgpdInitialTab(tab);
                handleNavigate('real-names-lgpd');
              }}
              onNavigateToPromotionRequests={() => handleNavigate('promotion-requests')}
              onNavigateToUnblockRequests={() => handleNavigate('unblock-requests')}
              onNavigateToDataRemovalRequests={() => handleNavigate('admin-data-removal')}
              onNavigateToCheckUser={handleNavigateToCheckUser}
              onNavigateToAdminDashboard={() => handleNavigate('admin-dashboard')}
              onNavigateToUsersList={() => handleNavigate('admin-users')}
              onNavigateToAdminCouncil={() => handleNavigate('admin-council')}
              onNavigateToExtensions={() => handleNavigate('admin-extensions')}
              onNavigateToTemplates={() => handleNavigate('admin-templates')}
              onNavigateToUpload={() => handleNavigateToUpload()}
              onNavigateToFilesList={() => handleNavigate('files-list')}
              onNavigateToArbitration={() => handleNavigate('arbitration')}
              onNavigateToAppearance={() => handleNavigate('appearance')}
              onNavigateToAdminFirebase={() => handleNavigate('admin-firebase')}
              onNavigateToNotFound={() => handleShowNotFound('Special:NotFound', 'generic')}
              onNavigateToTools={() => handleNavigate('tools')}
              onNavigateToLibrary={() => handleNavigate('library')}
              onNavigateToAcademic={() => handleNavigate('academic')}
              onNavigateToNews={() => handleNavigate('news')}
              onNavigateToAntiplagio={() => handleNavigate('antiplagio')}
              onNavigateToBotAudit={() => handleNavigate('bot-audit')}
              onNavigateToAboutWikiWorldWeb={(tab) => {
                if (tab) setAboutWikiWorldWebInitialTab(tab);
                handleNavigate('about-wikiworldweb');
              }}
              onNavigateToCategory={(cat) => handleNavigateToArticleByTitle(`Categoria:${cat}`)}
              initialTab="watchlist"
            />
          )}

          {currentView === 'upload' && (
            <FileUploadView
              user={user}
              initialTargetName={uploadInitialTargetName}
              onNavigateToFile={handleNavigateToFile}
              onNavigateToGallery={() => handleNavigate('files-list')}
              onOpenImageEditor={() => {
                setImageEditorInitialFileName(null);
                setToolsInitialTab('image-editor');
                handleNavigate('tools');
              }}
              onNotify={handleNotify}
            />
          )}

          {currentView === 'file-page' && (
            <FilePageView
              fileName={selectedFileName || 'Logo_WikiWorldWeb.svg'}
              articles={articles}
              user={user}
              onNavigateToArticle={handleSelectArticle}
              onNavigateToUpload={handleNavigateToUpload}
              onNavigateToGallery={() => handleNavigate('files-list')}
              onOpenInImageEditor={(targetFileName) => {
                setImageEditorInitialFileName(targetFileName);
                setToolsInitialTab('image-editor');
                handleNavigate('tools');
              }}
              onNotify={handleNotify}
            />
          )}

          {currentView === 'files-list' && (
            <FilesGalleryView
              user={user}
              onNavigateToFile={handleNavigateToFile}
              onNavigateToUpload={() => handleNavigateToUpload()}
              onOpenImageEditor={() => {
                setToolsInitialTab('image-editor');
                handleNavigate('tools');
              }}
            />
          )}

          {currentView === 'user-page' && (
            <UserPageView
              targetUserIdentifier={targetUserIdentifier || user?.uid || user?.displayName || user?.username || 'WazzimaGiygg'}
              currentUser={user}
              allArticles={articles}
              allPages={pages}
              initialTab={userPageInitialTab}
              onNavigateToArticle={handleSelectArticle}
              onNavigateToPage={handleSelectPage}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToContactAdmin={() => handleNavigate('contact-admin')}
              onNavigateToPromotionRequests={() => handleNavigate('promotion-requests')}
              onNavigateToUnblockRequests={() => handleNavigate('unblock-requests')}
              onNavigateToCheckUser={handleNavigateToCheckUser}
              onNavigateToOffline={() => handleNavigate('offline')}
              onOpenUserChat={handleOpenUserChat}
              onUserProfileUpdated={(updated) => setUser(updated)}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {(currentView === 'admin-dashboard' ||
            currentView === 'admin-users' ||
            currentView === 'admin-council' ||
            currentView === 'admin-data-removal' ||
            currentView === 'unblock-requests' ||
            currentView === 'admin-extensions' ||
            currentView === 'admin-templates') && (
            <UnifiedAdminDashboard
              currentUser={user}
              pages={pages}
              initialTab={
                currentView === 'admin-council'
                  ? 'council'
                  : currentView === 'admin-data-removal'
                  ? 'data-removal'
                  : currentView === 'unblock-requests'
                  ? 'unblock-requests'
                  : currentView === 'admin-extensions'
                  ? 'extensions'
                  : currentView === 'admin-templates'
                  ? 'templates'
                  : 'users'
              }
              onNavigateToUser={handleNavigateToUser}
              onNavigateToCheckUser={handleNavigateToCheckUser}
              onNavigateToPromotionRequests={() => handleNavigate('promotion-requests')}
              onNavigateToArbitration={() => handleNavigate('arbitration')}
              onNavigateToContactAdmin={() => handleNavigate('contact-admin')}
              onNavigateToUCoC={() => handleNavigate('ucoc')}
              onNavigateToFirebaseAdmin={() => handleNavigate('admin-firebase')}
              onNavigateToAcademic={() => handleNavigate('academic')}
              onLoginClick={handleLoginClick}
              onPublishArticle={async (articlePayload, editSummary) => {
                await handleSaveArticle(articlePayload, editSummary, false);
              }}
              onOpenInEditor={(draft) => {
                setSelectedArticleId(null);
                setEditingArticle({
                  id: '',
                  pageUid: draft.pageUid,
                  titulo: draft.titulo,
                  descricao: draft.descricao,
                  resumo: draft.resumo || '',
                  categoria: draft.categoria || 'Ciência & Academia',
                  idioma: draft.idioma || 'Português',
                  tags: draft.tags || [],
                  dataCriacao: new Date().toISOString(),
                });
                setSelectedPageUid(draft.pageUid);
                setCurrentView('editor');
              }}
              onSelectArticle={handleSelectArticle}
              onOpenApplication={(app) => {
                if (app === 'text') {
                  handleOpenNewEditor();
                  return;
                }
                setToolsInitialTab(
                  app === 'gimp'
                    ? 'gimp-editor'
                    : app === 'midi'
                    ? 'midi-editor'
                    : app === 'video'
                    ? 'video-editor'
                    : app === 'json-image'
                    ? 'image-editor'
                    : 'aplicativos'
                );
                handleNavigate('tools');
              }}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'checkuser' && (
            <CheckUserView
              currentUser={user}
              initialTarget={targetUserIdentifier || 'Usuario_Suspeito'}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToArticle={handleSelectArticle}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'promotion-requests' && (
            <PromotionRequestsView
              currentUser={user}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToAdminCouncil={() => handleNavigate('admin-council')}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'contact-admin' && (
            <ContactAdminView
              currentUser={user}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToEmergencyContact={() => handleNavigate('emergency-contact')}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'emergency-contact' && (
            <EmergencyContactView
              currentUser={user}
              onNavigateToArticle={handleSelectArticle}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToCheckUser={handleNavigateToCheckUser}
              onLoginClick={handleLoginClick}
              onNavigateToContactAdmin={() => handleNavigate('contact-admin')}
              onNavigateToArbCom={() => handleNavigate('arbitration')}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'ucoc' && (
            <UcocView
              currentUser={user}
              articles={articles}
              initialTab={ucocInitialTab}
              initialProtocol={ucocInitialProtocol}
              onNavigateToArticle={handleSelectArticle}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToContactAdmin={() => handleNavigate('contact-admin')}
              onNavigateToEmergencyContact={() => handleNavigate('emergency-contact')}
              onNavigateToArbitration={() => handleNavigate('arbitration')}
              onLoginClick={handleLoginClick}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'arbitration' && (
            <ArbitrationCommitteeView
              user={user}
              onNavigateToUser={handleNavigateToUser}
              onNavigateToArticle={handleSelectArticle}
              onLoginClick={() => setShowLgpdModal(true)}
            />
          )}

          {currentView === 'admin-firebase' && (
            <FirebaseAdminDashboard
              currentUser={user}
              pages={pages}
              articles={articles}
              onNavigateToPage={handleSelectPage}
              onNavigateToArticle={handleSelectArticle}
              onNavigateToUpdates={() => handleNavigate('site-updates')}
              onBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'vpn-checker' && (
            <VpnSecurityChecker
              currentUser={user}
              onBack={() => handleNavigate('hub')}
              onOpenLoginModal={() => setShowLoginModal(true)}
            />
          )}

          {currentView === 'editor' && (
            <WikitextEditor
              initialArticle={editingArticle}
              defaultPageUid={selectedPageUid || undefined}
              pages={pages}
              user={user}
              onSave={handleSaveArticle}
              onCancel={() => {
                setEditorHasUnsavedChanges(false);
                handleNavigate(selectedArticleId ? 'article' : 'hub');
              }}
              onOpenLoginModal={handleLoginClick}
              onOpenPremiumModal={handleOpenPremiumModal}
              onOpenNotebookModal={handleOpenNotebookModal}
              onOpenImageEditor={() => {
                setImageEditorInitialFileName(null);
                setToolsInitialTab('image-editor');
                handleNavigate('tools');
              }}
              onOpenLibreOffice={(app = 'home') => {
                setLibreOfficeInitialApp(app);
                setToolsInitialTab('libreoffice');
                handleNavigate('tools');
              }}
              onDirtyChange={(isDirty, isNew) => {
                setEditorHasUnsavedChanges(isDirty);
                setEditorIsNewArticle(isNew);
              }}
            />
          )}

          {currentView === 'security' && (
            <SecurityView
              user={user}
              pages={pages}
              articles={articles}
              onNavigateToArticle={handleSelectArticle}
              onOpenEditor={() => handleOpenNewEditor()}
            />
          )}

          {currentView === 'donation' && (
            <DonationView
              user={user}
              pages={pages}
              articles={articles}
              onNavigateToArticle={handleSelectArticle}
              onOpenEditor={() => handleOpenNewEditor()}
            />
          )}

          {currentView === 'privacy' && (
            <PrivacyPolicyView
              user={user}
              pages={pages}
              articles={articles}
              onNavigateToArticle={handleSelectArticle}
              onOpenEditor={() => handleOpenNewEditor()}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'terms' && (
            <TermsOfUseView
              user={user}
              pages={pages}
              articles={articles}
              onNavigateToArticle={handleSelectArticle}
              onOpenEditor={() => handleOpenNewEditor()}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'editing-ethics' && (
            <EditingEthicsView
              user={user}
              onNavigate={handleNavigate}
              onOpenEditor={() => handleOpenNewEditor()}
              initialTab={editingEthicsInitialTab}
            />
          )}

          {currentView === 'ai-ethics' && (
            <AIEthicsView
              user={user}
              onNavigate={handleNavigate}
              onOpenEditor={() => handleOpenNewEditor()}
            />
          )}

          {currentView === 'firebase-ethics' && (
            <FirebaseGovernanceEthicsView
              user={user}
              onNavigate={handleNavigate}
              initialTab={firebaseEthicsInitialTab}
            />
          )}

          {currentView === 'real-names-lgpd' && (
            <RealNamesLgpdEthicsView
              user={user}
              onNavigate={handleNavigate}
              initialTab={realNamesLgpdInitialTab}
            />
          )}

          {currentView === 'other-rules' && (
            <OtherRulesView
              currentUser={user}
              onNavigate={handleNavigate}
              onNotify={handleNotify}
            />
          )}

          {currentView === 'beta' && (
            <BetaModeView
              user={user}
              pages={pages}
              articles={articles}
              onNavigateToArticle={handleSelectArticle}
              onOpenEditor={() => handleOpenNewEditor()}
            />
          )}

          {currentView === 'offline' && (
            <OfflineModeView
              user={user}
              pages={pages}
              articles={articles}
              onNavigateToArticle={handleSelectArticle}
              onOpenEditor={() => handleOpenNewEditor()}
              onOpenSmartTVModal={() => setShowSmartTVModal(true)}
              onNavigate={(v) => handleNavigate(v)}
            />
          )}

          {currentView === 'site-updates' && (
            <SiteUpdatesView
              currentUser={user}
              onNavigateHome={() => handleNavigate('hub')}
              onSelectSpecialPage={(p) => handleNavigate(p as any)}
            />
          )}

          {currentView === 'appearance' && (
            <AppearanceSettingsView
              currentTheme={theme}
              onSetTheme={handleSetTheme}
              deviceMode={effectiveDeviceMode}
              onToggleDeviceMode={handleToggleDeviceMode}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'search' && (
            <AdvancedSearchView
              articles={allEncyclopediaArticles}
              pages={pages}
              user={user}
              initialQuery={searchQuery}
              theme={theme}
              onSearchQueryChange={(q) => setSearchQuery(q)}
              onSelectArticle={handleSelectArticle}
              onSelectPage={handleSelectPage}
              onOpenNewEditor={() => handleOpenNewEditor()}
              onNavigateHome={() => handleNavigate('hub')}
              onNavigateTo404={(q) => handleShowNotFound(q, 'generic')}
              onSetTheme={handleSetTheme}
              onNavigateToUser={handleNavigateToUser}
              onNavigate={handleNavigate}
              onOpenIdentifierLookup={(q) => {
                setIdentifierLookupInitialQuery(q || '');
                setToolsInitialTab('identifier-lookup');
                handleNavigate('tools');
              }}
            />
          )}

          {currentView === 'not-found' && (
            <NotFoundView
              query={notFoundQuery}
              notFoundType={notFoundType}
              articles={allEncyclopediaArticles}
              pages={pages}
              theme={theme}
              onSearch={(newQuery) => {
                setSearchQuery(newQuery);
                const norm = newQuery.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
                const found = allEncyclopediaArticles.some((a) => {
                  const t = (a.titulo || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                  const d = (a.descricao || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                  return t.includes(norm) || d.includes(norm);
                });
                if (found) {
                  setCurrentView('search');
                } else {
                  handleShowNotFound(newQuery, 'generic');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenEditor={(title) => {
                setEditingArticle({
                  id: '',
                  pageUid: pages[0]?.uid || 'wikiworldweb_info',
                  titulo: title || 'Novo Artigo',
                  descricao: `= ${title || 'Novo Artigo'} =\nEste artigo ainda não foi escrito na enciclopédia livre WikiWorldWeb. Seja o primeiro a contribuir com seu conhecimento!`,
                  categoria: 'Geral',
                  idioma: 'Português',
                  dataCriacao: new Date().toISOString(),
                });
                setCurrentView('editor');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateHome={() => handleNavigate('hub')}
              onRandomPage={handleRandomPage}
              onSelectArticle={handleSelectArticle}
              onSelectPage={handleSelectPage}
              onNavigateSpecialPages={() => handleNavigate('special-pages')}
            />
          )}

          {currentView === 'comparison' && (
            <WikiCompetitorComparisonView
              onNavigate={handleNavigate}
              onOpenEditor={() => handleOpenNewEditor()}
              onOpenGeminiChatbot={() => setShowGeminiChatbot(true)}
              onOpenGeminiNotebook={handleOpenNotebookModal}
            />
          )}

          {currentView === 'about-wikiworldweb' && (
            <AboutWikiWorldWebView
              onNavigate={(view, initialTab) => {
                if (view === 'firebase-ethics' && initialTab) {
                  setFirebaseEthicsInitialTab(initialTab as any);
                } else if (view === 'real-names-lgpd' && initialTab) {
                  setRealNamesLgpdInitialTab(initialTab as any);
                } else if (view === 'editing-ethics' && initialTab) {
                  setEditingEthicsInitialTab(initialTab as any);
                } else if (view === 'about-wikiworldweb' && initialTab) {
                  setAboutWikiWorldWebInitialTab(initialTab as any);
                }
                handleNavigate(view);
              }}
              onOpenEditor={() => handleOpenNewEditor()}
              initialTab={aboutWikiWorldWebInitialTab}
            />
          )}

          {currentView === 'wazzimagiygg' && (
            <WazzimaGiyggProfileView
              onNavigate={handleNavigate}
              onOpenEditor={() => handleOpenNewEditor()}
              onSelectArticle={handleSelectArticle}
            />
          )}

          {currentView === 'tools' && (
            <ToolsView
              theme={theme}
              initialTab={toolsInitialTab}
              initialImageEditorFileName={imageEditorInitialFileName}
              initialLibreOfficeApp={libreOfficeInitialApp}
              initialIdentifierQuery={identifierLookupInitialQuery}
              currentUser={user}
              articles={allEncyclopediaArticles}
              pages={pages}
              onSelectArticle={handleSelectArticle}
              onOpenBotAudit={() => handleNavigate('bot-audit')}
              onNavigateHome={() => handleNavigate('hub')}
              onNavigateToExtensions={() => handleNavigate('admin-extensions')}
              onNavigateToFile={handleNavigateToFile}
              onNotify={handleNotify}
              onOpenNotebook={handleOpenNotebookModal}
              onOpenPremiumModal={handleOpenPremiumModal}
              onOpenEditor={(contentOrTitle) => {
                if (contentOrTitle) {
                  const isWikitext =
                    contentOrTitle.startsWith('=') ||
                    contentOrTitle.startsWith('{|') ||
                    contentOrTitle.startsWith('<math') ||
                    contentOrTitle.startsWith('[[') ||
                    contentOrTitle.includes('\n');
                  const title = isWikitext
                    ? toolsInitialTab === 'libreoffice'
                      ? 'Novo Artigo da Suíte Office'
                      : 'Novo Artigo Gemini'
                    : contentOrTitle;
                  const content = isWikitext
                    ? contentOrTitle
                    : `= ${contentOrTitle} =\nArtigo criado através do painel de ferramentas da WikiWorldWeb.`;

                  setEditingArticle({
                    id: '',
                    pageUid: pages[0]?.uid || 'wikiworldweb_info',
                    titulo: title,
                    descricao: content,
                    categoria: 'Geral',
                    idioma: 'Português',
                    dataCriacao: new Date().toISOString(),
                  });
                  setCurrentView('editor');
                } else {
                  handleOpenNewEditor();
                }
              }}
            />
          )}

          {currentView === 'library' && (
            <LibraryCatalogView
              currentUser={user}
              onNavigateToArticle={(title) => {
                const found = articles.find(
                  (a) => a.titulo.toLowerCase().trim() === title.toLowerCase().trim()
                );
                if (found) {
                  handleSelectArticle(found.id);
                } else {
                  setEditingArticle({
                    id: '',
                    pageUid: pages[0]?.uid || 'wikiworldweb_info',
                    titulo: title,
                    descricao: `= ${title} =\nArtigo associado ao acervo bibliográfico da WikiWorldWeb.`,
                    categoria: 'Livros e Periódicos',
                    idioma: 'Português',
                    dataCriacao: new Date().toISOString(),
                  });
                  setCurrentView('editor');
                }
              }}
              onNavigateBack={() => handleNavigate('hub')}
            />
          )}

          {currentView === 'academic' && (
            <AcademicCatalogView
              currentUser={user}
              onNavigateToArticle={(title) => {
                const found = articles.find(
                  (a) => a.titulo.toLowerCase().trim() === title.toLowerCase().trim()
                );
                if (found) {
                  handleSelectArticle(found.id);
                } else {
                  setEditingArticle({
                    id: '',
                    pageUid: pages[0]?.uid || 'wikiworldweb_info',
                    titulo: title,
                    descricao: `= ${title} =\nArtigo associado à produção científica do Wiki Universitário.`,
                    categoria: 'Wiki Universitário',
                    idioma: 'Português',
                    dataCriacao: new Date().toISOString(),
                  });
                  setCurrentView('editor');
                }
              }}
              onNavigateBack={() => handleNavigate('hub')}
              onNavigateToAntiplagio={() => handleNavigate('antiplagio')}
              onNavigateToWz507Importer={() => handleNavigate('wz507-importer')}
            />
          )}

          {currentView === 'news' && (
            <JornalNewsView
              onNavigateBack={() => handleNavigate('hub')}
              onNavigateToArticle={(title) => {
                const found = articles.find(
                  (a) => a.titulo.toLowerCase().trim() === title.toLowerCase().trim()
                );
                if (found) {
                  handleSelectArticle(found.id);
                } else {
                  setEditingArticle({
                    id: '',
                    pageUid: pages[0]?.uid || 'wikiworldweb_info',
                    titulo: title,
                    descricao: `= ${title} =\nArtigo relacionado à cobertura noticiosa do Jornal WazzimaGiygg.\n\n== Referências ==\n* [https://jornal.wazzimagiygg.com/ Jornal WazzimaGiygg - Portal Oficial]`,
                    categoria: 'Notícias & Jornalismo',
                    idioma: 'Português',
                    dataCriacao: new Date().toISOString(),
                  });
                  setCurrentView('editor');
                }
              }}
            />
          )}

          {currentView === 'antiplagio' && (
            <React.Suspense
              fallback={
                <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-500 font-mono">
                    Carregando analisador antiplágio & ABNT (4.1.1.222.6 Code-Splitting)...
                  </p>
                </div>
              }
            >
              <AntiplagiarismTccView
                theme={theme}
                currentUser={user}
                onNavigateHome={() => handleNavigate('hub')}
                onNavigateToAcademic={() => handleNavigate('academic')}
                onNavigateToTools={() => handleNavigate('tools')}
                onOpenEditor={() => handleOpenNewEditor()}
              />
            </React.Suspense>
          )}

          {currentView === 'wz507-importer' && (
            <React.Suspense
              fallback={
                <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
                  <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-500 font-mono">
                    Carregando Biblioteca Científica & Importador WZ5.07...
                  </p>
                </div>
              }
            >
              <Wz507ArticleImporterView
                currentUser={user}
                pages={pages}
                onNavigateBack={() => handleNavigate('hub')}
                onNavigateToAcademic={() => handleNavigate('academic')}
                onLoginClick={handleLoginClick}
                onPublishArticle={async (articlePayload, editSummary) => {
                  await handleSaveArticle(articlePayload, editSummary, false);
                }}
                onOpenInEditor={(draft) => {
                  setSelectedArticleId(null);
                  setEditingArticle({
                    id: '',
                    pageUid: draft.pageUid,
                    titulo: draft.titulo,
                    descricao: draft.descricao,
                    resumo: draft.resumo || '',
                    categoria: draft.categoria || 'Ciência & Academia',
                    idioma: draft.idioma || 'Português',
                    tags: draft.tags || [],
                    dataCriacao: new Date().toISOString(),
                  });
                  setSelectedPageUid(draft.pageUid);
                  setCurrentView('editor');
                }}
                onSelectArticle={handleSelectArticle}
              />
            </React.Suspense>
          )}

          {currentView === 'bot-audit' && (
            <React.Suspense
              fallback={
                <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
                  <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-500 font-mono">
                    Carregando Auditoria Manual de Bots & Pré-definições...
                  </p>
                </div>
              }
            >
              <BotIrregularitiesAuditView
                articles={allEncyclopediaArticles}
                pages={pages}
                currentUser={user}
                onArticlesUpdated={async () => {
                  const updatedArticles = await StorageService.getArticles();
                  const updatedPages = await StorageService.getPages();
                  setArticles(Array.isArray(updatedArticles) ? updatedArticles : []);
                  setPages(Array.isArray(updatedPages) ? updatedPages : []);
                }}
                onSelectArticle={handleSelectArticle}
                onOpenEditor={(articleToEdit) => {
                  setSelectedArticleId(articleToEdit.id);
                  setEditingArticle(articleToEdit);
                  setSelectedPageUid(articleToEdit.pageUid);
                  setCurrentView('editor');
                }}
                onNavigateToBotDashboard={() => {
                  setToolsInitialTab('bot-agent');
                  handleNavigate('tools');
                }}
                onNavigateBack={() => handleNavigate('hub')}
                onLoginClick={handleLoginClick}
              />
            </React.Suspense>
          )}

          {currentView === 'authorized-access' && (
            <React.Suspense
              fallback={
                <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-500 font-mono">
                    Carregando Link de Acesso Autorizado...
                  </p>
                </div>
              }
            >
              <AuthorizedAccessView
                currentUser={user}
                articles={allEncyclopediaArticles}
                pages={pages}
                onNavigateByUid={(uid) => handleNavigateByUid(uid, 'push')}
                onNavigateBack={() => handleNavigate('hub')}
                onLoginClick={handleLoginClick}
              />
            </React.Suspense>
          )}

          {currentView === 'mydata' && (
            <div className="max-w-xl mx-auto">
              <button
                onClick={() => setShowMyDataModal(true)}
                className="w-full py-4 rounded-3xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md"
              >
                Abrir Painel do Titular de Dados
              </button>
            </div>
          )}
          </React.Suspense>
        </main>
      </div>

      {/* 3. Global Footer */}
      <Footer
        onNavigate={handleNavigate}
        theme={theme}
        deviceMode={effectiveDeviceMode}
        onToggleDeviceMode={handleToggleDeviceMode}
        onSetTheme={handleSetTheme}
        onRebootWin7={() => setShowWin7Boot(true)}
        onRebootWin10={() => setShowWin10Boot(true)}
        onRebootWinXP={() => setShowWinXPBoot(true)}
        onRebootWin95={() => setShowWin95Boot(true)}
        onOpenLanguagesModal={() => setShowLanguageModal(true)}
        onOpenChromeRecommendation={() => setShowChromeRecommendationModal(true)}
        onOpenBackgroundLog={() => setShowBackgroundLogModal(true)}
      />

      {/* 4. Mobile Bottom Navigation Bar (Fixed at bottom for smartphones) */}
      <MobileBottomNav
        currentView={currentView}
        unreadNotificationsCount={notifications.filter((n) => !n.read).length}
        unreadCount={notifications.filter((n) => !n.read).length}
        onNavigate={handleNavigate}
        onRandomPage={handleRandomPage}
        onOpenNewArticle={() => handleOpenNewEditor()}
        onOpenDrawer={() => setIsMobileDrawerOpen(true)}
        onOpenMenuDrawer={() => setIsMobileDrawerOpen(true)}
        onOpenSearch={() => setIsMobileSearchOpen(true)}
      />

      {/* 5. Mobile Search Fullscreen Modal */}
      <MobileSearchModal
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
        articles={articles}
        pages={pages}
        onSelectArticle={(id) => handleSelectArticle(id)}
        onSelectPage={(uid) => handleSelectPage(uid)}
        onSearchQuerySubmit={(q) => {
          setSearchQuery(q);
          setCurrentView('search');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdvancedSearch={(q) => {
          if (q) setSearchQuery(q);
          setCurrentView('search');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* 6. Mobile Side Drawer Navigation Menu */}
      <MobileDrawerMenu
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        currentView={currentView}
        user={user}
        isDark={isDark}
        theme={theme}
        deviceMode={effectiveDeviceMode}
        totalPages={pages.length}
        totalArticles={articles.length}
        onNavigate={handleNavigate}
        onToggleTheme={handleToggleTheme}
        onSetTheme={handleSetTheme}
        onToggleDeviceMode={handleToggleDeviceMode}
        onLoginClick={handleLoginClick}
        onLogoutClick={handleLogout}
        onCreatePageClick={() => {
          setIsMobileDrawerOpen(false);
          setShowCreatePageModal(true);
        }}
        onOpenLanguagesModal={() => {
          setIsMobileDrawerOpen(false);
          setShowLanguageModal(true);
        }}
        onOpenSmartTVModal={() => {
          setIsMobileDrawerOpen(false);
          setShowSmartTVModal(true);
        }}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        previousUid={previousUid}
        nextUid={nextUid}
        currentUid={currentCanonicalUid}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
      />

      {/* 7. Modals & Overlays */}
      {/* Banned User Alert Overlay */}
      {user?.isBanned && (
        <BannedOverlay
          reason={user.banReason}
          currentUser={user}
          onLogout={handleLogout}
        />
      )}

      {/* Lazy Modals and Boot Screens */}
      <React.Suspense fallback={null}>
      <BrowserCompatibilityChecker />
      {/* First-visit LGPD Term Modal & Age Verification Gate */}
      <LgpdConsentModal
        isOpen={showLgpdModal}
        isAlreadyAccepted={StorageService.isLgpdTermsAccepted()}
        onClose={() => {
          if (StorageService.isLgpdTermsAccepted()) {
            setShowLgpdModal(false);
          }
        }}
        onAccept={handleAcceptLgpd}
        onDecline={handleDeclineLgpd}
      />

      {/* Language Selection Modal */}
      <LanguageModal
        isOpen={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
      />

      {/* Create Topic Collection Modal */}
      <CreatePageModal
        isOpen={showCreatePageModal}
        user={user}
        existingPages={pages}
        initialParentUid={createPageInitialParentUid}
        onClose={() => {
          setShowCreatePageModal(false);
          setCreatePageInitialParentUid(null);
        }}
        onCreate={handleCreatePage}
      />

      {/* Login Modal with reCAPTCHA & Mandatory Google Authenticator 2FA */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          setPendingTwoFactorLogin(null);
        }}
        onLoginSuccess={handleLoginSuccess}
        initialPendingTwoFactor={pendingTwoFactorLogin}
        onCancelTwoFactor={async () => {
          setPendingTwoFactorLogin(null);
          setUser(null);
        }}
        onOpenVpnChecker={() => {
          setShowLoginModal(false);
          setPendingTwoFactorLogin(null);
          handleNavigate('vpn-checker');
        }}
      />

      {/* Modal Global de Alterações Não Salvas no Editor */}
      <UnsavedChangesModal
        isOpen={showExitEditorConfirmModal}
        isNewArticle={editorIsNewArticle}
        articleTitle={editingArticle?.titulo}
        onStay={handleStayInEditorFromApp}
        onDiscardAndLeave={handleConfirmDiscardFromApp}
      />

      {/* Aviso de recomendação e preferência pelo Google Chrome na primeira entrada */}
      <ChromeRecommendationModal
        isOpen={showChromeRecommendationModal}
        onClose={() => setShowChromeRecommendationModal(false)}
        onOpenChromeAppGuide={() => {
          setShowChromeRecommendationModal(false);
          handleNavigate('tools');
        }}
      />

      {/* 4.1.1.Y5.4: Popup Notícia de Primeiro Acesso com HTML customizado pelo Burocrata */}
      <FirstVisitNewsPopupModal
        currentUser={user}
        onNavigateToExtensions={() => handleNavigate('admin-extensions')}
      />

      {/* My Data Portability Modal */}
      <MyDataModal
        isOpen={showMyDataModal || currentView === 'mydata'}
        user={user}
        consent={cookieConsent}
        onClose={() => {
          setShowMyDataModal(false);
          if (currentView === 'mydata') setCurrentView('hub');
        }}
        onRevokeConsent={handleRevokeConsent}
        onRequestDeletion={handleRequestDeletion}
        onRefreshNotifications={() => setNotifications(StorageService.getNotifications())}
      />

      {/* Background Runtime Log Modal (WAL.1E.C.1304.7EA & WAL.1E.C.130416.7EA) */}
      {showBackgroundLogModal && (
        <React.Suspense fallback={null}>
          <BackgroundLogModal
            isOpen={showBackgroundLogModal}
            onClose={() => setShowBackgroundLogModal(false)}
          />
        </React.Suspense>
      )}

      {/* Cookie Consent Banner */}
      {!cookieConsent && (
        <CookieBanner
          onAcceptAll={handleAcceptAllCookies}
          onRejectAll={handleRejectCookies}
          onSaveCustom={handleSaveCustomCookies}
        />
      )}

      {/* Smart TV Modal & Guide */}
      <SmartTVInstallModal
        isOpen={showSmartTVModal}
        onClose={() => setShowSmartTVModal(false)}
        onLaunchTVMode={() => {
          handleToggleDeviceMode('tv');
          handleNavigate('smart-tv');
        }}
      />

      {/* Smart TV 10-Foot Standalone Screen */}
      {currentView === 'smart-tv' && (
        <SmartTVView
          articles={articles}
          pages={pages}
          currentUser={user}
          onExitTVMode={() => {
            handleToggleDeviceMode('auto');
            handleNavigate('hub');
          }}
          onSelectArticleInDesktop={(artId) => {
            handleToggleDeviceMode('desktop');
            handleSelectArticle(artId);
          }}
        />
      )}

      {/* Network & PWA Offline Indicator */}
      <OfflineIndicator />

      {/* Floating Assistant Launcher: Windows 95 Clippy Bot vs Standard Gemini Trigger */}
      {currentView !== 'smart-tv' &&
        ExtensionManager.getInstance().getHooks().applyFilters<boolean>('mainpage:show_gemini_floating_button', true) &&
        ExtensionManager.getInstance().getHooks().applyFilters<boolean>('gemini:show_floating_button', true) && (
        theme === 'win95' ? (
          <Windows95Bot
            onRandomArticle={handleRandomPage}
            onOpenSearch={() => {
              setCurrentView('search');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenGeminiFull={() => setShowGeminiChatbot(true)}
            currentArticleTitle={articles.find((a) => a.id === selectedArticleId)?.titulo}
          />
        ) : (
          <button
            id="wikiworldweb-gemini-floating-trigger"
            type="button"
            onClick={() => setShowGeminiChatbot(true)}
            className="fixed bottom-16 sm:bottom-6 right-4 sm:right-6 z-40 px-3.5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 text-xs font-bold border border-white/20 select-none cursor-pointer"
            title="Abrir Chatbot Gemini (Google AI Studio) - Auxílio em Artigos e Coleções"
          >
            <Sparkles size={16} className="text-amber-300 animate-pulse" />
            <span className="hidden sm:inline">Assistente Gemini</span>
          </button>
        )
      )}

      {/* Global Gemini Chatbot Drawer */}
      <GeminiChatbotDrawer
        isOpen={showGeminiChatbot}
        onClose={() => setShowGeminiChatbot(false)}
        contextMode="general"
        currentUser={user}
        onOpenLoginModal={handleLoginClick}
        onOpenPremiumModal={handleOpenPremiumModal}
        onOpenNotebook={handleOpenNotebookModal}
        onOpenAIEthics={() => {
          setShowGeminiChatbot(false);
          handleNavigate('ai-ethics');
        }}
        onApplyToCollection={(col) => {
          setShowGeminiChatbot(false);
          setShowCreatePageModal(true);
        }}
        onApplyToArticle={(wikitext, mode) => {
          setShowGeminiChatbot(false);
          StorageService.saveDraft({
            title: 'Novo Artigo Gemini',
            content: wikitext,
            pageUid: 'geral',
          });
          handleOpenNewEditor('geral');
          handleNotify('Conteúdo do Gemini carregado no editor!', 'success');
        }}
      />

      {/* Gemini Premium Upsell Modal */}
      <GeminiPremiumModal
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        user={user}
        quotaTypeTriggered={premiumQuotaType}
        onUserUpdated={(updatedUser) => {
          setUser(updatedUser);
          handleNotify('Plano Gemini Premium ativado com sucesso! Aproveite recursos ilimitados.', 'success');
        }}
      />

      {/* Gemini Notebook Modal & Article Synthesis Generator */}
      {showNotebookModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-y-auto">
            <GeminiNotebook
              user={user}
              currentUser={user}
              pages={pages}
              articles={articles}
              existingArticles={articles}
              onOpenArticle={handleSelectArticle}
              onInsertArticle={handleInsertFromNotebook}
              onOpenPremiumModal={handleOpenPremiumModal}
              onOpenAIEthics={() => {
                setShowNotebookModal(false);
                handleNavigate('ai-ethics');
              }}
              onClose={() => setShowNotebookModal(false)}
            />
          </div>
        </div>
      )}

      {/* Chat em Tempo Real com Outros Usuários Registrados (3.09.a) */}
      <UserChatModal
        isOpen={showUserChatModal}
        onClose={() => {
          setShowUserChatModal(false);
          setUserChatInitialTarget(null);
        }}
        currentUser={user}
        initialTargetUser={userChatInitialTarget}
        onNavigateToUser={handleNavigateToUser}
        onOpenExtensionsManager={() => {
          setShowUserChatModal(false);
          handleNavigate('admin-extensions');
        }}
        onLoginClick={() => setShowLoginModal(true)}
      />

      {/* Botão Flutuante de Atalho Rápido para o Chat */}
      <UserChatFloatingButton
        currentUser={user}
        onOpenChat={() => handleOpenUserChat(null)}
      />

      {/* Central de Ajuda Geral & Manual do Usuário (3.05.7.b, 3.05.3.ad, 3.05.8.a) */}
      <WikiGeneralHelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        currentUser={user}
        onNavigateToView={(view) => {
          setShowHelpModal(false);
          handleNavigate(view as ViewMode);
        }}
        onOpenExtensionsManager={() => {
          setShowHelpModal(false);
          handleNavigate('admin-extensions');
        }}
      />

      {/* Checklist Diário & Pontos Mensais (3.05.3.af, 3.05.8.b, 3.05.3.c) */}
      <DailyChecklistModal
        isOpen={showChecklistModal}
        onClose={() => setShowChecklistModal(false)}
        currentUser={user}
        onOpenLoginModal={() => setShowLoginModal(true)}
        onNavigateToEditor={() => {
          setEditingArticle(null);
          setCurrentView('editor');
        }}
        onNavigateToExplore={() => handleNavigate('hub')}
      />

      {/* Toast Informativo de Teclas Bloqueadas e Atalhos (3.05.7.a, 3.05.8.b) */}
      {keyNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-2xl border text-xs font-semibold flex items-center gap-2.5 backdrop-blur-md animate-in slide-in-from-bottom-3 duration-200 select-none max-w-[90vw] sm:max-w-lg bg-slate-900/95 text-white border-slate-700"
        >
          {keyNotice.type === 'warning' ? (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
          ) : keyNotice.type === 'info' ? (
            <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          )}
          <span className="flex-1 leading-snug">{keyNotice.message}</span>
          <button
            type="button"
            onClick={() => setKeyNotice(null)}
            className="p-1 rounded text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 8. Menu Alternativo do Botão Direito (por símbolos) */}
      <CustomContextMenu
        isOpen={contextMenu.isOpen}
        x={contextMenu.x}
        y={contextMenu.y}
        onClose={() => setContextMenu((prev) => ({ ...prev, isOpen: false }))}
        onRefresh={handleContextMenuRefresh}
        onHome={handleContextMenuHome}
        onTools={handleContextMenuTools}
      />

      {/* 9. Animação de Inicialização Clássica Windows 3.1, Windows 95 e Windows XP (Boot Loader) */}
      {showWin31Boot && (
        <Windows31BootScreen
          onComplete={() => setShowWin31Boot(false)}
        />
      )}

      {showWin95Boot && (
        <Windows95BootScreen
          onComplete={() => setShowWin95Boot(false)}
        />
      )}

      {showWinXPBoot && (
        <WindowsXPBootScreen
          onComplete={() => setShowWinXPBoot(false)}
        />
      )}

      {/* Windows 7 Aero Boot Screen */}
      {showWin7Boot && (
        <Windows7BootScreen
          onComplete={() => setShowWin7Boot(false)}
        />
      )}

      {/* Windows 10 Fluent Boot Screen */}
      {showWin10Boot && (
        <Windows10BootScreen
          onComplete={() => setShowWin10Boot(false)}
        />
      )}
      </React.Suspense>
    </div>
    </WikiSecurityGatekeeper>
  );
};

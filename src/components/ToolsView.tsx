import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Calculator,
  Clock,
  Keyboard,
  Globe,
  Sun,
  Moon,
  RotateCcw,
  Copy,
  Check,
  Search,
  Sparkles,
  History,
  CheckCircle2,
  Info,
  ArrowRight,
  Sliders,
  Calendar,
  Volume2,
  Trash2,
  ExternalLink,
  Laptop,
  CheckCircle,
  AlertCircle,
  CloudSun,
  GraduationCap,
  Monitor,
  Puzzle,
  Lock,
  Shield,
  ShieldCheck,
  Wrench,
  Key,
  Bot,
  FileJson,
  FileSpreadsheet,
  FolderOpen,
  Paintbrush,
  Music,
  Film,
} from 'lucide-react';
import { AppTheme, CustomToolConfig, UserProfile, WikiArticle, WikiPage } from '../types';
import { LibreOfficeAppId } from '../types/libreoffice';
import { StorageService } from '../services/storageService';
import { ChromeLogoIcon } from './PWAInstallPrompt';
import { ModuleLoadingFallback } from './ModuleLoadingFallback';

const WeatherTool = React.lazy(() =>
  import('./WeatherTool').then((m) => ({ default: m.WeatherTool }))
);
const GoogleScholarTool = React.lazy(() =>
  import('./GoogleScholarTool').then((m) => ({ default: m.GoogleScholarTool }))
);
const ChromeAppTool = React.lazy(() =>
  import('./ChromeAppTool').then((m) => ({ default: m.ChromeAppTool }))
);
const CalculatorTool = React.lazy(() =>
  import('./CalculatorTool').then((m) => ({ default: m.CalculatorTool }))
);
const WorldClockTool = React.lazy(() =>
  import('./WorldClockTool').then((m) => ({ default: m.WorldClockTool }))
);
const GeminiAssistantTool = React.lazy(() =>
  import('./GeminiAssistantTool').then((m) => ({ default: m.GeminiAssistantTool }))
);
const GeminiApiKeyTool = React.lazy(() =>
  import('./GeminiApiKeyTool').then((m) => ({ default: m.GeminiApiKeyTool }))
);
const BotAgentDashboard = React.lazy(() =>
  import('./BotAgentDashboard').then((m) => ({ default: m.BotAgentDashboard }))
);
const AntiplagiarismTccView = React.lazy(() =>
  import('./AntiplagiarismTccView').then((m) => ({ default: m.AntiplagiarismTccView }))
);
const ImageEditorView = React.lazy(() =>
  import('./ImageEditorView').then((m) => ({ default: m.ImageEditorView }))
);
const LibreOfficeSuiteView = React.lazy(() =>
  import('./libreoffice/LibreOfficeSuiteView').then((m) => ({ default: m.LibreOfficeSuiteView }))
);
const ApplicationsFolderView = React.lazy(() =>
  import('./apps/ApplicationsFolderView').then((m) => ({ default: m.ApplicationsFolderView }))
);
const GimpEditorView = React.lazy(() =>
  import('./gimp/GimpEditorView').then((m) => ({ default: m.GimpEditorView }))
);
const MidiEditorApp = React.lazy(() =>
  import('./apps/MidiEditorApp').then((m) => ({ default: m.MidiEditorApp }))
);
const VideoEditorApp = React.lazy(() =>
  import('./apps/VideoEditorApp').then((m) => ({ default: m.VideoEditorApp }))
);
const IdentifierLookupTool = React.lazy(() =>
  import('./IdentifierLookupTool').then((m) => ({ default: m.IdentifierLookupTool }))
);
const CustomInteractiveToolRunner = React.lazy(() =>
  import('./CustomInteractiveToolRunner').then((m) => ({ default: m.CustomInteractiveToolRunner }))
);
import { ExtensionManager } from '../core/ExtensionManager';

interface ToolsViewProps {
  theme?: AppTheme;
  initialTab?: ToolTab;
  initialImageEditorFileName?: string | null;
  initialLibreOfficeApp?: LibreOfficeAppId;
  initialIdentifierQuery?: string;
  onNavigateHome?: () => void;
  onOpenEditor?: (title?: string) => void;
  onNavigateToExtensions?: () => void;
  onNavigateToFile?: (fileName: string) => void;
  onNotify?: (message: string, type: 'success' | 'warning' | 'info') => void;
  currentUser?: UserProfile | null;
  onOpenNotebook?: () => void;
  onOpenPremiumModal?: (quotaType?: 'chats' | 'images' | 'notebook') => void;
  articles?: WikiArticle[];
  pages?: WikiPage[];
  onSelectArticle?: (id: string) => void;
  onOpenBotAudit?: () => void;
}

export type ToolTab = 'aplicativos' | 'gimp-editor' | 'midi-editor' | 'video-editor' | 'identifier-lookup' | 'weather' | 'scholar' | 'calculator' | 'world-clock' | 'keyboard-checker' | 'chrome-app' | 'gemini-assistant' | 'gemini-api-key' | 'bot-agent' | 'anti-plagio' | 'image-editor' | 'libreoffice' | string;

// ==========================================
// AVISO DE EXTENSÃO DE FERRAMENTA DESATIVADA
// ==========================================
interface DeactivatedToolNoticeProps {
  toolName: string;
  extensionName: string;
  icon: React.ReactNode;
  onNavigateToExtensions?: () => void;
}

const DeactivatedToolNotice: React.FC<DeactivatedToolNoticeProps> = ({
  toolName,
  extensionName,
  icon,
  onNavigateToExtensions,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 rounded-3xl p-8 md:p-12 shadow-sm text-center max-w-2xl mx-auto space-y-5 animate-in fade-in duration-200">
      <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto shadow-inner">
        {icon}
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
          <Lock size={12} />
          <span>Extensão Ferramenta Desativada</span>
        </div>
        <h3 className="text-xl md:text-2xl font-bold font-serif-heading text-slate-900 dark:text-white">
          A ferramenta "{toolName}" está suspensa
        </h3>
        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
          Esta funcionalidade é modular e pertence à extensão oficial{' '}
          <strong className="font-mono text-purple-700 dark:text-purple-300">{extensionName}</strong> (tipo: <em>ferramenta</em>).
          Ela foi desativada por deliberação do Conselho de Burocratas da enciclopédia.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-left text-xs space-y-2 max-w-md mx-auto">
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
          <Shield size={14} className="text-purple-600 dark:text-purple-400" />
          <span>Regra de Segurança e Governança</span>
        </div>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[11px]">
          Apenas usuários com a prerrogativa de <strong>Burocrata</strong> possuem autorização para ativar, desativar, instalar ou remover extensões do sistema.
        </p>
      </div>

      {onNavigateToExtensions && (
        <button
          onClick={onNavigateToExtensions}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition active:scale-98"
        >
          <Puzzle size={15} />
          <span>Gerenciar Extensões (Painel de Burocratas)</span>
        </button>
      )}
    </div>
  );
};

// ==========================================
// VERIFICADOR DE TIPO DE TECLADO & TESTER
// ==========================================

interface KeyInfo {
  key: string;
  code: string;
  keyCode: number;
  location: number;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
  timestamp: string;
}

const KeyboardCheckerTab: React.FC<{ theme?: AppTheme }> = () => {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [testedKeys, setTestedKeys] = useState<Set<string>>(new Set());
  const [lastKeyInfo, setLastKeyInfo] = useState<KeyInfo | null>(null);
  const [capsLockActive, setCapsLockActive] = useState<boolean>(false);
  const [testText, setTestText] = useState<string>('');
  const [detectedLayout, setDetectedLayout] = useState<{
    type: 'ABNT2' | 'US-International' | 'ISO' | 'Indeterminado';
    confidence: string;
    details: string;
    hasCedilla: boolean;
    hasAltGr: boolean;
    hasSlashQuestionKey: boolean;
  }>({
    type: 'ABNT2',
    confidence: 'Estimado',
    details: 'Padrão brasileiro ABNT2 com tecla física Ç e AltGr para terceira função.',
    hasCedilla: false,
    hasAltGr: false,
    hasSlashQuestionKey: false,
  });

  // Ouve teclas globais
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });

      setTestedKeys((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });

      // Detecção de Caps Lock
      if (typeof e.getModifierState === 'function') {
        setCapsLockActive(e.getModifierState('CapsLock'));
      }

      // Detecção de layout em tempo de execução
      if (e.code === 'Semicolon' && e.key.toLowerCase() === 'ç') {
        setDetectedLayout((prev) => ({
          ...prev,
          type: 'ABNT2',
          confidence: 'Confirmado (100%)',
          details: 'A tecla física Ç foi pressionada diretamente, confirmando o layout nacional ABNT2.',
          hasCedilla: true,
        }));
      } else if (e.code === 'IntlRo' || (e.code === 'Slash' && e.key === ';')) {
        setDetectedLayout((prev) => ({
          ...prev,
          hasSlashQuestionKey: true,
          type: 'ABNT2',
          confidence: 'Confirmado (ABNT2 Tecla /?)',
          details: 'Detectada a tecla de barra/interrogação dedicada ao lado do Shift direito do padrão ABNT2.',
        }));
      } else if (e.code === 'AltRight' && e.altKey) {
        setDetectedLayout((prev) => ({
          ...prev,
          hasAltGr: true,
          details: `${prev.details} AltGr detectado com sucesso.`,
        }));
      }

      setLastKeyInfo({
        key: e.key,
        code: e.code,
        keyCode: e.keyCode,
        location: e.location,
        altKey: e.altKey,
        ctrlKey: e.ctrlKey,
        shiftKey: e.shiftKey,
        metaKey: e.metaKey,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      });
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleResetTester = () => {
    setPressedKeys(new Set());
    setTestedKeys(new Set());
    setLastKeyInfo(null);
    setTestText('');
  };

  // Representação visual compacta das principais teclas
  const KEYBOARD_ROWS = [
    ['Escape', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'],
    ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal', 'Backspace'],
    ['Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
    ['CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Enter'],
    ['ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'IntlRo', 'ShiftRight'],
    ['ControlLeft', 'MetaLeft', 'AltLeft', 'Space', 'AltRight', 'MetaRight', 'ContextMenu', 'ControlRight'],
  ];

  const getKeyLabel = (code: string) => {
    if (code === 'IntlRo') return '/ ?';
    if (code === 'Semicolon') return 'Ç';
    if (code === 'Backquote') return "' \"";
    if (code === 'Minus') return '- _';
    if (code === 'Equal') return '= +';
    if (code === 'BracketLeft') return '´ `';
    if (code === 'BracketRight') return '[ {';
    if (code === 'Quote') return '~ ^';
    if (code === 'Backslash') return '] }';
    if (code === 'Slash') return '; :';
    if (code.startsWith('Key')) return code.replace('Key', '');
    if (code.startsWith('Digit')) return code.replace('Digit', '');
    return code;
  };

  return (
    <div className="space-y-6">
      {/* Resumo do Diagnóstico de Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold uppercase tracking-wider">Layout Identificado</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{detectedLayout.confidence}</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>{detectedLayout.type === 'ABNT2' ? '🇧🇷 ABNT2 (Brasil)' : '🇺🇸 US-International'}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            {detectedLayout.details}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold uppercase tracking-wider">Teclas Especiais ABNT2</span>
            <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">Diagnóstico</span>
          </div>
          <div className="space-y-1.5 mt-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300">Tecla Ç física (ao lado do L):</span>
              <span className={`font-mono font-bold ${detectedLayout.hasCedilla ? 'text-emerald-500' : 'text-slate-400'}`}>
                {detectedLayout.hasCedilla ? 'Detectada ✓' : 'Aguardando toque'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300">Tecla dedicada / ? (IntlRo):</span>
              <span className={`font-mono font-bold ${detectedLayout.hasSlashQuestionKey ? 'text-emerald-500' : 'text-slate-400'}`}>
                {detectedLayout.hasSlashQuestionKey ? 'Detectada ✓' : 'Aguardando toque'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300">Tecla AltGr (terceira função):</span>
              <span className={`font-mono font-bold ${detectedLayout.hasAltGr ? 'text-emerald-500' : 'text-slate-400'}`}>
                {detectedLayout.hasAltGr ? 'Ativa ✓' : 'Não pressionada'}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold uppercase tracking-wider">Status do Teste</span>
            <button
              onClick={handleResetTester}
              className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 font-semibold"
            >
              <RotateCcw size={12} /> Limpar
            </button>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {testedKeys.size} <span className="text-xs text-slate-500 font-normal">teclas testadas</span>
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs">
            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${capsLockActive ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
              Caps Lock: {capsLockActive ? 'LIGADO' : 'DESLIGADO'}
            </span>
          </div>
        </div>
      </div>

      {/* Mapa Visual do Teclado */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2 overflow-x-auto">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
            <Keyboard size={16} className="text-blue-500" />
            <span>Mapa Tátil de Teclas Pressionadas em Tempo Real</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-blue-500"></span> Pressionada Agora
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-emerald-100 dark:bg-emerald-950 border border-emerald-300"></span> Testada OK
            </span>
          </div>
        </div>

        <div className="min-w-[700px] space-y-1.5 pt-2">
          {KEYBOARD_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-1 justify-center">
              {row.map((code) => {
                const isPressed = pressedKeys.has(code);
                const isTested = testedKeys.has(code);
                const label = getKeyLabel(code);

                return (
                  <div
                    key={code}
                    className={`h-9 px-1.5 min-w-[36px] flex items-center justify-center rounded-lg font-mono text-[11px] font-semibold transition-all select-none border ${
                      isPressed
                        ? 'bg-blue-600 text-white border-blue-700 shadow-md scale-95'
                        : isTested
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80 shadow-2xs'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Caixa de Digitação de Teste Livre & Último Evento */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
            Área de Digitação de Teste Livre (Verifique acentuação e Ç)
          </label>
          <textarea
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            placeholder="Clique aqui e digite qualquer texto para testar acentuação: ação, coração, pontuação, / ?, AltGr..."
            rows={4}
            className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-2">
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Telemetria do Último Evento de Teclado
          </div>
          {lastKeyInfo ? (
            <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block text-[10px]">Tecla (key):</span>
                <strong className="text-slate-900 dark:text-white">{lastKeyInfo.key}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Código Físico (code):</span>
                <strong className="text-blue-600 dark:text-blue-400">{lastKeyInfo.code}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">KeyCode / ASCII:</span>
                <strong className="text-slate-700 dark:text-slate-300">{lastKeyInfo.keyCode}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Horário do Toque:</span>
                <span className="text-slate-500">{lastKeyInfo.timestamp}</span>
              </div>
            </div>
          ) : (
            <div className="h-28 flex items-center justify-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
              Pressione qualquer tecla para inspecionar os parâmetros técnicos.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// COMPONENTE PRINCIPAL TOOLSVIEW
// ==========================================

export const ToolsView: React.FC<ToolsViewProps> = ({
  theme,
  initialTab = 'weather',
  initialImageEditorFileName,
  initialIdentifierQuery,
  onNavigateHome,
  onOpenEditor,
  onNavigateToExtensions,
  onNavigateToFile,
  onNotify,
  currentUser,
  onOpenNotebook,
  onOpenPremiumModal,
  articles,
  pages,
  onSelectArticle,
  onOpenBotAudit,
  initialLibreOfficeApp = 'home',
}) => {
  const [activeTab, setActiveTab] = useState<ToolTab>(initialTab);
  const [selectedLibreOfficeApp, setSelectedLibreOfficeApp] = useState<LibreOfficeAppId>(initialLibreOfficeApp || 'home');

  // Monitoramento dinâmico em tempo real das extensões de ferramentas
  const extensionManager = ExtensionManager.getInstance();

  const [isCalculatorActive, setIsCalculatorActive] = useState<boolean>(() =>
    extensionManager.isExtensionLoaded('CalculatorToolExtension')
  );
  const [isWorldClockActive, setIsWorldClockActive] = useState<boolean>(() =>
    extensionManager.isExtensionLoaded('WorldClockToolExtension')
  );
  const [isWeatherActive, setIsWeatherActive] = useState<boolean>(() =>
    extensionManager.isExtensionLoaded('WeatherForecastToolExtension')
  );
  const [isGeminiAssistantActive, setIsGeminiAssistantActive] = useState<boolean>(() =>
    extensionManager.isExtensionLoaded('GeminiAssistantToolExtension')
  );
  const [isGeminiApiKeyActive, setIsGeminiApiKeyActive] = useState<boolean>(() =>
    extensionManager.isExtensionLoaded('GeminiApiKeyExtension')
  );
  const [isBotAgentActive, setIsBotAgentActive] = useState<boolean>(() =>
    extensionManager.isBotAgentEnabled()
  );
  const [isPlagiarismActive, setIsPlagiarismActive] = useState<boolean>(() =>
    extensionManager.isPlagiarismCheckerEnabled()
  );

  const [loadedArticles, setLoadedArticles] = useState<WikiArticle[]>(articles || []);
  const [loadedPages, setLoadedPages] = useState<WikiPage[]>(pages || []);

  useEffect(() => {
    if (articles && articles.length > 0) {
      setLoadedArticles(articles);
    } else {
      StorageService.getArticles().then((res) => {
        if (Array.isArray(res)) setLoadedArticles(res);
      }).catch(() => {});
    }
  }, [articles]);

  useEffect(() => {
    if (pages && pages.length > 0) {
      setLoadedPages(pages);
    } else {
      StorageService.getPages().then((res) => {
        if (Array.isArray(res)) setLoadedPages(res);
      }).catch(() => {});
    }
  }, [pages]);

  const [customTools, setCustomTools] = useState<CustomToolConfig[]>(() =>
    extensionManager.getActiveTools().filter(
      (t) => !['calculator', 'world-clock', 'weather', 'gemini-assistant', 'gemini-api-key', 'bot-agent', 'anti-plagio'].includes(t.toolId)
    )
  );

  useEffect(() => {
    const checkStates = () => {
      setIsCalculatorActive(extensionManager.isExtensionLoaded('CalculatorToolExtension'));
      setIsWorldClockActive(extensionManager.isExtensionLoaded('WorldClockToolExtension'));
      setIsWeatherActive(extensionManager.isExtensionLoaded('WeatherForecastToolExtension'));
      setIsGeminiAssistantActive(extensionManager.isExtensionLoaded('GeminiAssistantToolExtension'));
      setIsGeminiApiKeyActive(extensionManager.isExtensionLoaded('GeminiApiKeyExtension'));
      setIsBotAgentActive(extensionManager.isBotAgentEnabled());
      setIsPlagiarismActive(extensionManager.isPlagiarismCheckerEnabled());
      setCustomTools(
        extensionManager.getActiveTools().filter(
          (t) => !['calculator', 'world-clock', 'weather', 'gemini-assistant', 'gemini-api-key', 'bot-agent', 'anti-plagio'].includes(t.toolId)
        )
      );
    };

    checkStates();
    const unsubscribe = extensionManager.subscribe(checkStates);
    return () => {
      unsubscribe();
    };
  }, [extensionManager]);

  // Sincroniza se a aba inicial mudar externamente por URL router
  useEffect(() => {
    if (initialTab && initialTab !== activeTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (initialLibreOfficeApp) {
      setSelectedLibreOfficeApp(initialLibreOfficeApp);
    }
  }, [initialLibreOfficeApp]);

  return (
    <div
      id="tools-view"
      className={
        activeTab === 'midi-editor' || activeTab === 'gimp-editor' || activeTab === 'video-editor'
          ? 'w-full max-w-none mx-auto px-1 sm:px-2 py-3 space-y-4'
          : 'max-w-6xl mx-auto px-4 py-6 space-y-6'
      }
    >
      {/* Cabeçalho da Página de Ferramentas */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles size={15} />
              <span>WikiWorldWeb Utilities & Academic Tools</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold font-serif-heading text-slate-900 dark:text-white">
              Ferramentas Comuns de Uso
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Utilitários essenciais e rápidos para o dia a dia da enciclopédia: previsão meteorológica completa, calculadora multiuso com histórico, fusos horários mundiais (módulos gerenciados por extensões) e ferramentas acadêmicas nativas.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onNavigateToExtensions && (
              <button
                onClick={onNavigateToExtensions}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition flex items-center gap-1.5 shadow-2xs"
                title="Acessar o gerenciamento de extensões restrito aos burocratas"
              >
                <Puzzle size={14} />
                <span>Extensões</span>
              </button>
            )}

            {onNavigateHome && (
              <button
                onClick={onNavigateHome}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition"
              >
                Voltar ao Início
              </button>
            )}
          </div>
        </div>

        {/* Seletor das Ferramentas com Indicadores de Extensão */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          {/* Aba 1: Previsão do Tempo (Extensão) */}
          <button
            id="tab-btn-weather"
            onClick={() => setActiveTab('weather')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'weather'
                ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'weather'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <CloudSun size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Previsão do Tempo</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    ext
                  </span>
                  <span>{isWeatherActive ? 'Ao Vivo' : 'Desativada'}</span>
                </div>
              </div>
            </div>
            {!isWeatherActive && (
              <span title="Extensão desativada pelo burocrata" className="text-amber-500 shrink-0">
                <Lock size={12} />
              </span>
            )}
          </button>

          {/* Aba 2: Google Acadêmico */}
          <button
            id="tab-btn-scholar"
            onClick={() => setActiveTab('scholar')}
            className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
              activeTab === 'scholar'
                ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div
              className={`p-2 rounded-xl shrink-0 ${
                activeTab === 'scholar'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <GraduationCap size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">Google Acadêmico</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                Pesquisa Científica
              </div>
            </div>
          </button>

          {/* Aba: Busca Externa por ISBN, ISSN, DOI e CID */}
          <button
            id="tab-btn-identifier-lookup"
            onClick={() => setActiveTab('identifier-lookup')}
            className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
              activeTab === 'identifier-lookup'
                ? 'border-teal-500 bg-teal-50/80 dark:bg-teal-950/40 text-teal-950 dark:text-teal-100 ring-2 ring-teal-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div
              className={`p-2 rounded-xl shrink-0 ${
                activeTab === 'identifier-lookup'
                  ? 'bg-teal-600 text-white'
                  : 'bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400'
              }`}
            >
              <Globe size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">ISBN · ISSN · DOI · CID</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                Repositórios externos
              </div>
            </div>
          </button>

          {/* Aba 3: Calculadora (Extensão) */}
          <button
            id="tab-btn-calculator"
            onClick={() => setActiveTab('calculator')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'calculator'
                ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'calculator'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Calculator size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Calculadora</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    ext
                  </span>
                  <span>{isCalculatorActive ? 'Científica' : 'Desativada'}</span>
                </div>
              </div>
            </div>
            {!isCalculatorActive && (
              <span title="Extensão desativada pelo burocrata" className="text-amber-500 shrink-0">
                <Lock size={12} />
              </span>
            )}
          </button>

          {/* Aba 4: Horário Certo Mundial (Extensão) */}
          <button
            id="tab-btn-worldclock"
            onClick={() => setActiveTab('world-clock')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'world-clock'
                ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'world-clock'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Clock size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Horário Mundial</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    ext
                  </span>
                  <span>{isWorldClockActive ? 'Fusos' : 'Desativada'}</span>
                </div>
              </div>
            </div>
            {!isWorldClockActive && (
              <span title="Extensão desativada pelo burocrata" className="text-amber-500 shrink-0">
                <Lock size={12} />
              </span>
            )}
          </button>

          {/* Aba 5: Verificador de Teclado */}
          <button
            id="tab-btn-keyboard"
            onClick={() => setActiveTab('keyboard-checker')}
            className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
              activeTab === 'keyboard-checker'
                ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div
              className={`p-2 rounded-xl shrink-0 ${
                activeTab === 'keyboard-checker'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Keyboard size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">Teclado Físico</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                ABNT2/ANSI e Teste
              </div>
            </div>
          </button>

          {/* Aba 6: App Chrome & Computador */}
          <button
            id="tab-btn-chrome-app"
            onClick={() => setActiveTab('chrome-app')}
            className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
              activeTab === 'chrome-app'
                ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div
              className={`p-2 rounded-xl shrink-0 flex items-center justify-center ${
                activeTab === 'chrome-app'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <ChromeLogoIcon size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate flex items-center gap-1">
                <span>💻 App Chrome & PC</span>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                Web Store & Desktop 🌐
              </div>
            </div>
          </button>

          {/* Aba 7: Assistente IA Gemini Studio (Extensão de Ferramenta) */}
          <button
            id="tab-btn-gemini-assistant"
            onClick={() => setActiveTab('gemini-assistant')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'gemini-assistant'
                ? 'border-purple-500 bg-gradient-to-r from-purple-50/90 to-indigo-50/70 dark:from-purple-950/40 dark:to-indigo-950/30 text-purple-950 dark:text-purple-100 ring-2 ring-purple-400/20 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'gemini-assistant'
                    ? 'bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-xs'
                    : 'bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400'
                }`}
              >
                <Sparkles size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate flex items-center gap-1">
                  <span>Gemini Studio IA</span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    ext
                  </span>
                  <span>{isGeminiAssistantActive ? 'Google AI' : 'Desativada'}</span>
                </div>
              </div>
            </div>
            {!isGeminiAssistantActive && (
              <span title="Extensão desativada pelo burocrata" className="text-amber-500 shrink-0">
                <Lock size={12} />
              </span>
            )}
          </button>

          {/* Aba 8: Variável GEMINI_API_KEY (Extensão Nativa 3.05.3.ag) */}
          <button
            id="tab-btn-gemini-api-key"
            onClick={() => setActiveTab('gemini-api-key')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'gemini-api-key'
                ? 'border-purple-500 bg-gradient-to-r from-purple-50/90 to-blue-50/70 dark:from-purple-950/40 dark:to-blue-950/30 text-purple-950 dark:text-purple-100 ring-2 ring-purple-400/20 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'gemini-api-key'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400'
                }`}
              >
                <Key size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate flex items-center gap-1">
                  <span>GEMINI_API_KEY</span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                    3.05.3.ag
                  </span>
                  <span>{isGeminiApiKeyActive ? 'Ativa' : 'Desativada'}</span>
                </div>
              </div>
            </div>
            {!isGeminiApiKeyActive && (
              <span title="Extensão desativada pelo burocrata" className="text-amber-500 shrink-0">
                <Lock size={12} />
              </span>
            )}
          </button>

          {/* Aba 9: Agente de BOTS & Gerenciador de Robôs (4.1.1.8T.1, 4.1.1.PN.1, 4.1.1.1JE.1) */}
          <button
            id="tab-btn-bot-agent"
            onClick={() => setActiveTab('bot-agent')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'bot-agent'
                ? 'border-emerald-500 bg-gradient-to-r from-emerald-50/90 to-teal-50/70 dark:from-emerald-950/40 dark:to-teal-950/30 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-400/20 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'bot-agent'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                <Bot size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate flex items-center gap-1">
                  <span>Agente de BOTS</span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold">
                    4.1.1.8T
                  </span>
                  <span>{isBotAgentActive ? 'Robôs Ativos' : 'Desativado'}</span>
                </div>
              </div>
            </div>
            {!isBotAgentActive && (
              <span title="Extensão de Bots desativada pelo burocrata" className="text-amber-500 shrink-0">
                <Lock size={12} />
              </span>
            )}
          </button>

          {/* Aba 10: Verificador Antiplágio & Análise de TCC (4.1.1.8P.5 & 4.1.1.RW.5) */}
          <button
            id="tab-btn-anti-plagio"
            onClick={() => setActiveTab('anti-plagio')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'anti-plagio'
                ? 'border-indigo-500 bg-gradient-to-r from-indigo-50/90 to-blue-50/70 dark:from-indigo-950/40 dark:to-blue-950/30 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-400/20 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'anti-plagio'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <ShieldCheck size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate flex items-center gap-1">
                  <span>Antiplágio & TCC</span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                  <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-semibold">
                    4.1.1.RW
                  </span>
                  <span>{isPlagiarismActive ? 'ABNT Ativa' : 'Desativado'}</span>
                </div>
              </div>
            </div>
            {!isPlagiarismActive && (
              <span title="Extensão de Antiplágio desativada pelo burocrata" className="text-amber-500 shrink-0">
                <Lock size={12} />
              </span>
            )}
          </button>

          {/* Aba 11: Editor de Imagens JSON (WAL.15.C.1607.7EA) */}
          <button
            id="tab-btn-image-editor"
            onClick={() => setActiveTab('image-editor')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'image-editor'
                ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'image-editor'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                <FileJson size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Editor de Imagens</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-mono">
                  WAL.15.C.1607.7EA
                </div>
              </div>
            </div>
          </button>

          {/* Aba 12: Suíte LibreOffice (Calc, Impress, Draw, Math, Base + Writer) */}
          <button
            id="tab-btn-libreoffice"
            onClick={() => setActiveTab('libreoffice')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'libreoffice'
                ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100 ring-2 ring-blue-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'libreoffice'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                }`}
              >
                <FileSpreadsheet size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Suíte LibreOffice</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Calc · Impress · Draw · Math · Base
                </div>
              </div>
            </div>
          </button>

          {/* Aba 13: Pasta de Aplicativos */}
          <button
            id="tab-btn-aplicativos"
            onClick={() => setActiveTab('aplicativos')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'aplicativos'
                ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 ring-2 ring-amber-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'aplicativos'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400'
                }`}
              >
                <FolderOpen size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">aplicativos</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Texto · Imagem · MIDI
                </div>
              </div>
            </div>
          </button>

          {/* Aba 14: Editor de Imagem (GIMP Studio) */}
          <button
            id="tab-btn-gimp-editor"
            onClick={() => setActiveTab('gimp-editor')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'gimp-editor'
                ? 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 ring-2 ring-rose-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'gimp-editor'
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400'
                }`}
              >
                <Paintbrush size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">GIMP Studio</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Camadas · Filtros · Canais
                </div>
              </div>
            </div>
          </button>

          {/* Aba 15: Editor MIDI */}
          <button
            id="tab-btn-midi-editor"
            onClick={() => setActiveTab('midi-editor')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'midi-editor'
                ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'midi-editor'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <Music size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Editor MIDI</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Piano Roll · Exportar .mid
                </div>
              </div>
            </div>
          </button>

          {/* Aba 16: Editor de Vídeo (Alpha Player V1) */}
          <button
            id="tab-btn-video-editor"
            onClick={() => setActiveTab('video-editor')}
            className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
              activeTab === 'video-editor'
                ? 'border-cyan-600 bg-cyan-50/80 dark:bg-cyan-950/40 text-cyan-950 dark:text-cyan-100 ring-2 ring-cyan-400/20'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  activeTab === 'video-editor'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400'
                }`}
              >
                <Film size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">Editor de Vídeo</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Alpha Player V1 · MP4
                </div>
              </div>
            </div>
          </button>

          {/* Abas Dinâmicas de Ferramentas de Extensões Instaladas */}
          {customTools.map((ct) => {
            const isSelected = activeTab === ct.toolId || activeTab === `custom-${ct.toolId}`;
            return (
              <button
                key={ct.toolId}
                id={`tab-btn-custom-${ct.toolId}`}
                onClick={() => setActiveTab(ct.toolId)}
                className={`p-3 rounded-2xl border text-left transition flex items-center justify-between gap-2 cursor-pointer ${
                  isSelected
                    ? 'border-cyan-500 bg-cyan-50/80 dark:bg-cyan-950/40 text-cyan-950 dark:text-cyan-100 ring-2 ring-cyan-400/20'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`p-2 rounded-xl shrink-0 ${
                      isSelected
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {ct.icon ? <span className="text-sm">{ct.icon}</span> : <Wrench size={18} />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{ct.title || ct.toolId}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                      <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                        ext
                      </span>
                      <span>{ct.badge || 'Módulo'}</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Conteúdo da Ferramenta Selecionada (com verificação de extensão ativa) */}
      {activeTab === 'weather' && (
        isWeatherActive ? (
          <React.Suspense fallback={<ModuleLoadingFallback label="Carregando previsão do tempo..." />}>
            <WeatherTool theme={theme} />
          </React.Suspense>
        ) : (
          <DeactivatedToolNotice
            toolName="Previsão do Tempo"
            extensionName="WeatherForecastToolExtension"
            icon={<CloudSun size={32} />}
            onNavigateToExtensions={onNavigateToExtensions}
          />
        )
      )}

      {activeTab === 'scholar' && (
        <React.Suspense fallback={<ModuleLoadingFallback label="Carregando Google Scholar..." />}>
          <GoogleScholarTool theme={theme} onOpenEditor={onOpenEditor} />
        </React.Suspense>
      )}

      {activeTab === 'identifier-lookup' && (
        <React.Suspense
          fallback={
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              Carregando buscador de identificadores...
            </div>
          }
        >
          <IdentifierLookupTool
            theme={theme}
            initialQuery={initialIdentifierQuery}
            onOpenEditor={onOpenEditor}
            onNotify={onNotify}
          />
        </React.Suspense>
      )}

      {activeTab === 'calculator' && (
        isCalculatorActive ? (
          <React.Suspense fallback={<ModuleLoadingFallback label="Carregando calculadora..." />}>
            <CalculatorTool theme={theme} />
          </React.Suspense>
        ) : (
          <DeactivatedToolNotice
            toolName="Calculadora Multiuso"
            extensionName="CalculatorToolExtension"
            icon={<Calculator size={32} />}
            onNavigateToExtensions={onNavigateToExtensions}
          />
        )
      )}

      {activeTab === 'world-clock' && (
        isWorldClockActive ? (
          <React.Suspense fallback={<ModuleLoadingFallback label="Carregando relógio mundial..." />}>
            <WorldClockTool theme={theme} />
          </React.Suspense>
        ) : (
          <DeactivatedToolNotice
            toolName="Horário Certo Mundial"
            extensionName="WorldClockToolExtension"
            icon={<Clock size={32} />}
            onNavigateToExtensions={onNavigateToExtensions}
          />
        )
      )}

      {activeTab === 'keyboard-checker' && <KeyboardCheckerTab theme={theme} />}
      {activeTab === 'chrome-app' && (
        <React.Suspense fallback={<ModuleLoadingFallback label="Carregando Chrome App..." />}>
          <ChromeAppTool theme={theme} />
        </React.Suspense>
      )}

      {/* Renderização do Assistente IA Gemini Studio (com verificação de extensão ativa) */}
      {activeTab === 'gemini-assistant' && (
        isGeminiAssistantActive ? (
          <React.Suspense fallback={<ModuleLoadingFallback label="Carregando Assistente Gemini..." />}>
            <GeminiAssistantTool
              theme={theme}
              currentUser={currentUser}
              onOpenEditor={onOpenEditor}
              onOpenNotebook={onOpenNotebook}
              onOpenPremiumModal={onOpenPremiumModal}
              onNavigateToExtensions={onNavigateToExtensions}
            />
          </React.Suspense>
        ) : (
          <DeactivatedToolNotice
            toolName="Assistente IA Gemini Studio"
            extensionName="GeminiAssistantToolExtension"
            icon={<Sparkles size={32} />}
            onNavigateToExtensions={onNavigateToExtensions}
          />
        )
      )}

      {/* Renderização da Variável GEMINI_API_KEY (Extensão Nativa 3.05.3.ag) */}
      {activeTab === 'gemini-api-key' && (
        isGeminiApiKeyActive ? (
          <React.Suspense fallback={<ModuleLoadingFallback label="Carregando configuração Gemini..." />}>
            <GeminiApiKeyTool
              theme={theme}
              onNavigateToExtensions={onNavigateToExtensions}
              onOpenNotebook={onOpenNotebook}
              onOpenEditor={() => onOpenEditor && onOpenEditor()}
            />
          </React.Suspense>
        ) : (
          <DeactivatedToolNotice
            toolName="Variável GEMINI_API_KEY"
            extensionName="GeminiApiKeyExtension"
            icon={<Key size={32} />}
            onNavigateToExtensions={onNavigateToExtensions}
          />
        )
      )}

      {/* Renderização do Agente de Bots (4.1.1.8T.1, 4.1.1.PN.1, 4.1.1.1JE.1) */}
      {activeTab === 'bot-agent' && (
        isBotAgentActive ? (
          <React.Suspense fallback={<ModuleLoadingFallback label="Carregando Agente de Bots..." />}>
            <BotAgentDashboard
              articles={loadedArticles}
              pages={loadedPages}
              currentUser={currentUser}
              onOpenArticle={onSelectArticle}
              onOpenEditor={onOpenEditor}
              onOpenManualAudit={onOpenBotAudit}
            />
          </React.Suspense>
        ) : (
          <DeactivatedToolNotice
            toolName="Agente de BOTS & Robôs de Varredura"
            extensionName="BotAgentExtension"
            icon={<Bot size={32} />}
            onNavigateToExtensions={onNavigateToExtensions}
          />
        )
      )}

      {/* Renderização do Verificador Antiplágio & Análise de TCC (4.1.1.8P.5 & 4.1.1.RW.5) */}
      {activeTab === 'anti-plagio' && (
        isPlagiarismActive ? (
          <React.Suspense fallback={<div className="p-8 text-center text-slate-500 font-mono text-xs">Carregando Verificador de Antiplágio e TCC...</div>}>
            <AntiplagiarismTccView
              theme={theme}
              currentUser={currentUser}
              onNavigateHome={onNavigateHome}
              onOpenEditor={onOpenEditor}
            />
          </React.Suspense>
        ) : (
          <DeactivatedToolNotice
            toolName="Verificador Antiplágio & Análise de TCC"
            extensionName="PlagiarismCheckerExtension"
            icon={<ShieldCheck size={32} />}
            onNavigateToExtensions={onNavigateToExtensions}
          />
        )
      )}

      {/* Renderização do Editor de Imagens JSON (WAL.15.C.1607.7EA) */}
      {activeTab === 'image-editor' && (
        <React.Suspense fallback={<div className="p-8 text-center text-slate-500 font-mono text-xs">Carregando Editor de Imagens JSON (WAL.15.C.1607.7EA)...</div>}>
          <ImageEditorView
            theme={theme}
            currentUser={currentUser}
            initialFileName={initialImageEditorFileName}
            onOpenEditor={onOpenEditor}
            onNavigateToFile={onNavigateToFile}
            onNotify={onNotify}
          />
        </React.Suspense>
      )}

      {/* Renderização da Suíte LibreOffice (sw, sc, sd, starmath, dbaccess) */}
      {activeTab === 'libreoffice' && (
        <React.Suspense
          fallback={
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              Carregando Suíte LibreOffice...
            </div>
          }
        >
          <LibreOfficeSuiteView
            initialApp={selectedLibreOfficeApp}
            onOpenEditor={onOpenEditor}
            onNotify={(msg) => onNotify?.(msg, 'success')}
          />
        </React.Suspense>
      )}

      {/* Pasta de Aplicativos (Texto, Imagem GIMP, Imagem JSON, MIDI e Suíte Office) */}
      {activeTab === 'aplicativos' && (
        <React.Suspense
          fallback={
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              Carregando pasta aplicativos...
            </div>
          }
        >
          <ApplicationsFolderView
            onOpenTextEditor={() => onOpenEditor?.()}
            onOpenGimpEditor={() => setActiveTab('gimp-editor')}
            onOpenJsonImageEditor={() => setActiveTab('image-editor')}
            onOpenMidiEditor={() => setActiveTab('midi-editor')}
            onOpenVideoEditor={() => setActiveTab('video-editor')}
            onOpenLibreOffice={(app) => {
              setSelectedLibreOfficeApp(app);
              setActiveTab('libreoffice');
            }}
          />
        </React.Suspense>
      )}

      {/* Editor de Imagem Raster inspirado no GNOME GIMP */}
      {activeTab === 'gimp-editor' && (
        <React.Suspense
          fallback={
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              Carregando GIMP Studio...
            </div>
          }
        >
          <GimpEditorView
            onBackToApps={() => setActiveTab('aplicativos')}
            onOpenJsonImageEditor={() => setActiveTab('image-editor')}
            onNotify={onNotify}
          />
        </React.Suspense>
      )}

      {/* Editor MIDI (Piano Roll + Web Audio + exportação .mid) */}
      {activeTab === 'midi-editor' && (
        <React.Suspense
          fallback={
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              Carregando Editor MIDI...
            </div>
          }
        >
          <MidiEditorApp
            onBackToApps={() => setActiveTab('aplicativos')}
            onNotify={onNotify}
          />
        </React.Suspense>
      )}

      {/* Editor de Vídeo (Alpha Player V1 importado do WikiDesktop) */}
      {activeTab === 'video-editor' && (
        <React.Suspense
          fallback={
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              Carregando Editor de Vídeo...
            </div>
          }
        >
          <VideoEditorApp
            onBackToApps={() => setActiveTab('aplicativos')}
            onNotify={onNotify}
          />
        </React.Suspense>
      )}

      {/* Renderização de Ferramentas Customizadas de Extensão */}
      {customTools.map((ct) => {
        if (activeTab === ct.toolId || activeTab === `custom-${ct.toolId}`) {
          return (
            <React.Suspense key={ct.toolId} fallback={<ModuleLoadingFallback label="Carregando ferramenta..." />}>
              <CustomInteractiveToolRunner
                tool={ct}
                theme={theme}
                onNavigateToExtensions={onNavigateToExtensions}
              />
            </React.Suspense>
          );
        }
        return null;
      })}
    </div>
  );
};

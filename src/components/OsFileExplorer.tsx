import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Download,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
  LayoutGrid,
  List,
  PanelLeft,
  PanelRight,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ExternalLink,
  X,
  HardDrive,
} from 'lucide-react';

export type OsFileKind =
  | 'folder'
  | 'json-text'
  | 'editable-app'
  | 'config'
  | 'rules'
  | 'shortcut';

export interface OsExplorerAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'primary' | 'danger' | 'success';
  disabled?: boolean;
  onClick: () => void;
}

export interface OsExplorerNode {
  id: string;
  name: string;
  kind: OsFileKind;
  /** Optional human-readable type label override */
  typeLabel?: string;
  /** Description shown in inspector pane and tooltips */
  description?: string;
  /** Primary secondary metadata (e.g., byte size, count, version) */
  sizeLabel?: string;
  /** Category or grouping label */
  categoryLabel?: string;
  /** Status text (plain typography, e.g., Ativa, Inativa, 3 pendentes) */
  statusLabel?: string;
  /** Semantic tone for statusLabel (always paired with text, never color alone) */
  statusTone?: 'neutral' | 'success' | 'warning' | 'danger' | 'accent';
  /** Modified date / version text */
  modifiedLabel?: string;
  /** Custom icon override inside rows/tiles */
  icon?: React.ReactNode;
  /** Child nodes when kind === 'folder' */
  children?: OsExplorerNode[];
  /** Raw JSON/text content for json-text or rules files */
  textContent?: string;
  /** Filename for downloading text/JSON content */
  downloadFilename?: string;
  /** Extra metadata key/value lines in inspector */
  metadata?: Array<{ label: string; value: string }>;
  /** Quick action buttons rendered in the inspector pane and table row */
  actions?: OsExplorerAction[];
  /** Handler invoked when the file is opened (double-click, Enter, or Open button) */
  onOpen?: () => void;
}

export interface OsFileExplorerProps {
  /** Root volume label shown in address bar and tree sidebar */
  rootLabel: string;
  /** Full root folder nodes */
  nodes: OsExplorerNode[];
  /** Optional initial path of folder IDs (e.g. ['sistema', 'extensoes', 'extensoes-dir']) */
  initialFolderPath?: string[];
  /** Default view layout */
  defaultViewMode?: 'grid' | 'list';
  /** Optional refresh action */
  onRefresh?: () => void;
  /** Optional loading indicator on refresh button */
  isRefreshing?: boolean;
  /** Optional toolbar slot (rendered cleanly on the right of the toolbar) */
  toolbarActions?: React.ReactNode;
  /** Optional controlled selected node ID callback */
  onSelectNode?: (node: OsExplorerNode | null) => void;
  /** Optional subtitle inside empty states */
  emptyMessage?: string;
  /** Minimum height class for the explorer viewport */
  minHeightClass?: string;
  /** Show left folder tree sidebar by default */
  defaultShowTree?: boolean;
  /** Show right inspector pane by default */
  defaultShowPreview?: boolean;
  /** Optional custom search placeholder */
  searchPlaceholder?: string;
}

export function getDefaultFileTypeLabel(kind: OsFileKind): string {
  switch (kind) {
    case 'folder':
      return 'Pasta';
    case 'json-text':
      return 'Arquivo de texto (JSON)';
    case 'editable-app':
      return 'Arquivo de aplicação editável';
    case 'config':
      return 'Configuração do sistema';
    case 'rules':
      return 'Arquivo de texto (Regras)';
    case 'shortcut':
      return 'Atalho do sistema';
  }
}

export function formatBytesLabel(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getStatusTextClass(tone?: OsExplorerNode['statusTone']): string {
  switch (tone) {
    case 'success':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'warning':
      return 'text-amber-700 dark:text-amber-400';
    case 'danger':
      return 'text-rose-700 dark:text-rose-400';
    case 'accent':
      return 'text-blue-700 dark:text-blue-400';
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
}

function getDefaultNodeIcon(kind: OsFileKind, sizeClass: string, isOpen = false) {
  switch (kind) {
    case 'folder':
      return isOpen ? (
        <FolderOpen className={`${sizeClass} text-amber-500 dark:text-amber-400`} />
      ) : (
        <Folder className={`${sizeClass} text-amber-500 dark:text-amber-400`} />
      );
    case 'json-text':
      return <FileText className={`${sizeClass} text-sky-600 dark:text-sky-400`} />;
    case 'editable-app':
      return <FileCode2 className={`${sizeClass} text-violet-600 dark:text-violet-400`} />;
    case 'rules':
      return <Shield className={`${sizeClass} text-emerald-600 dark:text-emerald-400`} />;
    case 'shortcut':
      return <ExternalLink className={`${sizeClass} text-blue-600 dark:text-blue-400`} />;
    case 'config':
    default:
      return <Settings className={`${sizeClass} text-slate-600 dark:text-slate-300`} />;
  }
}

function resolveFolderByPath(
  rootNodes: OsExplorerNode[],
  path: string[]
): { folder: OsExplorerNode | null; chain: OsExplorerNode[]; items: OsExplorerNode[] } {
  let currentItems = rootNodes;
  let currentFolder: OsExplorerNode | null = null;
  const chain: OsExplorerNode[] = [];

  for (const segId of path) {
    const match = currentItems.find((n) => n.id === segId && n.kind === 'folder');
    if (!match) break;
    currentFolder = match;
    chain.push(match);
    currentItems = match.children || [];
  }

  return { folder: currentFolder, chain, items: currentItems };
}

function collectAllNodesFlat(
  nodes: OsExplorerNode[],
  parentPath: Array<{ id: string; name: string }> = []
): Array<{ node: OsExplorerNode; folderPath: Array<{ id: string; name: string }> }> {
  const result: Array<{ node: OsExplorerNode; folderPath: Array<{ id: string; name: string }> }> = [];
  for (const node of nodes) {
    result.push({ node, folderPath: parentPath });
    if (node.kind === 'folder' && node.children?.length) {
      result.push(
        ...collectAllNodesFlat(node.children, [...parentPath, { id: node.id, name: node.name }])
      );
    }
  }
  return result;
}

function triggerTextDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const OsFileExplorer: React.FC<OsFileExplorerProps> = ({
  rootLabel,
  nodes,
  initialFolderPath = [],
  defaultViewMode = 'list',
  onRefresh,
  isRefreshing = false,
  toolbarActions,
  onSelectNode,
  emptyMessage = 'Esta pasta está vazia.',
  minHeightClass = 'min-h-[520px]',
  defaultShowTree = true,
  defaultShowPreview = true,
  searchPlaceholder = 'Pesquisar arquivos e pastas...',
}) => {
  const [history, setHistory] = useState<string[][]>([initialFolderPath]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(defaultViewMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchRecursive, setSearchRecursive] = useState(true);
  const [showTree, setShowTree] = useState(defaultShowTree);
  const [showPreview, setShowPreview] = useState(defaultShowPreview);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    for (const seg of initialFolderPath) initial.add(seg);
    return initial;
  });
  const [copiedPath, setCopiedPath] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [viewingTextFile, setViewingTextFile] = useState<OsExplorerNode | null>(null);

  const currentPath = history[historyIndex] || [];

  const { chain: pathChain, items: currentFolderItems } = useMemo(
    () => resolveFolderByPath(nodes, currentPath),
    [nodes, currentPath]
  );

  // Sync valid expanded folder IDs when navigating
  useEffect(() => {
    if (pathChain.length > 0) {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        let changed = false;
        for (const seg of pathChain) {
          if (!next.has(seg.id)) {
            next.add(seg.id);
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }
  }, [pathChain]);

  const navigateToPath = (nextPath: string[]) => {
    const currentKey = currentPath.join('/');
    const nextKey = nextPath.join('/');
    if (currentKey === nextKey) return;
    const trimmed = history.slice(0, historyIndex + 1);
    trimmed.push(nextPath);
    setHistory(trimmed);
    setHistoryIndex(trimmed.length - 1);
    setSelectedId(null);
    onSelectNode?.(null);
  };

  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < history.length - 1;
  const canGoUp = currentPath.length > 0;

  const handleGoBack = () => {
    if (!canGoBack) return;
    setHistoryIndex((idx) => Math.max(0, idx - 1));
    setSelectedId(null);
  };

  const handleGoForward = () => {
    if (!canGoForward) return;
    setHistoryIndex((idx) => Math.min(history.length - 1, idx + 1));
    setSelectedId(null);
  };

  const handleGoUp = () => {
    if (!canGoUp) return;
    navigateToPath(currentPath.slice(0, -1));
  };

  const visibleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return currentFolderItems.map((node) => ({
        node,
        folderPath: pathChain.map((p) => ({ id: p.id, name: p.name })),
      }));
    }

    const pool = searchRecursive
      ? collectAllNodesFlat(nodes)
      : currentFolderItems.map((node) => ({
          node,
          folderPath: pathChain.map((p) => ({ id: p.id, name: p.name })),
        }));

    return pool.filter(({ node }) => {
      const hay = [
        node.name,
        node.description || '',
        node.categoryLabel || '',
        node.typeLabel || getDefaultFileTypeLabel(node.kind),
        node.statusLabel || '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, searchRecursive, currentFolderItems, pathChain, nodes]);

  const selectedEntry = useMemo(
    () => visibleEntries.find((e) => e.node.id === selectedId) || null,
    [visibleEntries, selectedId]
  );

  const selectedNode = selectedEntry?.node || null;

  const fullPathString = useMemo(() => {
    const segments = [rootLabel, ...pathChain.map((p) => p.name)];
    return segments.join(' / ');
  }, [rootLabel, pathChain]);

  const handleSelect = (node: OsExplorerNode) => {
    setSelectedId(node.id);
    onSelectNode?.(node);
  };

  const handleOpen = (node: OsExplorerNode, folderPathOverride?: Array<{ id: string; name: string }>) => {
    if (node.kind === 'folder') {
      const basePath = folderPathOverride
        ? folderPathOverride.map((p) => p.id)
        : pathChain.map((p) => p.id);
      setSearchQuery('');
      navigateToPath([...basePath, node.id]);
      return;
    }

    if (node.onOpen) {
      node.onOpen();
      return;
    }

    if ((node.kind === 'json-text' || node.kind === 'rules') && typeof node.textContent === 'string') {
      setViewingTextFile(node);
    }
  };

  const handleCopyPath = () => {
    navigator.clipboard.writeText(fullPathString);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 1800);
  };

  const handleToggleExpand = (folderId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) next.delete(folderId);
      else next.add(folderId);
      return next;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const isInput =
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
    if (isInput) return;

    if (e.key === 'Backspace' && canGoUp) {
      e.preventDefault();
      handleGoUp();
    } else if (e.key === 'Enter' && selectedEntry) {
      e.preventDefault();
      handleOpen(selectedEntry.node, selectedEntry.folderPath);
    }
  };

  const renderTree = (items: OsExplorerNode[], parentIds: string[], depth: number) => {
    const folders = items.filter((n) => n.kind === 'folder');
    if (folders.length === 0) return null;

    return folders.map((folder) => {
      const folderPath = [...parentIds, folder.id];
      const isCurrent =
        folderPath.length === pathChain.length &&
        folderPath.every((id, i) => pathChain[i]?.id === id);
      const isExpanded = expandedIds.has(folder.id);
      const subFolders = (folder.children || []).filter((c) => c.kind === 'folder');
      const totalItems = (folder.children || []).length;

      return (
        <div key={folder.id}>
          <div
            className={`flex items-center gap-1 pr-2 py-1.5 rounded-md text-xs cursor-pointer transition-colors ${
              isCurrent
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-semibold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
            }`}
            style={{ paddingLeft: `${8 + depth * 14}px` }}
            onClick={() => navigateToPath(folderPath)}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (subFolders.length > 0) handleToggleExpand(folder.id);
              }}
              className={`w-4 h-4 flex items-center justify-center shrink-0 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700/70 ${
                subFolders.length > 0 ? 'visible text-slate-500' : 'invisible'
              }`}
              aria-label={isExpanded ? 'Recolher pasta' : 'Expandir pasta'}
            >
              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
            <span className="shrink-0">
              {folder.icon || getDefaultNodeIcon('folder', 'w-4 h-4', isCurrent || isExpanded)}
            </span>
            <span className="truncate flex-1">{folder.name}</span>
            <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
              {totalItems}
            </span>
          </div>
          {isExpanded && subFolders.length > 0 && renderTree(folder.children || [], folderPath, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div
      className={`flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 overflow-hidden shadow-xs ${minHeightClass}`}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      {/* Top OS Toolbar & Address Bar */}
      <div className="flex flex-col gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {/* Navigation Arrows */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleGoBack}
              disabled={!canGoBack}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              title="Voltar (histórico)"
              aria-label="Voltar"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleGoForward}
              disabled={!canGoForward}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              title="Avançar (histórico)"
              aria-label="Avançar"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleGoUp}
              disabled={!canGoUp}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              title="Subir um nível (Backspace)"
              aria-label="Subir pasta"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors"
                title="Atualizar pasta"
                aria-label="Atualizar"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>

          {/* Interactive Breadcrumb Address Bar */}
          <div className="flex-1 min-w-[200px] flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs overflow-x-auto">
            <HardDrive className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                navigateToPath([]);
              }}
              className="whitespace-nowrap shrink-0 font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {rootLabel}
            </button>
            {pathChain.map((segment, index) => {
              const segPath = pathChain.slice(0, index + 1).map((p) => p.id);
              const isLast = index === pathChain.length - 1;
              return (
                <React.Fragment key={segment.id}>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      navigateToPath(segPath);
                    }}
                    className={`whitespace-nowrap shrink-0 transition-colors ${
                      isLast
                        ? 'font-semibold text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
                    }`}
                  >
                    {segment.name}
                  </button>
                </React.Fragment>
              );
            })}
            <button
              type="button"
              onClick={handleCopyPath}
              className="ml-auto pl-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0 transition-colors"
              title="Copiar caminho da pasta"
              aria-label="Copiar caminho"
            >
              {copiedPath ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-56 md:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-8 pr-7 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Secondary View Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowTree((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                showTree
                  ? 'bg-slate-200/70 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title="Mostrar/ocultar árvore de pastas"
            >
              <PanelLeft className="w-3.5 h-3.5" />
              <span>Pastas</span>
            </button>

            <div className="inline-flex items-center p-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
                title="Exibição em lista detalhada"
              >
                <List className="w-3.5 h-3.5" />
                <span>Lista</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
                title="Exibição em ícones grandes"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Ícones</span>
              </button>
            </div>

            {searchQuery.trim() && (
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 ml-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={searchRecursive}
                  onChange={(e) => setSearchRecursive(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600"
                />
                <span>Incluir subpastas</span>
              </label>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {toolbarActions}
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                showPreview
                  ? 'bg-slate-200/70 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title="Mostrar/ocultar painel de detalhes"
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Detalhes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Pane OS Explorer Body */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        {/* Left Pane: Folder Tree */}
        {showTree && (
          <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-2.5 overflow-y-auto max-h-60 md:max-h-[680px]">
            <div
              className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs cursor-pointer mb-1 transition-colors ${
                currentPath.length === 0
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-medium'
              }`}
              onClick={() => {
                setSearchQuery('');
                navigateToPath([]);
              }}
            >
              <HardDrive className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="truncate flex-1">{rootLabel}</span>
              <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                {nodes.length}
              </span>
            </div>
            <div className="space-y-0.5">{renderTree(nodes, [], 0)}</div>
          </aside>
        )}

        {/* Center Pane: Files & Folders */}
        <section className="flex-1 min-w-0 overflow-auto max-h-[680px] p-3">
          {visibleEntries.length === 0 ? (
            <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-6 py-12">
              <FolderOpen className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {searchQuery.trim()
                  ? `Nenhum item encontrado para "${searchQuery.trim()}".`
                  : emptyMessage}
              </p>
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-3 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Limpar pesquisa
                </button>
              )}
            </div>
          ) : viewMode === 'list' ? (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-2.5 font-semibold">Nome</th>
                    <th className="py-2 px-2.5 font-semibold whitespace-nowrap">Tipo</th>
                    <th className="py-2 px-2.5 font-semibold whitespace-nowrap">Status / Categoria</th>
                    <th className="py-2 px-2.5 font-semibold whitespace-nowrap text-right">Tamanho / Itens</th>
                    <th className="py-2 px-2.5 font-semibold whitespace-nowrap text-right">Modificado / Versão</th>
                    <th className="py-2 px-2.5 font-semibold whitespace-nowrap text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {visibleEntries.map(({ node, folderPath }) => {
                    const isSelected = selectedId === node.id;
                    const typeText = node.typeLabel || getDefaultFileTypeLabel(node.kind);
                    const folderCount =
                      node.kind === 'folder' ? `${(node.children || []).length} itens` : undefined;
                    const sizeDisplay = node.sizeLabel || folderCount || '—';

                    return (
                      <tr
                        key={`${folderPath.map((f) => f.id).join('/')}/${node.id}`}
                        onClick={() => handleSelect(node)}
                        onDoubleClick={() => handleOpen(node, folderPath)}
                        className={`h-10 cursor-pointer select-none transition-colors ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-950/50 text-slate-900 dark:text-white'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <td className="py-1.5 px-2.5 max-w-[300px]">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="shrink-0">
                              {node.icon || getDefaultNodeIcon(node.kind, 'w-4 h-4')}
                            </span>
                            <div className="min-w-0">
                              <div className="font-medium truncate">{node.name}</div>
                              {searchQuery.trim() && folderPath.length > 0 && (
                                <div className="text-[11px] text-slate-400 truncate">
                                  {folderPath.map((p) => p.name).join(' / ')}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-1.5 px-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {typeText}
                        </td>
                        <td className="py-1.5 px-2.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {node.statusLabel && (
                              <span className={`font-medium ${getStatusTextClass(node.statusTone)}`}>
                                {node.statusLabel}
                              </span>
                            )}
                            {node.statusLabel && node.categoryLabel && (
                              <span className="text-slate-300 dark:text-slate-600">·</span>
                            )}
                            {node.categoryLabel && (
                              <span className="text-slate-500 dark:text-slate-400">
                                {node.categoryLabel}
                              </span>
                            )}
                            {!node.statusLabel && !node.categoryLabel && (
                              <span className="text-slate-400">—</span>
                            )}
                          </div>
                        </td>
                        <td className="py-1.5 px-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {sizeDisplay}
                        </td>
                        <td className="py-1.5 px-2.5 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {node.modifiedLabel || '—'}
                        </td>
                        <td className="py-1.5 px-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpen(node, folderPath);
                            }}
                            className="px-2 py-1 rounded text-[11px] font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-900/50 transition-colors"
                          >
                            {node.kind === 'folder' ? 'Abrir pasta' : 'Abrir'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
              {visibleEntries.map(({ node, folderPath }) => {
                const isSelected = selectedId === node.id;
                const typeText = node.typeLabel || getDefaultFileTypeLabel(node.kind);
                const subText =
                  node.kind === 'folder'
                    ? `${(node.children || []).length} itens`
                    : node.statusLabel || node.sizeLabel || node.modifiedLabel || typeText;

                return (
                  <div
                    key={`${folderPath.map((f) => f.id).join('/')}/${node.id}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelect(node)}
                    onDoubleClick={() => handleOpen(node, folderPath)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpen(node, folderPath);
                      }
                    }}
                    className={`flex flex-col items-center text-center p-3 rounded-lg border cursor-pointer select-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-400 dark:border-blue-600'
                        : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:border-slate-200 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-center w-12 h-12 rounded-lg bg-slate-100/80 dark:bg-slate-800/80">
                      {node.icon || getDefaultNodeIcon(node.kind, 'w-7 h-7')}
                    </div>
                    <div className="text-xs font-medium text-slate-900 dark:text-slate-100 line-clamp-2 break-words w-full">
                      {node.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate w-full">
                      {subText}
                    </div>
                    {node.kind !== 'folder' && (
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate w-full">
                        {typeText}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Pane: Inspector / Preview */}
        {showPreview && (
          <aside className="w-full md:w-72 shrink-0 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 overflow-y-auto max-h-[680px]">
            {selectedNode ? (
              <div className="space-y-4">
                <div className="flex flex-col items-start gap-2">
                  <div className="w-11 h-11 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                    {selectedNode.icon || getDefaultNodeIcon(selectedNode.kind, 'w-6 h-6')}
                  </div>
                  <div className="min-w-0 w-full">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                      {selectedNode.name}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {selectedNode.typeLabel || getDefaultFileTypeLabel(selectedNode.kind)}
                    </p>
                  </div>
                </div>

                {selectedNode.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedNode.description}
                  </p>
                )}

                <div className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                  {selectedNode.kind === 'folder' && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Conteúdo</span>
                      <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {(selectedNode.children || []).length} itens
                      </span>
                    </div>
                  )}
                  {selectedNode.sizeLabel && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Tamanho</span>
                      <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {selectedNode.sizeLabel}
                      </span>
                    </div>
                  )}
                  {selectedNode.categoryLabel && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Categoria</span>
                      <span className="text-slate-800 dark:text-slate-200 text-right truncate">
                        {selectedNode.categoryLabel}
                      </span>
                    </div>
                  )}
                  {selectedNode.statusLabel && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Status</span>
                      <span className={`font-medium ${getStatusTextClass(selectedNode.statusTone)}`}>
                        {selectedNode.statusLabel}
                      </span>
                    </div>
                  )}
                  {selectedNode.modifiedLabel && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">Versão / Data</span>
                      <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200 text-right">
                        {selectedNode.modifiedLabel}
                      </span>
                    </div>
                  )}
                  {selectedNode.metadata?.map((m) => (
                    <div key={m.label} className="flex items-start justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">{m.label}</span>
                      <span className="font-mono text-[11px] text-slate-800 dark:text-slate-200 text-right break-all">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Inline Preview for JSON / Text files */}
                {(selectedNode.kind === 'json-text' || selectedNode.kind === 'rules') &&
                  typeof selectedNode.textContent === 'string' && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Pré-visualização de texto
                      </div>
                      <pre className="p-2.5 rounded-md bg-slate-950 text-slate-200 font-mono text-[10px] leading-relaxed max-h-40 overflow-auto border border-slate-800">
                        {selectedNode.textContent.slice(0, 1400)}
                        {selectedNode.textContent.length > 1400 ? '\n…' : ''}
                      </pre>
                    </div>
                  )}

                {/* Primary Open + Custom Actions */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpen(selectedNode, selectedEntry?.folderPath)}
                    className="w-full px-3 py-2 rounded-md bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {selectedNode.kind === 'folder'
                      ? 'Abrir pasta'
                      : selectedNode.kind === 'json-text'
                      ? 'Abrir arquivo de texto'
                      : selectedNode.kind === 'editable-app'
                      ? 'Abrir aplicação editável'
                      : 'Abrir configuração'}
                  </button>

                  {selectedNode.actions?.map((act) => {
                    const cls =
                      act.variant === 'danger'
                        ? 'text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/50'
                        : act.variant === 'success'
                        ? 'text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                        : act.variant === 'primary'
                        ? 'text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900 hover:bg-blue-50 dark:hover:bg-blue-950/50'
                        : 'text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800';

                    return (
                      <button
                        key={act.id}
                        type="button"
                        disabled={act.disabled}
                        onClick={act.onClick}
                        className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border bg-white dark:bg-slate-900 text-xs font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${cls}`}
                      >
                        {act.icon}
                        <span>{act.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400">
                <Folder className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {pathChain[pathChain.length - 1]?.name || rootLabel}
                </p>
                <p className="mt-1 font-mono tabular-nums">
                  {visibleEntries.length} item(ns) neste diretório
                </p>
                <p className="mt-2 text-[11px] leading-relaxed">
                  Selecione um item para ver propriedades ou dê duplo clique para abrir.
                </p>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* OS Explorer Status Bar */}
      <div className="px-3 py-1.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/95 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>{visibleEntries.length} item(ns)</span>
          {selectedNode && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[260px]">
                Selecionado: {selectedNode.name}
              </span>
            </>
          )}
        </div>
        <div className="truncate max-w-[360px] font-mono text-[11px]">{fullPathString}</div>
      </div>

      {/* Built-in Plain Text Viewer Modal for JSON / Rules Files */}
      {viewingTextFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setViewingTextFile(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {viewingTextFile.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {viewingTextFile.typeLabel || getDefaultFileTypeLabel(viewingTextFile.kind)}
                    {viewingTextFile.sizeLabel ? ` · ${viewingTextFile.sizeLabel}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(viewingTextFile.textContent || '');
                    setCopiedText(true);
                    setTimeout(() => setCopiedText(false), 1800);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedText ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerTextDownload(
                      viewingTextFile.downloadFilename || viewingTextFile.name,
                      viewingTextFile.textContent || ''
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingTextFile(null)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Fechar visualizador"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-950 p-4">
              <pre className="text-xs font-mono text-slate-100 leading-relaxed whitespace-pre-wrap break-words">
                {viewingTextFile.textContent || ''}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

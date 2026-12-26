import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  Undo2,
  Redo2,
  Ruler,
  Compass,
  FileText,
  Download,
  ChevronDown,
  Omega,
  CaseSensitive,
  Minus,
  ListTree,
  Scissors,
  ZoomIn,
  ZoomOut,
  BarChart2,
  Table2,
  Presentation,
  PenTool,
  Sigma,
  Database,
  X,
  FileCode,
  ExternalLink,
} from 'lucide-react';
import { LibreOfficeAppId, WriterNavigatorData, WriterStats } from '../types/libreoffice';
import {
  CaseTransformMode,
  WRITER_PARAGRAPH_STYLES,
  WRITER_SPECIAL_CHARS,
  computeWriterStats,
  extractNavigatorData,
  sanitizeFilename,
  triggerTextDownload,
  wikitextToMarkdown,
  wikitextToPlainText,
  wikitextToWordDocHtml,
} from '../utils/writerHelpers';

export interface WriterEnhancementBarProps {
  articleTitle: string;
  content: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onInsertSnippet: (before: string, after?: string, defaultText?: string) => void;
  onTransformCase: (mode: CaseTransformMode) => void;
  showRuler: boolean;
  onToggleRuler: () => void;
  showNavigator: boolean;
  onToggleNavigator: () => void;
  pageMode: boolean;
  onTogglePageMode: () => void;
  zoom: number;
  onChangeZoom: (next: number) => void;
  showStatsModal: boolean;
  onSetShowStatsModal: (open: boolean) => void;
  onOpenLibreOffice?: (app?: LibreOfficeAppId) => void;
  onNotify?: (message: string) => void;
}

const SUITE_SHORTCUTS: Array<{
  id: LibreOfficeAppId;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'calc', label: 'Calc', sub: 'Planilhas e fórmulas', icon: Table2 },
  { id: 'impress', label: 'Impress', sub: 'Apresentações', icon: Presentation },
  { id: 'draw', label: 'Draw', sub: 'Diagramas SVG', icon: PenTool },
  { id: 'math', label: 'Math', sub: 'Fórmulas StarMath', icon: Sigma },
  { id: 'base', label: 'Base', sub: 'Banco de dados', icon: Database },
];

export const WriterEnhancementBar: React.FC<WriterEnhancementBarProps> = ({
  articleTitle,
  content,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onInsertSnippet,
  onTransformCase,
  showRuler,
  onToggleRuler,
  showNavigator,
  onToggleNavigator,
  pageMode,
  onTogglePageMode,
  zoom,
  onChangeZoom,
  showStatsModal,
  onSetShowStatsModal,
  onOpenLibreOffice,
  onNotify,
}) => {
  const [openMenu, setOpenMenu] = useState<'none' | 'case' | 'chars' | 'export' | 'suite'>('none');
  const [charTab, setCharTab] = useState(0);
  const barRef = useRef<HTMLDivElement>(null);

  const stats: WriterStats = useMemo(() => computeWriterStats(content), [content]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    if (openMenu !== 'none') {
      document.addEventListener('mousedown', handleOutside);
      return () => document.removeEventListener('mousedown', handleOutside);
    }
  }, [openMenu]);

  const handleStyleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const style = WRITER_PARAGRAPH_STYLES.find((s) => s.id === val);
    if (!style || style.id === 'normal') return;
    onInsertSnippet(style.prefix, style.suffix, style.label);
    e.target.value = 'normal';
  };

  const handleExport = (format: 'doc' | 'md' | 'txt') => {
    const base = sanitizeFilename(articleTitle, 'artigo-wiki');
    if (format === 'doc') {
      triggerTextDownload(
        `${base}.doc`,
        wikitextToWordDocHtml(articleTitle, content),
        'application/msword;charset=utf-8'
      );
      onNotify?.('Documento .doc exportado (compatível com LibreOffice Writer).');
    } else if (format === 'md') {
      triggerTextDownload(`${base}.md`, wikitextToMarkdown(content), 'text/markdown;charset=utf-8');
      onNotify?.('Arquivo Markdown (.md) exportado.');
    } else {
      triggerTextDownload(`${base}.txt`, wikitextToPlainText(content), 'text/plain;charset=utf-8');
      onNotify?.('Arquivo de texto (.txt) exportado.');
    }
    setOpenMenu('none');
  };

  const btnBase =
    'inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap shrink-0';
  const btnIdle =
    'border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700/70';
  const btnActive =
    'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300';

  return (
    <>
      <div
        ref={barRef}
        className="relative px-2.5 py-1.5 bg-slate-50/95 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5"
        role="toolbar"
        aria-label="Barra de recursos LibreOffice Writer"
      >
        <div className="flex items-center gap-1 pr-2 border-r border-slate-200 dark:border-slate-700">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400 whitespace-nowrap shrink-0">
            Writer
          </span>
          <select
            aria-label="Estilo de parágrafo"
            defaultValue="normal"
            onChange={handleStyleSelect}
            className="text-[11px] bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-1 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {WRITER_PARAGRAPH_STYLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Histórico Desfazer / Refazer */}
        <div className="flex items-center gap-0.5 pr-2 border-r border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Desfazer (Ctrl+Z)"
            className={`${btnBase} ${btnIdle} disabled:opacity-35 disabled:cursor-not-allowed`}
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Refazer (Ctrl+Y)"
            className={`${btnBase} ${btnIdle} disabled:opacity-35 disabled:cursor-not-allowed`}
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Caixa de texto */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'case' ? 'none' : 'case')}
            title="Alterar maiúsculas/minúsculas"
            className={`${btnBase} ${openMenu === 'case' ? btnActive : btnIdle}`}
          >
            <CaseSensitive className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Caixa</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>
          {openMenu === 'case' && (
            <div className="absolute left-0 top-full mt-1 z-40 w-44 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg py-1">
              {(
                [
                  ['upper', 'MAIÚSCULAS'],
                  ['lower', 'minúsculas'],
                  ['title', 'Iniciais Maiúsculas'],
                  ['sentence', 'Frase inicial'],
                ] as Array<[CaseTransformMode, string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    onTransformCase(mode);
                    setOpenMenu('none');
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Caracteres especiais */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'chars' ? 'none' : 'chars')}
            title="Inserir caractere especial"
            className={`${btnBase} ${openMenu === 'chars' ? btnActive : btnIdle}`}
          >
            <Omega className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Símbolos</span>
          </button>
          {openMenu === 'chars' && (
            <div className="absolute left-0 top-full mt-1 z-40 w-64 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg p-2">
              <div className="flex gap-1 border-b border-slate-200 dark:border-slate-700 pb-1.5 mb-2 overflow-x-auto no-scrollbar">
                {WRITER_SPECIAL_CHARS.map((group, idx) => (
                  <button
                    key={group.category}
                    type="button"
                    onClick={() => setCharTab(idx)}
                    className={`px-2 py-0.5 text-[10px] rounded whitespace-nowrap shrink-0 ${
                      charTab === idx
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {group.category}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {WRITER_SPECIAL_CHARS[charTab].chars.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      onInsertSnippet(ch, '', '');
                      setOpenMenu('none');
                    }}
                    className="h-7 rounded border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:border-blue-400"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Inserções rápidas */}
        <div className="flex items-center gap-0.5 px-1.5 border-x border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => onInsertSnippet('\n__TOC__\n', '', '')}
            title="Inserir sumário automático (__TOC__)"
            className={`${btnBase} ${btnIdle}`}
          >
            <ListTree className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Sumário</span>
          </button>
          <button
            type="button"
            onClick={() => onInsertSnippet('\n----\n', '', '')}
            title="Inserir linha horizontal"
            className={`${btnBase} ${btnIdle}`}
          >
            <Minus className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Linha</span>
          </button>
          <button
            type="button"
            onClick={() => onInsertSnippet('\n<!-- PAGEBREAK -->\n', '', '')}
            title="Inserir quebra de página"
            className={`${btnBase} ${btnIdle}`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Quebra</span>
          </button>
        </div>

        {/* Exibição Writer */}
        <button
          type="button"
          onClick={onToggleRuler}
          title="Exibir ou ocultar régua horizontal"
          className={`${btnBase} ${showRuler ? btnActive : btnIdle}`}
        >
          <Ruler className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Régua</span>
        </button>
        <button
          type="button"
          onClick={onToggleNavigator}
          title="Abrir painel Navegador (estrutura do artigo)"
          className={`${btnBase} ${showNavigator ? btnActive : btnIdle}`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Navegador</span>
        </button>
        <button
          type="button"
          onClick={onTogglePageMode}
          title="Alternar modo folha A4"
          className={`${btnBase} ${pageMode ? btnActive : btnIdle}`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden md:inline">A4</span>
        </button>

        {/* Zoom */}
        <div className="flex items-center gap-0.5 pl-1 border-l border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => onChangeZoom(Math.max(75, zoom - 10))}
            disabled={zoom <= 75}
            title="Reduzir zoom"
            className={`${btnBase} ${btnIdle} disabled:opacity-35`}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 w-9 text-center">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => onChangeZoom(Math.min(150, zoom + 10))}
            disabled={zoom >= 150}
            title="Aumentar zoom"
            className={`${btnBase} ${btnIdle} disabled:opacity-35`}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1" />

        {/* Estatísticas */}
        <button
          type="button"
          onClick={() => onSetShowStatsModal(true)}
          title="Contagem detalhada de palavras e páginas"
          className={`${btnBase} ${btnIdle} font-mono tabular-nums`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{stats.words} pal · ~{stats.estimatedPagesA4} pág</span>
        </button>

        {/* Exportação */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'export' ? 'none' : 'export')}
            className={`${btnBase} ${openMenu === 'export' ? btnActive : btnIdle}`}
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exportar</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>
          {openMenu === 'export' && (
            <div className="absolute right-0 top-full mt-1 z-40 w-56 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg py-1">
              <button
                type="button"
                onClick={() => handleExport('doc')}
                className="w-full text-left px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>Documento Writer (.doc)</span>
              </button>
              <button
                type="button"
                onClick={() => handleExport('md')}
                className="w-full text-left px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
              >
                <FileCode className="w-3.5 h-3.5 text-emerald-600" />
                <span>Markdown (.md)</span>
              </button>
              <button
                type="button"
                onClick={() => handleExport('txt')}
                className="w-full text-left px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>Texto simples (.txt)</span>
              </button>
            </div>
          )}
        </div>

        {/* Atalho Suíte LibreOffice */}
        {onOpenLibreOffice && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'suite' ? 'none' : 'suite')}
              className={`${btnBase} border-blue-200 dark:border-blue-800/80 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50`}
            >
              <span>Suíte Office</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {openMenu === 'suite' && (
              <div className="absolute right-0 top-full mt-1 z-40 w-56 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg py-1">
                <button
                  type="button"
                  onClick={() => {
                    onOpenLibreOffice('home');
                    setOpenMenu('none');
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-slate-100 dark:hover:bg-slate-700 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between"
                >
                  <span>Central LibreOffice</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
                {SUITE_SHORTCUTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onOpenLibreOffice(item.id);
                        setOpenMenu('none');
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2.5"
                    >
                      <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      <div className="min-w-0">
                        <div className="font-medium leading-tight">{item.label}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {item.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de Contagem de Palavras (estilo LibreOffice Writer) */}
      {showStatsModal && (
        <div
          className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => onSetShowStatsModal(false)}
        >
          <div
            className="w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Contagem de palavras
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSetShowStatsModal(false)}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {[
                  ['Palavras', stats.words.toLocaleString('pt-BR')],
                  ['Caracteres com espaços', stats.charsWithSpaces.toLocaleString('pt-BR')],
                  ['Caracteres sem espaços', stats.charsWithoutSpaces.toLocaleString('pt-BR')],
                  ['Parágrafos', stats.paragraphs.toLocaleString('pt-BR')],
                  ['Frases', stats.sentences.toLocaleString('pt-BR')],
                  ['Linhas', stats.lines.toLocaleString('pt-BR')],
                  ['Páginas A4 estimadas', stats.estimatedPagesA4.toLocaleString('pt-BR')],
                  ['Tempo de leitura estimado', `${stats.readingTimeMin} min`],
                ].map(([label, value]) => (
                  <div key={label} className="py-2 flex items-center justify-between">
                    <dt className="text-slate-600 dark:text-slate-400">{label}</dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => onSetShowStatsModal(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded bg-blue-600 text-white hover:bg-blue-700"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// -----------------------------------------------------------------------------
// Régua horizontal cm (sw/)
// -----------------------------------------------------------------------------

export const WriterHorizontalRuler: React.FC<{ pageMode?: boolean }> = ({ pageMode }) => {
  const ticks = Array.from({ length: 21 }, (_, i) => i);
  return (
    <div
      className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 px-3 py-1 select-none overflow-hidden"
      aria-hidden="true"
    >
      <div
        className={`flex items-end justify-between h-4 text-[9px] font-mono text-slate-500 dark:text-slate-400 ${
          pageMode ? 'max-w-[794px] mx-auto px-6' : 'w-full'
        }`}
      >
        {ticks.map((cm) => (
          <div key={cm} className="flex flex-col items-center">
            <span className="leading-none">{cm % 2 === 0 ? cm : ''}</span>
            <span
              className={`w-px bg-slate-400 dark:bg-slate-500 ${cm % 2 === 0 ? 'h-2' : 'h-1'}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Painel Navegador (sw/Navigator)
// -----------------------------------------------------------------------------

export const WriterNavigatorPanel: React.FC<{
  content: string;
  onJumpToOffset: (offset: number) => void;
  onClose: () => void;
}> = ({ content, onJumpToOffset, onClose }) => {
  const nav: WriterNavigatorData = useMemo(() => extractNavigatorData(content), [content]);
  const [section, setSection] = useState<'headings' | 'tables' | 'links' | 'refs' | 'files'>('headings');

  const tabs = [
    { id: 'headings' as const, label: 'Títulos', count: nav.headings.length },
    { id: 'tables' as const, label: 'Tabelas', count: nav.tables.length },
    { id: 'links' as const, label: 'Links', count: nav.links.length },
    { id: 'refs' as const, label: 'Refs', count: nav.refs.length },
    { id: 'files' as const, label: 'Arquivos', count: nav.files.length },
  ];

  const items =
    section === 'headings'
      ? nav.headings.map((h) => ({ label: h.text, line: h.line, offset: h.offset, indent: h.level - 1 }))
      : nav[section].map((item) => ({ ...item, indent: 0 }));

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-col max-h-72 lg:max-h-[560px]">
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">Navegador</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Fechar Navegador"
          className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="px-2 py-1.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`px-2 py-0.5 text-[10px] rounded font-medium whitespace-nowrap shrink-0 ${
              section === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {items.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 px-2 py-4 text-center">
            Nenhum item encontrado nesta seção.
          </p>
        ) : (
          items.map((item, idx) => (
            <button
              key={`${section}-${idx}-${item.line}`}
              type="button"
              onClick={() => onJumpToOffset(item.offset)}
              style={{ paddingLeft: `${8 + item.indent * 12}px` }}
              className="w-full text-left pr-2 py-1.5 rounded text-xs text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-300 flex items-center justify-between gap-2"
            >
              <span className="truncate">{item.label}</span>
              <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
                L{item.line}
              </span>
            </button>
          ))
        )}
      </div>
    </aside>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Pause,
  Play,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  BACKGROUND_LOG_TXT_UPDATE_ID,
  BACKGROUND_LOG_UPDATE_ID,
  BackgroundLogCategory,
  BackgroundLogEntry,
  BackgroundLogLevel,
  backgroundLogService,
} from '../services/backgroundLogService';

interface BackgroundLogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<'all' | BackgroundLogCategory, string> = {
  all: 'Todas',
  sistema: 'Sistema',
  navegacao: 'Navegação',
  acao: 'Ações',
  rede: 'Rede',
  console: 'Console',
  erro: 'Erros',
  usuario: 'Usuário',
};

const LEVEL_BADGE_CLASSES: Record<BackgroundLogLevel, string> = {
  debug: 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
  info: 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300',
  warn: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300',
  error: 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300',
};

const CATEGORY_BADGE_CLASSES: Record<BackgroundLogCategory, string> = {
  sistema: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  navegacao: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  acao: 'bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
  rede: 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  console: 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  erro: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  usuario: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
};

export const BackgroundLogModal: React.FC<BackgroundLogModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [snapshot, setSnapshot] = useState(() => backgroundLogService.getSnapshot());
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | BackgroundLogCategory>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | BackgroundLogLevel>('all');
  const [newestFirst, setNewestFirst] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSnapshot(backgroundLogService.getSnapshot());
    const unsub = backgroundLogService.subscribe(() => {
      setSnapshot(backgroundLogService.getSnapshot());
    });
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unsub();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = snapshot.entries.filter((entry) => {
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
      if (levelFilter !== 'all' && entry.level !== levelFilter) return false;
      if (!q) return true;
      const haystack = [
        entry.message,
        entry.route,
        entry.updateId,
        entry.category,
        entry.level,
        entry.details ? JSON.stringify(entry.details) : '',
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
    return newestFirst ? [...list].reverse() : list;
  }, [snapshot.entries, searchTerm, categoryFilter, levelFilter, newestFirst]);

  const counts = useMemo(() => {
    let errors = 0;
    let warns = 0;
    let network = 0;
    for (const e of snapshot.entries) {
      if (e.level === 'error') errors++;
      else if (e.level === 'warn') warns++;
      if (e.category === 'rede') network++;
    }
    return { errors, warns, network };
  }, [snapshot.entries]);

  if (!isOpen) return null;

  const isFiltered = categoryFilter !== 'all' || levelFilter !== 'all' || Boolean(searchTerm.trim());
  const filterDescription = isFiltered
    ? `categoria=${categoryFilter}, nível=${levelFilter}${searchTerm.trim() ? `, busca="${searchTerm.trim()}"` : ''}`
    : undefined;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDownloadTxt = (onlyFiltered: boolean) => {
    const list = onlyFiltered
      ? [...filteredEntries].sort((a, b) => a.seq - b.seq)
      : snapshot.entries;
    const filename = backgroundLogService.downloadAsTxt(
      list,
      onlyFiltered ? filterDescription : undefined
    );
    setDownloadNotice(`Arquivo baixado: ${filename}`);
    setTimeout(() => setDownloadNotice(null), 3500);
  };

  const handleCopyAll = async () => {
    const txt = backgroundLogService.formatAsText(
      [...filteredEntries].sort((a, b) => a.seq - b.seq),
      filterDescription
    );
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const renderEntryRow = (entry: BackgroundLogEntry) => {
    const isExpanded = Boolean(expandedIds[entry.id]);
    const hasDetails = Boolean(entry.details && Object.keys(entry.details).length > 0);
    return (
      <div
        key={entry.id}
        className="border-b border-slate-200 dark:border-slate-800/80 last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
      >
        <button
          type="button"
          onClick={() => toggleExpand(entry.id)}
          className="w-full text-left px-3 py-2.5 flex items-start gap-2.5 cursor-pointer"
        >
          <span className="mt-0.5 text-slate-400 shrink-0">
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
          <span className="font-mono text-[10px] text-slate-400 tabular-nums shrink-0 mt-0.5 w-11">
            #{String(entry.seq).padStart(4, '0')}
          </span>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                {entry.timestampLocal}
              </span>
              <span
                className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${LEVEL_BADGE_CLASSES[entry.level]}`}
              >
                {entry.level}
              </span>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${CATEGORY_BADGE_CLASSES[entry.category]}`}
              >
                {CATEGORY_LABELS[entry.category]}
              </span>
              {entry.updateId && (
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  {entry.updateId}
                </span>
              )}
              {entry.route && (
                <span className="font-mono text-[10px] text-slate-400 truncate max-w-[200px]">
                  {entry.route}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-800 dark:text-slate-200 break-words leading-snug">
              {entry.message}
            </p>
          </div>
          {hasDetails && !isExpanded && (
            <span className="text-[10px] font-mono text-slate-400 shrink-0 mt-0.5 hidden sm:inline">
              +detalhes
            </span>
          )}
        </button>

        {isExpanded && (
          <div className="px-4 pb-3 pl-12 space-y-1.5">
            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
              <span>ID: {entry.id}</span>
              <span>ISO: {entry.timestamp}</span>
              {entry.route && <span>Rota: {entry.route}</span>}
              {entry.updateId && <span>Update: {entry.updateId}</span>}
            </div>
            {hasDetails ? (
              <pre className="p-2.5 rounded-lg bg-slate-950 text-emerald-300 text-[11px] font-mono overflow-x-auto max-h-60 leading-relaxed">
                {JSON.stringify(entry.details, null, 2)}
              </pre>
            ) : (
              <p className="text-[11px] text-slate-400 italic">
                Sem metadados adicionais anexados a este registro.
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      id="background-log-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Log de fundo da WikiWorldWeb"
      className="fixed inset-0 z-[130] bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-950 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
              <Activity size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold truncate">
                  Log de Fundo em Tempo Real
                </h2>
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  {BACKGROUND_LOG_UPDATE_ID}
                </span>
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  {BACKGROUND_LOG_TXT_UPDATE_ID}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Sessão {snapshot.sessionId} · {snapshot.enabled ? 'Gravando ações, rede, console e erros (dados sensíveis mascarados)' : 'Captura pausada'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar log de fundo"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Summary & Controls */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <span className="text-slate-700 dark:text-slate-200 font-bold tabular-nums">
                {snapshot.totalEntries} registros
              </span>
              <span className="text-purple-600 dark:text-purple-400 tabular-nums">
                {counts.network} rede
              </span>
              <span className="text-amber-600 dark:text-amber-400 tabular-nums">
                {counts.warns} avisos
              </span>
              <span className="text-rose-600 dark:text-rose-400 tabular-nums">
                {counts.errors} erros
              </span>
              {downloadNotice && (
                <span className="text-emerald-600 dark:text-emerald-400 font-sans font-semibold">
                  {downloadNotice}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => backgroundLogService.setEnabled(!snapshot.enabled)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  snapshot.enabled
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100'
                }`}
              >
                {snapshot.enabled ? <Pause size={13} /> : <Play size={13} />}
                <span>{snapshot.enabled ? 'Pausar' : 'Retomar'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyAll()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-400 transition cursor-pointer"
              >
                {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>

              <button
                id="btn-download-background-log-txt"
                type="button"
                onClick={() => handleDownloadTxt(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer shadow-xs"
                title={`Baixar log completo em .txt (${BACKGROUND_LOG_TXT_UPDATE_ID})`}
              >
                <Download size={13} />
                <span>Baixar .txt</span>
              </button>

              {isFiltered && (
                <button
                  type="button"
                  onClick={() => handleDownloadTxt(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer"
                >
                  <Download size={13} />
                  <span>Filtrado .txt</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => backgroundLogService.clear()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-rose-200 dark:border-rose-800/70 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                title="Limpar registros locais do log de fundo"
              >
                <Trash2 size={13} />
                <span className="hidden sm:inline">Limpar</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtrar por mensagem, rota, ID Update ou detalhe..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | BackgroundLogCategory)}
              aria-label="Filtrar por categoria"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200"
            >
              {(Object.keys(CATEGORY_LABELS) as Array<'all' | BackgroundLogCategory>).map((cat) => (
                <option key={cat} value={cat}>
                  Categoria: {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'all' | BackgroundLogLevel)}
              aria-label="Filtrar por nível"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="all">Nível: Todos</option>
              <option value="info">Info</option>
              <option value="debug">Debug</option>
              <option value="warn">Aviso (Warn)</option>
              <option value="error">Erro (Error)</option>
            </select>

            <button
              type="button"
              onClick={() => setNewestFirst((p) => !p)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition cursor-pointer shrink-0"
            >
              {newestFirst ? 'Mais recentes' : 'Cronológico'}
            </button>
          </div>
        </div>

        {/* Entries list */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-white dark:bg-slate-900">
          {filteredEntries.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
              Nenhum registro corresponde aos filtros atuais.
            </div>
          ) : (
            filteredEntries.map(renderEntryRow)
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span>
            Exibindo {filteredEntries.length} de {snapshot.totalEntries} registros (armazenado localmente no navegador).
          </span>
          <span className="font-mono text-[10px]">
            Clique em qualquer item para ver todos os detalhes registrados.
          </span>
        </div>
      </div>
    </div>
  );
};

export default BackgroundLogModal;

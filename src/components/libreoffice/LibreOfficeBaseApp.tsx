import React, { useMemo, useState } from 'react';
import {
  Database,
  Plus,
  Trash2,
  Download,
  FileCode2,
  Search,
  Play,
  Table2,
  FileText,
  Columns,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  BaseColumn,
  BaseColumnType,
  BaseDatabase,
  BaseRow,
  BaseTable,
} from '../../types/libreoffice';
import {
  baseTableToCsv,
  baseTableToWikitext,
  createId,
  runBaseQuery,
} from '../../services/libreOfficeService';
import { sanitizeFilename, triggerTextDownload } from '../../utils/writerHelpers';

interface LibreOfficeBaseAppProps {
  title: string;
  data: BaseDatabase;
  onChange: (next: BaseDatabase) => void;
  onInsertWikitext: (wikitext: string, label: string) => void;
  onNotify?: (message: string) => void;
}

const COLUMN_TYPES: Array<{ id: BaseColumnType; label: string }> = [
  { id: 'text', label: 'Texto' },
  { id: 'number', label: 'Número' },
  { id: 'date', label: 'Data' },
  { id: 'boolean', label: 'Sim/Não' },
  { id: 'url', label: 'URL' },
];

export const LibreOfficeBaseApp: React.FC<LibreOfficeBaseAppProps> = ({
  title,
  data,
  onChange,
  onInsertWikitext,
  onNotify,
}) => {
  const [activeTableId, setActiveTableId] = useState(data.tables[0]?.id || '');
  const [view, setView] = useState<'grid' | 'form' | 'schema' | 'query'>('grid');
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<{ id: string; dir: 'asc' | 'desc' } | null>(null);
  const [formIndex, setFormIndex] = useState(0);

  const [newTableName, setNewTableName] = useState('');
  const [newColName, setNewColName] = useState('');
  const [newColType, setNewColType] = useState<BaseColumnType>('text');

  const activeTable =
    data.tables.find((t) => t.id === activeTableId) || data.tables[0];

  const [queryText, setQueryText] = useState(
    activeTable ? `SELECT * FROM ${activeTable.name} LIMIT 20` : ''
  );
  const [queryResult, setQueryResult] = useState<ReturnType<typeof runBaseQuery> | null>(null);

  const updateTable = (updater: (t: BaseTable) => BaseTable) => {
    if (!activeTable) return;
    onChange({
      tables: data.tables.map((t) => (t.id === activeTable.id ? updater(t) : t)),
    });
  };

  const filteredRows = useMemo(() => {
    if (!activeTable) return [];
    const q = search.trim().toLowerCase();
    let list = q
      ? activeTable.rows.filter((r) =>
          activeTable.columns.some((c) => String(r.values[c.id] ?? '').toLowerCase().includes(q))
        )
      : [...activeTable.rows];

    if (sortCol) {
      const col = activeTable.columns.find((c) => c.id === sortCol.id);
      if (col) {
        const factor = sortCol.dir === 'asc' ? 1 : -1;
        list.sort((a, b) => {
          const va = a.values[col.id];
          const vb = b.values[col.id];
          if (col.type === 'number') return (Number(va ?? 0) - Number(vb ?? 0)) * factor;
          return String(va ?? '').localeCompare(String(vb ?? ''), 'pt-BR') * factor;
        });
      }
    }
    return list;
  }, [activeTable, search, sortCol]);

  const handleAddTable = () => {
    const clean = newTableName.trim().replace(/\s+/g, '_');
    if (!clean) return;
    const t: BaseTable = {
      id: createId('tbl'),
      name: clean,
      columns: [
        { id: createId('col'), name: 'nome', type: 'text', required: true },
        { id: createId('col'), name: 'observacao', type: 'text' },
      ],
      rows: [],
    };
    onChange({ tables: [...data.tables, t] });
    setActiveTableId(t.id);
    setNewTableName('');
    setQueryText(`SELECT * FROM ${t.name} LIMIT 20`);
  };

  const handleDeleteTable = (id: string) => {
    if (data.tables.length <= 1) return;
    const next = data.tables.filter((t) => t.id !== id);
    onChange({ tables: next });
    setActiveTableId(next[0].id);
  };

  const handleAddRow = () => {
    if (!activeTable) return;
    const values: Record<string, string | number | boolean> = {};
    activeTable.columns.forEach((c) => {
      values[c.id] = c.type === 'boolean' ? false : c.type === 'number' ? 0 : '';
    });
    const nextRow: BaseRow = { id: createId('row'), values };
    updateTable((t) => ({ ...t, rows: [...t.rows, nextRow] }));
    setFormIndex(activeTable.rows.length);
  };

  const handleUpdateCell = (rowId: string, col: BaseColumn, raw: string | boolean) => {
    const value =
      col.type === 'boolean'
        ? Boolean(raw)
        : col.type === 'number'
        ? raw === ''
          ? ''
          : Number(raw)
        : String(raw);
    updateTable((t) => ({
      ...t,
      rows: t.rows.map((r) => (r.id === rowId ? { ...r, values: { ...r.values, [col.id]: value } } : r)),
    }));
  };

  const handleDeleteRow = (rowId: string) => {
    updateTable((t) => ({ ...t, rows: t.rows.filter((r) => r.id !== rowId) }));
    setFormIndex((i) => Math.max(0, i - 1));
  };

  const handleAddColumn = () => {
    const clean = newColName.trim().replace(/\s+/g, '_').toLowerCase();
    if (!clean) return;
    const col: BaseColumn = { id: createId('col'), name: clean, type: newColType };
    updateTable((t) => ({ ...t, columns: [...t.columns, col] }));
    setNewColName('');
  };

  const handleDeleteColumn = (colId: string) => {
    if (!activeTable || activeTable.columns.length <= 1) return;
    updateTable((t) => ({
      ...t,
      columns: t.columns.filter((c) => c.id !== colId),
    }));
  };

  const handleRunQuery = () => {
    setQueryResult(runBaseQuery(data, queryText));
  };

  const handleExportCsv = () => {
    if (!activeTable) return;
    triggerTextDownload(
      `${sanitizeFilename(title)}-${sanitizeFilename(activeTable.name)}.csv`,
      baseTableToCsv(activeTable),
      'text/csv;charset=utf-8'
    );
    onNotify?.(`Tabela "${activeTable.name}" exportada em CSV.`);
  };

  const handleInsertWikitext = () => {
    if (!activeTable) return;
    onInsertWikitext(baseTableToWikitext(activeTable), `Tabela "${activeTable.name}"`);
  };

  if (!activeTable) return null;

  const safeFormIndex = Math.min(formIndex, Math.max(0, activeTable.rows.length - 1));
  const currentFormRow = activeTable.rows[safeFormIndex];

  const tabBtn = (id: typeof view, label: string, Icon: React.ComponentType<{ className?: string }>) => (
    <button
      key={id}
      type="button"
      onClick={() => setView(id)}
      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded border whitespace-nowrap shrink-0 ${
        view === id
          ? 'bg-violet-600 text-white border-violet-600'
          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-2 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
        {tabBtn('grid', 'Grade', Table2)}
        {tabBtn('form', 'Formulário', FileText)}
        {tabBtn('schema', 'Estrutura', Columns)}
        {tabBtn('query', 'Consulta SQL', Play)}

        <div className="flex-1" />

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>
        <button
          type="button"
          onClick={handleInsertWikitext}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-violet-600 text-white hover:bg-violet-700 whitespace-nowrap"
        >
          <FileCode2 className="w-3.5 h-3.5" />
          <span>Inserir no Artigo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
        {/* Tables sidebar */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-3 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
            <Database className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
            <span>Tabelas ({data.tables.length})</span>
          </div>

          <div className="space-y-1">
            {data.tables.map((t) => (
              <div
                key={t.id}
                className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded text-xs ${
                  t.id === activeTable.id
                    ? 'bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300 font-semibold border border-violet-200 dark:border-violet-800'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveTableId(t.id);
                    setQueryText(`SELECT * FROM ${t.name} LIMIT 20`);
                    setQueryResult(null);
                  }}
                  className="flex-1 text-left truncate"
                >
                  {t.name} <span className="text-[10px] opacity-65 font-mono tabular-nums">({t.rows.length})</span>
                </button>
                {data.tables.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTable(t.id)}
                    className="p-0.5 text-slate-400 hover:text-rose-600"
                    title="Excluir tabela"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex gap-1">
            <input
              type="text"
              value={newTableName}
              onChange={(e) => setNewTableName(e.target.value)}
              placeholder="Nova tabela..."
              className="flex-1 min-w-0 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleAddTable}
              className="px-2 py-1 rounded bg-violet-600 text-white hover:bg-violet-700"
              title="Criar tabela"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>

        {/* Main view */}
        <div className="lg:col-span-9 p-4 space-y-3 overflow-hidden">
          {view === 'grid' && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={`Filtrar registros em ${activeTable.name}...`}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Novo registro</span>
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
                <table className="w-full border-collapse text-xs min-w-[600px]">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                      {activeTable.columns.map((col) => (
                        <th
                          key={col.id}
                          className="border-b border-slate-200 dark:border-slate-700 px-2.5 py-2 text-left font-semibold text-slate-700 dark:text-slate-200"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setSortCol((prev) =>
                                prev?.id === col.id
                                  ? { id: col.id, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
                                  : { id: col.id, dir: 'asc' }
                              )
                            }
                            className="inline-flex items-center gap-1 hover:text-violet-600"
                          >
                            <span>{col.name}</span>
                            <ArrowUpDown className="w-3 h-3 opacity-50" />
                          </button>
                        </th>
                      ))}
                      <th className="w-10 border-b border-slate-200 dark:border-slate-700" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {filteredRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={activeTable.columns.length + 1}
                          className="py-8 text-center text-slate-500"
                        >
                          Nenhum registro encontrado. Clique em “Novo registro” para adicionar.
                        </td>
                      </tr>
                    ) : (
                      filteredRows.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          {activeTable.columns.map((col) => {
                            const val = row.values[col.id];
                            return (
                              <td key={col.id} className="px-2 py-1.5">
                                {col.type === 'boolean' ? (
                                  <input
                                    type="checkbox"
                                    checked={Boolean(val)}
                                    onChange={(e) => handleUpdateCell(row.id, col, e.target.checked)}
                                    className="rounded border-slate-300"
                                  />
                                ) : (
                                  <input
                                    type={col.type === 'number' ? 'number' : col.type === 'date' ? 'date' : 'text'}
                                    value={val === undefined ? '' : String(val)}
                                    onChange={(e) => handleUpdateCell(row.id, col, e.target.value)}
                                    className="w-full px-1.5 py-1 rounded border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-violet-500 bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none tabular-nums"
                                  />
                                )}
                              </td>
                            );
                          })}
                          <td className="px-2 py-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(row.id)}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="Excluir registro"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {view === 'form' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setFormIndex((i) => Math.max(0, i - 1))}
                    disabled={safeFormIndex === 0}
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-35"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    Registro {activeTable.rows.length === 0 ? 0 : safeFormIndex + 1} de {activeTable.rows.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormIndex((i) => Math.min(activeTable.rows.length - 1, i + 1))}
                    disabled={safeFormIndex >= activeTable.rows.length - 1}
                    className="p-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-35"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded bg-violet-600 text-white hover:bg-violet-700"
                  >
                    <Plus className="w-3.5 h-3.5" /> Novo
                  </button>
                  {currentFormRow && (
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(currentFormRow.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
                  )}
                </div>
              </div>

              {!currentFormRow ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Tabela vazia. Clique em “Novo” para criar o primeiro registro.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
                  {activeTable.columns.map((col) => {
                    const val = currentFormRow.values[col.id];
                    return (
                      <div key={col.id}>
                        <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                          {col.name} <span className="opacity-60">({COLUMN_TYPES.find((t) => t.id === col.type)?.label})</span>
                        </label>
                        {col.type === 'boolean' ? (
                          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 pt-1">
                            <input
                              type="checkbox"
                              checked={Boolean(val)}
                              onChange={(e) => handleUpdateCell(currentFormRow.id, col, e.target.checked)}
                            />
                            <span>{val ? 'Sim' : 'Não'}</span>
                          </label>
                        ) : (
                          <input
                            type={col.type === 'number' ? 'number' : col.type === 'date' ? 'date' : 'text'}
                            value={val === undefined ? '' : String(val)}
                            onChange={(e) => handleUpdateCell(currentFormRow.id, col, e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {view === 'schema' && (
            <div className="space-y-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-200">
                        Coluna
                      </th>
                      <th className="px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-200">
                        Tipo
                      </th>
                      <th className="w-12 px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {activeTable.columns.map((col) => (
                      <tr key={col.id}>
                        <td className="px-3 py-2 font-mono text-slate-900 dark:text-slate-100">
                          {col.name}
                        </td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                          {COLUMN_TYPES.find((t) => t.id === col.type)?.label}
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteColumn(col.id)}
                            disabled={activeTable.columns.length <= 1}
                            className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Nome da nova coluna (ex.: autor)"
                  className="px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
                <select
                  value={newColType}
                  onChange={(e) => setNewColType(e.target.value as BaseColumnType)}
                  className="px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {COLUMN_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddColumn}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded bg-violet-600 text-white hover:bg-violet-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Adicionar coluna
                </button>
              </div>
            </div>
          )}

          {view === 'query' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  `SELECT * FROM ${activeTable.name} LIMIT 10`,
                  activeTable.name === 'Artigos'
                    ? 'SELECT titulo, palavras FROM Artigos WHERE revisado = true ORDER BY palavras DESC'
                    : `SELECT * FROM ${activeTable.name}`,
                ].map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => {
                      setQueryText(tpl);
                      setQueryResult(runBaseQuery(data, tpl));
                    }}
                    className="px-2 py-1 text-[10px] font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-violet-400"
                  >
                    {tpl}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500"
              />

              <button
                type="button"
                onClick={handleRunQuery}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-violet-600 text-white hover:bg-violet-700"
              >
                <Play className="w-3.5 h-3.5" /> Executar consulta
              </button>

              {queryResult?.error && (
                <div className="px-3 py-2 rounded border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
                  {queryResult.error}
                </div>
              )}

              {queryResult && !queryResult.error && (
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                      <tr>
                        {queryResult.columns.map((c) => (
                          <th key={c} className="px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-200">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {queryResult.rows.length === 0 ? (
                        <tr>
                          <td colSpan={queryResult.columns.length} className="py-6 text-center text-slate-500">
                            Consulta executada sem resultados.
                          </td>
                        </tr>
                      ) : (
                        queryResult.rows.map((r, i) => (
                          <tr key={i}>
                            {queryResult.columns.map((c) => (
                              <td key={c} className="px-3 py-1.5 font-mono tabular-nums text-slate-800 dark:text-slate-200">
                                {typeof r[c] === 'boolean' ? (r[c] ? 'Sim' : 'Não') : String(r[c] ?? '')}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                  <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 font-mono tabular-nums">
                    {queryResult.rows.length} linha(s) retornada(s)
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

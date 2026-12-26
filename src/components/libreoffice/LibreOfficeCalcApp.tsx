import React, { useMemo, useState, useRef } from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Plus,
  Trash2,
  Download,
  Upload,
  FileCode2,
  BarChart3,
  Table2,
  Percent,
  DollarSign,
  Hash,
} from 'lucide-react';
import { CalcCellFormat, CalcSheet, CalcWorkbook } from '../../types/libreoffice';
import {
  colIndexToLabel,
  csvToCells,
  evaluateSheet,
  formatCalcValue,
  getSheetBounds,
  makeCellKey,
  sheetToCsv,
  sheetToWikitext,
} from '../../utils/calcFormulaEngine';
import { sanitizeFilename, triggerTextDownload } from '../../utils/writerHelpers';

interface LibreOfficeCalcAppProps {
  title: string;
  data: CalcWorkbook;
  onChange: (next: CalcWorkbook) => void;
  onInsertWikitext: (wikitext: string, label: string) => void;
  onNotify?: (message: string) => void;
}

export const LibreOfficeCalcApp: React.FC<LibreOfficeCalcAppProps> = ({
  title,
  data,
  onChange,
  onInsertWikitext,
  onNotify,
}) => {
  const activeSheet =
    data.sheets.find((s) => s.id === data.activeSheetId) || data.sheets[0];

  const [selected, setSelected] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [editing, setEditing] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedKey = makeCellKey(selected.row, selected.col);
  const selectedCell = activeSheet.cells[selectedKey];
  const evaluated = useMemo(() => evaluateSheet(activeSheet), [activeSheet]);

  const updateSheet = (updater: (sheet: CalcSheet) => CalcSheet) => {
    onChange({
      ...data,
      sheets: data.sheets.map((s) => (s.id === activeSheet.id ? updater(s) : s)),
    });
  };

  const setCellRaw = (key: string, raw: string) => {
    updateSheet((sheet) => {
      const nextCells = { ...sheet.cells };
      if (raw === '' && !nextCells[key]?.format) {
        delete nextCells[key];
      } else {
        nextCells[key] = { ...nextCells[key], raw };
      }
      return { ...sheet, cells: nextCells };
    });
  };

  const toggleFormat = (patch: Partial<CalcCellFormat>) => {
    updateSheet((sheet) => {
      const cur = sheet.cells[selectedKey] || { raw: '' };
      return {
        ...sheet,
        cells: {
          ...sheet.cells,
          [selectedKey]: {
            ...cur,
            format: { ...cur.format, ...patch },
          },
        },
      };
    });
  };

  const handleAddSheet = () => {
    const id = `sheet-${Date.now().toString(36)}`;
    const newSheet: CalcSheet = {
      id,
      name: `Planilha ${data.sheets.length + 1}`,
      rowCount: 24,
      colCount: 10,
      cells: {},
    };
    onChange({ activeSheetId: id, sheets: [...data.sheets, newSheet] });
  };

  const handleDeleteSheet = (sheetId: string) => {
    if (data.sheets.length <= 1) return;
    const nextSheets = data.sheets.filter((s) => s.id !== sheetId);
    onChange({
      activeSheetId: nextSheets[0].id,
      sheets: nextSheets,
    });
  };

  const handleGridKeyDown = (e: React.KeyboardEvent, row: number, col: number) => {
    if (editing) {
      if (e.key === 'Enter') {
        e.preventDefault();
        setEditing(false);
        setSelected({ row: Math.min(activeSheet.rowCount - 1, row + 1), col });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setEditing(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected({ row: Math.min(activeSheet.rowCount - 1, row + 1), col });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected({ row: Math.max(0, row - 1), col });
    } else if (e.key === 'ArrowRight' || e.key === 'Tab') {
      e.preventDefault();
      setSelected({ row, col: Math.min(activeSheet.colCount - 1, col + 1) });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSelected({ row, col: Math.max(0, col - 1) });
    } else if (e.key === 'Enter' || e.key === 'F2') {
      e.preventDefault();
      setEditing(true);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      setCellRaw(makeCellKey(row, col), '');
    }
  };

  const handleExportCsv = () => {
    const csv = sheetToCsv(activeSheet);
    triggerTextDownload(`${sanitizeFilename(title)}-${sanitizeFilename(activeSheet.name)}.csv`, csv, 'text/csv;charset=utf-8');
    onNotify?.('Planilha exportada em CSV.');
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const imported = csvToCells(text);
      updateSheet((sheet) => ({
        ...sheet,
        cells: imported.cells,
        rowCount: imported.rowCount,
        colCount: imported.colCount,
      }));
      onNotify?.(`CSV "${file.name}" importado com sucesso.`);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleInsertWikitext = () => {
    const wiki = sheetToWikitext(activeSheet);
    if (!wiki) {
      onNotify?.('Adicione dados à planilha antes de inserir no artigo.');
      return;
    }
    onInsertWikitext(wiki, `Planilha "${activeSheet.name}"`);
  };

  // Build simple SVG bar chart from column A (labels) and first numeric column
  const chartData = useMemo(() => {
    const { maxRow, maxCol } = getSheetBounds(activeSheet);
    if (maxRow < 1 || maxCol < 1) return { labels: [], values: [], seriesName: '' };
    const startRow = typeof evaluated['B1']?.value === 'string' ? 1 : 0;
    const seriesCol = 1;
    const labels: string[] = [];
    const values: number[] = [];
    for (let r = startRow; r <= Math.min(maxRow, 15); r += 1) {
      const lbl = String(evaluated[makeCellKey(r, 0)]?.value ?? '');
      if (lbl.toLowerCase().includes('total')) continue;
      const val = Number(evaluated[makeCellKey(r, seriesCol)]?.value ?? NaN);
      if (lbl && Number.isFinite(val)) {
        labels.push(lbl);
        values.push(val);
      }
    }
    return {
      labels,
      values,
      seriesName: String(evaluated[makeCellKey(0, seriesCol)]?.value ?? colIndexToLabel(seriesCol)),
    };
  }, [activeSheet, evaluated]);

  const selectionSummary = useMemo(() => {
    const nums = Object.values(evaluated)
      .filter((r) => !r.error && typeof r.value === 'number')
      .map((r) => r.value as number);
    const sum = nums.reduce((a, b) => a + b, 0);
    return { count: nums.length, sum };
  }, [evaluated]);

  const fmt = selectedCell?.format || {};

  const btn =
    'inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap shrink-0';
  const btnIdle =
    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700';
  const btnOn =
    'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300';

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-2 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => toggleFormat({ bold: !fmt.bold })}
          title="Negrito"
          className={`${btn} ${fmt.bold ? btnOn : btnIdle}`}
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat({ italic: !fmt.italic })}
          title="Itálico"
          className={`${btn} ${fmt.italic ? btnOn : btnIdle}`}
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat({ underline: !fmt.underline })}
          title="Sublinhado"
          className={`${btn} ${fmt.underline ? btnOn : btnIdle}`}
        >
          <Underline className="w-3.5 h-3.5" />
        </button>

        <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

        <button
          type="button"
          onClick={() => toggleFormat({ align: 'left' })}
          className={`${btn} ${fmt.align === 'left' ? btnOn : btnIdle}`}
          title="Alinhar à esquerda"
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat({ align: 'center' })}
          className={`${btn} ${fmt.align === 'center' ? btnOn : btnIdle}`}
          title="Centralizar"
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat({ align: 'right' })}
          className={`${btn} ${fmt.align === 'right' ? btnOn : btnIdle}`}
          title="Alinhar à direita"
        >
          <AlignRight className="w-3.5 h-3.5" />
        </button>

        <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

        <button
          type="button"
          onClick={() => toggleFormat({ numberFormat: fmt.numberFormat === 'currency' ? 'auto' : 'currency' })}
          className={`${btn} ${fmt.numberFormat === 'currency' ? btnOn : btnIdle}`}
          title="Formato Moeda (R$)"
        >
          <DollarSign className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat({ numberFormat: fmt.numberFormat === 'percent' ? 'auto' : 'percent' })}
          className={`${btn} ${fmt.numberFormat === 'percent' ? btnOn : btnIdle}`}
          title="Formato Porcentagem"
        >
          <Percent className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleFormat({ numberFormat: fmt.numberFormat === 'number' ? 'auto' : 'number' })}
          className={`${btn} ${fmt.numberFormat === 'number' ? btnOn : btnIdle}`}
          title="Formato Numérico (0,00)"
        >
          <Hash className="w-3.5 h-3.5" />
        </button>

        <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

        <button
          type="button"
          onClick={() => updateSheet((s) => ({ ...s, rowCount: s.rowCount + 5 }))}
          className={`${btn} ${btnIdle}`}
        >
          <Plus className="w-3 h-3" />
          <span>5 linhas</span>
        </button>
        <button
          type="button"
          onClick={() => updateSheet((s) => ({ ...s, colCount: Math.min(26, s.colCount + 2) }))}
          className={`${btn} ${btnIdle}`}
        >
          <Plus className="w-3 h-3" />
          <span>2 cols</span>
        </button>
        <button
          type="button"
          onClick={() => setShowChart((v) => !v)}
          className={`${btn} ${showChart ? btnOn : btnIdle}`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Gráfico</span>
        </button>

        <div className="flex-1" />

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleImportCsv}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`${btn} ${btnIdle}`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Importar CSV</span>
        </button>
        <button type="button" onClick={handleExportCsv} className={`${btn} ${btnIdle}`}>
          <Download className="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>
        <button
          type="button"
          onClick={handleInsertWikitext}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-emerald-600 text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
        >
          <FileCode2 className="w-3.5 h-3.5" />
          <span>Inserir no Artigo</span>
        </button>
      </div>

      {/* Formula bar */}
      <div className="px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900">
        <span className="font-mono text-xs font-semibold px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 min-w-[56px] text-center border border-slate-200 dark:border-slate-700">
          {selectedKey}
        </span>
        <span className="font-serif italic text-sm text-slate-400 select-none">fx</span>
        <input
          type="text"
          value={selectedCell?.raw ?? ''}
          onChange={(e) => setCellRaw(selectedKey, e.target.value)}
          placeholder="Digite um valor ou fórmula (=SOMA(B2:B5), =MEDIA(B2:D2), =SE(B2>=10,&quot;OK&quot;,&quot;Baixo&quot;))"
          className="flex-1 text-xs font-mono px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      {/* Chart preview */}
      {showChart && (
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Gráfico de barras · Série: {chartData.seriesName || 'Coluna B'}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Baseado na coluna A (rótulos) e coluna B (valores)
            </span>
          </div>
          {chartData.values.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              Preencha rótulos na coluna A e números na coluna B para gerar o gráfico.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${Math.max(480, chartData.values.length * 88)} 200`}
                className="w-full h-48 max-w-3xl"
                role="img"
                aria-label="Gráfico de barras da planilha"
              >
                {(() => {
                  const maxVal = Math.max(...chartData.values.map((v) => Math.abs(v)), 1);
                  return chartData.values.map((v, i) => {
                    const barH = Math.max(4, (Math.max(0, v) / maxVal) * 135);
                    const x = 28 + i * 84;
                    const y = 160 - barH;
                    return (
                      <g key={i}>
                        <rect
                          x={x}
                          y={y}
                          width={52}
                          height={barH}
                          rx={4}
                          fill="#059669"
                          opacity={0.9}
                        />
                        <text
                          x={x + 26}
                          y={y - 6}
                          textAnchor="middle"
                          fontSize="10"
                          className="fill-slate-700 dark:fill-slate-200"
                        >
                          {v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
                        </text>
                        <text
                          x={x + 26}
                          y={178}
                          textAnchor="middle"
                          fontSize="10"
                          className="fill-slate-500 dark:fill-slate-400"
                        >
                          {chartData.labels[i].slice(0, 11)}
                        </text>
                      </g>
                    );
                  });
                })()}
                <line x1="16" y1="160" x2="100%" y2="160" className="stroke-slate-300 dark:stroke-slate-700" />
              </svg>
            </div>
          )}
        </div>
      )}

      {/* Grid */}
      <div className="overflow-auto max-h-[470px]">
        <table className="border-collapse table-fixed w-max min-w-full text-xs">
          <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800">
            <tr>
              <th className="w-10 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-400" />
              {Array.from({ length: activeSheet.colCount }, (_, c) => (
                <th
                  key={c}
                  className={`w-28 border border-slate-200 dark:border-slate-700 py-1 text-[11px] font-semibold select-none ${
                    selected.col === c
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {colIndexToLabel(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: activeSheet.rowCount }, (_, r) => (
              <tr key={r}>
                <td
                  className={`border border-slate-200 dark:border-slate-700 text-center text-[10px] font-mono tabular-nums select-none ${
                    selected.row === r
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {r + 1}
                </td>
                {Array.from({ length: activeSheet.colCount }, (_, c) => {
                  const key = makeCellKey(r, c);
                  const cell = activeSheet.cells[key];
                  const evalRes = evaluated[key];
                  const isSel = selected.row === r && selected.col === c;
                  const displayText = formatCalcValue(evalRes, cell?.format);
                  const isNum = typeof evalRes?.value === 'number';
                  const alignClass =
                    cell?.format?.align === 'center'
                      ? 'text-center'
                      : cell?.format?.align === 'right' || (!cell?.format?.align && isNum)
                      ? 'text-right'
                      : 'text-left';

                  return (
                    <td
                      key={key}
                      tabIndex={0}
                      onClick={() => setSelected({ row: r, col: c })}
                      onDoubleClick={() => {
                        setSelected({ row: r, col: c });
                        setEditing(true);
                      }}
                      onKeyDown={(e) => handleGridKeyDown(e, r, c)}
                      style={{
                        backgroundColor: !isSel && cell?.format?.bgColor ? cell.format.bgColor : undefined,
                      }}
                      className={`border border-slate-200 dark:border-slate-800 h-7 px-1.5 relative outline-none ${
                        isSel ? 'ring-2 ring-inset ring-emerald-600 z-[2]' : ''
                      } ${evalRes?.error ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-slate-900 dark:text-slate-100'} ${
                        cell?.format?.bgColor ? 'dark:!bg-slate-800/80' : ''
                      }`}
                    >
                      {isSel && editing ? (
                        <input
                          autoFocus
                          type="text"
                          value={cell?.raw ?? ''}
                          onChange={(e) => setCellRaw(key, e.target.value)}
                          onBlur={() => setEditing(false)}
                          onKeyDown={(e) => handleGridKeyDown(e, r, c)}
                          className="absolute inset-0 w-full h-full px-1.5 bg-white dark:bg-slate-900 text-xs font-mono focus:outline-none text-slate-900 dark:text-slate-100"
                        />
                      ) : (
                        <div
                          className={`truncate font-mono tabular-nums ${alignClass} ${
                            cell?.format?.bold ? 'font-bold' : ''
                          } ${cell?.format?.italic ? 'italic' : ''} ${
                            cell?.format?.underline ? 'underline' : ''
                          }`}
                          title={cell?.raw ? `${cell.raw} → ${displayText}` : ''}
                        >
                          {displayText}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sheet tabs + status footer */}
      <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {data.sheets.map((sheet) => (
            <div
              key={sheet.id}
              className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] ${
                sheet.id === activeSheet.id
                  ? 'bg-white dark:bg-slate-800 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <button
                type="button"
                onClick={() => onChange({ ...data, activeSheetId: sheet.id })}
                className="flex items-center gap-1 whitespace-nowrap"
              >
                <Table2 className="w-3 h-3" />
                <span>{sheet.name}</span>
              </button>
              {data.sheets.length > 1 && sheet.id === activeSheet.id && (
                <button
                  type="button"
                  onClick={() => handleDeleteSheet(sheet.id)}
                  title="Excluir planilha"
                  className="ml-0.5 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddSheet}
            title="Adicionar planilha"
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded border border-dashed border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Plus className="w-3 h-3" />
            <span>Nova aba</span>
          </button>
        </div>

        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Numéricas: {selectionSummary.count} · Soma: {selectionSummary.sum.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}
        </div>
      </div>
    </div>
  );
};

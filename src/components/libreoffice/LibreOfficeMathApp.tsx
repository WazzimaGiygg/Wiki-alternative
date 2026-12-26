import React, { useMemo, useState } from 'react';
import katex from 'katex';
import { Copy, FileCode2, ZoomIn, ZoomOut, Check } from 'lucide-react';
import { MathDocument, MathSyntaxMode } from '../../types/libreoffice';
import {
  MATH_QUICK_SYMBOLS,
  MATH_TEMPLATES,
  resolveToLatex,
  toWikitextMath,
} from '../../utils/starMathConverter';

interface LibreOfficeMathAppProps {
  title: string;
  data: MathDocument;
  onChange: (next: MathDocument) => void;
  onInsertWikitext: (wikitext: string, label: string) => void;
  onNotify?: (message: string) => void;
}

const CATEGORIES = ['Todos', 'Operadores', 'Álgebra', 'Cálculo', 'Matrizes', 'Símbolos'] as const;

export const LibreOfficeMathApp: React.FC<LibreOfficeMathAppProps> = ({
  title,
  data,
  onChange,
  onInsertWikitext,
  onNotify,
}) => {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Todos');
  const [zoom, setZoom] = useState(140);
  const [copied, setCopied] = useState<'none' | 'latex' | 'wiki'>('none');

  const latex = useMemo(() => resolveToLatex(data.expression, data.mode), [data.expression, data.mode]);

  const renderedHtml = useMemo(() => {
    if (!latex) return { html: '', error: '' };
    try {
      const html = katex.renderToString(latex, {
        displayMode: data.displayMode,
        throwOnError: true,
        trust: false,
        strict: 'ignore',
      });
      return { html, error: '' };
    } catch (err) {
      const fallback = katex.renderToString(latex, {
        displayMode: data.displayMode,
        throwOnError: false,
        trust: false,
      });
      return {
        html: fallback,
        error: err instanceof Error ? err.message : 'Sintaxe inválida.',
      };
    }
  }, [latex, data.displayMode]);

  const filteredTemplates = useMemo(
    () =>
      category === 'Todos'
        ? MATH_TEMPLATES
        : MATH_TEMPLATES.filter((t) => t.category === category),
    [category]
  );

  const insertToken = (token: string) => {
    const sep = data.expression && !data.expression.endsWith(' ') ? ' ' : '';
    onChange({ ...data, expression: `${data.expression}${sep}${token}` });
  };

  const handleCopy = async (kind: 'latex' | 'wiki') => {
    const text =
      kind === 'latex' ? latex : toWikitextMath(data.expression, data.mode, data.displayMode);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      onNotify?.(kind === 'latex' ? 'LaTeX copiado.' : 'Tag <math> copiada.');
      setTimeout(() => setCopied('none'), 1600);
    } catch {
      onNotify?.('Não foi possível copiar para a área de transferência.');
    }
  };

  const handleInsert = () => {
    const tag = toWikitextMath(data.expression, data.mode, data.displayMode);
    if (!tag) return;
    const output = data.caption.trim() ? `${tag}\n''${data.caption.trim()}''` : tag;
    onInsertWikitext(output, `Fórmula "${title}"`);
  };

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-2 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded border border-slate-200 dark:border-slate-700 overflow-hidden">
          {(['starmath', 'latex'] as MathSyntaxMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChange({ ...data, mode: m })}
              className={`px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                data.mode === m
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {m === 'starmath' ? 'StarMath' : 'LaTeX'}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 select-none">
          <input
            type="checkbox"
            checked={data.displayMode}
            onChange={(e) => onChange({ ...data, displayMode: e.target.checked })}
            className="rounded border-slate-300"
          />
          <span>Modo bloco</span>
        </label>

        <div className="flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(90, z - 15))}
            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono tabular-nums text-slate-500 w-9 text-center">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(220, z + 15))}
            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => handleCopy('latex')}
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          {copied === 'latex' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>Copiar LaTeX</span>
        </button>
        <button
          type="button"
          onClick={() => handleCopy('wiki')}
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          {copied === 'wiki' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{'<math>'}</span>
        </button>
        <button
          type="button"
          onClick={handleInsert}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-indigo-600 text-white hover:bg-indigo-700 whitespace-nowrap"
        >
          <FileCode2 className="w-3.5 h-3.5" />
          <span>Inserir no Artigo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Sidebar symbols & templates */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-3 space-y-3">
          <div>
            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Símbolos rápidos
            </div>
            <div className="grid grid-cols-8 gap-1">
              {MATH_QUICK_SYMBOLS.map((sym) => (
                <button
                  key={sym.label}
                  type="button"
                  onClick={() => insertToken(data.mode === 'starmath' ? sym.starmath : sym.latex)}
                  title={data.mode === 'starmath' ? sym.starmath : sym.latex}
                  className="h-7 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
                >
                  {sym.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                Modelos StarMath / LaTeX
              </span>
            </div>
            <div className="flex flex-wrap gap-1 mb-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2 py-0.5 text-[10px] rounded ${
                    category === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {filteredTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      expression: data.mode === 'starmath' ? tpl.starmath : tpl.latex,
                    })
                  }
                  className="w-full text-left px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400"
                >
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-100">
                    {tpl.label}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    {data.mode === 'starmath' ? tpl.starmath : tpl.latex}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Preview + editor */}
        <div className="lg:col-span-8 p-4 flex flex-col gap-4">
          <div className="min-h-[210px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 overflow-x-auto">
            {renderedHtml.html ? (
              <div
                style={{ fontSize: `${zoom}%` }}
                className="text-slate-900 dark:text-slate-100"
                dangerouslySetInnerHTML={{ __html: renderedHtml.html }}
              />
            ) : (
              <span className="text-xs text-slate-400">
                Digite uma expressão StarMath ou LaTeX abaixo.
              </span>
            )}
            {data.caption && (
              <p className="mt-4 text-xs italic text-slate-500 dark:text-slate-400">
                {data.caption}
              </p>
            )}
          </div>

          {renderedHtml.error && (
            <div className="px-3 py-2 rounded border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-300">
              Aviso de sintaxe: {renderedHtml.error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
              Expressão ({data.mode === 'starmath' ? 'StarMath — LibreOffice Math' : 'LaTeX'})
            </label>
            <textarea
              rows={4}
              value={data.expression}
              onChange={(e) => onChange({ ...data, expression: e.target.value })}
              placeholder="Ex.: sum from{i=1} to{n} i = {n(n+1)} over {2}"
              className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                Legenda opcional
              </label>
              <input
                type="text"
                value={data.caption}
                onChange={(e) => onChange({ ...data, caption: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                Saída LaTeX compilada
              </label>
              <div className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-600 dark:text-slate-300 truncate">
                {latex || '—'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

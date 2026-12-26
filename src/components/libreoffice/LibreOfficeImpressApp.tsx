import React, { useEffect, useState } from 'react';
import {
  Plus,
  Copy,
  Trash2,
  ChevronUp,
  ChevronDown,
  Play,
  Download,
  FileCode2,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  ImpressPresentation,
  ImpressSlide,
  SlideLayout,
  SlideThemeId,
} from '../../types/libreoffice';
import { createId, impressToWikitext } from '../../services/libreOfficeService';
import { sanitizeFilename, triggerTextDownload } from '../../utils/writerHelpers';

interface LibreOfficeImpressAppProps {
  title: string;
  data: ImpressPresentation;
  onChange: (next: ImpressPresentation) => void;
  onInsertWikitext: (wikitext: string, label: string) => void;
  onNotify?: (message: string) => void;
}

const SLIDE_THEMES: Record<
  SlideThemeId,
  { label: string; bg: string; text: string; muted: string; accent: string; htmlBg: string; htmlText: string; htmlAccent: string }
> = {
  claro: {
    label: 'Claro',
    bg: 'bg-white',
    text: 'text-slate-900',
    muted: 'text-slate-500',
    accent: 'text-amber-700',
    htmlBg: '#ffffff',
    htmlText: '#0f172a',
    htmlAccent: '#b45309',
  },
  ardosia: {
    label: 'Ardósia',
    bg: 'bg-slate-900',
    text: 'text-slate-50',
    muted: 'text-slate-300',
    accent: 'text-amber-400',
    htmlBg: '#0f172a',
    htmlText: '#f8fafc',
    htmlAccent: '#fbbf24',
  },
  azul: {
    label: 'Azul Editorial',
    bg: 'bg-blue-950',
    text: 'text-white',
    muted: 'text-blue-200',
    accent: 'text-sky-300',
    htmlBg: '#172554',
    htmlText: '#ffffff',
    htmlAccent: '#7dd3fc',
  },
  esmeralda: {
    label: 'Esmeralda',
    bg: 'bg-emerald-950',
    text: 'text-emerald-50',
    muted: 'text-emerald-200',
    accent: 'text-emerald-300',
    htmlBg: '#022c22',
    htmlText: '#ecfdf5',
    htmlAccent: '#6ee7b7',
  },
  sepia: {
    label: 'Sépia',
    bg: 'bg-amber-50',
    text: 'text-stone-900',
    muted: 'text-stone-600',
    accent: 'text-amber-800',
    htmlBg: '#fffbeb',
    htmlText: '#1c1917',
    htmlAccent: '#92400e',
  },
  noite: {
    label: 'Noite',
    bg: 'bg-zinc-950',
    text: 'text-zinc-100',
    muted: 'text-zinc-400',
    accent: 'text-rose-400',
    htmlBg: '#09090b',
    htmlText: '#f4f4f5',
    htmlAccent: '#fb7185',
  },
};

const LAYOUT_OPTIONS: Array<{ id: SlideLayout; label: string }> = [
  { id: 'title', label: 'Capa' },
  { id: 'bullets', label: 'Tópicos' },
  { id: 'two-column', label: 'Duas colunas' },
  { id: 'quote', label: 'Citação' },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export const LibreOfficeImpressApp: React.FC<LibreOfficeImpressAppProps> = ({
  title,
  data,
  onChange,
  onInsertWikitext,
  onNotify,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [presenting, setPresenting] = useState(false);

  const safeIndex = Math.min(activeIndex, Math.max(0, data.slides.length - 1));
  const activeSlide = data.slides[safeIndex];
  const theme = SLIDE_THEMES[data.theme] || SLIDE_THEMES.claro;

  useEffect(() => {
    if (!presenting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPresenting(false);
      else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(data.slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [presenting, data.slides.length]);

  const updateSlide = (patch: Partial<ImpressSlide>) => {
    onChange({
      ...data,
      slides: data.slides.map((s, idx) => (idx === safeIndex ? { ...s, ...patch } : s)),
    });
  };

  const addSlide = () => {
    const next: ImpressSlide = {
      id: createId('slide'),
      title: `Novo Slide ${data.slides.length + 1}`,
      body: 'Ponto principal 1\nPonto principal 2\nPonto principal 3',
      layout: 'bullets',
      notes: '',
    };
    const nextSlides = [...data.slides, next];
    onChange({ ...data, slides: nextSlides });
    setActiveIndex(nextSlides.length - 1);
  };

  const duplicateSlide = () => {
    const copy: ImpressSlide = { ...activeSlide, id: createId('slide') };
    const nextSlides = [...data.slides];
    nextSlides.splice(safeIndex + 1, 0, copy);
    onChange({ ...data, slides: nextSlides });
    setActiveIndex(safeIndex + 1);
  };

  const deleteSlide = () => {
    if (data.slides.length <= 1) return;
    const nextSlides = data.slides.filter((_, idx) => idx !== safeIndex);
    onChange({ ...data, slides: nextSlides });
    setActiveIndex(Math.max(0, safeIndex - 1));
  };

  const moveSlide = (delta: -1 | 1) => {
    const target = safeIndex + delta;
    if (target < 0 || target >= data.slides.length) return;
    const nextSlides = [...data.slides];
    const [item] = nextSlides.splice(safeIndex, 1);
    nextSlides.splice(target, 0, item);
    onChange({ ...data, slides: nextSlides });
    setActiveIndex(target);
  };

  const handleExportHtml = () => {
    const sections = data.slides
      .map(
        (s, i) => `
      <section class="slide">
        <div class="meta">${i + 1} / ${data.slides.length}</div>
        <h2>${escapeHtml(s.title)}</h2>
        ${s.subtitle ? `<p class="sub">${escapeHtml(s.subtitle)}</p>` : ''}
        ${
          s.layout === 'bullets'
            ? `<ul>${s.body
                .split('\n')
                .filter(Boolean)
                .map((l) => `<li>${escapeHtml(l.replace(/^[-*•]\s*/, ''))}</li>`)
                .join('')}</ul>`
            : s.layout === 'two-column'
            ? `<div class="cols"><div>${escapeHtml(s.body).replace(/\n/g, '<br/>')}</div><div>${escapeHtml(
                s.secondaryBody || ''
              ).replace(/\n/g, '<br/>')}</div></div>`
            : s.layout === 'quote'
            ? `<blockquote>“${escapeHtml(s.body)}”</blockquote>`
            : s.body
            ? `<p>${escapeHtml(s.body).replace(/\n/g, '<br/>')}</p>`
            : ''
        }
      </section>`
      )
      .join('\n');

    const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"/><title>${escapeHtml(
      title
    )}</title><style>
      body{margin:0;font-family:Inter,system-ui,sans-serif;background:#e2e8f0;padding:24px;}
      .slide{max-width:960px;aspect-ratio:16/9;margin:0 auto 24px;padding:48px 56px;box-sizing:border-box;border-radius:12px;background:${theme.htmlBg};color:${theme.htmlText};display:flex;flex-direction:column;justify-content:center;position:relative;box-shadow:0 8px 30px rgba(0,0,0,.12);}
      .meta{position:absolute;bottom:20px;right:28px;font-size:12px;opacity:.6;}
      h2{font-size:34px;margin:0 0 12px;color:${theme.htmlAccent};}
      .sub{font-size:20px;opacity:.8;margin:0;}
      ul{font-size:20px;line-height:1.6;}
      .cols{display:grid;grid-template-columns:1fr 1fr;gap:32px;font-size:18px;line-height:1.5;}
      blockquote{font-size:26px;font-style:italic;border-left:4px solid ${theme.htmlAccent};padding-left:20px;margin:12px 0;}
      @media print{body{background:#fff;padding:0}.slide{page-break-after:always;box-shadow:none;margin:0;border-radius:0;}}
    </style></head><body>${sections}</body></html>`;
    triggerTextDownload(`${sanitizeFilename(title)}.html`, html, 'text/html;charset=utf-8');
    onNotify?.('Apresentação exportada em HTML (pronta para imprimir ou projetar).');
  };

  const renderSlideCanvas = (slide: ImpressSlide, fullscreen = false) => {
    const pad = fullscreen ? 'p-12 md:p-16' : 'p-6 md:p-10';
    return (
      <div
        className={`w-full aspect-video rounded-lg border border-slate-200 dark:border-slate-700 ${theme.bg} ${theme.text} ${pad} flex flex-col justify-center relative overflow-hidden`}
      >
        {slide.layout === 'title' && (
          <div className="space-y-3 text-center max-w-2xl mx-auto">
            <h2 className={`${fullscreen ? 'text-4xl md:text-5xl' : 'text-2xl md:text-3xl'} font-bold tracking-tight ${theme.accent}`}>
              {slide.title || 'Sem título'}
            </h2>
            {slide.subtitle && (
              <p className={`${fullscreen ? 'text-xl' : 'text-sm md:text-base'} ${theme.muted}`}>
                {slide.subtitle}
              </p>
            )}
          </div>
        )}

        {slide.layout === 'bullets' && (
          <div className="space-y-4">
            <h2 className={`${fullscreen ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'} font-bold ${theme.accent}`}>
              {slide.title || 'Sem título'}
            </h2>
            <ul className={`space-y-2 list-disc pl-6 ${fullscreen ? 'text-xl md:text-2xl' : 'text-xs md:text-sm'}`}>
              {slide.body
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean)
                .map((line, i) => (
                  <li key={i}>{line.replace(/^[-*•]\s*/, '')}</li>
                ))}
            </ul>
          </div>
        )}

        {slide.layout === 'two-column' && (
          <div className="space-y-4">
            <h2 className={`${fullscreen ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'} font-bold ${theme.accent}`}>
              {slide.title || 'Sem título'}
            </h2>
            <div className={`grid grid-cols-2 gap-6 ${fullscreen ? 'text-lg md:text-xl' : 'text-xs md:text-sm'} leading-relaxed`}>
              <div className="whitespace-pre-line">{slide.body}</div>
              <div className="whitespace-pre-line">{slide.secondaryBody || ''}</div>
            </div>
          </div>
        )}

        {slide.layout === 'quote' && (
          <div className="max-w-2xl mx-auto space-y-4 text-center">
            <blockquote className={`${fullscreen ? 'text-2xl md:text-3xl' : 'text-base md:text-lg'} italic leading-relaxed`}>
              “{slide.body}”
            </blockquote>
            <div className={`text-xs md:text-sm font-medium ${theme.accent}`}>
              {slide.subtitle || slide.title}
            </div>
          </div>
        )}

        <div className={`absolute bottom-3 right-4 text-[10px] font-mono tabular-nums opacity-60 ${theme.muted}`}>
          {safeIndex + 1} / {data.slides.length}
        </div>
      </div>
    );
  };

  const btn =
    'inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0';

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-2 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={addSlide} className={btn}>
          <Plus className="w-3.5 h-3.5" />
          <span>Novo slide</span>
        </button>
        <button type="button" onClick={duplicateSlide} className={btn}>
          <Copy className="w-3.5 h-3.5" />
          <span>Duplicar</span>
        </button>
        <button
          type="button"
          onClick={() => moveSlide(-1)}
          disabled={safeIndex === 0}
          className={`${btn} disabled:opacity-35`}
          title="Mover para cima"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => moveSlide(1)}
          disabled={safeIndex >= data.slides.length - 1}
          className={`${btn} disabled:opacity-35`}
          title="Mover para baixo"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={deleteSlide}
          disabled={data.slides.length <= 1}
          className={`${btn} disabled:opacity-35 hover:text-rose-600`}
          title="Excluir slide"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

        <label className="text-[11px] text-slate-500 dark:text-slate-400">Layout</label>
        <select
          value={activeSlide.layout}
          onChange={(e) => updateSlide({ layout: e.target.value as SlideLayout })}
          className="text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-slate-700 dark:text-slate-200"
        >
          {LAYOUT_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>

        <label className="text-[11px] text-slate-500 dark:text-slate-400">Tema</label>
        <select
          value={data.theme}
          onChange={(e) => onChange({ ...data, theme: e.target.value as SlideThemeId })}
          className="text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-slate-700 dark:text-slate-200"
        >
          {Object.entries(SLIDE_THEMES).map(([id, t]) => (
            <option key={id} value={id}>
              {t.label}
            </option>
          ))}
        </select>

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => setPresenting(true)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-amber-600 text-white hover:bg-amber-700 whitespace-nowrap shrink-0"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Apresentar</span>
        </button>
        <button type="button" onClick={handleExportHtml} className={btn}>
          <Download className="w-3.5 h-3.5" />
          <span>HTML</span>
        </button>
        <button
          type="button"
          onClick={() => onInsertWikitext(impressToWikitext(title, data), `Apresentação "${title}"`)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          <FileCode2 className="w-3.5 h-3.5" />
          <span>Inserir no Artigo</span>
        </button>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
        {/* Thumbnails rail */}
        <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-2.5 flex lg:flex-col gap-2 overflow-auto max-h-40 lg:max-h-[580px]">
          {data.slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 w-40 lg:w-full text-left rounded-md border p-1.5 transition-colors ${
                idx === safeIndex
                  ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'
              }`}
            >
              <div className={`aspect-video rounded px-2 py-1.5 ${theme.bg} ${theme.text} flex flex-col justify-center overflow-hidden`}>
                <div className={`text-[10px] font-semibold truncate ${theme.accent}`}>
                  {slide.title || 'Sem título'}
                </div>
                <div className={`text-[8px] line-clamp-2 opacity-75 ${theme.muted}`}>
                  {slide.subtitle || slide.body}
                </div>
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums">Slide {idx + 1}</span>
                <span>{LAYOUT_OPTIONS.find((l) => l.id === slide.layout)?.label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Stage & editor */}
        <div className="lg:col-span-9 p-4 space-y-4">
          {renderSlideCanvas(activeSlide)}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                Título do slide
              </label>
              <input
                type="text"
                value={activeSlide.title}
                onChange={(e) => updateSlide({ title: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>

            {(activeSlide.layout === 'title' || activeSlide.layout === 'quote') && (
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {activeSlide.layout === 'quote' ? 'Autor / Fonte' : 'Subtítulo'}
                </label>
                <input
                  type="text"
                  value={activeSlide.subtitle || ''}
                  onChange={(e) => updateSlide({ subtitle: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            )}

            <div className={activeSlide.layout === 'two-column' ? '' : 'md:col-span-2'}>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                {activeSlide.layout === 'bullets'
                  ? 'Tópicos (um por linha)'
                  : activeSlide.layout === 'two-column'
                  ? 'Coluna esquerda'
                  : activeSlide.layout === 'quote'
                  ? 'Texto da citação'
                  : 'Conteúdo complementar'}
              </label>
              <textarea
                rows={4}
                value={activeSlide.body}
                onChange={(e) => updateSlide({ body: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 resize-y"
              />
            </div>

            {activeSlide.layout === 'two-column' && (
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Coluna direita
                </label>
                <textarea
                  rows={4}
                  value={activeSlide.secondaryBody || ''}
                  onChange={(e) => updateSlide({ secondaryBody: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 resize-y"
                />
              </div>
            )}

            <div className="md:col-span-2">
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                Notas do apresentador
              </label>
              <textarea
                rows={2}
                value={activeSlide.notes}
                onChange={(e) => updateSlide({ notes: e.target.value })}
                placeholder="Anotações visíveis apenas durante a edição..."
                className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen slideshow overlay */}
      {presenting && (
        <div className="fixed inset-0 z-[120] bg-slate-950 flex flex-col justify-between p-4 md:p-8">
          <div className="flex items-center justify-between text-slate-300 text-xs">
            <span className="font-medium">{title}</span>
            <button
              type="button"
              onClick={() => setPresenting(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white"
            >
              <X className="w-4 h-4" />
              <span>Sair (Esc)</span>
            </button>
          </div>
          <div className="max-w-6xl w-full mx-auto my-auto">
            {renderSlideCanvas(activeSlide, true)}
          </div>
          <div className="flex items-center justify-center gap-4 text-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={safeIndex === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-35"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>
            <span className="font-mono tabular-nums">
              {safeIndex + 1} / {data.slides.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(data.slides.length - 1, i + 1))}
              disabled={safeIndex >= data.slides.length - 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-35"
            >
              Próximo
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

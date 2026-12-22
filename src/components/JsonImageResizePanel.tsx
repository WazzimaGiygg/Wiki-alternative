import React, { useEffect, useState } from 'react';
import { Lock, Maximize2, RotateCcw, Unlock } from 'lucide-react';
import { calculateResizedDimensions, JSON_IMAGE_UPDATE_ID } from '../services/jsonImageService';

const QUICK_SIZE_PRESETS = [
  { label: '256×256', width: 256, height: 256 },
  { label: '512×512', width: 512, height: 512 },
  { label: '800×600', width: 800, height: 600 },
  { label: '1280×720', width: 1280, height: 720 },
];

const QUICK_SCALE_PRESETS = [
  { label: '50%', factor: 0.5 },
  { label: '75%', factor: 0.75 },
  { label: '100%', factor: 1 },
];

interface JsonImageResizePanelProps {
  currentWidth: number;
  currentHeight: number;
  originalWidth: number;
  originalHeight: number;
  isApplying?: boolean;
  compact?: boolean;
  title?: string;
  onApplyResize: (width: number, height: number) => void | Promise<void>;
  onResetOriginal?: () => void | Promise<void>;
}

export const JsonImageResizePanel: React.FC<JsonImageResizePanelProps> = ({
  currentWidth,
  currentHeight,
  originalWidth,
  originalHeight,
  isApplying = false,
  compact = false,
  title = 'Redimensionar imagem para JSON',
  onApplyResize,
  onResetOriginal,
}) => {
  const [widthInput, setWidthInput] = useState(currentWidth);
  const [heightInput, setHeightInput] = useState(currentHeight);
  const [lockAspectRatio, setLockAspectRatio] = useState(true);

  useEffect(() => {
    setWidthInput(currentWidth);
    setHeightInput(currentHeight);
  }, [currentWidth, currentHeight]);

  const handleWidthChange = (val: number) => {
    if (!Number.isFinite(val)) return;
    setWidthInput(val);
    if (lockAspectRatio && val > 0) {
      const next = calculateResizedDimensions(currentWidth, currentHeight, val, null, true);
      setHeightInput(next.height);
    }
  };

  const handleHeightChange = (val: number) => {
    if (!Number.isFinite(val)) return;
    setHeightInput(val);
    if (lockAspectRatio && val > 0) {
      const next = calculateResizedDimensions(currentWidth, currentHeight, null, val, true);
      setWidthInput(next.width);
    }
  };

  const safeW = Math.max(16, Math.min(2048, Math.round(widthInput || currentWidth)));
  const safeH = Math.max(16, Math.min(2048, Math.round(heightInput || currentHeight)));
  const hasChange = safeW !== Math.round(currentWidth) || safeH !== Math.round(currentHeight);
  const isResizedFromOriginal =
    Math.round(currentWidth) !== Math.round(originalWidth) ||
    Math.round(currentHeight) !== Math.round(originalHeight);

  return (
    <div
      className={`rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/50 dark:bg-emerald-950/25 ${
        compact ? 'p-2.5 space-y-2' : 'p-3.5 space-y-3'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-200">
          <Maximize2 size={13} className="text-emerald-600 dark:text-emerald-400" />
          <span>{title}</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
          <span>
            {originalWidth}×{originalHeight} →{' '}
            <strong className="text-emerald-700 dark:text-emerald-300">
              {currentWidth}×{currentHeight}px
            </strong>
          </span>
          {!compact && <span className="text-emerald-700/80 dark:text-emerald-400/80">{JSON_IMAGE_UPDATE_ID}</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 items-end">
        <label className="block space-y-1 text-[11px]">
          <span className="text-slate-600 dark:text-slate-400 font-medium">Largura (px)</span>
          <input
            type="number"
            min={16}
            max={2048}
            value={widthInput}
            onChange={(e) => handleWidthChange(Number(e.target.value))}
            className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono tabular-nums text-xs"
          />
        </label>

        <label className="block space-y-1 text-[11px]">
          <span className="text-slate-600 dark:text-slate-400 font-medium">Altura (px)</span>
          <input
            type="number"
            min={16}
            max={2048}
            value={heightInput}
            onChange={(e) => handleHeightChange(Number(e.target.value))}
            className="w-full px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono tabular-nums text-xs"
          />
        </label>

        <button
          type="button"
          onClick={() => setLockAspectRatio((v) => !v)}
          className={`col-span-2 sm:col-span-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium flex items-center justify-center gap-1 transition cursor-pointer ${
            lockAspectRatio
              ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-100/70 dark:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
          }`}
        >
          {lockAspectRatio ? <Lock size={12} /> : <Unlock size={12} />}
          <span>{lockAspectRatio ? 'Proporção' : 'Livre'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {QUICK_SIZE_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            disabled={isApplying}
            onClick={() => {
              setWidthInput(p.width);
              setHeightInput(p.height);
              void onApplyResize(p.width, p.height);
            }}
            className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-mono tabular-nums text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
          >
            {p.label}
          </button>
        ))}
        {QUICK_SCALE_PRESETS.map((sp) => (
          <button
            key={sp.label}
            type="button"
            disabled={isApplying}
            onClick={() => {
              const w = Math.max(16, Math.min(2048, Math.round(originalWidth * sp.factor)));
              const h = Math.max(16, Math.min(2048, Math.round(originalHeight * sp.factor)));
              setWidthInput(w);
              setHeightInput(h);
              void onApplyResize(w, h);
            }}
            className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300 cursor-pointer disabled:opacity-50"
          >
            {sp.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        {onResetOriginal && isResizedFromOriginal ? (
          <button
            type="button"
            disabled={isApplying}
            onClick={() => void onResetOriginal()}
            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw size={11} />
            <span>Restaurar original</span>
          </button>
        ) : (
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            Reamostragem de alta qualidade (16–2048 px)
          </span>
        )}

        <button
          type="button"
          disabled={isApplying || !hasChange}
          onClick={() => void onApplyResize(safeW, safeH)}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer"
        >
          <Maximize2 size={12} />
          <span>{isApplying ? 'Redimensionando...' : 'Aplicar Redimensionamento'}</span>
        </button>
      </div>
    </div>
  );
};

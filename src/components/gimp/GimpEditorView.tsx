import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Brush,
  Circle,
  Copy,
  Crop,
  Download,
  Droplet,
  Eraser,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  FlipHorizontal2,
  FlipVertical2,
  FolderOpen,
  Grid3x3,
  History,
  Layers,
  Lock,
  Minus,
  MousePointer2,
  Move,
  PaintBucket,
  Palette,
  Pencil,
  Pipette,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Ruler,
  Save,
  Search,
  Sliders,
  Sparkles,
  Square,
  Stamp,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  Wand2,
  Wind,
  X,
  Merge,
  Maximize2,
  Check,
} from 'lucide-react';
import {
  GIMP_BLEND_MODES,
  GimpBlendMode,
  GimpChannelState,
  GimpColorAdjustments,
  GimpGradientKind,
  GimpHistogramData,
  GimpHistoryEntry,
  GimpLayer,
  GimpSavedProject,
  GimpSelectionRect,
  GimpShapeKind,
  GimpToolId,
} from '../../types/gimp';
import {
  applyColorAdjustmentsToPixels,
  applyFilterToPixels,
  computeFuzzySelectionBounds,
  computeHistogram,
  floodFillPixels,
  GimpQuickFilter,
  hexToRgba,
  isPixelInSelection,
  rgbaToHex,
} from '../../utils/gimpImageProcessing';
import {
  createGimpId,
  deleteGimpProject,
  loadGimpProjects,
  upsertGimpProject,
} from '../../services/gimpStorageService';

interface GimpEditorViewProps {
  onBackToApps?: () => void;
  onOpenJsonImageEditor?: () => void;
  onNotify?: (message: string, type: 'success' | 'warning' | 'info') => void;
}

type MenuKey = 'file' | 'edit' | 'select' | 'image' | 'layer' | 'colors' | 'filters' | 'view' | null;
type DockTab = 'layers' | 'history' | 'colors' | 'channels' | 'projects';

const MAX_HISTORY = 24;

const STUDIO_PALETTE = [
  '#000000', '#1f2937', '#4b5563', '#9ca3af', '#d1d5db', '#ffffff',
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
  '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6',
  '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#78350f', '#0f172a',
];

const DEFAULT_ADJUSTMENTS: GimpColorAdjustments = {
  brightness: 0,
  contrast: 0,
  hue: 0,
  saturation: 0,
  exposure: 0,
};

const TOOL_DEFS: Array<{
  id: GimpToolId;
  label: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'move', label: 'Mover camada', shortcut: 'M', icon: Move },
  { id: 'rect-select', label: 'Seleção retangular', shortcut: 'R', icon: Square },
  { id: 'ellipse-select', label: 'Seleção elíptica', shortcut: 'O', icon: Circle },
  { id: 'fuzzy-select', label: 'Varinha mágica', shortcut: 'U', icon: Wand2 },
  { id: 'crop', label: 'Cortar imagem', shortcut: 'C', icon: Crop },
  { id: 'picker', label: 'Conta-gotas', shortcut: 'I', icon: Pipette },
  { id: 'pencil', label: 'Lápis', shortcut: 'N', icon: Pencil },
  { id: 'brush', label: 'Pincel', shortcut: 'B', icon: Brush },
  { id: 'airbrush', label: 'Aerógrafo', shortcut: 'A', icon: Wind },
  { id: 'eraser', label: 'Borracha', shortcut: 'E', icon: Eraser },
  { id: 'bucket', label: 'Balde de tinta', shortcut: 'G', icon: PaintBucket },
  { id: 'gradient', label: 'Degradê', shortcut: 'L', icon: Sliders },
  { id: 'smudge', label: 'Borrar / Misturar', shortcut: 'S', icon: Droplet },
  { id: 'blur-tool', label: 'Desfoque local', shortcut: 'W', icon: Sparkles },
  { id: 'clone', label: 'Clonar (Alt+clique orig.)', shortcut: 'K', icon: Stamp },
  { id: 'text', label: 'Texto', shortcut: 'T', icon: Type },
  { id: 'shapes', label: 'Formas geométricas', shortcut: 'F', icon: MousePointer2 },
  { id: 'zoom', label: 'Lupa (Alt reduz)', shortcut: 'Z', icon: Search },
];

function createSolidCanvasDataUrl(width: number, height: number, fill: string | null): string {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  if (ctx && fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, width, height);
  }
  return c.toDataURL('image/png');
}

function createSampleArtwork(width = 960, height = 600): {
  layers: GimpLayer[];
  activeLayerId: string;
} {
  // Background gradient layer
  const bg = document.createElement('canvas');
  bg.width = width;
  bg.height = height;
  const bgCtx = bg.getContext('2d');
  if (bgCtx) {
    const grad = bgCtx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.55, '#1e3a5f');
    grad.addColorStop(1, '#3b82f6');
    bgCtx.fillStyle = grad;
    bgCtx.fillRect(0, 0, width, height);
  }

  // Horizon / mountain geometric layer
  const art = document.createElement('canvas');
  art.width = width;
  art.height = height;
  const artCtx = art.getContext('2d');
  if (artCtx) {
    // Sun glow
    const sun = artCtx.createRadialGradient(width * 0.72, height * 0.28, 12, width * 0.72, height * 0.28, 140);
    sun.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    sun.addColorStop(0.35, 'rgba(251, 191, 36, 0.55)');
    sun.addColorStop(1, 'rgba(251, 191, 36, 0)');
    artCtx.fillStyle = sun;
    artCtx.beginPath();
    artCtx.arc(width * 0.72, height * 0.28, 140, 0, Math.PI * 2);
    artCtx.fill();

    // Distant ridge
    artCtx.fillStyle = '#1e293b';
    artCtx.beginPath();
    artCtx.moveTo(0, height);
    artCtx.lineTo(0, height * 0.68);
    artCtx.lineTo(width * 0.2, height * 0.5);
    artCtx.lineTo(width * 0.38, height * 0.64);
    artCtx.lineTo(width * 0.58, height * 0.44);
    artCtx.lineTo(width * 0.82, height * 0.62);
    artCtx.lineTo(width, height * 0.52);
    artCtx.lineTo(width, height);
    artCtx.closePath();
    artCtx.fill();

    // Foreground ridge
    artCtx.fillStyle = '#090d16';
    artCtx.beginPath();
    artCtx.moveTo(0, height);
    artCtx.lineTo(0, height * 0.78);
    artCtx.lineTo(width * 0.28, height * 0.66);
    artCtx.lineTo(width * 0.49, height * 0.8);
    artCtx.lineTo(width * 0.74, height * 0.68);
    artCtx.lineTo(width, height * 0.76);
    artCtx.lineTo(width, height);
    artCtx.closePath();
    artCtx.fill();
  }

  // Title text layer
  const txt = document.createElement('canvas');
  txt.width = width;
  txt.height = height;
  const txtCtx = txt.getContext('2d');
  if (txtCtx) {
    txtCtx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    txtCtx.font = '700 48px "Plus Jakarta Sans", system-ui, sans-serif';
    txtCtx.fillText('Estúdio GIMP', 56, 118);
    txtCtx.fillStyle = 'rgba(226, 232, 240, 0.82)';
    txtCtx.font = '400 19px "Plus Jakarta Sans", system-ui, sans-serif';
    txtCtx.fillText('Camadas · Máscaras de seleção · Pincéis · Filtros · Canais RGB', 58, 152);
  }

  const bgId = createGimpId('layer');
  const artId = createGimpId('layer');
  const txtId = createGimpId('layer');

  // Bottom to top order in array
  return {
    layers: [
      {
        id: bgId,
        name: 'Fundo',
        visible: true,
        opacity: 100,
        blendMode: 'source-over',
        alphaLock: false,
        offsetX: 0,
        offsetY: 0,
        dataUrl: bg.toDataURL('image/png'),
      },
      {
        id: artId,
        name: 'Paisagem',
        visible: true,
        opacity: 100,
        blendMode: 'source-over',
        alphaLock: false,
        offsetX: 0,
        offsetY: 0,
        dataUrl: art.toDataURL('image/png'),
      },
      {
        id: txtId,
        name: 'Título',
        visible: true,
        opacity: 100,
        blendMode: 'source-over',
        alphaLock: false,
        offsetX: 0,
        offsetY: 0,
        dataUrl: txt.toDataURL('image/png'),
      },
    ],
    activeLayerId: artId,
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar imagem da camada.'));
    img.src = src;
  });
}

export const GimpEditorView: React.FC<GimpEditorViewProps> = ({
  onBackToApps,
  onOpenJsonImageEditor,
  onNotify,
}) => {
  const initialSample = useMemo(() => createSampleArtwork(960, 600), []);

  const [projectName, setProjectName] = useState('composicao-wiki.xcf');
  const [canvasWidth, setCanvasWidth] = useState(960);
  const [canvasHeight, setCanvasHeight] = useState(600);
  const [layers, setLayers] = useState<GimpLayer[]>(initialSample.layers);
  const [activeLayerId, setActiveLayerId] = useState<string>(initialSample.activeLayerId);

  const [history, setHistory] = useState<GimpHistoryEntry[]>([
    {
      id: createGimpId('hist'),
      label: 'Imagem inicial',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      width: 960,
      height: 600,
      layers: initialSample.layers,
      activeLayerId: initialSample.activeLayerId,
    },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Tool & options state
  const [activeTool, setActiveTool] = useState<GimpToolId>('brush');
  const [fgColor, setFgColor] = useState('#38bdf8');
  const [bgColor, setBgColor] = useState('#0f172a');
  const [brushSize, setBrushSize] = useState(18);
  const [brushOpacity, setBrushOpacity] = useState(90);
  const [brushHardness, setBrushHardness] = useState(75);
  const [fillTolerance, setFillTolerance] = useState(28);
  const [gradientKind, setGradientKind] = useState<GimpGradientKind>('linear');
  const [shapeKind, setShapeKind] = useState<GimpShapeKind>('rect');
  const [shapeFilled, setShapeFilled] = useState(true);
  const [shapeStrokeWidth, setShapeStrokeWidth] = useState(3);
  const [textContent, setTextContent] = useState('Texto da camada');
  const [textSize, setTextSize] = useState(36);
  const [textFont, setTextFont] = useState('Plus Jakarta Sans, sans-serif');
  const [textBold, setTextBold] = useState(true);
  const [textItalic, setTextItalic] = useState(false);

  // View & dock state
  const [zoom, setZoom] = useState(0.85);
  const [showRulers, setShowRulers] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [showLeftDock, setShowLeftDock] = useState(true);
  const [showRightDock, setShowRightDock] = useState(true);
  const [dockTab, setDockTab] = useState<DockTab>('layers');
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);

  // Selection, channels, clone source & cursor
  const [selection, setSelection] = useState<GimpSelectionRect | null>(null);
  const [channels, setChannels] = useState<GimpChannelState>({
    red: true,
    green: true,
    blue: true,
    alpha: true,
  });
  const [cloneSource, setCloneSource] = useState<{ x: number; y: number } | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [renamingLayerId, setRenamingLayerId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  // Dialogs & feedback
  const [showNewModal, setShowNewModal] = useState(false);
  const [newWidth, setNewWidth] = useState(800);
  const [newHeight, setNewHeight] = useState(600);
  const [newBg, setNewBg] = useState<'white' | 'transparent' | 'black' | 'fg'>('white');
  const [showResizeModal, setShowResizeModal] = useState(false);
  const [resizeW, setResizeW] = useState(960);
  const [resizeH, setResizeH] = useState(600);
  const [resizeLockRatio, setResizeLockRatio] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [exportQuality, setExportQuality] = useState(0.92);
  const [colorAdj, setColorAdj] = useState<GimpColorAdjustments>(DEFAULT_ADJUSTMENTS);
  const [histogram, setHistogram] = useState<GimpHistogramData | null>(null);
  const [savedProjects, setSavedProjects] = useState<GimpSavedProject[]>(() => loadGimpProjects());
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Canvas & image cache refs
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const layerCanvasCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const activeWorkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    cloneStartX?: number;
    cloneStartY?: number;
    origOffsetX?: number;
    origOffsetY?: number;
    snapshotBeforeDrag?: ImageData | null;
  }>({ active: false, startX: 0, startY: 0, lastX: 0, lastY: 0 });

  const notice = useCallback(
    (msg: string, type: 'success' | 'warning' | 'info' = 'info') => {
      setStatusNotice(msg);
      onNotify?.(msg, type);
      window.setTimeout(() => {
        setStatusNotice((prev) => (prev === msg ? null : prev));
      }, 3200);
    },
    [onNotify]
  );

  // Close menus on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Push history entry
  const pushHistory = useCallback(
    (label: string, nextLayers: GimpLayer[], nextW = canvasWidth, nextH = canvasHeight, nextActiveId = activeLayerId) => {
      const entry: GimpHistoryEntry = {
        id: createGimpId('hist'),
        label,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        width: nextW,
        height: nextH,
        layers: nextLayers.map((l) => ({ ...l })),
        activeLayerId: nextActiveId,
      };
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const updated = [...sliced, entry];
        if (updated.length > MAX_HISTORY) updated.shift();
        setHistoryIndex(updated.length - 1);
        return updated;
      });
    },
    [activeLayerId, canvasHeight, canvasWidth, historyIndex]
  );

  // Ensure layer offscreen canvases stay in sync
  const getOrCreateLayerCanvas = useCallback(
    async (layer: GimpLayer): Promise<HTMLCanvasElement> => {
      let off = layerCanvasCacheRef.current.get(layer.id);
      if (!off) {
        off = document.createElement('canvas');
        layerCanvasCacheRef.current.set(layer.id, off);
      }
      if (off.width !== canvasWidth || off.height !== canvasHeight) {
        off.width = canvasWidth;
        off.height = canvasHeight;
      }
      if (off.dataset.dataUrl !== layer.dataUrl) {
        const img = await loadImageElement(layer.dataUrl);
        const ctx = off.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvasWidth, canvasHeight);
          ctx.drawImage(img, 0, 0);
        }
        off.dataset.dataUrl = layer.dataUrl;
      }
      return off;
    },
    [canvasHeight, canvasWidth]
  );

  // Render composite canvas whenever layers, dims, or channels change
  const renderComposite = useCallback(
    async (overrideLayerId?: string, overrideCanvas?: HTMLCanvasElement, overrideOffset?: { x: number; y: number }) => {
      const display = displayCanvasRef.current;
      if (!display) return;
      if (display.width !== canvasWidth || display.height !== canvasHeight) {
        display.width = canvasWidth;
        display.height = canvasHeight;
      }
      const ctx = display.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      for (const layer of layers) {
        if (!layer.visible) continue;
        const srcCanvas =
          overrideLayerId === layer.id && overrideCanvas
            ? overrideCanvas
            : await getOrCreateLayerCanvas(layer);
        const ox = overrideLayerId === layer.id && overrideOffset ? overrideOffset.x : layer.offsetX;
        const oy = overrideLayerId === layer.id && overrideOffset ? overrideOffset.y : layer.offsetY;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity / 100));
        ctx.globalCompositeOperation = layer.blendMode;
        ctx.drawImage(srcCanvas, ox, oy);
        ctx.restore();
      }

      // Apply RGB / Alpha channel visibility filter
      if (!channels.red || !channels.green || !channels.blue || !channels.alpha) {
        const imgData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          if (!channels.red) d[i] = 0;
          if (!channels.green) d[i + 1] = 0;
          if (!channels.blue) d[i + 2] = 0;
          if (!channels.alpha) d[i + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);
      }

      // Compute histogram when colors dock tab is open
      if (dockTab === 'colors') {
        try {
          const histData = ctx.getImageData(0, 0, canvasWidth, canvasHeight).data;
          setHistogram(computeHistogram(histData));
        } catch {
          // ignore
        }
      }
    },
    [canvasHeight, canvasWidth, channels, dockTab, getOrCreateLayerCanvas, layers]
  );

  useEffect(() => {
    renderComposite();
  }, [renderComposite]);

  // Draw overlay (selection marching ants, grid, cursor ring, clone anchor)
  const renderOverlay = useCallback(
    (previewDraw?: (ctx: CanvasRenderingContext2D) => void) => {
      const overlay = overlayCanvasRef.current;
      if (!overlay) return;
      if (overlay.width !== canvasWidth || overlay.height !== canvasHeight) {
        overlay.width = canvasWidth;
        overlay.height = canvasHeight;
      }
      const ctx = overlay.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      if (showGrid) {
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
        const step = 40;
        for (let x = step; x < canvasWidth; x += step) {
          ctx.beginPath();
          ctx.moveTo(x + 0.5, 0);
          ctx.lineTo(x + 0.5, canvasHeight);
          ctx.stroke();
        }
        for (let y = step; y < canvasHeight; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y + 0.5);
          ctx.lineTo(canvasWidth, y + 0.5);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (selection && selection.width > 0 && selection.height > 0) {
        ctx.save();
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = '#ffffff';
        if (selection.kind === 'ellipse') {
          ctx.beginPath();
          ctx.ellipse(
            selection.x + selection.width / 2,
            selection.y + selection.height / 2,
            selection.width / 2,
            selection.height / 2,
            0,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          ctx.lineDashOffset = 5;
          ctx.strokeStyle = '#0f172a';
          ctx.stroke();
        } else {
          ctx.strokeRect(selection.x + 0.5, selection.y + 0.5, selection.width, selection.height);
          ctx.lineDashOffset = 5;
          ctx.strokeStyle = '#0f172a';
          ctx.strokeRect(selection.x + 0.5, selection.y + 0.5, selection.width, selection.height);
        }
        ctx.restore();
      }

      if (cloneSource && activeTool === 'clone') {
        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cloneSource.x - 9, cloneSource.y);
        ctx.lineTo(cloneSource.x + 9, cloneSource.y);
        ctx.moveTo(cloneSource.x, cloneSource.y - 9);
        ctx.lineTo(cloneSource.x, cloneSource.y + 9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cloneSource.x, cloneSource.y, 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (previewDraw) {
        ctx.save();
        previewDraw(ctx);
        ctx.restore();
      }

      if (
        cursorPos &&
        ['brush', 'pencil', 'eraser', 'airbrush', 'smudge', 'blur-tool', 'clone'].includes(activeTool)
      ) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cursorPos.x, cursorPos.y, Math.max(2, brushSize / 2), 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(15,23,42,0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cursorPos.x, cursorPos.y, Math.max(2, brushSize / 2) + 1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    },
    [activeTool, brushSize, canvasHeight, canvasWidth, cloneSource, cursorPos, selection, showGrid]
  );

  useEffect(() => {
    renderOverlay();
  }, [renderOverlay]);

  const activeLayer = useMemo(
    () => layers.find((l) => l.id === activeLayerId) || layers[layers.length - 1] || null,
    [activeLayerId, layers]
  );

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return { x: 0, y: 0 };
    const rect = overlay.getBoundingClientRect();
    const scaleX = canvasWidth / (rect.width || 1);
    const scaleY = canvasHeight / (rect.height || 1);
    return {
      x: Math.max(0, Math.min(canvasWidth, (e.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvasHeight, (e.clientY - rect.top) * scaleY)),
    };
  };

  const commitActiveCanvas = useCallback(
    (label: string, workCanvas: HTMLCanvasElement, targetLayerId: string) => {
      const dataUrl = workCanvas.toDataURL('image/png');
      workCanvas.dataset.dataUrl = dataUrl;
      layerCanvasCacheRef.current.set(targetLayerId, workCanvas);
      setLayers((prev) => {
        const next = prev.map((l) => (l.id === targetLayerId ? { ...l, dataUrl } : l));
        pushHistory(label, next, canvasWidth, canvasHeight, targetLayerId);
        return next;
      });
    },
    [canvasHeight, canvasWidth, pushHistory]
  );

  const drawBrushDab = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    isEraser: boolean,
    isHardPencil: boolean,
    alphaLock: boolean
  ) => {
    const r = Math.max(1, brushSize / 2);
    ctx.save();
    if (selection) {
      ctx.beginPath();
      if (selection.kind === 'ellipse') {
        ctx.ellipse(
          selection.x + selection.width / 2,
          selection.y + selection.height / 2,
          selection.width / 2,
          selection.height / 2,
          0,
          0,
          Math.PI * 2
        );
      } else {
        ctx.rect(selection.x, selection.y, selection.width, selection.height);
      }
      ctx.clip();
    }

    if (isEraser) {
      ctx.globalCompositeOperation = 'destination-out';
    } else if (alphaLock) {
      ctx.globalCompositeOperation = 'source-atop';
    }
    ctx.globalAlpha = Math.max(0.02, Math.min(1, brushOpacity / 100));

    if (isHardPencil) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x - r), Math.floor(y - r), Math.max(1, Math.round(brushSize)), Math.max(1, Math.round(brushSize)));
    } else if (brushHardness >= 95) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const [cr, cg, cb] = hexToRgba(color);
      const inner = r * (brushHardness / 100);
      const g = ctx.createRadialGradient(x, y, inner * 0.6, x, y, r);
      g.addColorStop(0, `rgba(${cr},${cg},${cb},1)`);
      g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctx.fillStyle = isEraser ? 'rgba(0,0,0,1)' : g;
      if (isEraser) {
        const eg = ctx.createRadialGradient(x, y, inner * 0.6, x, y, r);
        eg.addColorStop(0, 'rgba(0,0,0,1)');
        eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg;
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const handlePointerDown = async (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    setCursorPos(pt);
    setOpenMenu(null);

    if (activeTool === 'zoom') {
      setZoom((prev) => (e.altKey ? Math.max(0.25, +(prev - 0.15).toFixed(2)) : Math.min(4, +(prev + 0.25).toFixed(2))));
      return;
    }

    if (activeTool === 'picker') {
      const display = displayCanvasRef.current;
      if (!display) return;
      const ctx = display.getContext('2d');
      if (!ctx) return;
      const px = ctx.getImageData(Math.floor(pt.x), Math.floor(pt.y), 1, 1).data;
      const hex = rgbaToHex(px[0], px[1], px[2]);
      if (e.shiftKey) setBgColor(hex);
      else setFgColor(hex);
      notice(`Cor capturada: ${hex.toUpperCase()}`, 'info');
      return;
    }

    if (!activeLayer) return;

    if (activeTool === 'clone' && e.altKey) {
      setCloneSource({ x: Math.round(pt.x), y: Math.round(pt.y) });
      notice(`Origem de clonagem definida em (${Math.round(pt.x)}, ${Math.round(pt.y)}).`, 'info');
      return;
    }

    const workSrc = await getOrCreateLayerCanvas(activeLayer);
    const work = document.createElement('canvas');
    work.width = canvasWidth;
    work.height = canvasHeight;
    const wCtx = work.getContext('2d');
    if (!wCtx) return;
    wCtx.drawImage(workSrc, 0, 0);
    activeWorkCanvasRef.current = work;

    if (activeTool === 'fuzzy-select') {
      const imgData = wCtx.getImageData(0, 0, canvasWidth, canvasHeight);
      const bounds = computeFuzzySelectionBounds(imgData.data, canvasWidth, canvasHeight, pt.x - activeLayer.offsetX, pt.y - activeLayer.offsetY, fillTolerance);
      if (bounds) {
        setSelection({
          ...bounds,
          x: Math.max(0, bounds.x + activeLayer.offsetX),
          y: Math.max(0, bounds.y + activeLayer.offsetY),
        });
        notice(`Seleção por cor: ${bounds.width} × ${bounds.height} px`, 'info');
      }
      return;
    }

    if (activeTool === 'bucket') {
      const imgData = wCtx.getImageData(0, 0, canvasWidth, canvasHeight);
      const fillAlpha = Math.round((brushOpacity / 100) * 255);
      const localSelection = selection
        ? {
            ...selection,
            x: selection.x - activeLayer.offsetX,
            y: selection.y - activeLayer.offsetY,
          }
        : null;
      const count = floodFillPixels(
        imgData.data,
        canvasWidth,
        canvasHeight,
        pt.x - activeLayer.offsetX,
        pt.y - activeLayer.offsetY,
        hexToRgba(fgColor, fillAlpha),
        fillTolerance,
        localSelection
      );
      if (count > 0) {
        wCtx.putImageData(imgData, 0, 0);
        commitActiveCanvas('Balde de tinta', work, activeLayer.id);
      }
      return;
    }

    if (activeTool === 'text') {
      if (!textContent.trim()) return;
      wCtx.save();
      wCtx.fillStyle = fgColor;
      wCtx.globalAlpha = Math.max(0.05, brushOpacity / 100);
      wCtx.font = `${textItalic ? 'italic ' : ''}${textBold ? '700 ' : '400 '}${textSize}px ${textFont}`;
      wCtx.textBaseline = 'top';
      wCtx.fillText(textContent, pt.x - activeLayer.offsetX, pt.y - activeLayer.offsetY);
      wCtx.restore();
      commitActiveCanvas(`Texto: ${textContent.slice(0, 14)}`, work, activeLayer.id);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: pt.x,
      startY: pt.y,
      lastX: pt.x,
      lastY: pt.y,
      cloneStartX: cloneSource?.x,
      cloneStartY: cloneSource?.y,
      origOffsetX: activeLayer.offsetX,
      origOffsetY: activeLayer.offsetY,
      snapshotBeforeDrag:
        activeTool === 'clone' || activeTool === 'smudge' || activeTool === 'blur-tool'
          ? wCtx.getImageData(0, 0, canvasWidth, canvasHeight)
          : null,
    };

    const lx = pt.x - activeLayer.offsetX;
    const ly = pt.y - activeLayer.offsetY;

    if (activeTool === 'brush' || activeTool === 'pencil' || activeTool === 'eraser') {
      drawBrushDab(wCtx, lx, ly, fgColor, activeTool === 'eraser', activeTool === 'pencil', activeLayer.alphaLock);
      await renderComposite(activeLayer.id, work);
    } else if (activeTool === 'airbrush') {
      const r = Math.max(4, brushSize / 2);
      wCtx.save();
      wCtx.fillStyle = fgColor;
      wCtx.globalAlpha = (brushOpacity / 100) * 0.25;
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * r;
        wCtx.fillRect(lx + Math.cos(ang) * dist, ly + Math.sin(ang) * dist, 1.5, 1.5);
      }
      wCtx.restore();
      await renderComposite(activeLayer.id, work);
    }
  };

  const handlePointerMove = async (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    setCursorPos(pt);

    if (!dragRef.current.active || !activeLayer) {
      renderOverlay();
      return;
    }

    const work = activeWorkCanvasRef.current;
    const dxTotal = pt.x - dragRef.current.startX;
    const dyTotal = pt.y - dragRef.current.startY;

    if (activeTool === 'move') {
      const nx = Math.round((dragRef.current.origOffsetX ?? 0) + dxTotal);
      const ny = Math.round((dragRef.current.origOffsetY ?? 0) + dyTotal);
      await renderComposite(activeLayer.id, undefined, { x: nx, y: ny });
      dragRef.current.lastX = pt.x;
      dragRef.current.lastY = pt.y;
      return;
    }

    if (activeTool === 'rect-select' || activeTool === 'ellipse-select' || activeTool === 'crop') {
      const x = Math.min(dragRef.current.startX, pt.x);
      const y = Math.min(dragRef.current.startY, pt.y);
      const w = Math.abs(pt.x - dragRef.current.startX);
      const h = Math.abs(pt.y - dragRef.current.startY);
      renderOverlay((ctx) => {
        if (activeTool === 'crop') {
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);
          ctx.clearRect(x, y, w, h);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 0.5, y + 0.5, w, h);
        } else {
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          if (activeTool === 'ellipse-select') {
            ctx.beginPath();
            ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.strokeRect(x + 0.5, y + 0.5, w, h);
          }
        }
      });
      return;
    }

    if (activeTool === 'gradient') {
      renderOverlay((ctx) => {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dragRef.current.startX, dragRef.current.startY);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
        ctx.fillStyle = fgColor;
        ctx.beginPath();
        ctx.arc(dragRef.current.startX, dragRef.current.startY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = bgColor;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      return;
    }

    if (activeTool === 'shapes') {
      const x = Math.min(dragRef.current.startX, pt.x);
      const y = Math.min(dragRef.current.startY, pt.y);
      const w = Math.abs(pt.x - dragRef.current.startX);
      const h = Math.abs(pt.y - dragRef.current.startY);
      renderOverlay((ctx) => {
        ctx.globalAlpha = brushOpacity / 100;
        ctx.fillStyle = fgColor;
        ctx.strokeStyle = fgColor;
        ctx.lineWidth = shapeStrokeWidth;
        if (shapeKind === 'rect') {
          if (shapeFilled) ctx.fillRect(x, y, w, h);
          else ctx.strokeRect(x, y, w, h);
        } else if (shapeKind === 'ellipse') {
          ctx.beginPath();
          ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
          if (shapeFilled) ctx.fill();
          else ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(dragRef.current.startX, dragRef.current.startY);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }
      });
      return;
    }

    if (!work) return;
    const wCtx = work.getContext('2d');
    if (!wCtx) return;

    const x0 = dragRef.current.lastX - activeLayer.offsetX;
    const y0 = dragRef.current.lastY - activeLayer.offsetY;
    const x1 = pt.x - activeLayer.offsetX;
    const y1 = pt.y - activeLayer.offsetY;
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(1, brushSize * 0.2)));

    if (activeTool === 'brush' || activeTool === 'pencil' || activeTool === 'eraser') {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        drawBrushDab(
          wCtx,
          x0 + (x1 - x0) * t,
          y0 + (y1 - y0) * t,
          fgColor,
          activeTool === 'eraser',
          activeTool === 'pencil',
          activeLayer.alphaLock
        );
      }
      await renderComposite(activeLayer.id, work);
    } else if (activeTool === 'airbrush') {
      const r = Math.max(4, brushSize / 2);
      wCtx.save();
      wCtx.fillStyle = fgColor;
      wCtx.globalAlpha = (brushOpacity / 100) * 0.18;
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const d = Math.random() * r;
        wCtx.fillRect(x1 + Math.cos(ang) * d, y1 + Math.sin(ang) * d, 1.5, 1.5);
      }
      wCtx.restore();
      await renderComposite(activeLayer.id, work);
    } else if (activeTool === 'smudge') {
      const size = Math.max(8, Math.round(brushSize));
      const half = Math.floor(size / 2);
      wCtx.save();
      wCtx.globalAlpha = Math.max(0.15, (brushOpacity / 100) * 0.55);
      wCtx.drawImage(work, x0 - half, y0 - half, size, size, x1 - half, y1 - half, size, size);
      wCtx.restore();
      await renderComposite(activeLayer.id, work);
    } else if (activeTool === 'blur-tool') {
      const size = Math.max(10, Math.round(brushSize));
      const half = Math.floor(size / 2);
      const sx = Math.max(0, Math.floor(x1 - half));
      const sy = Math.max(0, Math.floor(y1 - half));
      const sw = Math.min(size, canvasWidth - sx);
      const sh = Math.min(size, canvasHeight - sy);
      if (sw > 2 && sh > 2) {
        const patch = wCtx.getImageData(sx, sy, sw, sh);
        applyFilterToPixels(patch.data, sw, sh, 'blur', 2, null);
        wCtx.putImageData(patch, sx, sy);
        await renderComposite(activeLayer.id, work);
      }
    } else if (activeTool === 'clone' && dragRef.current.cloneStartX != null && dragRef.current.cloneStartY != null) {
      const snap = dragRef.current.snapshotBeforeDrag;
      if (snap) {
        const temp = document.createElement('canvas');
        temp.width = canvasWidth;
        temp.height = canvasHeight;
        temp.getContext('2d')?.putImageData(snap, 0, 0);
        const r = Math.max(2, brushSize / 2);
        const srcX = dragRef.current.cloneStartX + (pt.x - dragRef.current.startX) - activeLayer.offsetX;
        const srcY = dragRef.current.cloneStartY + (pt.y - dragRef.current.startY) - activeLayer.offsetY;
        wCtx.save();
        wCtx.globalAlpha = Math.max(0.1, brushOpacity / 100);
        wCtx.beginPath();
        wCtx.arc(x1, y1, r, 0, Math.PI * 2);
        wCtx.clip();
        wCtx.drawImage(temp, srcX - r, srcY - r, r * 2, r * 2, x1 - r, y1 - r, r * 2, r * 2);
        wCtx.restore();
        await renderComposite(activeLayer.id, work);
      }
    }

    dragRef.current.lastX = pt.x;
    dragRef.current.lastY = pt.y;
  };

  const applyCropRect = async (rect: GimpSelectionRect) => {
    const x = Math.max(0, Math.floor(rect.x));
    const y = Math.max(0, Math.floor(rect.y));
    const w = Math.max(16, Math.min(canvasWidth - x, Math.round(rect.width)));
    const h = Math.max(16, Math.min(canvasHeight - y, Math.round(rect.height)));

    const nextLayers: GimpLayer[] = [];
    for (const layer of layers) {
      const src = await getOrCreateLayerCanvas(layer);
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const ctx = out.getContext('2d');
      if (ctx) {
        ctx.drawImage(src, layer.offsetX - x, layer.offsetY - y);
      }
      nextLayers.push({
        ...layer,
        offsetX: 0,
        offsetY: 0,
        dataUrl: out.toDataURL('image/png'),
      });
    }
    layerCanvasCacheRef.current.clear();
    setCanvasWidth(w);
    setCanvasHeight(h);
    setSelection(null);
    setLayers(nextLayers);
    pushHistory(`Cortar (${w}×${h})`, nextLayers, w, h, activeLayerId);
    notice(`Imagem cortada para ${w} × ${h} px.`, 'success');
  };

  const handlePointerUp = async (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || !activeLayer) return;
    const pt = getCanvasPoint(e);
    const { startX, startY, origOffsetX, origOffsetY } = dragRef.current;
    dragRef.current.active = false;
    const work = activeWorkCanvasRef.current;

    if (activeTool === 'move') {
      const nx = Math.round((origOffsetX ?? 0) + (pt.x - startX));
      const ny = Math.round((origOffsetY ?? 0) + (pt.y - startY));
      if (nx !== activeLayer.offsetX || ny !== activeLayer.offsetY) {
        setLayers((prev) => {
          const next = prev.map((l) => (l.id === activeLayer.id ? { ...l, offsetX: nx, offsetY: ny } : l));
          pushHistory('Mover camada', next);
          return next;
        });
      }
      return;
    }

    if (activeTool === 'rect-select' || activeTool === 'ellipse-select') {
      const w = Math.abs(pt.x - startX);
      const h = Math.abs(pt.y - startY);
      if (w < 4 || h < 4) {
        setSelection(null);
      } else {
        setSelection({
          x: Math.round(Math.min(startX, pt.x)),
          y: Math.round(Math.min(startY, pt.y)),
          width: Math.round(w),
          height: Math.round(h),
          kind: activeTool === 'ellipse-select' ? 'ellipse' : 'rect',
        });
      }
      renderOverlay();
      return;
    }

    if (activeTool === 'crop') {
      const w = Math.abs(pt.x - startX);
      const h = Math.abs(pt.y - startY);
      if (w >= 16 && h >= 16) {
        await applyCropRect({
          x: Math.min(startX, pt.x),
          y: Math.min(startY, pt.y),
          width: w,
          height: h,
          kind: 'rect',
        });
      }
      renderOverlay();
      return;
    }

    if (activeTool === 'gradient' && work) {
      const ctx = work.getContext('2d');
      if (ctx) {
        ctx.save();
        if (selection) {
          ctx.beginPath();
          if (selection.kind === 'ellipse') {
            ctx.ellipse(selection.x + selection.width / 2 - activeLayer.offsetX, selection.y + selection.height / 2 - activeLayer.offsetY, selection.width / 2, selection.height / 2, 0, 0, Math.PI * 2);
          } else {
            ctx.rect(selection.x - activeLayer.offsetX, selection.y - activeLayer.offsetY, selection.width, selection.height);
          }
          ctx.clip();
        }
        ctx.globalAlpha = brushOpacity / 100;
        const sx = startX - activeLayer.offsetX;
        const sy = startY - activeLayer.offsetY;
        const ex = pt.x - activeLayer.offsetX;
        const ey = pt.y - activeLayer.offsetY;
        const dist = Math.max(10, Math.hypot(ex - sx, ey - sy));
        const g =
          gradientKind === 'radial'
            ? ctx.createRadialGradient(sx, sy, 2, sx, sy, dist)
            : ctx.createLinearGradient(sx, sy, ex, ey);
        g.addColorStop(0, fgColor);
        g.addColorStop(1, bgColor);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        ctx.restore();
        commitActiveCanvas('Degradê', work, activeLayer.id);
      }
      renderOverlay();
      return;
    }

    if (activeTool === 'shapes' && work) {
      const ctx = work.getContext('2d');
      if (ctx) {
        const x = Math.min(startX, pt.x) - activeLayer.offsetX;
        const y = Math.min(startY, pt.y) - activeLayer.offsetY;
        const w = Math.abs(pt.x - startX);
        const h = Math.abs(pt.y - startY);
        ctx.save();
        ctx.globalAlpha = brushOpacity / 100;
        ctx.fillStyle = fgColor;
        ctx.strokeStyle = fgColor;
        ctx.lineWidth = shapeStrokeWidth;
        if (shapeKind === 'rect') {
          if (shapeFilled) ctx.fillRect(x, y, w, h);
          else ctx.strokeRect(x, y, w, h);
        } else if (shapeKind === 'ellipse') {
          ctx.beginPath();
          ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
          if (shapeFilled) ctx.fill();
          else ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(startX - activeLayer.offsetX, startY - activeLayer.offsetY);
          ctx.lineTo(pt.x - activeLayer.offsetX, pt.y - activeLayer.offsetY);
          ctx.stroke();
        }
        ctx.restore();
        commitActiveCanvas(`Forma: ${shapeKind}`, work, activeLayer.id);
      }
      renderOverlay();
      return;
    }

    if (work && ['brush', 'pencil', 'eraser', 'airbrush', 'smudge', 'blur-tool', 'clone'].includes(activeTool)) {
      const label = TOOL_DEFS.find((t) => t.id === activeTool)?.label || 'Traço';
      commitActiveCanvas(label, work, activeLayer.id);
    }
  };

  // Undo / Redo / History jump
  const jumpToHistory = (idx: number) => {
    const entry = history[idx];
    if (!entry) return;
    layerCanvasCacheRef.current.clear();
    setCanvasWidth(entry.width);
    setCanvasHeight(entry.height);
    setLayers(entry.layers.map((l) => ({ ...l })));
    setActiveLayerId(entry.activeLayerId);
    setHistoryIndex(idx);
  };

  const handleUndo = () => {
    if (historyIndex > 0) jumpToHistory(historyIndex - 1);
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) jumpToHistory(historyIndex + 1);
  };

  // Layer operations
  const handleAddLayer = () => {
    const id = createGimpId('layer');
    const newLayer: GimpLayer = {
      id,
      name: `Camada ${layers.length + 1}`,
      visible: true,
      opacity: 100,
      blendMode: 'source-over',
      alphaLock: false,
      offsetX: 0,
      offsetY: 0,
      dataUrl: createSolidCanvasDataUrl(canvasWidth, canvasHeight, null),
    };
    const next = [...layers, newLayer];
    setLayers(next);
    setActiveLayerId(id);
    pushHistory('Nova camada', next, canvasWidth, canvasHeight, id);
  };

  const handleDuplicateLayer = () => {
    if (!activeLayer) return;
    const id = createGimpId('layer');
    const copy: GimpLayer = { ...activeLayer, id, name: `${activeLayer.name} (cópia)` };
    const idx = layers.findIndex((l) => l.id === activeLayer.id);
    const next = [...layers];
    next.splice(idx + 1, 0, copy);
    setLayers(next);
    setActiveLayerId(id);
    pushHistory('Duplicar camada', next, canvasWidth, canvasHeight, id);
  };

  const handleDeleteLayer = (targetId = activeLayerId) => {
    if (layers.length <= 1) {
      notice('É necessário manter pelo menos uma camada.', 'warning');
      return;
    }
    const next = layers.filter((l) => l.id !== targetId);
    const nextActive = next[next.length - 1].id;
    layerCanvasCacheRef.current.delete(targetId);
    setLayers(next);
    setActiveLayerId(nextActive);
    pushHistory('Excluir camada', next, canvasWidth, canvasHeight, nextActive);
  };

  const handleMoveLayer = (direction: 'up' | 'down') => {
    const idx = layers.findIndex((l) => l.id === activeLayerId);
    if (idx === -1) return;
    const target = direction === 'up' ? idx + 1 : idx - 1;
    if (target < 0 || target >= layers.length) return;
    const next = [...layers];
    [next[idx], next[target]] = [next[target], next[idx]];
    setLayers(next);
    pushHistory(direction === 'up' ? 'Elevar camada' : 'Descer camada', next);
  };

  const handleMergeDown = async () => {
    const idx = layers.findIndex((l) => l.id === activeLayerId);
    if (idx <= 0) {
      notice('Não há camada abaixo para mesclar.', 'warning');
      return;
    }
    const top = layers[idx];
    const bottom = layers[idx - 1];
    const merged = document.createElement('canvas');
    merged.width = canvasWidth;
    merged.height = canvasHeight;
    const ctx = merged.getContext('2d');
    if (!ctx) return;

    const bottomCanvas = await getOrCreateLayerCanvas(bottom);
    const topCanvas = await getOrCreateLayerCanvas(top);
    ctx.save();
    ctx.globalAlpha = bottom.opacity / 100;
    ctx.globalCompositeOperation = bottom.blendMode;
    ctx.drawImage(bottomCanvas, bottom.offsetX, bottom.offsetY);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = top.opacity / 100;
    ctx.globalCompositeOperation = top.blendMode;
    ctx.drawImage(topCanvas, top.offsetX, top.offsetY);
    ctx.restore();

    const updatedBottom: GimpLayer = {
      ...bottom,
      opacity: 100,
      blendMode: 'source-over',
      offsetX: 0,
      offsetY: 0,
      dataUrl: merged.toDataURL('image/png'),
    };
    const next = [...layers.slice(0, idx - 1), updatedBottom, ...layers.slice(idx + 1)];
    layerCanvasCacheRef.current.delete(top.id);
    layerCanvasCacheRef.current.delete(bottom.id);
    setLayers(next);
    setActiveLayerId(updatedBottom.id);
    pushHistory('Mesclar camada abaixo', next, canvasWidth, canvasHeight, updatedBottom.id);
  };

  const handleFlattenImage = async () => {
    const out = document.createElement('canvas');
    out.width = canvasWidth;
    out.height = canvasHeight;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    for (const layer of layers) {
      if (!layer.visible) continue;
      const src = await getOrCreateLayerCanvas(layer);
      ctx.save();
      ctx.globalAlpha = layer.opacity / 100;
      ctx.globalCompositeOperation = layer.blendMode;
      ctx.drawImage(src, layer.offsetX, layer.offsetY);
      ctx.restore();
    }
    const id = createGimpId('layer');
    const flattened: GimpLayer = {
      id,
      name: 'Imagem achatada',
      visible: true,
      opacity: 100,
      blendMode: 'source-over',
      alphaLock: false,
      offsetX: 0,
      offsetY: 0,
      dataUrl: out.toDataURL('image/png'),
    };
    layerCanvasCacheRef.current.clear();
    setLayers([flattened]);
    setActiveLayerId(id);
    pushHistory('Achatar imagem', [flattened], canvasWidth, canvasHeight, id);
    notice('Todas as camadas visíveis foram achatadas.', 'success');
  };

  // Filters & color operations on active layer
  const applyLayerFilter = async (filter: GimpQuickFilter, label: string, param = 4) => {
    if (!activeLayer) return;
    const src = await getOrCreateLayerCanvas(activeLayer);
    const work = document.createElement('canvas');
    work.width = canvasWidth;
    work.height = canvasHeight;
    const ctx = work.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(src, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
    const localSelection = selection
      ? { ...selection, x: selection.x - activeLayer.offsetX, y: selection.y - activeLayer.offsetY }
      : null;
    applyFilterToPixels(imgData.data, canvasWidth, canvasHeight, filter, param, localSelection);
    ctx.putImageData(imgData, 0, 0);
    commitActiveCanvas(label, work, activeLayer.id);
    notice(`Filtro aplicado: ${label}.`, 'success');
  };

  const handleApplyColorAdjustments = async () => {
    if (!activeLayer) return;
    const src = await getOrCreateLayerCanvas(activeLayer);
    const work = document.createElement('canvas');
    work.width = canvasWidth;
    work.height = canvasHeight;
    const ctx = work.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(src, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
    const localSelection = selection
      ? { ...selection, x: selection.x - activeLayer.offsetX, y: selection.y - activeLayer.offsetY }
      : null;
    applyColorAdjustmentsToPixels(imgData.data, canvasWidth, canvasHeight, colorAdj, localSelection);
    ctx.putImageData(imgData, 0, 0);
    commitActiveCanvas('Ajustes de cor', work, activeLayer.id);
    setColorAdj(DEFAULT_ADJUSTMENTS);
    notice('Ajustes de cor aplicados à camada ativa.', 'success');
  };

  const handleFillLayer = async (color: string | null, label: string) => {
    if (!activeLayer) return;
    const src = await getOrCreateLayerCanvas(activeLayer);
    const work = document.createElement('canvas');
    work.width = canvasWidth;
    work.height = canvasHeight;
    const ctx = work.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(src, 0, 0);
    const targetX = selection ? selection.x - activeLayer.offsetX : 0;
    const targetY = selection ? selection.y - activeLayer.offsetY : 0;
    const targetW = selection ? selection.width : canvasWidth;
    const targetH = selection ? selection.height : canvasHeight;
    if (color === null) {
      ctx.clearRect(targetX, targetY, targetW, targetH);
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(targetX, targetY, targetW, targetH);
    }
    commitActiveCanvas(label, work, activeLayer.id);
  };

  const handleTransformImage = async (kind: 'flipH' | 'flipV' | 'rotCW' | 'rotCCW' | 'rot180') => {
    const swapDims = kind === 'rotCW' || kind === 'rotCCW';
    const nextW = swapDims ? canvasHeight : canvasWidth;
    const nextH = swapDims ? canvasWidth : canvasHeight;

    const nextLayers: GimpLayer[] = [];
    for (const layer of layers) {
      const src = await getOrCreateLayerCanvas(layer);
      const out = document.createElement('canvas');
      out.width = nextW;
      out.height = nextH;
      const ctx = out.getContext('2d');
      if (ctx) {
        ctx.save();
        if (kind === 'flipH') {
          ctx.translate(nextW, 0);
          ctx.scale(-1, 1);
        } else if (kind === 'flipV') {
          ctx.translate(0, nextH);
          ctx.scale(1, -1);
        } else if (kind === 'rotCW') {
          ctx.translate(nextW, 0);
          ctx.rotate(Math.PI / 2);
        } else if (kind === 'rotCCW') {
          ctx.translate(0, nextH);
          ctx.rotate(-Math.PI / 2);
        } else {
          ctx.translate(nextW, nextH);
          ctx.rotate(Math.PI);
        }
        ctx.drawImage(src, 0, 0);
        ctx.restore();
      }
      nextLayers.push({ ...layer, offsetX: 0, offsetY: 0, dataUrl: out.toDataURL('image/png') });
    }
    layerCanvasCacheRef.current.clear();
    setCanvasWidth(nextW);
    setCanvasHeight(nextH);
    setSelection(null);
    setLayers(nextLayers);
    pushHistory(`Transformar (${kind})`, nextLayers, nextW, nextH, activeLayerId);
  };

  const handleScaleImage = async () => {
    const w = Math.max(16, Math.min(2048, Math.round(resizeW)));
    const h = Math.max(16, Math.min(2048, Math.round(resizeH)));
    const nextLayers: GimpLayer[] = [];
    for (const layer of layers) {
      const src = await getOrCreateLayerCanvas(layer);
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const ctx = out.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(src, 0, 0, w, h);
      }
      nextLayers.push({ ...layer, offsetX: 0, offsetY: 0, dataUrl: out.toDataURL('image/png') });
    }
    layerCanvasCacheRef.current.clear();
    setCanvasWidth(w);
    setCanvasHeight(h);
    setLayers(nextLayers);
    setShowResizeModal(false);
    pushHistory(`Escalar (${w}×${h})`, nextLayers, w, h, activeLayerId);
    notice(`Imagem redimensionada para ${w} × ${h} px.`, 'success');
  };

  // File I/O
  const handleCreateNew = () => {
    const w = Math.max(16, Math.min(2048, Math.round(newWidth)));
    const h = Math.max(16, Math.min(2048, Math.round(newHeight)));
    const fill =
      newBg === 'white'
        ? '#ffffff'
        : newBg === 'black'
        ? '#000000'
        : newBg === 'fg'
        ? fgColor
        : null;
    const id = createGimpId('layer');
    const fresh: GimpLayer = {
      id,
      name: 'Fundo',
      visible: true,
      opacity: 100,
      blendMode: 'source-over',
      alphaLock: false,
      offsetX: 0,
      offsetY: 0,
      dataUrl: createSolidCanvasDataUrl(w, h, fill),
    };
    layerCanvasCacheRef.current.clear();
    setCanvasWidth(w);
    setCanvasHeight(h);
    setLayers([fresh]);
    setActiveLayerId(id);
    setSelection(null);
    setProjectName('nova-imagem.xcf');
    setShowNewModal(false);
    pushHistory('Nova imagem', [fresh], w, h, id);
    notice(`Nova tela ${w} × ${h} px criada.`, 'success');
  };

  const handleOpenImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      loadImageElement(dataUrl)
        .then((img) => {
          const maxDim = 1600;
          const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const w = Math.max(16, Math.round((img.naturalWidth || 800) * scale));
          const h = Math.max(16, Math.round((img.naturalHeight || 600) * scale));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx?.drawImage(img, 0, 0, w, h);
          const id = createGimpId('layer');
          const layer: GimpLayer = {
            id,
            name: file.name,
            visible: true,
            opacity: 100,
            blendMode: 'source-over',
            alphaLock: false,
            offsetX: 0,
            offsetY: 0,
            dataUrl: c.toDataURL('image/png'),
          };
          layerCanvasCacheRef.current.clear();
          setCanvasWidth(w);
          setCanvasHeight(h);
          setLayers([layer]);
          setActiveLayerId(id);
          setSelection(null);
          setProjectName(file.name.replace(/\.[^.]+$/, '') + '.xcf');
          pushHistory(`Abrir: ${file.name}`, [layer], w, h, id);
          notice(`Imagem "${file.name}" carregada.`, 'success');
        })
        .catch(() => notice('Não foi possível abrir o arquivo de imagem.', 'warning'));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProjectLocal = () => {
    const display = displayCanvasRef.current;
    const thumb = document.createElement('canvas');
    thumb.width = 160;
    thumb.height = Math.max(60, Math.round((160 * canvasHeight) / (canvasWidth || 1)));
    const tCtx = thumb.getContext('2d');
    if (display && tCtx) {
      tCtx.drawImage(display, 0, 0, thumb.width, thumb.height);
    }
    const proj: GimpSavedProject = {
      id: `proj-${projectName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}`,
      name: projectName,
      width: canvasWidth,
      height: canvasHeight,
      updatedAt: new Date().toISOString(),
      thumbnailDataUrl: thumb.toDataURL('image/jpeg', 0.72),
      layers,
      activeLayerId,
    };
    const next = upsertGimpProject(proj);
    setSavedProjects(next);
    notice(`Projeto "${projectName}" salvo localmente.`, 'success');
  };

  const handleLoadProject = (proj: GimpSavedProject) => {
    layerCanvasCacheRef.current.clear();
    setProjectName(proj.name);
    setCanvasWidth(proj.width);
    setCanvasHeight(proj.height);
    setLayers(proj.layers);
    setActiveLayerId(proj.activeLayerId);
    setSelection(null);
    pushHistory(`Projeto: ${proj.name}`, proj.layers, proj.width, proj.height, proj.activeLayerId);
    notice(`Projeto "${proj.name}" carregado.`, 'success');
  };

  const handleExportDownload = () => {
    const display = displayCanvasRef.current;
    if (!display) return;
    const out = document.createElement('canvas');
    out.width = canvasWidth;
    out.height = canvasHeight;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    if (exportFormat === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }
    ctx.drawImage(display, 0, 0);
    const ext = exportFormat === 'image/jpeg' ? 'jpg' : exportFormat === 'image/webp' ? 'webp' : 'png';
    const dataUrl = out.toDataURL(exportFormat, exportQuality);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${projectName.replace(/\.[^.]+$/, '')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setShowExportModal(false);
    notice(`Imagem exportada como .${ext.toUpperCase()}.`, 'success');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'x') {
        setFgColor(bgColor);
        setBgColor(fgColor);
        return;
      }
      if (key === 'd') {
        setFgColor('#000000');
        setBgColor('#ffffff');
        return;
      }
      if (key === '[') {
        setBrushSize((s) => Math.max(1, s - 3));
        return;
      }
      if (key === ']') {
        setBrushSize((s) => Math.min(120, s + 3));
        return;
      }
      const match = TOOL_DEFS.find((t) => t.shortcut.toLowerCase() === key);
      if (match) setActiveTool(match.id);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Render menu dropdowns
  const menuItems: Record<Exclude<MenuKey, null>, { label: string; items: Array<{ label: string; onClick: () => void; divider?: boolean }> }> = {
    file: {
      label: 'Arquivo',
      items: [
        { label: 'Nova imagem...', onClick: () => setShowNewModal(true) },
        { label: 'Abrir imagem do computador...', onClick: () => fileInputRef.current?.click() },
        { label: 'Salvar projeto local (.xcf)', onClick: handleSaveProjectLocal },
        { label: 'Exportar imagem (PNG / JPG / WebP)...', onClick: () => setShowExportModal(true), divider: true },
        {
          label: 'Restaurar cena de exemplo',
          onClick: () => {
            const sample = createSampleArtwork(960, 600);
            layerCanvasCacheRef.current.clear();
            setCanvasWidth(960);
            setCanvasHeight(600);
            setLayers(sample.layers);
            setActiveLayerId(sample.activeLayerId);
            setSelection(null);
            pushHistory('Restaurar exemplo', sample.layers, 960, 600, sample.activeLayerId);
          },
          divider: true,
        },
        ...(onOpenJsonImageEditor
          ? [{ label: 'Abrir Editor JSON da Wiki', onClick: onOpenJsonImageEditor }]
          : []),
      ],
    },
    edit: {
      label: 'Editar',
      items: [
        { label: 'Desfazer (Ctrl+Z)', onClick: handleUndo },
        { label: 'Refazer (Ctrl+Y)', onClick: handleRedo },
        { label: 'Preencher com cor de frente', onClick: () => handleFillLayer(fgColor, 'Preencher frente'), divider: true },
        { label: 'Preencher com cor de fundo', onClick: () => handleFillLayer(bgColor, 'Preencher fundo') },
        { label: 'Limpar seleção / camada', onClick: () => handleFillLayer(null, 'Limpar') },
      ],
    },
    select: {
      label: 'Selecionar',
      items: [
        {
          label: 'Selecionar tudo',
          onClick: () => setSelection({ x: 0, y: 0, width: canvasWidth, height: canvasHeight, kind: 'rect' }),
        },
        { label: 'Remover seleção', onClick: () => setSelection(null) },
        {
          label: 'Cortar pela seleção',
          onClick: () => {
            if (selection) applyCropRect(selection);
            else notice('Crie uma seleção antes de cortar.', 'warning');
          },
          divider: true,
        },
      ],
    },
    image: {
      label: 'Imagem',
      items: [
        {
          label: 'Escalar imagem...',
          onClick: () => {
            setResizeW(canvasWidth);
            setResizeH(canvasHeight);
            setShowResizeModal(true);
          },
        },
        { label: 'Inverter horizontalmente', onClick: () => handleTransformImage('flipH'), divider: true },
        { label: 'Inverter verticalmente', onClick: () => handleTransformImage('flipV') },
        { label: 'Rotacionar 90° horário', onClick: () => handleTransformImage('rotCW') },
        { label: 'Rotacionar 90° anti-horário', onClick: () => handleTransformImage('rotCCW') },
        { label: 'Rotacionar 180°', onClick: () => handleTransformImage('rot180') },
        { label: 'Achatar imagem', onClick: handleFlattenImage, divider: true },
      ],
    },
    layer: {
      label: 'Camada',
      items: [
        { label: 'Nova camada transparente', onClick: handleAddLayer },
        { label: 'Duplicar camada ativa', onClick: handleDuplicateLayer },
        { label: 'Mesclar para baixo', onClick: handleMergeDown },
        { label: 'Mover para cima', onClick: () => handleMoveLayer('up'), divider: true },
        { label: 'Mover para baixo', onClick: () => handleMoveLayer('down') },
        { label: 'Excluir camada ativa', onClick: () => handleDeleteLayer(), divider: true },
      ],
    },
    colors: {
      label: 'Cores',
      items: [
        { label: 'Ajustes de Brilho / Contraste / HSL...', onClick: () => { setShowRightDock(true); setDockTab('colors'); } },
        { label: 'Dessaturar (Escala de cinza)', onClick: () => applyLayerFilter('desaturate', 'Dessaturar'), divider: true },
        { label: 'Inverter cores', onClick: () => applyLayerFilter('invert', 'Inverter cores') },
        { label: 'Sépia', onClick: () => applyLayerFilter('sepia', 'Sépia') },
        { label: 'Solarizar', onClick: () => applyLayerFilter('solarize', 'Solarizar') },
        { label: 'Posterizar (4 níveis)', onClick: () => applyLayerFilter('posterize', 'Posterizar', 4) },
        { label: 'Limiar (Preto e branco)', onClick: () => applyLayerFilter('threshold', 'Limiar') },
      ],
    },
    filters: {
      label: 'Filtros',
      items: [
        { label: 'Desfoque Gaussiano', onClick: () => applyLayerFilter('blur', 'Desfoque Gaussiano', 4) },
        { label: 'Nitidez (Sharpen)', onClick: () => applyLayerFilter('sharpen', 'Nitidez') },
        { label: 'Detectar bordas', onClick: () => applyLayerFilter('edge', 'Detectar bordas'), divider: true },
        { label: 'Relevo (Emboss)', onClick: () => applyLayerFilter('emboss', 'Relevo') },
        { label: 'Pixelizar', onClick: () => applyLayerFilter('pixelate', 'Pixelizar', 10) },
        { label: 'Ruído artístico', onClick: () => applyLayerFilter('noise', 'Ruído', 5) },
        { label: 'Vinheta', onClick: () => applyLayerFilter('vignette', 'Vinheta') },
      ],
    },
    view: {
      label: 'Exibir',
      items: [
        { label: 'Zoom 50%', onClick: () => setZoom(0.5) },
        { label: 'Zoom 100%', onClick: () => setZoom(1) },
        { label: 'Zoom 200%', onClick: () => setZoom(2) },
        { label: 'Ajustar à janela (85%)', onClick: () => setZoom(0.85), divider: true },
        { label: showRulers ? 'Ocultar réguas' : 'Mostrar réguas', onClick: () => setShowRulers((v) => !v) },
        { label: showGrid ? 'Ocultar grade' : 'Mostrar grade', onClick: () => setShowGrid((v) => !v) },
        { label: showLeftDock ? 'Ocultar caixa de ferramentas' : 'Mostrar caixa de ferramentas', onClick: () => setShowLeftDock((v) => !v), divider: true },
        { label: showRightDock ? 'Ocultar painéis laterais' : 'Mostrar painéis laterais', onClick: () => setShowRightDock((v) => !v) },
      ],
    },
  };

  const checkerboardStyle: React.CSSProperties = {
    backgroundImage:
      'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
    backgroundSize: '16px 16px',
    backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
    backgroundColor: '#f8fafc',
  };

  const activeToolDef = TOOL_DEFS.find((t) => t.id === activeTool);

  return (
    <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#232528] text-slate-900 dark:text-slate-100 overflow-hidden shadow-sm">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleOpenImageFile}
        className="hidden"
      />

      {/* Top Window Bar + GIMP Menu Bar */}
      <div className="bg-slate-200 dark:bg-[#1b1d20] border-b border-slate-300 dark:border-slate-700 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {onBackToApps && (
            <button
              type="button"
              onClick={onBackToApps}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>aplicativos</span>
            </button>
          )}
          <span className="text-xs font-semibold tracking-tight whitespace-nowrap shrink-0">
            GIMP Studio
          </span>
          <span className="text-slate-400" aria-hidden="true">·</span>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            aria-label="Nome do projeto"
            className="text-xs font-mono bg-transparent border border-transparent hover:border-slate-400 focus:border-blue-500 rounded px-1.5 py-0.5 w-40 sm:w-52 focus:outline-none truncate"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            title="Desfazer (Ctrl+Z)"
            className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            title="Refazer (Ctrl+Y)"
            className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSaveProjectLocal}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Salvar</span>
          </button>
          <button
            type="button"
            onClick={() => setShowExportModal(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar</span>
          </button>
          <a
            href="https://github.com/gnome/gimp"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-[11px] text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
            title="Referência: github.com/gnome/gimp"
          >
            <span>gnome/gimp</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Menu Strip */}
      <div
        ref={menuContainerRef}
        className="relative bg-slate-100 dark:bg-[#2a2d32] border-b border-slate-300 dark:border-slate-700 px-2 py-0.5 flex items-center gap-0.5 overflow-x-auto no-scrollbar"
      >
        {(Object.keys(menuItems) as Array<Exclude<MenuKey, null>>).map((key) => {
          const menu = menuItems[key];
          const isOpen = openMenu === key;
          return (
            <div key={key} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setOpenMenu(isOpen ? null : key)}
                className={`px-2.5 py-1 text-xs rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isOpen
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {menu.label}
              </button>
              {isOpen && (
                <div className="fixed sm:absolute left-2 sm:left-0 top-auto mt-0.5 min-w-[230px] rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#232528] shadow-lg py-1 z-40">
                  {menu.items.map((item) => (
                    <React.Fragment key={item.label}>
                      {item.divider && (
                        <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          item.onClick();
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 hover:bg-blue-600 hover:text-white cursor-pointer"
                      >
                        {item.label}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {statusNotice && (
          <div className="ml-auto text-[11px] font-medium text-blue-700 dark:text-blue-300 px-2 truncate max-w-xs">
            {statusNotice}
          </div>
        )}
      </div>

      {/* Main 3-Column GIMP Workstation */}
      <div className="flex flex-col lg:flex-row min-h-[600px]">
        {/* Left Dock: Toolbox + Tool Options */}
        {showLeftDock && (
          <aside className="w-full lg:w-[236px] shrink-0 bg-slate-200/80 dark:bg-[#2a2d32] border-b lg:border-b-0 lg:border-r border-slate-300 dark:border-slate-700 p-2.5 space-y-3">
            {/* Toolbox Grid */}
            <div>
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center justify-between">
                <span>Ferramentas</span>
                <span className="font-mono text-[10px]">{activeToolDef?.shortcut}</span>
              </div>
              <div className="grid grid-cols-6 lg:grid-cols-3 gap-1">
                {TOOL_DEFS.map((tool) => {
                  const Icon = tool.icon;
                  const active = activeTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => setActiveTool(tool.id)}
                      title={`${tool.label} (${tool.shortcut})`}
                      className={`h-9 rounded border flex items-center justify-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white border-blue-700'
                          : 'bg-white dark:bg-[#1f2226] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Foreground / Background Color Swatches (classic GIMP widget) */}
            <div className="pt-2 border-t border-slate-300 dark:border-slate-700 flex items-center justify-between gap-2">
              <div className="relative w-14 h-12 shrink-0">
                <label
                  title="Cor de fundo"
                  className="absolute bottom-0 right-0 w-8 h-8 rounded border-2 border-slate-400 dark:border-slate-500 shadow-xs cursor-pointer overflow-hidden"
                  style={{ backgroundColor: bgColor }}
                >
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="opacity-0 w-full h-full cursor-pointer"
                  />
                </label>
                <label
                  title="Cor de frente"
                  className="absolute top-0 left-0 w-8 h-8 rounded border-2 border-white dark:border-slate-200 shadow-sm cursor-pointer overflow-hidden"
                  style={{ backgroundColor: fgColor }}
                >
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="opacity-0 w-full h-full cursor-pointer"
                  />
                </label>
              </div>
              <div className="flex flex-col gap-1 text-[11px] flex-1">
                <button
                  type="button"
                  onClick={() => {
                    setFgColor(bgColor);
                    setBgColor(fgColor);
                  }}
                  className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 text-left cursor-pointer"
                >
                  Inverter (X)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFgColor('#000000');
                    setBgColor('#ffffff');
                  }}
                  className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 text-left cursor-pointer"
                >
                  Preto/Branco (D)
                </button>
              </div>
            </div>

            {/* Dynamic Tool Options */}
            <div className="pt-2 border-t border-slate-300 dark:border-slate-700 space-y-2.5 text-xs">
              <div className="font-semibold text-slate-700 dark:text-slate-200">
                Opções · {activeToolDef?.label}
              </div>

              {['brush', 'pencil', 'eraser', 'airbrush', 'smudge', 'blur-tool', 'clone'].includes(activeTool) && (
                <>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] tabular-nums">
                      <span>Tamanho</span>
                      <span className="font-mono">{brushSize} px</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={120}
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </label>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] tabular-nums">
                      <span>Opacidade</span>
                      <span className="font-mono">{brushOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={brushOpacity}
                      onChange={(e) => setBrushOpacity(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </label>
                  {['brush', 'eraser'].includes(activeTool) && (
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[11px] tabular-nums">
                        <span>Dureza</span>
                        <span className="font-mono">{brushHardness}%</span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={100}
                        value={brushHardness}
                        onChange={(e) => setBrushHardness(Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </label>
                  )}
                  {activeTool === 'clone' && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      Segure <kbd className="font-mono px-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600">Alt</kbd> e clique na imagem para definir a origem da clonagem.
                      {cloneSource && ` Origem atual: ${cloneSource.x}, ${cloneSource.y}.`}
                    </p>
                  )}
                </>
              )}

              {(activeTool === 'bucket' || activeTool === 'fuzzy-select') && (
                <>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] tabular-nums">
                      <span>Tolerância</span>
                      <span className="font-mono">{fillTolerance}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={120}
                      value={fillTolerance}
                      onChange={(e) => setFillTolerance(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </label>
                  {activeTool === 'bucket' && (
                    <label className="block space-y-1">
                      <div className="flex justify-between text-[11px] tabular-nums">
                        <span>Opacidade</span>
                        <span className="font-mono">{brushOpacity}%</span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={brushOpacity}
                        onChange={(e) => setBrushOpacity(Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </label>
                  )}
                </>
              )}

              {activeTool === 'gradient' && (
                <div className="space-y-2">
                  <div className="flex gap-1">
                    {(['linear', 'radial'] as GimpGradientKind[]).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setGradientKind(kind)}
                        className={`flex-1 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                          gradientKind === kind
                            ? 'bg-blue-600 text-white border-blue-700'
                            : 'bg-white dark:bg-[#1f2226] border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {kind === 'linear' ? 'Linear' : 'Radial'}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Arraste no canvas da cor de frente ({fgColor}) até a cor de fundo ({bgColor}).
                  </p>
                </div>
              )}

              {activeTool === 'shapes' && (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-1">
                    {([
                      ['rect', 'Ret.'],
                      ['ellipse', 'Elip.'],
                      ['line', 'Linha'],
                    ] as Array<[GimpShapeKind, string]>).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setShapeKind(id)}
                        className={`py-1 rounded border text-[11px] font-medium cursor-pointer ${
                          shapeKind === id
                            ? 'bg-blue-600 text-white border-blue-700'
                            : 'bg-white dark:bg-[#1f2226] border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {shapeKind !== 'line' && (
                    <label className="flex items-center gap-2 text-[11px]">
                      <input
                        type="checkbox"
                        checked={shapeFilled}
                        onChange={(e) => setShapeFilled(e.target.checked)}
                        className="accent-blue-600"
                      />
                      <span>Preencher forma</span>
                    </label>
                  )}
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] tabular-nums">
                      <span>Contorno</span>
                      <span className="font-mono">{shapeStrokeWidth} px</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={24}
                      value={shapeStrokeWidth}
                      onChange={(e) => setShapeStrokeWidth(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </label>
                </div>
              )}

              {activeTool === 'text' && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Digite o texto..."
                    className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] text-xs"
                  />
                  <select
                    value={textFont}
                    onChange={(e) => setTextFont(e.target.value)}
                    className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] text-xs"
                  >
                    <option value="Plus Jakarta Sans, sans-serif">Sans-serif</option>
                    <option value="Georgia, serif">Serifada</option>
                    <option value="JetBrains Mono, monospace">Monoespaçada</option>
                  </select>
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] tabular-nums">
                      <span>Tamanho</span>
                      <span className="font-mono">{textSize} px</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={140}
                      value={textSize}
                      onChange={(e) => setTextSize(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setTextBold((v) => !v)}
                      className={`flex-1 py-1 rounded border text-[11px] font-bold cursor-pointer ${
                        textBold ? 'bg-blue-600 text-white border-blue-700' : 'bg-white dark:bg-[#1f2226] border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      Negrito
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextItalic((v) => !v)}
                      className={`flex-1 py-1 rounded border text-[11px] italic cursor-pointer ${
                        textItalic ? 'bg-blue-600 text-white border-blue-700' : 'bg-white dark:bg-[#1f2226] border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      Itálico
                    </button>
                  </div>
                </div>
              )}

              {(activeTool === 'crop' || activeTool === 'rect-select' || activeTool === 'ellipse-select') && (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Arraste sobre a tela para delimitar a área.
                  </p>
                  {selection && (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => applyCropRect(selection)}
                        className="flex-1 py-1 rounded bg-blue-600 text-white text-[11px] font-medium cursor-pointer"
                      >
                        Cortar
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelection(null)}
                        className="flex-1 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] text-[11px] cursor-pointer"
                      >
                        Limpar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Center Canvas Viewport */}
        <section className="flex-1 min-w-0 flex flex-col bg-slate-300/70 dark:bg-[#181a1d]">
          {/* Viewport quick toggles */}
          <div className="px-3 py-1.5 border-b border-slate-300 dark:border-slate-700 bg-slate-200/70 dark:bg-[#232528] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>Abrir</span>
              </button>
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <FilePlus2 className="w-3 h-3" />
                <span>Novo</span>
              </button>
              <button
                type="button"
                onClick={() => handleTransformImage('flipH')}
                title="Inverter horizontalmente"
                className="p-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleTransformImage('flipV')}
                title="Inverter verticalmente"
                className="p-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <FlipVertical2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleTransformImage('rotCCW')}
                title="Rotacionar 90° anti-horário"
                className="p-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleTransformImage('rotCW')}
                title="Rotacionar 90° horário"
                className="p-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowRulers((v) => !v)}
                className={`p-1 rounded border cursor-pointer ${
                  showRulers
                    ? 'bg-blue-600 text-white border-blue-700'
                    : 'bg-white dark:bg-[#1f2226] border-slate-300 dark:border-slate-600'
                }`}
                title="Alternar réguas"
              >
                <Ruler className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowGrid((v) => !v)}
                className={`p-1 rounded border cursor-pointer ${
                  showGrid
                    ? 'bg-blue-600 text-white border-blue-700'
                    : 'bg-white dark:bg-[#1f2226] border-slate-300 dark:border-slate-600'
                }`}
                title="Alternar grade"
              >
                <Grid3x3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.25, +(z - 0.15).toFixed(2)))}
                className="p-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] cursor-pointer"
                title="Reduzir zoom"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono tabular-nums w-11 text-center font-medium">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)))}
                className="p-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] cursor-pointer"
                title="Aumentar zoom"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(0.85)}
                title="Ajustar zoom"
                className="p-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Canvas Stage */}
          <div className="flex-1 overflow-auto p-4 flex items-center justify-center">
            <div className="inline-flex flex-col">
              {showRulers && (
                <div className="flex items-end">
                  <div className="w-6 h-5 bg-slate-200 dark:bg-[#2a2d32] border border-slate-400/60 dark:border-slate-600 text-[9px] font-mono flex items-center justify-center text-slate-500">
                    px
                  </div>
                  <div
                    className="h-5 bg-slate-200 dark:bg-[#2a2d32] border-y border-r border-slate-400/60 dark:border-slate-600 relative overflow-hidden"
                    style={{ width: Math.round(canvasWidth * zoom) }}
                  >
                    {Array.from({ length: Math.ceil(canvasWidth / 100) + 1 }).map((_, idx) => {
                      const val = idx * 100;
                      if (val > canvasWidth) return null;
                      return (
                        <div
                          key={val}
                          className="absolute top-0 bottom-0 border-l border-slate-400/70 text-[9px] font-mono text-slate-600 dark:text-slate-400 pl-0.5 tabular-nums"
                          style={{ left: val * zoom }}
                        >
                          {val}
                        </div>
                      );
                    })}
                    {cursorPos && (
                      <div
                        className="absolute top-0 bottom-0 w-px bg-blue-500"
                        style={{ left: cursorPos.x * zoom }}
                      />
                    )}
                  </div>
                </div>
              )}

              <div className="flex">
                {showRulers && (
                  <div
                    className="w-6 bg-slate-200 dark:bg-[#2a2d32] border-x border-b border-slate-400/60 dark:border-slate-600 relative overflow-hidden shrink-0"
                    style={{ height: Math.round(canvasHeight * zoom) }}
                  >
                    {Array.from({ length: Math.ceil(canvasHeight / 100) + 1 }).map((_, idx) => {
                      const val = idx * 100;
                      if (val > canvasHeight) return null;
                      return (
                        <div
                          key={val}
                          className="absolute left-0 right-0 border-t border-slate-400/70 text-[8px] font-mono text-slate-600 dark:text-slate-400 pt-0.5 text-center tabular-nums"
                          style={{ top: val * zoom }}
                        >
                          {val}
                        </div>
                      );
                    })}
                    {cursorPos && (
                      <div
                        className="absolute left-0 right-0 h-px bg-blue-500"
                        style={{ top: cursorPos.y * zoom }}
                      />
                    )}
                  </div>
                )}

                <div
                  className="relative shadow-xl border border-slate-500/60 shrink-0"
                  style={{
                    ...checkerboardStyle,
                    width: Math.round(canvasWidth * zoom),
                    height: Math.round(canvasHeight * zoom),
                  }}
                >
                  <canvas
                    ref={displayCanvasRef}
                    width={canvasWidth}
                    height={canvasHeight}
                    className="block w-full h-full"
                  />
                  <canvas
                    ref={overlayCanvasRef}
                    width={canvasWidth}
                    height={canvasHeight}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={() => {
                      setCursorPos(null);
                      renderOverlay();
                    }}
                    className="absolute inset-0 w-full h-full touch-none"
                    style={{
                      cursor:
                        activeTool === 'move'
                          ? 'move'
                          : activeTool === 'picker'
                          ? 'crosshair'
                          : activeTool === 'zoom'
                          ? 'zoom-in'
                          : activeTool === 'text'
                          ? 'text'
                          : 'crosshair',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div className="px-3 py-1 bg-slate-200 dark:bg-[#1b1d20] border-t border-slate-300 dark:border-slate-700 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span>{cursorPos ? `${Math.round(cursorPos.x)}, ${Math.round(cursorPos.y)} px` : '— , — px'}</span>
              <span aria-hidden="true">·</span>
              <span>{canvasWidth} × {canvasHeight} px</span>
              {selection && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-700 dark:text-blue-400">
                    Seleção {selection.width}×{selection.height}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="truncate max-w-[180px]">Camada: {activeLayer?.name || '—'}</span>
              <span aria-hidden="true">·</span>
              <span>{Math.round(zoom * 100)}%</span>
            </div>
          </div>
        </section>

        {/* Right Dock: Dockable Dialogs */}
        {showRightDock && (
          <aside className="w-full lg:w-[272px] shrink-0 bg-slate-200/80 dark:bg-[#2a2d32] border-t lg:border-t-0 lg:border-l border-slate-300 dark:border-slate-700 flex flex-col">
            {/* Dialog Tabs */}
            <div className="grid grid-cols-5 border-b border-slate-300 dark:border-slate-700 bg-slate-300/60 dark:bg-[#1f2226]">
              {([
                { id: 'layers', label: 'Camadas', icon: Layers },
                { id: 'history', label: 'Histórico', icon: History },
                { id: 'colors', label: 'Cores', icon: Palette },
                { id: 'channels', label: 'Canais', icon: Sliders },
                { id: 'projects', label: 'Projetos', icon: FolderOpen },
              ] as Array<{ id: DockTab; label: string; icon: React.ComponentType<{ className?: string }> }>).map(
                (tab) => {
                  const Icon = tab.icon;
                  const active = dockTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      title={tab.label}
                      onClick={() => setDockTab(tab.id)}
                      className={`py-2 flex items-center justify-center border-b-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-200 dark:bg-[#2a2d32] border-blue-600 text-blue-700 dark:text-blue-400'
                          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                }
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
              {/* TAB: LAYERS */}
              {dockTab === 'layers' && (
                <>
                  <div className="space-y-2">
                    <div className="text-xs font-semibold">Camadas</div>
                    <label className="block space-y-1 text-[11px]">
                      <span>Modo de mesclagem</span>
                      <select
                        value={activeLayer?.blendMode || 'source-over'}
                        onChange={(e) => {
                          const mode = e.target.value as GimpBlendMode;
                          setLayers((prev) =>
                            prev.map((l) => (l.id === activeLayerId ? { ...l, blendMode: mode } : l))
                          );
                        }}
                        className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] text-xs"
                      >
                        {GIMP_BLEND_MODES.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block space-y-1 text-[11px]">
                      <div className="flex justify-between tabular-nums">
                        <span>Opacidade</span>
                        <span className="font-mono">{activeLayer?.opacity ?? 100}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={activeLayer?.opacity ?? 100}
                        onChange={(e) => {
                          const op = Number(e.target.value);
                          setLayers((prev) =>
                            prev.map((l) => (l.id === activeLayerId ? { ...l, opacity: op } : l))
                          );
                        }}
                        className="w-full accent-blue-600"
                      />
                    </label>
                  </div>

                  {/* Layer Stack (top to bottom) */}
                  <div className="space-y-1 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-[#1f2226] p-1 max-h-[340px] overflow-y-auto">
                    {[...layers].reverse().map((layer) => {
                      const isActive = layer.id === activeLayerId;
                      return (
                        <div
                          key={layer.id}
                          onClick={() => setActiveLayerId(layer.id)}
                          className={`flex items-center gap-2 p-1.5 rounded border text-xs cursor-pointer ${
                            isActive
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-950 dark:text-blue-100'
                              : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLayers((prev) =>
                                prev.map((l) => (l.id === layer.id ? { ...l, visible: !l.visible } : l))
                              );
                            }}
                            title={layer.visible ? 'Ocultar camada' : 'Mostrar camada'}
                            className="p-0.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 cursor-pointer"
                          >
                            {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 opacity-50" />}
                          </button>

                          <div
                            className="w-9 h-7 rounded border border-slate-300 dark:border-slate-600 overflow-hidden shrink-0"
                            style={checkerboardStyle}
                          >
                            <img
                              src={layer.dataUrl}
                              alt={`Miniatura ${layer.name}`}
                              className="w-full h-full object-contain"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            {renamingLayerId === layer.id ? (
                              <input
                                type="text"
                                autoFocus
                                value={renameDraft}
                                onChange={(e) => setRenameDraft(e.target.value)}
                                onBlur={() => {
                                  const cleaned = renameDraft.trim();
                                  if (cleaned) {
                                    setLayers((prev) =>
                                      prev.map((l) => (l.id === layer.id ? { ...l, name: cleaned } : l))
                                    );
                                  }
                                  setRenamingLayerId(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                                }}
                                className="w-full px-1 py-0.5 text-xs bg-white dark:bg-slate-900 border border-blue-500 rounded"
                              />
                            ) : (
                              <div
                                onDoubleClick={() => {
                                  setRenamingLayerId(layer.id);
                                  setRenameDraft(layer.name);
                                }}
                                className="font-medium truncate"
                                title="Clique duplo para renomear"
                              >
                                {layer.name}
                              </div>
                            )}
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                              {layer.opacity}%
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLayers((prev) =>
                                prev.map((l) => (l.id === layer.id ? { ...l, alphaLock: !l.alphaLock } : l))
                              );
                            }}
                            title={layer.alphaLock ? 'Desbloquear canal alfa' : 'Bloquear canal alfa'}
                            className={`p-0.5 cursor-pointer ${
                              layer.alphaLock ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
                            }`}
                          >
                            {layer.alphaLock ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Layer Actions Bar */}
                  <div className="grid grid-cols-6 gap-1">
                    <button type="button" onClick={handleAddLayer} title="Nova camada" className="p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => handleMoveLayer('up')} title="Subir camada" className="p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => handleMoveLayer('down')} title="Descer camada" className="p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={handleDuplicateLayer} title="Duplicar camada" className="p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={handleMergeDown} title="Mesclar abaixo" className="p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center cursor-pointer">
                      <Merge className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => handleDeleteLayer()} title="Excluir camada" className="p-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-600 flex items-center justify-center cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}

              {/* TAB: HISTORY */}
              {dockTab === 'history' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Histórico de Ações</span>
                    <span className="font-mono text-[10px] tabular-nums text-slate-500">
                      {historyIndex + 1}/{history.length}
                    </span>
                  </div>
                  <div className="space-y-1 max-h-[420px] overflow-y-auto">
                    {history.map((entry, idx) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => jumpToHistory(idx)}
                        className={`w-full text-left px-2.5 py-1.5 rounded border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                          idx === historyIndex
                            ? 'bg-blue-600 text-white border-blue-700 font-medium'
                            : idx > historyIndex
                            ? 'bg-white/60 dark:bg-[#1f2226]/60 border-slate-300 dark:border-slate-700 opacity-60'
                            : 'bg-white dark:bg-[#1f2226] border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate">{entry.label}</span>
                        <span className="font-mono text-[10px] opacity-75 shrink-0 tabular-nums">
                          {entry.timestamp}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: COLORS & HISTOGRAM */}
              {dockTab === 'colors' && (
                <div className="space-y-3 text-xs">
                  <div className="font-semibold">Histograma RGB</div>
                  <div className="h-24 rounded border border-slate-300 dark:border-slate-700 bg-slate-900 p-1.5">
                    {histogram ? (
                      <svg viewBox="0 0 64 40" className="w-full h-full" preserveAspectRatio="none">
                        {histogram.luma.map((v, i) => (
                          <rect
                            key={`l-${i}`}
                            x={i}
                            y={40 - (v / histogram.maxCount) * 38}
                            width={1}
                            height={(v / histogram.maxCount) * 38}
                            fill="rgba(226,232,240,0.45)"
                          />
                        ))}
                        <polyline
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="0.8"
                          points={histogram.red.map((v, i) => `${i},${40 - (v / histogram.maxCount) * 38}`).join(' ')}
                        />
                        <polyline
                          fill="none"
                          stroke="#22c55e"
                          strokeWidth="0.8"
                          points={histogram.green.map((v, i) => `${i},${40 - (v / histogram.maxCount) * 38}`).join(' ')}
                        />
                        <polyline
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="0.8"
                          points={histogram.blue.map((v, i) => `${i},${40 - (v / histogram.maxCount) * 38}`).join(' ')}
                        />
                      </svg>
                    ) : (
                      <div className="h-full flex items-center justify-center text-[11px] text-slate-400">
                        Calculando...
                      </div>
                    )}
                  </div>

                  {/* Studio Palette */}
                  <div>
                    <div className="text-[11px] font-semibold mb-1.5">Paleta Rápida</div>
                    <div className="grid grid-cols-6 gap-1">
                      {STUDIO_PALETTE.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setFgColor(hex)}
                          title={hex}
                          className={`h-6 rounded border cursor-pointer ${
                            fgColor.toLowerCase() === hex ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-400/50'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Live Adjustments */}
                  <div className="pt-2 border-t border-slate-300 dark:border-slate-700 space-y-2">
                    <div className="text-[11px] font-semibold">Ajustes na Camada Ativa</div>
                    {([
                      ['brightness', 'Brilho', -100, 100],
                      ['contrast', 'Contraste', -100, 100],
                      ['exposure', 'Exposição', -100, 100],
                      ['hue', 'Matiz', -180, 180],
                      ['saturation', 'Saturação', -100, 100],
                    ] as Array<[keyof GimpColorAdjustments, string, number, number]>).map(([key, label, min, max]) => (
                      <label key={key} className="block space-y-0.5 text-[11px]">
                        <div className="flex justify-between tabular-nums">
                          <span>{label}</span>
                          <span className="font-mono">{colorAdj[key]}</span>
                        </div>
                        <input
                          type="range"
                          min={min}
                          max={max}
                          value={colorAdj[key]}
                          onChange={(e) => setColorAdj((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                          className="w-full accent-blue-600"
                        />
                      </label>
                    ))}
                    <div className="flex gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={handleApplyColorAdjustments}
                        className="flex-1 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Aplicar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setColorAdj(DEFAULT_ADJUSTMENTS)}
                        className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] text-[11px] cursor-pointer"
                      >
                        Zerar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: CHANNELS */}
              {dockTab === 'channels' && (
                <div className="space-y-2 text-xs">
                  <div className="font-semibold">Canais de Cor</div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Isole ou oculte os canais da imagem composta em tempo real.
                  </p>
                  {([
                    ['red', 'Vermelho (R)', '#ef4444'],
                    ['green', 'Verde (G)', '#22c55e'],
                    ['blue', 'Azul (B)', '#3b82f6'],
                    ['alpha', 'Alfa (Transparência)', '#94a3b8'],
                  ] as Array<[keyof GimpChannelState, string, string]>).map(([key, label, color]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setChannels((prev) => ({ ...prev, [key]: !prev[key] }))}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1f2226] hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 rounded-xs border border-slate-400/50" style={{ backgroundColor: color }} />
                        <span>{label}</span>
                      </div>
                      {channels[key] ? <Eye className="w-3.5 h-3.5 text-blue-600" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setChannels({ red: true, green: true, blue: true, alpha: true })}
                    className="w-full py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1f2226] text-[11px] font-medium cursor-pointer"
                  >
                    Restaurar todos os canais
                  </button>
                </div>
              )}

              {/* TAB: PROJECTS */}
              {dockTab === 'projects' && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Projetos Salvos</span>
                    <button
                      type="button"
                      onClick={handleSaveProjectLocal}
                      className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                    >
                      Salvar atual
                    </button>
                  </div>
                  {savedProjects.length === 0 ? (
                    <div className="p-4 text-center text-[11px] text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded">
                      Nenhum projeto salvo localmente ainda.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {savedProjects.map((proj) => (
                        <div
                          key={proj.id}
                          className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1f2226] overflow-hidden"
                        >
                          <img
                            src={proj.thumbnailDataUrl}
                            alt={proj.name}
                            className="w-full h-20 object-cover bg-slate-800"
                          />
                          <div className="p-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-medium truncate">{proj.name}</div>
                              <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                                {proj.width}×{proj.height} · {proj.layers.length} cam.
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleLoadProject(proj)}
                                className="px-2 py-1 rounded bg-blue-600 text-white text-[10px] font-semibold cursor-pointer"
                              >
                                Abrir
                              </button>
                              <button
                                type="button"
                                onClick={() => setSavedProjects(deleteGimpProject(proj.id))}
                                className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded cursor-pointer"
                                title="Excluir"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Modal: New Image */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#232528] border border-slate-300 dark:border-slate-700 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Criar Nova Imagem</h3>
              <button type="button" onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span>Largura (px)</span>
                <input
                  type="number"
                  min={16}
                  max={2048}
                  value={newWidth}
                  onChange={(e) => setNewWidth(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>Altura (px)</span>
                <input
                  type="number"
                  min={16}
                  max={2048}
                  value={newHeight}
                  onChange={(e) => setNewHeight(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              <span>Preenchimento</span>
              <select
                value={newBg}
                onChange={(e) => setNewBg(e.target.value as 'white' | 'transparent' | 'black' | 'fg')}
                className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
              >
                <option value="white">Branco</option>
                <option value="transparent">Transparência (Alfa)</option>
                <option value="black">Preto</option>
                <option value="fg">Cor de frente ({fgColor})</option>
              </select>
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowNewModal(false)} className="px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-600 cursor-pointer">
                Cancelar
              </button>
              <button type="button" onClick={handleCreateNew} className="px-4 py-1.5 text-xs font-semibold rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                Criar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Scale Image */}
      {showResizeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#232528] border border-slate-300 dark:border-slate-700 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Escalar Imagem</h3>
              <button type="button" onClick={() => setShowResizeModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span>Largura (px)</span>
                <input
                  type="number"
                  min={16}
                  max={2048}
                  value={resizeW}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setResizeW(v);
                    if (resizeLockRatio && canvasWidth > 0) {
                      setResizeH(Math.max(16, Math.round((v * canvasHeight) / canvasWidth)));
                    }
                  }}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>Altura (px)</span>
                <input
                  type="number"
                  min={16}
                  max={2048}
                  value={resizeH}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setResizeH(v);
                    if (resizeLockRatio && canvasHeight > 0) {
                      setResizeW(Math.max(16, Math.round((v * canvasWidth) / canvasHeight)));
                    }
                  }}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={resizeLockRatio}
                onChange={(e) => setResizeLockRatio(e.target.checked)}
                className="accent-blue-600"
              />
              <span>Manter proporção</span>
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowResizeModal(false)} className="px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-600 cursor-pointer">
                Cancelar
              </button>
              <button type="button" onClick={handleScaleImage} className="px-4 py-1.5 text-xs font-semibold rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                Escalar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Export */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#232528] border border-slate-300 dark:border-slate-700 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Exportar Imagem</h3>
              <button type="button" onClick={() => setShowExportModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span>Formato de saída</span>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                >
                  <option value="image/png">PNG (sem perdas, com transparência)</option>
                  <option value="image/webp">WebP (leve e moderno)</option>
                  <option value="image/jpeg">JPEG (fundo branco sólido)</option>
                </select>
              </label>
              {exportFormat !== 'image/png' && (
                <label className="block space-y-1">
                  <div className="flex justify-between tabular-nums">
                    <span>Qualidade</span>
                    <span className="font-mono">{Math.round(exportQuality * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={1}
                    step={0.02}
                    value={exportQuality}
                    onChange={(e) => setExportQuality(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </label>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowExportModal(false)} className="px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-600 cursor-pointer">
                Cancelar
              </button>
              <button type="button" onClick={handleExportDownload} className="px-4 py-1.5 text-xs font-semibold rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                Baixar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

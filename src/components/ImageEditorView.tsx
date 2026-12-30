import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Brush,
  Check,
  Copy,
  Crop,
  Database,
  Download,
  Eraser,
  Eye,
  FileJson,
  FlipHorizontal2,
  FlipVertical2,
  FolderOpen,
  Image as ImageIcon,
  Info,
  Link2,
  Lock,
  Maximize2,
  Minus,
  MousePointer2,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Sliders,
  Square,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  Circle,
  X,
  AlertCircle,
  CheckCircle2,
  FilePlus2,
} from 'lucide-react';
import {
  AppTheme,
  JsonImageAdjustments,
  JsonImageDocument,
  JsonImageOutputFormat,
  JsonImageTransform,
  UserProfile,
  WikiFileLicense,
} from '../types';
import { LICENSE_DEFINITIONS } from '../services/fileStorageService';
import {
  buildFilterCss,
  calculateResizedDimensions,
  createJsonImageDocId,
  DEFAULT_JSON_IMAGE_ADJUSTMENTS,
  DEFAULT_JSON_IMAGE_TRANSFORM,
  generateOptimizedRasterPair,
  JSON_IMAGE_CATEGORIES,
  JSON_IMAGE_UPDATE_ID,
  JsonImageService,
  normalizeJsonImageCategories,
  parseJsonImagePayload,
  sanitizeJsonImageName,
} from '../services/jsonImageService';
import { IMPLEMENTED_UPDATE_SPECS } from '../data/implementedUpdateSpecs';
import { JsonImageViewerModal } from './JsonImageViewerModal';

type EditorTool = 'select' | 'brush' | 'eraser' | 'line' | 'rect' | 'ellipse' | 'text';
type InspectorTab = 'resize' | 'adjust' | 'export';

interface ImageEditorViewProps {
  theme?: AppTheme;
  currentUser?: UserProfile | null;
  initialFileName?: string | null;
  onOpenEditor?: (content?: string) => void;
  onNavigateToFile?: (fileName: string) => void;
  onNotify?: (message: string, type: 'success' | 'warning' | 'info') => void;
}

const MAX_HISTORY_STEPS = 20;

const RESIZE_PRESETS = [
  { label: '256×256', width: 256, height: 256 },
  { label: '512×512', width: 512, height: 512 },
  { label: '800×600', width: 800, height: 600 },
  { label: '1280×720', width: 1280, height: 720 },
];

const SCALE_PRESETS = [
  { label: '50%', factor: 0.5 },
  { label: '75%', factor: 0.75 },
  { label: '100% (orig.)', factor: 1 },
];

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export const ImageEditorView: React.FC<ImageEditorViewProps> = ({
  currentUser = null,
  initialFileName = null,
  onOpenEditor,
  onNavigateToFile,
  onNotify,
}) => {
  const loadedInitialFileRef = useRef<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const drawingRef = useRef(false);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);

  // Canvas & History State
  const [canvasWidth, setCanvasWidth] = useState(800);
  const [canvasHeight, setCanvasHeight] = useState(500);
  const [originalWidth, setOriginalWidth] = useState(800);
  const [originalHeight, setOriginalHeight] = useState(500);
  const [resizeApplied, setResizeApplied] = useState(false);
  const [canvasBgColor, setCanvasBgColor] = useState('#ffffff');
  const [zoomMode, setZoomMode] = useState<'fit' | 0.5 | 1>('fit');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Active Tool State
  const [activeTool, setActiveTool] = useState<EditorTool>('brush');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('resize');
  const [brushColor, setBrushColor] = useState('#0f172a');
  const [brushSize, setBrushSize] = useState(5);
  const [shapeFilled, setShapeFilled] = useState(false);
  const [textValue, setTextValue] = useState('WikiWorldWeb');
  const [textSize, setTextSize] = useState(32);

  // Adjustments & Transform
  const [adjustments, setAdjustments] = useState<JsonImageAdjustments>({
    ...DEFAULT_JSON_IMAGE_ADJUSTMENTS,
  });
  const [transform, setTransform] = useState<JsonImageTransform>({
    ...DEFAULT_JSON_IMAGE_TRANSFORM,
  });

  // Resize Controls
  const [resizeWidthInput, setResizeWidthInput] = useState(800);
  const [resizeHeightInput, setResizeHeightInput] = useState(500);
  const [lockAspectRatio, setLockAspectRatio] = useState(true);

  // Crop Controls
  const [cropTop, setCropTop] = useState(0);
  const [cropRight, setCropRight] = useState(0);
  const [cropBottom, setCropBottom] = useState(0);
  const [cropLeft, setCropLeft] = useState(0);

  // Metadata / Export State
  const [docId, setDocId] = useState<string>(() => createJsonImageDocId('imagem_editada'));
  const [fileName, setFileName] = useState('imagem_editada.json');
  const [description, setDescription] = useState('');
  const [license, setLicense] = useState<WikiFileLicense>('own-work');
  const [author, setAuthor] = useState(
    () => currentUser?.displayName || currentUser?.username || 'Editor da WikiWorldWeb'
  );
  const [source, setSource] = useState('Editor de Imagens JSON (WAL.15.C.1607.7EA)');
  const [categoriesInput, setCategoriesInput] = useState('Imagens JSON, Editor de Imagens');
  const [outputFormat, setOutputFormat] = useState<JsonImageOutputFormat>('image/webp');
  const [quality, setQuality] = useState(0.86);

  // Saved Database List & UI Feedback
  const [savedImages, setSavedImages] = useState<JsonImageDocument[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);
  const [lastAttachedName, setLastAttachedName] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showSpecsPanel, setShowSpecsPanel] = useState(false);
  const [showNewCanvasModal, setShowNewCanvasModal] = useState(false);
  const [newCanvasW, setNewCanvasW] = useState(800);
  const [newCanvasH, setNewCanvasH] = useState(500);
  const [newCanvasBg, setNewCanvasBg] = useState('#ffffff');
  const [previewingImage, setPreviewingImage] = useState<JsonImageDocument | null>(null);

  const notify = useCallback(
    (msg: string, type: 'success' | 'warning' | 'info' = 'info') => {
      setStatusMessage({ type: type === 'info' ? 'warning' : type, text: msg });
      onNotify?.(msg, type);
    },
    [onNotify]
  );

  // Snapshot helpers
  const pushHistory = useCallback((snapshotUrl?: string) => {
    const canvas = canvasRef.current;
    if (!canvas && !snapshotUrl) return;
    const url = snapshotUrl || canvas!.toDataURL('image/png');
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIndex + 1);
      const next = [...sliced, url];
      if (next.length > MAX_HISTORY_STEPS) {
        next.shift();
      }
      setHistoryIndex(next.length - 1);
      return next;
    });
  }, [historyIndex]);

  const drawDataUrlToCanvas = useCallback(
    (dataUrl: string, targetW?: number, targetH?: number): Promise<{ w: number; h: number }> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = canvasRef.current;
          const overlay = overlayCanvasRef.current;
          if (!canvas) {
            reject(new Error('Canvas indisponível'));
            return;
          }
          const w = Math.max(16, Math.min(2048, Math.round(targetW || img.naturalWidth || 800)));
          const h = Math.max(16, Math.min(2048, Math.round(targetH || img.naturalHeight || 500)));
          canvas.width = w;
          canvas.height = h;
          if (overlay) {
            overlay.width = w;
            overlay.height = h;
          }
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Contexto 2D indisponível'));
            return;
          }
          ctx.clearRect(0, 0, w, h);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, w, h);
          resolve({ w, h });
        };
        img.onerror = () => reject(new Error('Não foi possível decodificar a imagem.'));
        img.src = dataUrl;
      });
    },
    []
  );

  // Initialize blank canvas on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    const overlay = overlayCanvasRef.current;
    if (!canvas) return;
    canvas.width = 800;
    canvas.height = 500;
    if (overlay) {
      overlay.width = 800;
      overlay.height = 500;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 800, 500);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, 752, 452);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WikiWorldWeb — Editor de Imagens JSON', 400, 236);
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Abra uma imagem, importe um .json ou desenhe diretamente aqui (WAL.15.C.1607.7EA)', 400, 266);
      const initial = canvas.toDataURL('image/png');
      setHistory([initial]);
      setHistoryIndex(0);
    }
  }, []);

  // Load saved JSON images from Firestore/local cache
  const refreshSavedImages = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const list = await JsonImageService.listJsonImages();
      setSavedImages(list);
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  useEffect(() => {
    refreshSavedImages();
  }, [refreshSavedImages]);

  useEffect(() => {
    setResizeWidthInput(canvasWidth);
    setResizeHeightInput(canvasHeight);
  }, [canvasWidth, canvasHeight]);

  // Synchronize author if user logs in later
  useEffect(() => {
    if (currentUser && author === 'Editor da WikiWorldWeb') {
      setAuthor(currentUser.displayName || currentUser.username || 'Editor da WikiWorldWeb');
    }
  }, [currentUser, author]);

  // Pointer coordinates scaled to canvas intrinsic pixels
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(rect.width, 1);
    const scaleY = canvas.height / Math.max(rect.height, 1);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeTool === 'select') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasPoint(e);

    if (activeTool === 'text') {
      if (!textValue.trim()) return;
      ctx.save();
      ctx.fillStyle = brushColor;
      ctx.font = `700 ${textSize}px system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText(textValue, pt.x, pt.y);
      ctx.restore();
      pushHistory();
      return;
    }

    drawingRef.current = true;
    startPointRef.current = pt;
    e.currentTarget.setPointerCapture(e.pointerId);

    if (activeTool === 'brush' || activeTool === 'eraser') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = activeTool === 'eraser' ? '#ffffff' : brushColor;
      if (activeTool === 'eraser') {
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
      ctx.stroke();
      ctx.restore();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !startPointRef.current) return;
    const canvas = canvasRef.current;
    const overlay = overlayCanvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e);

    if (activeTool === 'brush' || activeTool === 'eraser') {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = activeTool === 'eraser' ? '#ffffff' : brushColor;
      ctx.beginPath();
      ctx.moveTo(startPointRef.current.x, startPointRef.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
      startPointRef.current = pt;
      return;
    }

    // Live preview on overlay for geometric shapes
    if (overlay) {
      const octx = overlay.getContext('2d');
      if (!octx) return;
      octx.clearRect(0, 0, overlay.width, overlay.height);
      octx.save();
      octx.strokeStyle = brushColor;
      octx.fillStyle = brushColor;
      octx.lineWidth = brushSize;
      octx.lineCap = 'round';
      const sx = startPointRef.current.x;
      const sy = startPointRef.current.y;
      if (activeTool === 'line') {
        octx.beginPath();
        octx.moveTo(sx, sy);
        octx.lineTo(pt.x, pt.y);
        octx.stroke();
      } else if (activeTool === 'rect') {
        if (shapeFilled) octx.fillRect(sx, sy, pt.x - sx, pt.y - sy);
        else octx.strokeRect(sx, sy, pt.x - sx, pt.y - sy);
      } else if (activeTool === 'ellipse') {
        octx.beginPath();
        octx.ellipse(
          (sx + pt.x) / 2,
          (sy + pt.y) / 2,
          Math.abs(pt.x - sx) / 2,
          Math.abs(pt.y - sy) / 2,
          0,
          0,
          Math.PI * 2
        );
        if (shapeFilled) octx.fill();
        else octx.stroke();
      }
      octx.restore();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !startPointRef.current) return;
    drawingRef.current = false;
    const pt = getCanvasPoint(e);
    const sx = startPointRef.current.x;
    const sy = startPointRef.current.y;
    startPointRef.current = null;

    const canvas = canvasRef.current;
    const overlay = overlayCanvasRef.current;
    if (overlay) {
      const octx = overlay.getContext('2d');
      octx?.clearRect(0, 0, overlay.width, overlay.height);
    }

    if (canvas && (activeTool === 'line' || activeTool === 'rect' || activeTool === 'ellipse')) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.strokeStyle = brushColor;
        ctx.fillStyle = brushColor;
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        if (activeTool === 'line') {
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        } else if (activeTool === 'rect') {
          if (shapeFilled) ctx.fillRect(sx, sy, pt.x - sx, pt.y - sy);
          else ctx.strokeRect(sx, sy, pt.x - sx, pt.y - sy);
        } else if (activeTool === 'ellipse') {
          ctx.beginPath();
          ctx.ellipse(
            (sx + pt.x) / 2,
            (sy + pt.y) / 2,
            Math.abs(pt.x - sx) / 2,
            Math.abs(pt.y - sy) / 2,
            0,
            0,
            Math.PI * 2
          );
          if (shapeFilled) ctx.fill();
          else ctx.stroke();
        }
        ctx.restore();
      }
    }

    pushHistory();
  };

  // Undo / Redo
  const handleUndo = async () => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    const snap = history[nextIdx];
    const { w, h } = await drawDataUrlToCanvas(snap);
    setCanvasWidth(w);
    setCanvasHeight(h);
    setHistoryIndex(nextIdx);
  };

  const handleRedo = async () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    const snap = history[nextIdx];
    const { w, h } = await drawDataUrlToCanvas(snap);
    setCanvasWidth(w);
    setCanvasHeight(h);
    setHistoryIndex(nextIdx);
  };

  // Create blank canvas
  const handleCreateNewCanvas = () => {
    const canvas = canvasRef.current;
    const overlay = overlayCanvasRef.current;
    if (!canvas) return;
    const w = Math.max(16, Math.min(2048, Math.round(newCanvasW || 800)));
    const h = Math.max(16, Math.min(2048, Math.round(newCanvasH || 500)));
    canvas.width = w;
    canvas.height = h;
    if (overlay) {
      overlay.width = w;
      overlay.height = h;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = newCanvasBg;
      ctx.fillRect(0, 0, w, h);
    }
    setCanvasWidth(w);
    setCanvasHeight(h);
    setOriginalWidth(w);
    setOriginalHeight(h);
    setCanvasBgColor(newCanvasBg);
    setResizeApplied(false);
    setAdjustments({ ...DEFAULT_JSON_IMAGE_ADJUSTMENTS });
    setTransform({ ...DEFAULT_JSON_IMAGE_TRANSFORM });
    setDocId(createJsonImageDocId('nova_imagem'));
    setFileName('nova_imagem.json');
    setCropTop(0);
    setCropRight(0);
    setCropBottom(0);
    setCropLeft(0);
    setShowNewCanvasModal(false);
    const url = canvas.toDataURL('image/png');
    setHistory([url]);
    setHistoryIndex(0);
    notify(`Nova tela criada: ${w}×${h}px.`, 'info');
  };

  // Open local raster image
  const handleOpenImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      try {
        const img = new Image();
        img.onload = async () => {
          const natW = img.naturalWidth || 800;
          const natH = img.naturalHeight || 600;
          const scale = Math.min(1, 2048 / Math.max(natW, natH, 1));
          const drawW = Math.max(16, Math.round(natW * scale));
          const drawH = Math.max(16, Math.round(natH * scale));
          await drawDataUrlToCanvas(dataUrl, drawW, drawH);
          setCanvasWidth(drawW);
          setCanvasHeight(drawH);
          setOriginalWidth(natW);
          setOriginalHeight(natH);
          setResizeApplied(scale < 1);
          setAdjustments({ ...DEFAULT_JSON_IMAGE_ADJUSTMENTS });
          setTransform({ ...DEFAULT_JSON_IMAGE_TRANSFORM });
          const nextName = sanitizeJsonImageName(file.name);
          setFileName(nextName);
          setDocId(createJsonImageDocId(nextName));
          setLastAttachedName(null);
          const snap = canvasRef.current?.toDataURL('image/png');
          if (snap) {
            setHistory([snap]);
            setHistoryIndex(0);
          }
          notify(`Imagem "${file.name}" aberta (${drawW}×${drawH}px).`, 'success');
        };
        img.onerror = () => notify('Não foi possível ler este arquivo de imagem.', 'warning');
        img.src = dataUrl;
      } catch {
        notify('Erro ao carregar imagem no canvas.', 'warning');
      }
    };
    reader.readAsDataURL(file);
  };

  // Load exported JSON image into editor
  const loadJsonImageIntoEditor = useCallback(
    async (doc: JsonImageDocument) => {
      try {
        const { w, h } = await drawDataUrlToCanvas(doc.dataUrl, doc.width, doc.height);
        setCanvasWidth(w);
        setCanvasHeight(h);
        setOriginalWidth(doc.originalWidth || w);
        setOriginalHeight(doc.originalHeight || h);
        setResizeApplied(Boolean(doc.resizeApplied));
        setAdjustments({ ...DEFAULT_JSON_IMAGE_ADJUSTMENTS });
        setTransform({ ...DEFAULT_JSON_IMAGE_TRANSFORM });
        setDocId(doc.id);
        setFileName(doc.name);
        setDescription(doc.description || '');
        setLicense(doc.license || 'own-work');
        setAuthor(doc.author || 'Editor da WikiWorldWeb');
        setSource(doc.source || `Editor de Imagens JSON (${JSON_IMAGE_UPDATE_ID})`);
        setCategoriesInput((doc.categories || []).join(', '));
        setOutputFormat(doc.outputFormat || 'image/webp');
        setQuality(doc.quality || 0.86);
        setLastAttachedName(doc.name);
        const snap = canvasRef.current?.toDataURL('image/png');
        if (snap) {
          setHistory([snap]);
          setHistoryIndex(0);
        }
        notify(`Imagem JSON "${doc.name}" carregada para edição (${w}×${h}px).`, 'success');
      } catch (err: any) {
        notify(err?.message || 'Erro ao abrir imagem JSON.', 'warning');
      }
    },
    [drawDataUrlToCanvas, notify]
  );

  const handleImportJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const parsed = parseJsonImagePayload(String(reader.result || ''), file.name);
      if (!parsed.valid || !parsed.document) {
        setStatusMessage({ type: 'error', text: parsed.error || 'Arquivo JSON inválido.' });
        return;
      }
      await loadJsonImageIntoEditor(parsed.document);
      if (parsed.importedFromExternal) {
        notify(
          `Arquivo JSON externo "${file.name}" convertido para o formato WikiWorldWeb (${JSON_IMAGE_UPDATE_ID}). Pronto para redimensionar e anexar ao banco!`,
          'info'
        );
      }
    };
    reader.readAsText(file);
  };

  useEffect(() => {
    if (!initialFileName || isLoadingList || loadedInitialFileRef.current === initialFileName) {
      return;
    }
    const clean = initialFileName.replace(/^(?:Arquivo|Ficheiro|File|Imagem|Image):/i, '').toLowerCase();
    const match = savedImages.find((img) => img.name.toLowerCase() === clean);
    if (match) {
      loadedInitialFileRef.current = initialFileName;
      loadJsonImageIntoEditor(match);
    }
  }, [initialFileName, isLoadingList, savedImages, loadJsonImageIntoEditor]);

  // Resize Handler (WAL.15.C.1607.7EA)
  const handleResizeWidthChange = (val: number) => {
    if (!Number.isFinite(val)) return;
    setResizeWidthInput(val);
    if (lockAspectRatio && val > 0) {
      const next = calculateResizedDimensions(canvasWidth, canvasHeight, val, null, true);
      setResizeHeightInput(next.height);
    }
  };

  const handleResizeHeightChange = (val: number) => {
    if (!Number.isFinite(val)) return;
    setResizeHeightInput(val);
    if (lockAspectRatio && val > 0) {
      const next = calculateResizedDimensions(canvasWidth, canvasHeight, null, val, true);
      setResizeWidthInput(next.width);
    }
  };

  const applyResize = (targetW: number, targetH: number) => {
    const canvas = canvasRef.current;
    const overlay = overlayCanvasRef.current;
    if (!canvas) return;
    const w = Math.max(16, Math.min(2048, Math.round(targetW)));
    const h = Math.max(16, Math.min(2048, Math.round(targetH)));
    if (w === canvas.width && h === canvas.height) {
      notify('A imagem já está com essas dimensões.', 'info');
      return;
    }

    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext('2d');
    if (!tctx) return;
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(canvas, 0, 0, w, h);

    canvas.width = w;
    canvas.height = h;
    if (overlay) {
      overlay.width = w;
      overlay.height = h;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tmp, 0, 0);

    setCanvasWidth(w);
    setCanvasHeight(h);
    setResizeApplied(true);
    pushHistory();
    notify(`Imagem redimensionada para ${w}×${h}px (alta qualidade).`, 'success');
  };

  // Crop handler
  const applyCrop = () => {
    const canvas = canvasRef.current;
    const overlay = overlayCanvasRef.current;
    if (!canvas) return;
    const t = Math.max(0, Math.round(cropTop));
    const r = Math.max(0, Math.round(cropRight));
    const b = Math.max(0, Math.round(cropBottom));
    const l = Math.max(0, Math.round(cropLeft));
    const newW = canvas.width - l - r;
    const newH = canvas.height - t - b;
    if (newW < 16 || newH < 16) {
      setStatusMessage({ type: 'error', text: 'As margens de recorte deixam a imagem menor que 16×16px.' });
      return;
    }

    const tmp = document.createElement('canvas');
    tmp.width = newW;
    tmp.height = newH;
    const tctx = tmp.getContext('2d');
    if (!tctx) return;
    tctx.drawImage(canvas, l, t, newW, newH, 0, 0, newW, newH);

    canvas.width = newW;
    canvas.height = newH;
    if (overlay) {
      overlay.width = newW;
      overlay.height = newH;
    }
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(tmp, 0, 0);

    setCanvasWidth(newW);
    setCanvasHeight(newH);
    setCropTop(0);
    setCropRight(0);
    setCropBottom(0);
    setCropLeft(0);
    pushHistory();
    notify(`Imagem recortada para ${newW}×${newH}px.`, 'success');
  };

  // Rotate / Flip directly on canvas pixels
  const applyRotate = (deg: 90 | -90) => {
    const canvas = canvasRef.current;
    const overlay = overlayCanvasRef.current;
    if (!canvas) return;
    const tmp = document.createElement('canvas');
    tmp.width = canvas.height;
    tmp.height = canvas.width;
    const tctx = tmp.getContext('2d');
    if (!tctx) return;
    tctx.translate(tmp.width / 2, tmp.height / 2);
    tctx.rotate((deg * Math.PI) / 180);
    tctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);

    canvas.width = tmp.width;
    canvas.height = tmp.height;
    if (overlay) {
      overlay.width = tmp.width;
      overlay.height = tmp.height;
    }
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(tmp, 0, 0);

    setCanvasWidth(tmp.width);
    setCanvasHeight(tmp.height);
    setTransform((prev) => ({
      ...prev,
      rotation: (prev.rotation + deg + 360) % 360,
    }));
    pushHistory();
  };

  const applyFlip = (axis: 'x' | 'y') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const tmp = document.createElement('canvas');
    tmp.width = canvas.width;
    tmp.height = canvas.height;
    const tctx = tmp.getContext('2d');
    if (!tctx) return;
    tctx.translate(axis === 'x' ? tmp.width : 0, axis === 'y' ? tmp.height : 0);
    tctx.scale(axis === 'x' ? -1 : 1, axis === 'y' ? -1 : 1);
    tctx.drawImage(canvas, 0, 0);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(tmp, 0, 0);

    setTransform((prev) => ({
      ...prev,
      flipX: axis === 'x' ? !prev.flipX : prev.flipX,
      flipY: axis === 'y' ? !prev.flipY : prev.flipY,
    }));
    pushHistory();
  };

  // Render final canvas applying CSS filter adjustments
  const renderFlattenedCanvas = (): HTMLCanvasElement | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return null;
    if (outputFormat === 'image/jpeg') {
      ctx.fillStyle = canvasBgColor || '#ffffff';
      ctx.fillRect(0, 0, out.width, out.height);
    }
    ctx.filter = buildFilterCss(adjustments);
    ctx.drawImage(canvas, 0, 0);
    ctx.filter = 'none';
    return out;
  };

  // Build current JsonImageDocument object for download or database save
  const buildDocumentSnapshot = () => {
    const flattened = renderFlattenedCanvas();
    if (!flattened) return null;
    const optimized = generateOptimizedRasterPair(flattened, outputFormat, quality);
    const cleanName = sanitizeJsonImageName(fileName);
    const now = new Date().toISOString();
    const categories = categoriesInput
      .split(',')
      .map((c) => c.trim())
      .filter((c) => c.length > 0)
      .slice(0, 12);

    return {
      optimized,
      docData: {
        id: docId,
        name: cleanName,
        description: description.trim(),
        outputFormat: optimized.outputFormat,
        quality: optimized.quality,
        width: flattened.width,
        height: flattened.height,
        originalWidth,
        originalHeight,
        resizeApplied: resizeApplied || flattened.width !== originalWidth || flattened.height !== originalHeight,
        dataUrl: optimized.dataUrl,
        thumbnailSm: optimized.thumbnailSm,
        adjustments,
        transform,
        license,
        author: author.trim() || 'Editor da WikiWorldWeb',
        source: source.trim() || `Editor de Imagens JSON (${JSON_IMAGE_UPDATE_ID})`,
        categories: categories.length > 0 ? categories : ['Imagens JSON'],
        uploadedBy: currentUser?.displayName || currentUser?.username || author.trim() || 'Editor da WikiWorldWeb',
        uploadedByUid: currentUser?.uid || 'local',
        createdAt: now,
        updatedAt: now,
      },
    };
  };

  const handleDownloadJson = () => {
    const built = buildDocumentSnapshot();
    if (!built) return;
    const { docData, optimized } = built;
    const fullDoc: JsonImageDocument = {
      ...docData,
      format: 'wzzm-image-json',
      schemaVersion: '1.0',
      updateId: JSON_IMAGE_UPDATE_ID,
      title: `Arquivo:${docData.name}`,
      mimeType: 'application/json',
      sizeBytes: docData.dataUrl.length,
    };
    JsonImageService.downloadJsonImage(fullDoc);
    notify(
      optimized.warning
        ? `JSON baixado (${docData.name}). ${optimized.warning}`
        : `Arquivo JSON exportado com sucesso: ${docData.name}`,
      'success'
    );
  };

  const handleDownloadRaster = () => {
    const flattened = renderFlattenedCanvas();
    if (!flattened) return;
    const ext = outputFormat === 'image/png' ? 'png' : outputFormat === 'image/jpeg' ? 'jpg' : 'webp';
    const base = sanitizeJsonImageName(fileName).replace(/\.json$/i, '');
    const dataUrl = flattened.toDataURL(outputFormat, quality);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${base}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    notify(`Imagem raster baixada: ${base}.${ext}`, 'success');
  };

  const handleAttachToDatabase = async () => {
    const built = buildDocumentSnapshot();
    if (!built) return;
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const result = await JsonImageService.saveJsonImage(built.docData, currentUser);
      if (!result.success || !result.document) {
        setStatusMessage({ type: 'error', text: result.error || 'Não foi possível anexar ao banco de dados.' });
        return;
      }
      setDocId(result.document.id);
      setFileName(result.document.name);
      setLastAttachedName(result.document.name);
      await refreshSavedImages();
      const targetMsg = result.savedToFirestore
        ? `Anexado ao banco Firestore (wiki_json_images) e pronto para uso como [[Arquivo:${result.document.name}]]!`
        : `Salvo localmente e registrado para uso como [[Arquivo:${result.document.name}]]. Faça login com conta registrada para sincronizar no Firestore.`;
      const warnSuffix = built.optimized.warning ? ` ${built.optimized.warning}` : '';
      notify(targetMsg + warnSuffix, result.savedToFirestore ? 'success' : 'warning');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSaved = async (img: JsonImageDocument) => {
    if (!window.confirm(`Deseja remover "${img.name}" do banco de dados?`)) return;
    const res = await JsonImageService.deleteJsonImage(img.id, currentUser);
    if (!res.success) {
      setStatusMessage({ type: 'error', text: res.error || 'Falha ao excluir imagem.' });
      return;
    }
    if (lastAttachedName === img.name) {
      setLastAttachedName(null);
    }
    await refreshSavedImages();
    notify(`Imagem JSON "${img.name}" removida.`, 'info');
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const filterCss = useMemo(() => buildFilterCss(adjustments), [adjustments]);
  const cleanPreviewName = useMemo(() => sanitizeJsonImageName(fileName), [fileName]);
  const wikitextSnippet = `[[Arquivo:${lastAttachedName || cleanPreviewName}|thumb|320px|Legenda da imagem]]`;
  const infoboxSnippet = `| imagem = ${lastAttachedName || cleanPreviewName}`;

  const toolButtons: { id: EditorTool; label: string; icon: React.ReactNode }[] = [
    { id: 'select', label: 'Visualizar', icon: <MousePointer2 size={16} /> },
    { id: 'brush', label: 'Pincel', icon: <Brush size={16} /> },
    { id: 'eraser', label: 'Borracha', icon: <Eraser size={16} /> },
    { id: 'line', label: 'Linha', icon: <Minus size={16} className="-rotate-45" /> },
    { id: 'rect', label: 'Retângulo', icon: <Square size={16} /> },
    { id: 'ellipse', label: 'Elipse', icon: <Circle size={16} /> },
    { id: 'text', label: 'Texto', icon: <Type size={16} /> },
  ];

  return (
    <div id="image-editor-view" className="space-y-4">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                {JSON_IMAGE_UPDATE_ID}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-slate-500 dark:text-slate-400">
                Specs por ID: WAL.15.C.160721.7EA
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif-heading text-slate-900 dark:text-white flex items-center gap-2">
              <FileJson size={22} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Editor de Imagens JSON</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Edite, redimensione e exporte imagens no formato JSON (<code className="font-mono text-[11px]">wzzm-image-json</code>) para anexar ao banco de dados e usar em artigos e páginas com <code className="font-mono text-[11px]">[[Arquivo:Nome.json]]</code>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleOpenImageFile(f);
                e.target.value = '';
              }}
            />
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportJsonFile(f);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => setShowNewCanvasModal(true)}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition flex items-center gap-1.5"
            >
              <FilePlus2 size={14} />
              <span>Nova Tela</span>
            </button>
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition flex items-center gap-1.5"
            >
              <FolderOpen size={14} />
              <span>Abrir Imagem</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 transition flex items-center gap-1.5"
            >
              <Upload size={14} />
              <span>Importar JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSpecsPanel((v) => !v)}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition flex items-center gap-1.5"
            >
              <Info size={14} />
              <span>IDs Update</span>
            </button>
          </div>
        </div>

        {/* Specification Panel by Update ID (WAL.15.C.160721.7EA) */}
        {showSpecsPanel && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 font-mono">
                Recursos Implementados por ID Update (WAL.15.C.160721.7EA)
              </h3>
              <button
                type="button"
                onClick={() => setShowSpecsPanel(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={15} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {IMPLEMENTED_UPDATE_SPECS.map((spec) => (
                <div
                  key={spec.updateId}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {spec.updateId}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {spec.registeredAt}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {spec.title}
                  </div>
                  <ul className="list-disc pl-4 text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5">
                    {spec.features.slice(0, 3).map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                  {spec.sourcePdfUrl && /^(\/|https:\/\/)/i.test(spec.sourcePdfUrl) && (
                    <a
                      href={spec.sourcePdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-400 hover:underline pt-1"
                    >
                      <span>PDF do update ({spec.sourcePdfLabel || 'Relatório'})</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status feedback */}
        {statusMessage && (
          <div
            className={`mt-3 px-3.5 py-2.5 rounded-xl border text-xs flex items-start justify-between gap-2 ${
              statusMessage.type === 'error'
                ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                : statusMessage.type === 'warning'
                ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            <div className="flex items-start gap-2">
              {statusMessage.type === 'error' ? (
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button type="button" onClick={() => setStatusMessage(null)} className="shrink-0 opacity-70 hover:opacity-100">
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Main Editor Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Canvas Area + Tool Strip */}
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          {/* Tool Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
            <div className="flex flex-wrap items-center gap-1">
              {toolButtons.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveTool(tool.id)}
                  title={tool.label}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                    activeTool === tool.id
                      ? 'bg-slate-900 dark:bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {tool.icon}
                  <span className="hidden sm:inline">{tool.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setInspectorTab('resize')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition flex items-center gap-1"
                title="Redimensionar imagem"
              >
                <Maximize2 size={13} />
                <span>Redimensionar</span>
              </button>
              <button
                type="button"
                onClick={() => applyRotate(-90)}
                title="Girar 90° à esquerda"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => applyRotate(90)}
                title="Girar 90° à direita"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                <RotateCw size={15} />
              </button>
              <button
                type="button"
                onClick={() => applyFlip('x')}
                title="Espelhar horizontalmente"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                <FlipHorizontal2 size={15} />
              </button>
              <button
                type="button"
                onClick={() => applyFlip('y')}
                title="Espelhar verticalmente"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
              >
                <FlipVertical2 size={15} />
              </button>
              <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" />
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                title="Desfazer"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-35"
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                title="Refazer"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-35"
              >
                <Redo2 size={15} />
              </button>
            </div>
          </div>

          {/* Inline Tool Options (Color / Size / Text) */}
          <div className="flex flex-wrap items-center gap-4 px-3.5 py-2 border-b border-slate-100 dark:border-slate-800/80 text-xs">
            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span>Cor</span>
              <input
                type="color"
                value={brushColor}
                onChange={(e) => setBrushColor(e.target.value)}
                className="w-6 h-6 rounded border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
              />
            </label>
            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span>Espessura</span>
              <input
                type="range"
                min={1}
                max={64}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-24 accent-emerald-600"
              />
              <span className="font-mono tabular-nums w-8 text-right">{brushSize}px</span>
            </label>
            {(activeTool === 'rect' || activeTool === 'ellipse') && (
              <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shapeFilled}
                  onChange={(e) => setShapeFilled(e.target.checked)}
                  className="accent-emerald-600"
                />
                <span>Preenchido</span>
              </label>
            )}
            {activeTool === 'text' && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={textValue}
                  onChange={(e) => setTextValue(e.target.value)}
                  placeholder="Texto a inserir..."
                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs w-40"
                />
                <input
                  type="number"
                  min={10}
                  max={140}
                  value={textSize}
                  onChange={(e) => setTextSize(Number(e.target.value))}
                  className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs w-16 tabular-nums"
                />
                <span className="text-[11px] text-slate-400">Clique no canvas para aplicar</span>
              </div>
            )}
          </div>

          {/* Canvas Viewport */}
          <div className="p-4 sm:p-6 bg-slate-100 dark:bg-slate-950 overflow-auto flex items-center justify-center min-h-[380px] max-h-[580px]">
            <div
              className="relative shadow-md border border-slate-300 dark:border-slate-700 bg-white"
              style={{
                width: zoomMode === 'fit' ? '100%' : `${canvasWidth * zoomMode}px`,
                maxWidth: zoomMode === 'fit' ? `${Math.min(canvasWidth, 920)}px` : undefined,
                aspectRatio: `${canvasWidth} / ${canvasHeight}`,
              }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                style={{ filter: filterCss }}
                className={`block w-full h-full touch-none ${
                  activeTool === 'select'
                    ? 'cursor-default'
                    : activeTool === 'text'
                    ? 'cursor-text'
                    : 'cursor-crosshair'
                }`}
              />
              <canvas
                ref={overlayCanvasRef}
                className="pointer-events-none absolute inset-0 w-full h-full"
              />
            </div>
          </div>

          {/* Bottom Status Bar */}
          <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
              <span>
                Atual: <strong className="text-slate-900 dark:text-slate-100">{canvasWidth}×{canvasHeight}px</strong>
              </span>
              <span>
                Original: {originalWidth}×{originalHeight}px
              </span>
              {resizeApplied && (
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  Redimensionada
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <span>Zoom:</span>
              {(['fit', 0.5, 1] as const).map((z) => (
                <button
                  key={String(z)}
                  type="button"
                  onClick={() => setZoomMode(z)}
                  className={`px-2 py-0.5 rounded font-mono text-[11px] ${
                    zoomMode === z
                      ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                      : 'hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {z === 'fit' ? 'Ajustar' : `${z * 100}%`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Inspector Sidebar */}
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          {/* Underline Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
            {(
              [
                { id: 'resize', label: 'Redimensionar', icon: <Maximize2 size={13} /> },
                { id: 'adjust', label: 'Ajustes', icon: <Sliders size={13} /> },
                { id: 'export', label: 'JSON & Banco', icon: <Database size={13} /> },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setInspectorTab(t.id)}
                className={`py-3 px-2 flex items-center justify-center gap-1.5 border-b-2 transition ${
                  inspectorTab === t.id
                    ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {t.icon}
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 space-y-4">
            {/* TAB: RESIZE & CROP */}
            {inspectorTab === 'resize' && (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Redimensionar Imagem
                    </h3>
                    <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                      {JSON_IMAGE_UPDATE_ID}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="space-y-1 text-xs">
                      <span className="text-slate-600 dark:text-slate-400">Largura (px)</span>
                      <input
                        id="resize-width-input"
                        type="number"
                        min={16}
                        max={2048}
                        value={resizeWidthInput}
                        onChange={(e) => handleResizeWidthChange(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono tabular-nums"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="text-slate-600 dark:text-slate-400">Altura (px)</span>
                      <input
                        id="resize-height-input"
                        type="number"
                        min={16}
                        max={2048}
                        value={resizeHeightInput}
                        onChange={(e) => handleResizeHeightChange(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono tabular-nums"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLockAspectRatio((v) => !v)}
                    className={`w-full px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                      lockAspectRatio
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {lockAspectRatio ? <Lock size={13} /> : <Unlock size={13} />}
                    <span>{lockAspectRatio ? 'Proporção bloqueada' : 'Proporção livre'}</span>
                  </button>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Presets de tamanho
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {RESIZE_PRESETS.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => {
                            setResizeWidthInput(p.width);
                            setResizeHeightInput(p.height);
                            applyResize(p.width, p.height);
                          }}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-mono tabular-nums text-slate-700 dark:text-slate-200 transition"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                      {SCALE_PRESETS.map((sp) => (
                        <button
                          key={sp.label}
                          type="button"
                          onClick={() => {
                            const w = Math.max(16, Math.min(2048, Math.round(originalWidth * sp.factor)));
                            const h = Math.max(16, Math.min(2048, Math.round(originalHeight * sp.factor)));
                            setResizeWidthInput(w);
                            setResizeHeightInput(h);
                            applyResize(w, h);
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300 transition"
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    id="apply-resize-btn"
                    type="button"
                    onClick={() => applyResize(resizeWidthInput, resizeHeightInput)}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Maximize2 size={14} />
                    <span>Aplicar Redimensionamento</span>
                  </button>
                </div>

                {/* Crop Section */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                    <Crop size={13} />
                    <span>Recortar por Margens (px)</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <label className="space-y-1">
                      <span className="text-slate-500">Topo</span>
                      <input type="number" min={0} value={cropTop} onChange={(e) => setCropTop(Number(e.target.value))} className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono tabular-nums" />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-500">Base</span>
                      <input type="number" min={0} value={cropBottom} onChange={(e) => setCropBottom(Number(e.target.value))} className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono tabular-nums" />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-500">Esquerda</span>
                      <input type="number" min={0} value={cropLeft} onChange={(e) => setCropLeft(Number(e.target.value))} className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono tabular-nums" />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-500">Direita</span>
                      <input type="number" min={0} value={cropRight} onChange={(e) => setCropRight(Number(e.target.value))} className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono tabular-nums" />
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={applyCrop}
                    className="w-full py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                  >
                    Aplicar Recorte
                  </button>
                </div>
              </div>
            )}

            {/* TAB: ADJUSTMENTS */}
            {inspectorTab === 'adjust' && (
              <div className="space-y-3.5 text-xs">
                {(
                  [
                    { key: 'brightness', label: 'Brilho', min: 0, max: 200, unit: '%' },
                    { key: 'contrast', label: 'Contraste', min: 0, max: 200, unit: '%' },
                    { key: 'saturation', label: 'Saturação', min: 0, max: 200, unit: '%' },
                    { key: 'grayscale', label: 'Escala de cinza', min: 0, max: 100, unit: '%' },
                    { key: 'invert', label: 'Inverter cores', min: 0, max: 100, unit: '%' },
                    { key: 'blur', label: 'Desfoque', min: 0, max: 20, unit: 'px' },
                  ] as const
                ).map((ctrl) => (
                  <label key={ctrl.key} className="block space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">{ctrl.label}</span>
                      <span className="font-mono tabular-nums text-slate-500">
                        {adjustments[ctrl.key]}{ctrl.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      value={adjustments[ctrl.key]}
                      onChange={(e) =>
                        setAdjustments((prev) => ({
                          ...prev,
                          [ctrl.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-emerald-600"
                    />
                  </label>
                ))}
                <button
                  type="button"
                  onClick={() => setAdjustments({ ...DEFAULT_JSON_IMAGE_ADJUSTMENTS })}
                  className="w-full py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                >
                  Restaurar Ajustes
                </button>
              </div>
            )}

            {/* TAB: EXPORT & DATABASE */}
            {inspectorTab === 'export' && (
              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Nome do arquivo JSON</span>
                  <input
                    type="text"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder="minha_imagem.json"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Descrição</span>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Resumo da imagem para uso nos artigos..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs resize-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Autor</span>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Licença</span>
                    <select
                      value={license}
                      onChange={(e) => setLicense(e.target.value as WikiFileLicense)}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    >
                      {Object.entries(LICENSE_DEFINITIONS).map(([k, def]) => (
                        <option key={k} value={k}>
                          {def.badge || def.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Fonte</span>
                  <input
                    type="text"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </label>

                <div className="space-y-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-300 block">Categorias</span>
                  <input
                    type="text"
                    value={categoriesInput}
                    onChange={(e) => setCategoriesInput(e.target.value)}
                    placeholder="Imagens JSON, Diagramas e Gráficos..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-0.5">
                    {JSON_IMAGE_CATEGORIES.map((preset) => {
                      const current = normalizeJsonImageCategories(categoriesInput);
                      const active = current.some((c) => c.toLowerCase() === preset.toLowerCase());
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            const next = active
                              ? current.filter((c) => c.toLowerCase() !== preset.toLowerCase())
                              : normalizeJsonImageCategories([...current, preset]);
                            setCategoriesInput(next.join(', '));
                          }}
                          className={`px-1.5 py-0.5 rounded text-[10px] border transition cursor-pointer ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {preset}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="block space-y-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Codificação</span>
                    <select
                      value={outputFormat}
                      onChange={(e) => setOutputFormat(e.target.value as JsonImageOutputFormat)}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
                    >
                      <option value="image/webp">WebP</option>
                      <option value="image/jpeg">JPEG</option>
                      <option value="image/png">PNG</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Qualidade ({Math.round(quality * 100)}%)
                    </span>
                    <input
                      type="range"
                      min={0.3}
                      max={1}
                      step={0.02}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full mt-2 accent-emerald-600"
                    />
                  </label>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    id="attach-json-db-btn"
                    type="button"
                    disabled={isSaving}
                    onClick={handleAttachToDatabase}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <Save size={14} />
                    <span>{isSaving ? 'Anexando ao Banco...' : 'Anexar JSON ao Banco de Dados'}</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="download-json-btn"
                      type="button"
                      onClick={handleDownloadJson}
                      className="py-2 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5"
                    >
                      <FileJson size={13} />
                      <span>Baixar .json</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadRaster}
                      className="py-2 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5"
                    >
                      <Download size={13} />
                      <span>Baixar Imagem</span>
                    </button>
                  </div>
                </div>

                {/* Wikitext usage snippet */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Link2 size={12} />
                      <span>Usar em Artigos & Páginas</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(wikitextSnippet, 'main-wiki')}
                      className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      {copiedKey === 'main-wiki' ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedKey === 'main-wiki' ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </div>
                  <code className="block text-[11px] font-mono break-all text-slate-700 dark:text-slate-300">
                    {wikitextSnippet}
                  </code>
                  <code className="block text-[10px] font-mono break-all text-slate-500 dark:text-slate-400">
                    Infobox: {infoboxSnippet}
                  </code>
                  {onOpenEditor && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenEditor(`= Novo Artigo com Imagem JSON =\n${wikitextSnippet}\n\nDescreva aqui o conteúdo do artigo.`)
                      }
                      className="w-full py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-[11px] font-semibold transition"
                    >
                      Inserir em Novo Artigo
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Attached JSON Images Gallery (from Firestore wiki_json_images + local cache) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ImageIcon size={16} className="text-emerald-600 dark:text-emerald-400" />
              <span>Imagens JSON Anexadas no Banco ({savedImages.length})</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Coleção Firestore <code className="font-mono text-[11px]">wiki_json_images</code> · ID Update <code className="font-mono text-[11px]">{JSON_IMAGE_UPDATE_ID}</code>
            </p>
          </div>
          <button
            type="button"
            onClick={refreshSavedImages}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            Atualizar Lista
          </button>
        </div>

        {isLoadingList ? (
          <div className="py-8 text-center text-xs text-slate-500">Carregando imagens JSON...</div>
        ) : savedImages.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400">
            Nenhuma imagem JSON anexada ainda. Edite ou redimensione uma imagem acima e clique em <strong>Anexar JSON ao Banco de Dados</strong>.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedImages.map((img) => {
              const snippet = `[[Arquivo:${img.name}|thumb|320px|${img.description || img.name}]]`;
              return (
                <div
                  key={img.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/60 dark:bg-slate-950/50 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewingImage(img)}
                    className="aspect-video w-full bg-slate-100 dark:bg-slate-900 overflow-hidden flex items-center justify-center relative group cursor-pointer"
                    title={`Abrir "${img.name}" em uma janela com sua descrição`}
                  >
                    <img
                      src={img.thumbnailSm || img.dataUrl}
                      alt={img.description || img.name}
                      className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <span className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-slate-900/75 text-white text-[10px] font-semibold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Eye size={11} /> Ver
                    </span>
                  </button>
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setPreviewingImage(img)}
                        className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-emerald-600 dark:hover:text-emerald-400 truncate block w-full text-left cursor-pointer"
                        title={`Visualizar ${img.name}`}
                      >
                        {img.name}
                      </button>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums flex flex-wrap gap-x-2">
                        <span>{img.width}×{img.height}px</span>
                        <span>·</span>
                        <span>{formatKb(img.sizeBytes)}</span>
                        <span>·</span>
                        <span>{img.storageTarget === 'firestore' ? 'Firestore' : 'Local'}</span>
                      </div>
                      {img.description && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-snug">
                          {img.description}
                        </p>
                      )}
                      {img.categories && img.categories.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {img.categories.slice(0, 3).map((cat) => (
                            <span
                              key={cat}
                              className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-[10px] font-medium text-emerald-700 dark:text-emerald-300"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setPreviewingImage(img)}
                        className="px-2 py-1 rounded border border-blue-300 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-[11px] font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-1 cursor-pointer"
                        title="Abrir imagem em janela com descrição"
                      >
                        <Eye size={11} /> Ver
                      </button>
                      <button
                        type="button"
                        onClick={() => loadJsonImageIntoEditor(img)}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(snippet, img.id)}
                        className="px-2 py-1 rounded border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                      >
                        {copiedKey === img.id ? 'Copiado!' : 'Wikitext'}
                      </button>
                      <button
                        type="button"
                        onClick={() => JsonImageService.downloadJsonImage(img)}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                      >
                        JSON
                      </button>
                      {onNavigateToFile && (
                        <button
                          type="button"
                          onClick={() => onNavigateToFile(img.name)}
                          className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                        >
                          Página
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(img)}
                        title="Excluir imagem JSON"
                        className="ml-auto p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: New Blank Canvas */}
      {showNewCanvasModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 w-full max-w-sm space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Plus size={15} />
                <span>Criar Nova Tela</span>
              </h3>
              <button type="button" onClick={() => setShowNewCanvasModal(false)} className="text-slate-400 hover:text-slate-700">
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span>Largura (px)</span>
                <input
                  type="number"
                  min={16}
                  max={2048}
                  value={newCanvasW}
                  onChange={(e) => setNewCanvasW(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span>Altura (px)</span>
                <input
                  type="number"
                  min={16}
                  max={2048}
                  value={newCanvasH}
                  onChange={(e) => setNewCanvasH(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono tabular-nums"
                />
              </label>
            </div>
            <label className="flex items-center justify-between text-xs">
              <span>Cor de fundo</span>
              <input
                type="color"
                value={newCanvasBg}
                onChange={(e) => setNewCanvasBg(e.target.value)}
                className="w-10 h-7 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewCanvasModal(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCreateNewCanvas}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Criar Tela
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal: Visualizador de Imagem JSON com Descrição */}
      <JsonImageViewerModal
        image={previewingImage ? { doc: previewingImage, name: previewingImage.name } : null}
        user={currentUser}
        onClose={() => setPreviewingImage(null)}
        onEditImage={(doc) => loadJsonImageIntoEditor(doc)}
        onOpenFilePage={onNavigateToFile}
        onCategoriesUpdated={(updatedDoc) => {
          setPreviewingImage(updatedDoc);
          setSavedImages((prev) =>
            prev.map((item) => (item.id === updatedDoc.id ? updatedDoc : item))
          );
        }}
      />
    </div>
  );
};

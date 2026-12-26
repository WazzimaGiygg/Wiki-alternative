import React, { useRef, useState } from 'react';
import {
  MousePointer2,
  Square,
  Circle,
  Diamond,
  Minus,
  MoveRight,
  Type,
  Pencil,
  Undo2,
  Redo2,
  Copy,
  Trash2,
  Grid3x3,
  Download,
  Image as ImageIcon,
  FileCode2,
  BringToFront,
  SendToBack,
} from 'lucide-react';
import { DrawDocument, DrawShape, DrawToolId } from '../../types/libreoffice';
import { createId } from '../../services/libreOfficeService';
import { sanitizeFilename, triggerTextDownload } from '../../utils/writerHelpers';

interface LibreOfficeDrawAppProps {
  title: string;
  data: DrawDocument;
  onChange: (next: DrawDocument) => void;
  onInsertWikitext: (wikitext: string, label: string) => void;
  onNotify?: (message: string) => void;
}

const TOOLS: Array<{ id: DrawToolId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'select', label: 'Selecionar', icon: MousePointer2 },
  { id: 'rect', label: 'Retângulo', icon: Square },
  { id: 'rounded-rect', label: 'Arredondado', icon: Square },
  { id: 'ellipse', label: 'Elipse', icon: Circle },
  { id: 'diamond', label: 'Losango', icon: Diamond },
  { id: 'line', label: 'Linha', icon: Minus },
  { id: 'arrow', label: 'Seta', icon: MoveRight },
  { id: 'text', label: 'Texto', icon: Type },
  { id: 'pen', label: 'Traço', icon: Pencil },
];

export const LibreOfficeDrawApp: React.FC<LibreOfficeDrawAppProps> = ({
  title,
  data,
  onChange,
  onInsertWikitext,
  onNotify,
}) => {
  const [tool, setTool] = useState<DrawToolId>('select');
  const [selectedId, setSelectedId] = useState<string | null>(data.shapes[0]?.id ?? null);
  const [history, setHistory] = useState<{ past: DrawShape[][]; future: DrawShape[][] }>({
    past: [],
    future: [],
  });
  const [dragState, setDragState] = useState<
    | null
    | { mode: 'move'; id: string; startX: number; startY: number; origX: number; origY: number; origX2?: number; origY2?: number }
    | { mode: 'draw'; shapeId: string; startX: number; startY: number }
    | { mode: 'pen'; shapeId: string }
  >(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const selected = data.shapes.find((s) => s.id === selectedId) || null;

  const snap = (v: number) =>
    data.snapToGrid ? Math.round(v / data.gridSize) * data.gridSize : Math.round(v);

  const commitShapes = (nextShapes: DrawShape[], recordHistory = true) => {
    if (recordHistory) {
      setHistory((h) => ({
        past: [...h.past.slice(-30), data.shapes],
        future: [],
      }));
    }
    onChange({ ...data, shapes: nextShapes });
  };

  const getSvgCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const scaleX = data.width / rect.width;
    const scaleY = data.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = getSvgCoords(e);
    if (tool === 'select') {
      const targetId = (e.target as Element).getAttribute('data-shape-id');
      if (targetId) {
        const shape = data.shapes.find((s) => s.id === targetId);
        if (shape) {
          setSelectedId(shape.id);
          setHistory((h) => ({ past: [...h.past.slice(-30), data.shapes], future: [] }));
          setDragState({
            mode: 'move',
            id: shape.id,
            startX: pt.x,
            startY: pt.y,
            origX: shape.x,
            origY: shape.y,
            origX2: shape.x2,
            origY2: shape.y2,
          });
        }
      } else {
        setSelectedId(null);
      }
      return;
    }

    const sx = snap(pt.x);
    const sy = snap(pt.y);
    const id = createId('shp');

    if (tool === 'pen') {
      const shape: DrawShape = {
        id,
        type: 'pen',
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        points: [{ x: pt.x, y: pt.y }],
        fill: 'none',
        stroke: '#0f172a',
        strokeWidth: 2,
        opacity: 1,
        name: `Traço ${data.shapes.length + 1}`,
      };
      commitShapes([...data.shapes, shape]);
      setSelectedId(id);
      setDragState({ mode: 'pen', shapeId: id });
      return;
    }

    if (tool === 'text') {
      const shape: DrawShape = {
        id,
        type: 'text',
        x: sx,
        y: sy,
        width: 180,
        height: 36,
        text: 'Texto',
        fill: 'transparent',
        stroke: '#0f172a',
        strokeWidth: 0,
        opacity: 1,
        fontSize: 16,
        name: `Texto ${data.shapes.length + 1}`,
      };
      commitShapes([...data.shapes, shape]);
      setSelectedId(id);
      setTool('select');
      return;
    }

    const shape: DrawShape = {
      id,
      type: tool,
      x: sx,
      y: sy,
      width: tool === 'line' || tool === 'arrow' ? 0 : 120,
      height: tool === 'line' || tool === 'arrow' ? 0 : 70,
      x2: tool === 'line' || tool === 'arrow' ? sx : undefined,
      y2: tool === 'line' || tool === 'arrow' ? sy : undefined,
      text: tool === 'line' || tool === 'arrow' ? undefined : '',
      fill: tool === 'line' || tool === 'arrow' ? 'none' : '#eff6ff',
      stroke: '#2563eb',
      strokeWidth: 2,
      opacity: 1,
      fontSize: 14,
      name: `${tool} ${data.shapes.length + 1}`,
    };
    commitShapes([...data.shapes, shape]);
    setSelectedId(id);
    setDragState({ mode: 'draw', shapeId: id, startX: sx, startY: sy });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState) return;
    const pt = getSvgCoords(e);

    if (dragState.mode === 'move') {
      const dx = snap(pt.x - dragState.startX);
      const dy = snap(pt.y - dragState.startY);
      onChange({
        ...data,
        shapes: data.shapes.map((s) =>
          s.id === dragState.id
            ? {
                ...s,
                x: dragState.origX + dx,
                y: dragState.origY + dy,
                x2: dragState.origX2 !== undefined ? dragState.origX2 + dx : undefined,
                y2: dragState.origY2 !== undefined ? dragState.origY2 + dy : undefined,
              }
            : s
        ),
      });
    } else if (dragState.mode === 'draw') {
      const cx = snap(pt.x);
      const cy = snap(pt.y);
      onChange({
        ...data,
        shapes: data.shapes.map((s) => {
          if (s.id !== dragState.shapeId) return s;
          if (s.type === 'line' || s.type === 'arrow') {
            return { ...s, x2: cx, y2: cy, width: cx - s.x, height: cy - s.y };
          }
          return {
            ...s,
            x: Math.min(dragState.startX, cx),
            y: Math.min(dragState.startY, cy),
            width: Math.max(20, Math.abs(cx - dragState.startX)),
            height: Math.max(20, Math.abs(cy - dragState.startY)),
          };
        }),
      });
    } else if (dragState.mode === 'pen') {
      onChange({
        ...data,
        shapes: data.shapes.map((s) =>
          s.id === dragState.shapeId
            ? { ...s, points: [...(s.points || []), { x: pt.x, y: pt.y }] }
            : s
        ),
      });
    }
  };

  const handlePointerUp = () => {
    if (dragState?.mode === 'draw') {
      setTool('select');
    }
    setDragState(null);
  };

  const undo = () => {
    if (history.past.length === 0) return;
    const prev = history.past[history.past.length - 1];
    setHistory({ past: history.past.slice(0, -1), future: [data.shapes, ...history.future.slice(0, 30)] });
    onChange({ ...data, shapes: prev });
  };

  const redo = () => {
    if (history.future.length === 0) return;
    const next = history.future[0];
    setHistory({ past: [...history.past, data.shapes], future: history.future.slice(1) });
    onChange({ ...data, shapes: next });
  };

  const updateSelected = (patch: Partial<DrawShape>) => {
    if (!selectedId) return;
    onChange({
      ...data,
      shapes: data.shapes.map((s) => (s.id === selectedId ? { ...s, ...patch } : s)),
    });
  };

  const duplicateSelected = () => {
    if (!selected) return;
    const copy: DrawShape = {
      ...selected,
      id: createId('shp'),
      x: selected.x + 20,
      y: selected.y + 20,
      x2: selected.x2 !== undefined ? selected.x2 + 20 : undefined,
      y2: selected.y2 !== undefined ? selected.y2 + 20 : undefined,
    };
    commitShapes([...data.shapes, copy]);
    setSelectedId(copy.id);
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    commitShapes(data.shapes.filter((s) => s.id !== selectedId));
    setSelectedId(null);
  };

  const reorder = (dir: 'front' | 'back') => {
    if (!selected) return;
    const rest = data.shapes.filter((s) => s.id !== selected.id);
    commitShapes(dir === 'front' ? [...rest, selected] : [selected, ...rest]);
  };

  const serializeSvg = (): string => {
    const svg = svgRef.current;
    if (!svg) return '';
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll('[data-editor-only="true"]').forEach((el) => el.remove());
    return new XMLSerializer().serializeToString(clone);
  };

  const handleExportSvg = () => {
    const svgStr = serializeSvg();
    triggerTextDownload(`${sanitizeFilename(title)}.svg`, svgStr, 'image/svg+xml;charset=utf-8');
    onNotify?.('Diagrama exportado em SVG.');
  };

  const handleExportPng = () => {
    const svgStr = serializeSvg();
    const img = new Image();
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = data.width;
      canvas.height = data.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = data.background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) {
            const dlUrl = URL.createObjectURL(pngBlob);
            const a = document.createElement('a');
            a.href = dlUrl;
            a.download = `${sanitizeFilename(title)}.png`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
            onNotify?.('Diagrama exportado em PNG.');
          }
        }, 'image/png');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleInsertWikitext = () => {
    const filename = `${sanitizeFilename(title)}.svg`;
    const labels = data.shapes.map((s) => s.text).filter(Boolean).join(', ');
    const snippet = `[[Arquivo:${filename}|thumb|center|${title}${labels ? ` — ${labels}` : ''}]]`;
    onInsertWikitext(snippet, `Diagrama "${title}"`);
  };

  const btn =
    'inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap shrink-0';
  const btnIdle =
    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700';
  const btnActive =
    'border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300';

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      {/* Toolbar */}
      <div className="px-3 py-2 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
        {TOOLS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTool(item.id)}
              title={item.label}
              className={`${btn} ${tool === item.id ? btnActive : btnIdle}`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">{item.label}</span>
            </button>
          );
        })}

        <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />

        <button
          type="button"
          onClick={undo}
          disabled={history.past.length === 0}
          className={`${btn} ${btnIdle} disabled:opacity-35`}
          title="Desfazer"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={history.future.length === 0}
          className={`${btn} ${btnIdle} disabled:opacity-35`}
          title="Refazer"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...data, showGrid: !data.showGrid, snapToGrid: !data.showGrid })}
          className={`${btn} ${data.showGrid ? btnActive : btnIdle}`}
          title="Alternar grade magnética"
        >
          <Grid3x3 className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1" />

        <button type="button" onClick={handleExportSvg} className={`${btn} ${btnIdle}`}>
          <Download className="w-3.5 h-3.5" />
          <span>SVG</span>
        </button>
        <button type="button" onClick={handleExportPng} className={`${btn} ${btnIdle}`}>
          <ImageIcon className="w-3.5 h-3.5" />
          <span>PNG</span>
        </button>
        <button
          type="button"
          onClick={handleInsertWikitext}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded bg-rose-600 text-white hover:bg-rose-700 whitespace-nowrap shrink-0"
        >
          <FileCode2 className="w-3.5 h-3.5" />
          <span>Inserir no Artigo</span>
        </button>
      </div>

      {/* Canvas & Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-9 p-3 bg-slate-100/80 dark:bg-slate-950 overflow-auto">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${data.width} ${data.height}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`w-full h-auto max-h-[520px] rounded border border-slate-300 dark:border-slate-700 shadow-sm ${
              tool === 'select' ? 'cursor-default' : 'cursor-crosshair'
            }`}
            style={{ background: data.background }}
          >
            <defs>
              <pattern id="lo-draw-grid" width={data.gridSize} height={data.gridSize} patternUnits="userSpaceOnUse">
                <path
                  d={`M ${data.gridSize} 0 L 0 0 0 ${data.gridSize}`}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="0.7"
                />
              </pattern>
              <marker
                id="lo-arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
              </marker>
            </defs>

            {data.showGrid && (
              <rect
                data-editor-only="true"
                width={data.width}
                height={data.height}
                fill="url(#lo-draw-grid)"
              />
            )}

            {data.shapes.map((s) => {
              const isSel = s.id === selectedId;
              const common = {
                'data-shape-id': s.id,
                opacity: s.opacity,
                style: { cursor: tool === 'select' ? 'move' : 'crosshair' },
              };

              if (s.type === 'rect' || s.type === 'rounded-rect') {
                const rx = s.type === 'rounded-rect' ? 10 : 0;
                return (
                  <g key={s.id}>
                    <rect
                      {...common}
                      x={s.x}
                      y={s.y}
                      width={s.width}
                      height={s.height}
                      rx={rx}
                      fill={s.fill}
                      stroke={s.stroke}
                      strokeWidth={s.strokeWidth}
                    />
                    {s.text && (
                      <text
                        data-shape-id={s.id}
                        x={s.x + s.width / 2}
                        y={s.y + s.height / 2 + 5}
                        textAnchor="middle"
                        fontSize={s.fontSize || 14}
                        fill="#0f172a"
                        fontFamily="Inter, sans-serif"
                        pointerEvents="none"
                      >
                        {s.text}
                      </text>
                    )}
                    {isSel && (
                      <rect
                        data-editor-only="true"
                        x={s.x - 4}
                        y={s.y - 4}
                        width={s.width + 8}
                        height={s.height + 8}
                        fill="none"
                        stroke="#e11d48"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        pointerEvents="none"
                      />
                    )}
                  </g>
                );
              }

              if (s.type === 'ellipse') {
                return (
                  <g key={s.id}>
                    <ellipse
                      {...common}
                      cx={s.x + s.width / 2}
                      cy={s.y + s.height / 2}
                      rx={s.width / 2}
                      ry={s.height / 2}
                      fill={s.fill}
                      stroke={s.stroke}
                      strokeWidth={s.strokeWidth}
                    />
                    {s.text && (
                      <text
                        x={s.x + s.width / 2}
                        y={s.y + s.height / 2 + 5}
                        textAnchor="middle"
                        fontSize={s.fontSize || 14}
                        fill="#0f172a"
                        fontFamily="Inter, sans-serif"
                        pointerEvents="none"
                      >
                        {s.text}
                      </text>
                    )}
                    {isSel && (
                      <rect
                        data-editor-only="true"
                        x={s.x - 4}
                        y={s.y - 4}
                        width={s.width + 8}
                        height={s.height + 8}
                        fill="none"
                        stroke="#e11d48"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        pointerEvents="none"
                      />
                    )}
                  </g>
                );
              }

              if (s.type === 'diamond') {
                const cx = s.x + s.width / 2;
                const cy = s.y + s.height / 2;
                const pts = `${cx},${s.y} ${s.x + s.width},${cy} ${cx},${s.y + s.height} ${s.x},${cy}`;
                return (
                  <g key={s.id}>
                    <polygon
                      {...common}
                      points={pts}
                      fill={s.fill}
                      stroke={s.stroke}
                      strokeWidth={s.strokeWidth}
                    />
                    {s.text && (
                      <text
                        x={cx}
                        y={cy + 4}
                        textAnchor="middle"
                        fontSize={s.fontSize || 13}
                        fill="#0f172a"
                        fontFamily="Inter, sans-serif"
                        pointerEvents="none"
                      >
                        {s.text.split('\n')[0]}
                      </text>
                    )}
                    {isSel && (
                      <rect
                        data-editor-only="true"
                        x={s.x - 4}
                        y={s.y - 4}
                        width={s.width + 8}
                        height={s.height + 8}
                        fill="none"
                        stroke="#e11d48"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        pointerEvents="none"
                      />
                    )}
                  </g>
                );
              }

              if (s.type === 'line' || s.type === 'arrow') {
                return (
                  <line
                    key={s.id}
                    {...common}
                    x1={s.x}
                    y1={s.y}
                    x2={s.x2 ?? s.x + s.width}
                    y2={s.y2 ?? s.y + s.height}
                    stroke={isSel ? '#e11d48' : s.stroke}
                    strokeWidth={Math.max(2, s.strokeWidth)}
                    markerEnd={s.type === 'arrow' ? 'url(#lo-arrowhead)' : undefined}
                  />
                );
              }

              if (s.type === 'text') {
                return (
                  <text
                    key={s.id}
                    {...common}
                    x={s.x}
                    y={s.y}
                    fontSize={s.fontSize || 16}
                    fontWeight={600}
                    fill={s.stroke}
                    fontFamily="Inter, sans-serif"
                  >
                    {s.text || 'Texto'}
                  </text>
                );
              }

              if (s.type === 'pen' && s.points && s.points.length > 0) {
                const d = s.points
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                  .join(' ');
                return (
                  <path
                    key={s.id}
                    {...common}
                    d={d}
                    fill="none"
                    stroke={isSel ? '#e11d48' : s.stroke}
                    strokeWidth={Math.max(2, s.strokeWidth)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              }

              return null;
            })}
          </svg>
        </div>

        {/* Properties inspector */}
        <aside className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-3 space-y-3 bg-slate-50/70 dark:bg-slate-900">
          <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Propriedades
          </h4>

          {!selected ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Selecione uma forma no diagrama para editar cores, texto e posição, ou escolha uma ferramenta acima para desenhar.
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Texto / Rótulo
                </label>
                <input
                  type="text"
                  value={selected.text || ''}
                  onChange={(e) => updateSelected({ text: e.target.value })}
                  className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Preenchimento
                  </label>
                  <input
                    type="color"
                    value={selected.fill.startsWith('#') ? selected.fill : '#ffffff'}
                    onChange={(e) => updateSelected({ fill: e.target.value })}
                    className="w-full h-7 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Borda / Cor
                  </label>
                  <input
                    type="color"
                    value={selected.stroke.startsWith('#') ? selected.stroke : '#0f172a'}
                    onChange={(e) => updateSelected({ stroke: e.target.value })}
                    className="w-full h-7 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Espessura da linha ({selected.strokeWidth}px)
                </label>
                <input
                  type="range"
                  min={0}
                  max={8}
                  value={selected.strokeWidth}
                  onChange={(e) => updateSelected({ strokeWidth: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Opacidade ({Math.round(selected.opacity * 100)}%)
                </label>
                <input
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.05}
                  value={selected.opacity}
                  onChange={(e) => updateSelected({ opacity: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button type="button" onClick={() => reorder('front')} className={`${btn} ${btnIdle}`} title="Trazer para frente">
                  <BringToFront className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => reorder('back')} className={`${btn} ${btnIdle}`} title="Enviar para trás">
                  <SendToBack className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={duplicateSelected} className={`${btn} ${btnIdle}`} title="Duplicar">
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={deleteSelected}
                  className={`${btn} ${btnIdle} hover:text-rose-600`}
                  title="Excluir"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Layer list */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Objetos ({data.shapes.length})
            </div>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {[...data.shapes].reverse().map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className={`w-full text-left px-2 py-1 rounded text-[11px] truncate ${
                    s.id === selectedId
                      ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 font-medium'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {s.text ? s.text.split('\n')[0] : s.name || s.type}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

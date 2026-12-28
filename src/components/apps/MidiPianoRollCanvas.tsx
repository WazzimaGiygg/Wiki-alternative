import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MidiChordKind,
  MidiNoteEvent,
  MidiScaleKind,
  MidiTrackData,
  buildChordNotes,
  createMidiId,
  noteNumberToName,
} from '../../utils/midiExporter';

export type PianoRollToolMode = 'draw' | 'select' | 'erase';

export interface PianoRollRow {
  pitch: number;
  label: string;
  black: boolean;
  inScale: boolean;
  isOctaveC: boolean;
}

export interface PianoRollHoverInfo {
  pitchLabel: string;
  bar: number;
  step: number;
  velocity?: number;
}

export interface MidiPianoRollCanvasProps {
  rows: PianoRollRow[];
  stepCount: number;
  tracks: MidiTrackData[];
  activeTrack: MidiTrackData;
  isDrums: boolean;
  scaleKind: MidiScaleKind;
  currentStep: number;
  followPlayhead: boolean;
  showGhostNotes: boolean;
  showVelocityLane: boolean;
  cellWidth: number;
  rowHeight: number;
  noteLength: number;
  snapSteps: number;
  defaultVelocity: number;
  chordStamp: MidiChordKind;
  toolMode: PianoRollToolMode;
  selectedNoteIds: Set<string>;
  onSelectNoteIds: (ids: Set<string>) => void;
  onUpdateTrackNotes: (notes: MidiNoteEvent[]) => void;
  onAuditionNote: (pitch: number) => void;
  onSeekStep: (step: number) => void;
  onHoverInfo?: (info: PianoRollHoverInfo | null) => void;
  heightClass?: string;
}

type DragState =
  | { kind: 'resize'; noteId: string; startStep: number; pitch: number }
  | {
      kind: 'move-multi';
      anchorStep: number;
      anchorRow: number;
      baseNotes: MidiNoteEvent[];
      movingIds: Set<string>;
    }
  | { kind: 'marquee'; startStepFloat: number; startRowFloat: number; curStepFloat: number; curRowFloat: number; additive: boolean }
  | { kind: 'paint'; pitch: number; lastStep: number }
  | { kind: 'erase' }
  | null;

const KEYS_WIDTH = 92;
const RULER_HEIGHT = 28;
const VELOCITY_HEIGHT = 56;

export const MidiPianoRollCanvas: React.FC<MidiPianoRollCanvasProps> = ({
  rows,
  stepCount,
  tracks,
  activeTrack,
  isDrums,
  scaleKind,
  currentStep,
  followPlayhead,
  showGhostNotes,
  showVelocityLane,
  cellWidth,
  rowHeight,
  noteLength,
  snapSteps,
  defaultVelocity,
  chordStamp,
  toolMode,
  selectedNoteIds,
  onSelectNoteIds,
  onUpdateTrackNotes,
  onAuditionNote,
  onSeekStep,
  onHoverInfo,
  heightClass = 'h-[580px]',
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rulerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const velocityCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hoveredCell, setHoveredCell] = useState<{ row: number; step: number } | null>(null);
  const [cursorStyle, setCursorStyle] = useState<string>('crosshair');
  const [scrollPos, setScrollPos] = useState({ left: 0, top: 0 });
  const [viewport, setViewport] = useState({ width: 920, height: 480 });
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );

  const dragRef = useRef<DragState>(null);
  const draftNotesRef = useRef<MidiNoteEvent[] | null>(null);
  const [renderTick, setRenderTick] = useState(0);

  // Track dark mode changes dynamically
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const totalGridWidth = stepCount * cellWidth;
  const totalGridHeight = rows.length * rowHeight;

  const minPitch = useMemo(() => (rows.length > 0 ? Math.min(...rows.map((r) => r.pitch)) : 0), [rows]);
  const maxPitch = useMemo(() => (rows.length > 0 ? Math.max(...rows.map((r) => r.pitch)) : 127), [rows]);

  const pitchToRowIndex = useMemo(() => {
    const map = new Map<number, number>();
    rows.forEach((r, idx) => map.set(r.pitch, idx));
    return map;
  }, [rows]);

  // Measure visible viewport strictly so canvases never exceed GPU size caps
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const update = () => {
      const velH = showVelocityLane ? VELOCITY_HEIGHT : 0;
      setViewport({
        width: Math.max(220, Math.floor(el.clientWidth - KEYS_WIDTH)),
        height: Math.max(160, Math.floor(el.clientHeight - RULER_HEIGHT - velH)),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showVelocityLane]);

  // Center vertically near C4 (MIDI 60) when rows range changes
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || isDrums) return;
    const c4Idx = pitchToRowIndex.get(60);
    if (c4Idx !== undefined) {
      const targetTop = Math.max(0, Math.floor(c4Idx * rowHeight - viewport.height * 0.45));
      el.scrollTop = targetTop;
      setScrollPos((p) => ({ ...p, top: targetTop }));
    }
  }, [rows.length, isDrums]);

  // Auto-scroll horizontally to follow playhead
  useEffect(() => {
    if (!followPlayhead || currentStep < 0) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const playX = currentStep * cellWidth;
    const visStart = el.scrollLeft;
    const visEnd = visStart + viewport.width;
    if (playX < visStart || playX > visEnd - cellWidth * 2) {
      const nextLeft = Math.max(0, playX - viewport.width * 0.2);
      el.scrollLeft = nextLeft;
      setScrollPos((p) => ({ ...p, left: nextLeft }));
    }
  }, [currentStep, followPlayhead, cellWidth, viewport.width]);

  const activeNotes = draftNotesRef.current ?? activeTrack.notes;

  const snapStep = useCallback(
    (rawStep: number) => {
      const s = Math.max(1, snapSteps);
      return Math.max(0, Math.min(stepCount - 1, Math.floor(rawStep / s) * s));
    },
    [snapSteps, stepCount],
  );

  const findNoteAt = useCallback(
    (stepFloat: number, rowIdx: number, notes: MidiNoteEvent[]) => {
      const row = rows[rowIdx];
      if (!row) return null;
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        if (n.pitch === row.pitch && stepFloat >= n.step && stepFloat < n.step + n.length) {
          const nearRightEdge = n.step + n.length - stepFloat <= Math.min(0.38, 8 / cellWidth);
          return { note: n, nearRightEdge };
        }
      }
      return null;
    },
    [cellWidth, rows],
  );

  // Visible slice indices (viewport culling)
  const startStep = Math.max(0, Math.floor(scrollPos.left / cellWidth));
  const endStep = Math.min(stepCount, Math.ceil((scrollPos.left + viewport.width) / cellWidth) + 1);
  const startRow = Math.max(0, Math.floor(scrollPos.top / rowHeight));
  const endRow = Math.min(rows.length, Math.ceil((scrollPos.top + viewport.height) / rowHeight) + 1);

  // 1. Virtualized Main Piano Roll Grid Canvas (HiDPI, viewport-sized)
  useEffect(() => {
    const canvas = gridCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(viewport.width * dpr));
    canvas.height = Math.max(1, Math.floor(viewport.height * dpr));
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Base fill
    ctx.fillStyle = isDark ? '#0e0e13' : '#f8fafc';
    ctx.fillRect(0, 0, viewport.width, viewport.height);

    // Row backgrounds (culled)
    for (let r = startRow; r < endRow; r++) {
      const row = rows[r];
      const y = r * rowHeight - scrollPos.top;
      if (isDark) {
        if (!isDrums && scaleKind !== 'chromatic' && !row.inScale) {
          ctx.fillStyle = '#09090c';
        } else if (row.black) {
          ctx.fillStyle = '#111117';
        } else if (row.isOctaveC) {
          ctx.fillStyle = '#1c2030';
        } else {
          ctx.fillStyle = '#15151d';
        }
      } else {
        if (!isDrums && scaleKind !== 'chromatic' && !row.inScale) {
          ctx.fillStyle = '#eaedf2';
        } else if (row.black) {
          ctx.fillStyle = '#f1f3f8';
        } else if (row.isOctaveC) {
          ctx.fillStyle = '#ebf2ff';
        } else {
          ctx.fillStyle = '#ffffff';
        }
      }
      ctx.fillRect(0, y, viewport.width, rowHeight);

      ctx.fillStyle = isDark
        ? row.isOctaveC
          ? 'rgba(99, 102, 241, 0.36)'
          : 'rgba(255, 255, 255, 0.05)'
        : row.isOctaveC
          ? 'rgba(59, 130, 246, 0.34)'
          : 'rgba(15, 23, 42, 0.07)';
      ctx.fillRect(0, y + rowHeight - 1, viewport.width, 1);
    }

    // Vertical step / beat / bar lines (culled)
    for (let s = startStep; s <= endStep; s++) {
      const x = s * cellWidth - scrollPos.left;
      const isBar = s % 16 === 0;
      const isBeat = s % 4 === 0;
      const isSnap = s % snapSteps === 0;
      if (!isBar && !isBeat && !isSnap && cellWidth < 14) continue;
      ctx.fillStyle = isDark
        ? isBar
          ? 'rgba(148, 163, 184, 0.45)'
          : isBeat
            ? 'rgba(148, 163, 184, 0.22)'
            : isSnap
              ? 'rgba(148, 163, 184, 0.1)'
              : 'rgba(148, 163, 184, 0.05)'
        : isBar
          ? 'rgba(30, 41, 59, 0.35)'
          : isBeat
            ? 'rgba(30, 41, 59, 0.18)'
            : isSnap
              ? 'rgba(30, 41, 59, 0.08)'
              : 'rgba(30, 41, 59, 0.04)';
      ctx.fillRect(x, 0, isBar ? 1.5 : 1, viewport.height);
    }

    // Hover cell highlight
    if (hoveredCell && hoveredCell.row >= startRow && hoveredCell.row < endRow) {
      const hx = hoveredCell.step * cellWidth - scrollPos.left;
      const hy = hoveredCell.row * rowHeight - scrollPos.top;
      ctx.fillStyle =
        toolMode === 'erase'
          ? 'rgba(239, 68, 68, 0.18)'
          : isDark
            ? 'rgba(59, 130, 246, 0.16)'
            : 'rgba(59, 130, 246, 0.11)';
      ctx.fillRect(hx, hy, cellWidth, rowHeight);
    }

    // Ghost notes from other unmuted tracks (culled)
    if (showGhostNotes) {
      for (const tr of tracks) {
        if (tr.id === activeTrack.id || tr.muted) continue;
        if (isDrums && tr.instrument !== 'drums') continue;
        if (!isDrums && tr.instrument === 'drums') continue;

        ctx.globalAlpha = isDark ? 0.28 : 0.22;
        ctx.fillStyle = tr.color;
        for (const n of tr.notes) {
          if (n.step + n.length < startStep || n.step > endStep) continue;
          const r = pitchToRowIndex.get(n.pitch);
          if (r === undefined || r < startRow || r >= endRow) continue;
          const x = n.step * cellWidth - scrollPos.left + 1;
          const y = r * rowHeight - scrollPos.top + 2;
          const w = Math.max(3, n.length * cellWidth - 2);
          const h = Math.max(3, rowHeight - 4);
          ctx.fillRect(x, y, w, h);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Active track notes (culled)
    for (const n of activeNotes) {
      if (n.step + n.length < startStep || n.step > endStep) continue;
      const r = pitchToRowIndex.get(n.pitch);
      if (r === undefined || r < startRow || r >= endRow) continue;

      const x = n.step * cellWidth - scrollPos.left + 1;
      const y = r * rowHeight - scrollPos.top + 1.5;
      const w = Math.max(4, n.length * cellWidth - 2);
      const h = Math.max(4, rowHeight - 3);
      const isSelected = selectedNoteIds.has(n.id);
      const alpha = Math.max(0.45, Math.min(1, n.velocity / 127));

      ctx.globalAlpha = isSelected ? 1 : alpha;
      ctx.fillStyle = activeTrack.color;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = isSelected
        ? isDark
          ? '#f8fafc'
          : '#0f172a'
        : isDark
          ? 'rgba(255,255,255,0.28)'
          : 'rgba(15,23,42,0.26)';
      ctx.lineWidth = isSelected ? 1.8 : 1;
      ctx.stroke();

      if (w >= 10) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(x + w - 3, y + 2, 2, Math.max(2, h - 4));
      }

      if (w >= 26 && h >= 12 && !isDrums) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(noteNumberToName(n.pitch), x + 4, y + h / 2);
      }
    }

    // Marquee selection box
    const drag = dragRef.current;
    if (drag?.kind === 'marquee') {
      const minS = Math.min(drag.startStepFloat, drag.curStepFloat);
      const maxS = Math.max(drag.startStepFloat, drag.curStepFloat);
      const minR = Math.min(drag.startRowFloat, drag.curRowFloat);
      const maxR = Math.max(drag.startRowFloat, drag.curRowFloat);
      const mx = minS * cellWidth - scrollPos.left;
      const my = minR * rowHeight - scrollPos.top;
      const mw = (maxS - minS) * cellWidth;
      const mh = (maxR - minR) * rowHeight;
      ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mx, my, mw, mh);
    }

    // Active playhead column
    if (currentStep >= startStep && currentStep <= endStep) {
      const px = currentStep * cellWidth - scrollPos.left;
      ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
      ctx.fillRect(px, 0, cellWidth, viewport.height);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(px, 0, 2, viewport.height);
    }
  }, [
    activeNotes,
    activeTrack.color,
    activeTrack.id,
    cellWidth,
    currentStep,
    endRow,
    endStep,
    hoveredCell,
    isDark,
    isDrums,
    pitchToRowIndex,
    renderTick,
    rowHeight,
    rows,
    scaleKind,
    scrollPos.left,
    scrollPos.top,
    selectedNoteIds,
    showGhostNotes,
    snapSteps,
    startRow,
    startStep,
    toolMode,
    tracks,
    viewport.height,
    viewport.width,
  ]);

  // 2. Virtualized Sticky Piano Keys Canvas
  useEffect(() => {
    const canvas = keysCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = KEYS_WIDTH * dpr;
    canvas.height = Math.max(1, Math.floor(viewport.height * dpr));
    canvas.style.width = `${KEYS_WIDTH}px`;
    canvas.style.height = `${viewport.height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = isDark ? '#18181b' : '#f1f5f9';
    ctx.fillRect(0, 0, KEYS_WIDTH, viewport.height);

    for (let r = startRow; r < endRow; r++) {
      const row = rows[r];
      const y = r * rowHeight - scrollPos.top;
      const hovered = hoveredCell?.row === r;

      if (hovered) {
        ctx.fillStyle = isDark ? '#1d4ed8' : '#dbeafe';
      } else if (row.black) {
        ctx.fillStyle = isDark ? '#18181b' : '#27272a';
      } else if (row.isOctaveC) {
        ctx.fillStyle = isDark ? '#1e293b' : '#e0e7ff';
      } else {
        ctx.fillStyle = isDark ? '#27272a' : '#f8fafc';
      }
      ctx.fillRect(0, y, KEYS_WIDTH, rowHeight);

      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.12)';
      ctx.fillRect(0, y + rowHeight - 1, KEYS_WIDTH, 1);

      if (!isDrums && scaleKind !== 'chromatic' && row.inScale) {
        ctx.fillStyle = hovered ? '#ffffff' : '#3b82f6';
        ctx.beginPath();
        ctx.arc(7, y + rowHeight / 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (rowHeight >= 11) {
        ctx.fillStyle = hovered
          ? isDark
            ? '#ffffff'
            : '#1e3a8a'
          : row.black
            ? '#f4f4f5'
            : isDark
              ? '#e4e4e7'
              : '#1e293b';
        ctx.font = row.isOctaveC
          ? '700 10px ui-monospace, SFMono-Regular, monospace'
          : '500 9.5px ui-monospace, SFMono-Regular, monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(row.label, !isDrums && scaleKind !== 'chromatic' ? 14 : 7, y + rowHeight / 2);

        if (!isDrums && rowHeight >= 14) {
          ctx.fillStyle = row.black ? 'rgba(255,255,255,0.45)' : 'rgba(100,116,139,0.7)';
          ctx.font = '400 8.5px ui-monospace, SFMono-Regular, monospace';
          ctx.textAlign = 'right';
          ctx.fillText(String(row.pitch), KEYS_WIDTH - 6, y + rowHeight / 2);
          ctx.textAlign = 'left';
        }
      }
    }
  }, [endRow, hoveredCell?.row, isDark, isDrums, rowHeight, rows, scaleKind, scrollPos.top, startRow, viewport.height]);

  // 3. Virtualized Sticky Top Bar/Step Ruler Canvas
  useEffect(() => {
    const canvas = rulerCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(viewport.width * dpr));
    canvas.height = RULER_HEIGHT * dpr;
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${RULER_HEIGHT}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = isDark ? '#18181b' : '#f1f5f9';
    ctx.fillRect(0, 0, viewport.width, RULER_HEIGHT);

    for (let s = startStep; s < endStep; s++) {
      const x = s * cellWidth - scrollPos.left;
      const isBar = s % 16 === 0;
      const isBeat = s % 4 === 0;
      const isCurrent = s === currentStep;

      if (isCurrent) {
        ctx.fillStyle = '#059669';
        ctx.fillRect(x, 0, cellWidth, RULER_HEIGHT);
      } else if (isBar) {
        ctx.fillStyle = isDark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(59, 130, 246, 0.14)';
        ctx.fillRect(x, 0, Math.min(cellWidth * 16, viewport.width - x), RULER_HEIGHT / 2);
      }

      if (isBar) {
        ctx.fillStyle = isCurrent ? '#ffffff' : isDark ? '#93c5fd' : '#1d4ed8';
        ctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Comp ${Math.floor(s / 16) + 1}`, x + 3, 7);
      }

      if (isBeat || cellWidth >= 22) {
        ctx.fillStyle = isCurrent
          ? '#ffffff'
          : isBeat
            ? isDark
              ? '#e4e4e7'
              : '#0f172a'
            : isDark
              ? '#71717a'
              : '#64748b';
        ctx.font = isBeat
          ? '600 9px ui-monospace, SFMono-Regular, monospace'
          : '400 8px ui-monospace, SFMono-Regular, monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(s + 1), x + 2, 20);
      }

      ctx.fillStyle = isDark
        ? isBar
          ? 'rgba(148,163,184,0.45)'
          : 'rgba(148,163,184,0.14)'
        : isBar
          ? 'rgba(30,41,59,0.38)'
          : 'rgba(30,41,59,0.12)';
      ctx.fillRect(x, 0, isBar ? 1.5 : 1, RULER_HEIGHT);
    }

    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.16)';
    ctx.fillRect(0, RULER_HEIGHT - 1, viewport.width, 1);
  }, [cellWidth, currentStep, endStep, isDark, scrollPos.left, startStep, viewport.width]);

  // 4. Virtualized Velocity Lane Canvas
  useEffect(() => {
    if (!showVelocityLane) return;
    const canvas = velocityCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(viewport.width * dpr));
    canvas.height = VELOCITY_HEIGHT * dpr;
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${VELOCITY_HEIGHT}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = isDark ? '#111116' : '#f8fafc';
    ctx.fillRect(0, 0, viewport.width, VELOCITY_HEIGHT);

    const maxByStep = new Map<number, number>();
    for (const n of activeNotes) {
      if (n.step < startStep || n.step > endStep) continue;
      const cur = maxByStep.get(n.step) ?? 0;
      if (n.velocity > cur) maxByStep.set(n.step, n.velocity);
    }

    for (let s = startStep; s < endStep; s++) {
      const x = s * cellWidth - scrollPos.left;
      if (s % 4 === 0) {
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
        ctx.fillRect(x, 0, 1, VELOCITY_HEIGHT);
      }
      const v = maxByStep.get(s) ?? 0;
      if (v > 0) {
        const barH = Math.max(5, Math.round((v / 127) * (VELOCITY_HEIGHT - 8)));
        const barW = Math.max(3, Math.min(12, cellWidth - 5));
        ctx.fillStyle = activeTrack.color;
        ctx.globalAlpha = Math.max(0.45, v / 127);
        ctx.fillRect(x + (cellWidth - barW) / 2, VELOCITY_HEIGHT - barH - 2, barW, barH);
        ctx.globalAlpha = 1;
      }
    }
  }, [activeNotes, activeTrack.color, cellWidth, endStep, isDark, renderTick, scrollPos.left, showVelocityLane, startStep, viewport.width]);

  // 5. Full Song Overview Minimap
  useEffect(() => {
    const canvas = minimapCanvasRef.current;
    if (!canvas) return;
    const width = Math.max(240, viewport.width + KEYS_WIDTH);
    const height = 28;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = isDark ? '#0b0b0f' : '#eef2f6';
    ctx.fillRect(0, 0, width, height);

    for (const tr of tracks) {
      if (tr.muted) continue;
      ctx.fillStyle = tr.color;
      ctx.globalAlpha = tr.id === activeTrack.id ? 0.95 : 0.35;
      for (const n of tr.notes) {
        const nx = (n.step / stepCount) * width;
        const nw = Math.max(1.5, (n.length / stepCount) * width);
        const ny = (1 - Math.max(0, Math.min(1, (n.pitch - 21) / 87))) * (height - 4) + 1;
        ctx.fillRect(nx, ny, nw, 2.5);
      }
    }
    ctx.globalAlpha = 1;

    if (currentStep >= 0) {
      const px = (currentStep / stepCount) * width;
      ctx.fillStyle = '#10b981';
      ctx.fillRect(px, 0, 2, height);
    }

    const totalW = Math.max(1, totalGridWidth);
    const vx = (scrollPos.left / totalW) * width;
    const vw = Math.min(width - vx, (viewport.width / totalW) * width);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.68)' : 'rgba(15,23,42,0.58)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(vx + 0.5, 0.5, Math.max(10, vw - 1), height - 1);
  }, [activeTrack.id, currentStep, isDark, scrollPos.left, stepCount, totalGridWidth, tracks, viewport.width]);

  const getVirtualCell = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(totalGridWidth - 1, e.clientX - rect.left + scrollPos.left));
    const y = Math.max(0, Math.min(totalGridHeight - 1, e.clientY - rect.top + scrollPos.top));
    return {
      stepFloat: x / cellWidth,
      rowFloat: y / rowHeight,
      step: Math.floor(x / cellWidth),
      row: Math.floor(y / rowHeight),
    };
  };

  const handleGridMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const { stepFloat, rowFloat, step, row } = getVirtualCell(e);
    const targetRow = rows[row];
    if (!targetRow) return;

    const hit = findNoteAt(stepFloat, row, activeTrack.notes);

    // Erase mode, right click, or Shift+click
    if (toolMode === 'erase' || e.button === 2 || e.shiftKey) {
      dragRef.current = { kind: 'erase' };
      if (hit) {
        const nextSel = new Set(selectedNoteIds);
        nextSel.delete(hit.note.id);
        onSelectNoteIds(nextSel);
        onUpdateTrackNotes(activeTrack.notes.filter((n) => n.id !== hit.note.id));
      }
      return;
    }

    // Marquee selection mode or Ctrl/Cmd drag on empty area
    if ((toolMode === 'select' && !hit) || ((e.ctrlKey || e.metaKey) && !hit)) {
      dragRef.current = {
        kind: 'marquee',
        startStepFloat: stepFloat,
        startRowFloat: rowFloat,
        curStepFloat: stepFloat,
        curRowFloat: rowFloat,
        additive: e.ctrlKey || e.metaKey,
      };
      if (!e.ctrlKey && !e.metaKey) {
        onSelectNoteIds(new Set());
      }
      return;
    }

    // Existing note hit -> resize or move (single or multi-selected)
    if (hit) {
      onAuditionNote(hit.note.pitch);
      if (hit.nearRightEdge && !isDrums) {
        dragRef.current = {
          kind: 'resize',
          noteId: hit.note.id,
          startStep: hit.note.step,
          pitch: hit.note.pitch,
        };
        draftNotesRef.current = [...activeTrack.notes];
        return;
      }

      let movingIds: Set<string>;
      if (selectedNoteIds.has(hit.note.id)) {
        movingIds = new Set(selectedNoteIds);
      } else if (e.ctrlKey || e.metaKey) {
        movingIds = new Set(selectedNoteIds);
        movingIds.add(hit.note.id);
        onSelectNoteIds(movingIds);
      } else {
        movingIds = new Set([hit.note.id]);
        onSelectNoteIds(movingIds);
      }

      dragRef.current = {
        kind: 'move-multi',
        anchorStep: snapStep(step),
        anchorRow: row,
        baseNotes: [...activeTrack.notes],
        movingIds,
      };
      draftNotesRef.current = [...activeTrack.notes];
      return;
    }

    // Draw note or chord stamp
    const snapped = snapStep(step);
    const clampedLen = isDrums ? 1 : Math.min(noteLength, stepCount - snapped);
    if (!isDrums && chordStamp !== 'single') {
      const chordNotes = buildChordNotes(
        targetRow.pitch,
        snapped,
        Math.max(1, clampedLen),
        defaultVelocity,
        chordStamp,
        minPitch,
        maxPitch,
      );
      onAuditionNote(targetRow.pitch);
      onSelectNoteIds(new Set(chordNotes.map((n) => n.id)));
      onUpdateTrackNotes([...activeTrack.notes, ...chordNotes]);
      return;
    }

    const newNote: MidiNoteEvent = {
      id: createMidiId('n'),
      pitch: targetRow.pitch,
      step: snapped,
      length: Math.max(1, clampedLen),
      velocity: defaultVelocity,
    };
    onAuditionNote(targetRow.pitch);
    const updated = [...activeTrack.notes, newNote];
    onSelectNoteIds(new Set([newNote.id]));
    draftNotesRef.current = updated;
    dragRef.current = { kind: 'paint', pitch: targetRow.pitch, lastStep: snapped };
    setRenderTick((t) => t + 1);
  };

  const handleGridMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { stepFloat, rowFloat, step, row } = getVirtualCell(e);
    setHoveredCell({ row, step });

    const rInfo = rows[row];
    const hit = findNoteAt(stepFloat, row, activeNotes);
    if (onHoverInfo && rInfo) {
      onHoverInfo({
        pitchLabel: rInfo.label,
        bar: Math.floor(step / 16) + 1,
        step: step + 1,
        velocity: hit?.note.velocity,
      });
    }

    const drag = dragRef.current;
    if (!drag) {
      if (toolMode === 'erase') setCursorStyle('not-allowed');
      else if (toolMode === 'select') setCursorStyle(hit ? 'grab' : 'default');
      else if (hit) setCursorStyle(hit.nearRightEdge && !isDrums ? 'ew-resize' : 'grab');
      else setCursorStyle('crosshair');
      return;
    }

    if (drag.kind === 'marquee') {
      drag.curStepFloat = stepFloat;
      drag.curRowFloat = rowFloat;
      setRenderTick((t) => t + 1);
      return;
    }

    if (drag.kind === 'resize') {
      const snappedEnd = Math.max(drag.startStep + 1, Math.min(stepCount, Math.ceil((step + 1) / snapSteps) * snapSteps));
      const nextLen = Math.max(1, snappedEnd - drag.startStep);
      draftNotesRef.current = (draftNotesRef.current ?? activeTrack.notes).map((n) =>
        n.id === drag.noteId ? { ...n, length: nextLen } : n,
      );
      setRenderTick((t) => t + 1);
      return;
    }

    if (drag.kind === 'move-multi') {
      const deltaStep = snapStep(step) - drag.anchorStep;
      const deltaRow = row - drag.anchorRow;
      draftNotesRef.current = drag.baseNotes.map((n) => {
        if (!drag.movingIds.has(n.id)) return n;
        const origRowIdx = pitchToRowIndex.get(n.pitch);
        const targetRowIdx =
          origRowIdx === undefined
            ? undefined
            : Math.max(0, Math.min(rows.length - 1, origRowIdx + deltaRow));
        const nextPitch = targetRowIdx !== undefined ? rows[targetRowIdx].pitch : n.pitch;
        const nextStep = Math.max(0, Math.min(stepCount - n.length, n.step + deltaStep));
        return { ...n, step: nextStep, pitch: nextPitch };
      });
      setRenderTick((t) => t + 1);
      return;
    }

    if (drag.kind === 'paint') {
      const snapped = snapStep(step);
      if (snapped !== drag.lastStep) {
        const base = draftNotesRef.current ?? activeTrack.notes;
        const exists = base.some(
          (n) => n.pitch === drag.pitch && snapped >= n.step && snapped < n.step + n.length,
        );
        if (!exists) {
          const clampedLen = isDrums ? 1 : Math.min(noteLength, stepCount - snapped);
          const created: MidiNoteEvent = {
            id: createMidiId('n'),
            pitch: drag.pitch,
            step: snapped,
            length: Math.max(1, clampedLen),
            velocity: defaultVelocity,
          };
          draftNotesRef.current = [...base, created];
          drag.lastStep = snapped;
          setRenderTick((t) => t + 1);
        }
      }
      return;
    }

    if (drag.kind === 'erase' && hit) {
      onUpdateTrackNotes(activeTrack.notes.filter((n) => n.id !== hit.note.id));
    }
  };

  const commitDrag = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;

    if (drag.kind === 'marquee') {
      const minS = Math.min(drag.startStepFloat, drag.curStepFloat);
      const maxS = Math.max(drag.startStepFloat, drag.curStepFloat);
      const minR = Math.min(drag.startRowFloat, drag.curRowFloat);
      const maxR = Math.max(drag.startRowFloat, drag.curRowFloat);
      const nextSel = drag.additive ? new Set(selectedNoteIds) : new Set<string>();
      for (const n of activeTrack.notes) {
        const r = pitchToRowIndex.get(n.pitch);
        if (r === undefined) continue;
        if (n.step + n.length > minS && n.step < maxS && r + 1 > minR && r < maxR) {
          nextSel.add(n.id);
        }
      }
      onSelectNoteIds(nextSel);
      setRenderTick((t) => t + 1);
      return;
    }

    if (draftNotesRef.current) {
      const finalNotes = draftNotesRef.current;
      draftNotesRef.current = null;
      onUpdateTrackNotes(finalNotes);
    }
  };

  useEffect(() => {
    window.addEventListener('mouseup', commitDrag);
    return () => window.removeEventListener('mouseup', commitDrag);
  });

  const handleVelocityPointer = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(totalGridWidth - 1, e.clientX - rect.left + scrollPos.left));
    const y = Math.max(0, Math.min(VELOCITY_HEIGHT, e.clientY - rect.top));
    const step = Math.floor(x / cellWidth);
    const vel = Math.max(20, Math.min(127, Math.round((1 - y / VELOCITY_HEIGHT) * 127)));
    if (!activeTrack.notes.some((n) => n.step === step)) return;
    onUpdateTrackNotes(
      activeTrack.notes.map((n) => (n.step === step ? { ...n, velocity: vel } : n)),
    );
  };

  const handleMinimapClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const el = scrollContainerRef.current;
    if (el) {
      const nextLeft = Math.max(0, ratio * totalGridWidth - viewport.width * 0.35);
      el.scrollLeft = nextLeft;
      setScrollPos((p) => ({ ...p, left: nextLeft }));
    }
  };

  return (
    <div className="flex flex-col min-w-0 flex-1 bg-white dark:bg-neutral-950 overflow-hidden">
      {/* Song Minimap */}
      <div className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 overflow-hidden">
        <canvas
          ref={minimapCanvasRef}
          onClick={handleMinimapClick}
          className="block cursor-pointer w-full"
          title="Visão geral da música (clique para pular para qualquer compasso)"
        />
      </div>

      {/* Virtualized Viewport Scroller */}
      <div
        ref={scrollContainerRef}
        onScroll={(e) =>
          setScrollPos({ left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop })
        }
        className={`overflow-auto relative flex-1 select-none ${heightClass}`}
      >
        {/* Scroll Spacer matching true logical song dimensions */}
        <div
          style={{
            width: `${KEYS_WIDTH + totalGridWidth}px`,
            height: `${RULER_HEIGHT + totalGridHeight + (showVelocityLane ? VELOCITY_HEIGHT : 0)}px`,
            position: 'relative',
          }}
        >
          {/* Sticky Viewport Frame (never exceeds GPU canvas limits) */}
          <div
            className="sticky top-0 left-0 flex flex-col"
            style={{
              width: `${KEYS_WIDTH + viewport.width}px`,
              height: `${RULER_HEIGHT + viewport.height + (showVelocityLane ? VELOCITY_HEIGHT : 0)}px`,
            }}
          >
            {/* Top Row: Corner + Ruler */}
            <div className="flex shrink-0" style={{ height: `${RULER_HEIGHT}px` }}>
              <div
                className="shrink-0 border-r border-b border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 flex items-center px-2 text-[10px] font-semibold text-neutral-600 dark:text-neutral-300 truncate"
                style={{ width: `${KEYS_WIDTH}px` }}
              >
                {activeTrack.name}
              </div>
              <canvas
                ref={rulerCanvasRef}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const step = Math.max(
                    0,
                    Math.min(
                      stepCount - 1,
                      Math.floor((e.clientX - rect.left + scrollPos.left) / cellWidth),
                    ),
                  );
                  onSeekStep(step);
                }}
                className="block cursor-pointer shrink-0"
                title="Clique na régua para posicionar o cursor"
              />
            </div>

            {/* Middle Row: Keys + Grid */}
            <div className="flex shrink-0" style={{ height: `${viewport.height}px` }}>
              <canvas
                ref={keysCanvasRef}
                onMouseDown={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const rowIdx = Math.floor((e.clientY - rect.top + scrollPos.top) / rowHeight);
                  const r = rows[rowIdx];
                  if (r) onAuditionNote(r.pitch);
                }}
                className="block cursor-pointer border-r border-neutral-300 dark:border-neutral-700 shrink-0"
              />
              <canvas
                ref={gridCanvasRef}
                onMouseDown={handleGridMouseDown}
                onMouseMove={handleGridMouseMove}
                onMouseLeave={() => {
                  setHoveredCell(null);
                  onHoverInfo?.(null);
                }}
                onContextMenu={(e) => e.preventDefault()}
                style={{ cursor: cursorStyle }}
                className="block shrink-0"
              />
            </div>

            {/* Bottom Row: Velocity Lane */}
            {showVelocityLane && (
              <div className="flex shrink-0 border-t border-neutral-300 dark:border-neutral-700">
                <div
                  className="shrink-0 border-r border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 px-2 flex items-center text-[10px] font-semibold text-neutral-500 dark:text-neutral-400"
                  style={{ width: `${KEYS_WIDTH}px`, height: `${VELOCITY_HEIGHT}px` }}
                >
                  Dinâmica
                </div>
                <canvas
                  ref={velocityCanvasRef}
                  onMouseDown={handleVelocityPointer}
                  onMouseMove={(e) => {
                    if (e.buttons === 1) handleVelocityPointer(e);
                  }}
                  className="block cursor-ns-resize shrink-0"
                  title="Clique ou arraste para ajustar a força das notas"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

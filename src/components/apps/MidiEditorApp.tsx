import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Download,
  FileAudio,
  FileJson,
  FolderOpen,
  Layers,
  Maximize2,
  Minimize2,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Plus,
  Redo2,
  Repeat,
  Save,
  Shuffle,
  Sparkles,
  Square,
  Trash2,
  Undo2,
  Upload,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ArrowLeftRight,
  Pencil,
  BoxSelect,
  Eraser,
  Wand2,
} from 'lucide-react';
import {
  MIDI_CHORD_OPTIONS,
  MIDI_DRUM_LANES,
  MIDI_INSTRUMENT_OPTIONS,
  MIDI_SCALE_OPTIONS,
  MIDI_STEP_COUNT_OPTIONS,
  MIDI_TRACK_COLORS,
  MidiArpDirection,
  MidiChordKind,
  MidiInstrumentKind,
  MidiNoteEvent,
  MidiProject,
  MidiScaleKind,
  MidiStepCount,
  MidiTrackData,
  NOTE_NAMES,
  applyLegatoToNotes,
  applyStaccatoToNotes,
  arpeggiateTrackNotes,
  createDefaultMidiPresets,
  createMidiId,
  doubleTrackPattern,
  downloadMidiFile,
  generateScaleRiff,
  humanizeTrackNotes,
  isBlackKey,
  isPitchInScale,
  noteNumberToName,
  parseMidiFileBytes,
  quantizeTrackNotes,
  reverseTrackNotes,
  transposeTrackNotes,
} from '../../utils/midiExporter';
import {
  Mp3BitrateKbps,
  createNoiseBuffer,
  createReverbImpulse,
  estimateMidiDurationSeconds,
  exportMidiProjectToMp3,
  exportMidiProjectToWav,
  scheduleMidiVoice,
} from '../../utils/midiAudioRenderer';
import {
  MidiPianoRollCanvas,
  PianoRollHoverInfo,
  PianoRollRow,
  PianoRollToolMode,
} from './MidiPianoRollCanvas';

const STORAGE_KEY = 'wikiworldweb_midi_projects_v1';
const MAX_HISTORY = 30;
const MAX_TRACKS = 16;

type PitchRangeMode = '3oct' | '5oct' | '88keys' | '128midi';

const PITCH_RANGE_DEFS: Record<PitchRangeMode, { label: string; min: number; max: number }> = {
  '3oct': { label: '3 oitavas (C3–C5)', min: 48, max: 72 },
  '5oct': { label: '5 oitavas (C2–C7)', min: 36, max: 96 },
  '88keys': { label: 'Piano 88 teclas (A0–C8)', min: 21, max: 108 },
  '128midi': { label: 'MIDI Completo (128 notas)', min: 0, max: 127 },
};

const KEYBOARD_PREVIEW_PITCHES = Array.from({ length: 13 }, (_, i) => 60 + i); // C4..C5

const QWERTY_KEY_TO_MIDI: Record<string, number> = {
  a: 60, // C4
  w: 61,
  s: 62,
  e: 63,
  d: 64,
  f: 65,
  t: 66,
  g: 67,
  y: 68,
  h: 69,
  u: 70,
  j: 71,
  k: 72, // C5
};

interface MidiEditorAppProps {
  onBackToApps?: () => void;
  onNotify?: (message: string, type: 'success' | 'warning' | 'info') => void;
}

function loadSavedProjects(): MidiProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistProjects(projects: MidiProject[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // ignore storage quota errors
  }
}

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export const MidiEditorApp: React.FC<MidiEditorAppProps> = ({ onBackToApps, onNotify }) => {
  const presets = useMemo(() => createDefaultMidiPresets(), []);
  const [project, setProject] = useState<MidiProject>(() => presets[0]);
  const [undoStack, setUndoStack] = useState<MidiProject[]>([]);
  const [redoStack, setRedoStack] = useState<MidiProject[]>([]);

  const [selectedTrackId, setSelectedTrackId] = useState<string>(() => presets[0].tracks[0].id);
  const [savedProjects, setSavedProjects] = useState<MidiProject[]>(() => loadSavedProjects());
  const [showSavedModal, setShowSavedModal] = useState(false);

  // Audio Export Modal State (MP3 / WAV)
  const [showAudioExportModal, setShowAudioExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'mp3' | 'wav'>('mp3');
  const [exportBitrate, setExportBitrate] = useState<Mp3BitrateKbps>(192);
  const [exportLoops, setExportLoops] = useState<1 | 2 | 4>(2);
  const [exportFadeOut, setExportFadeOut] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStage, setExportStage] = useState<'render' | 'encode' | 'idle'>('idle');

  // Workstation View State
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTracksPanel, setShowTracksPanel] = useState(true);
  const [pitchRangeMode, setPitchRangeMode] = useState<PitchRangeMode>('5oct');
  const [cellWidth, setCellWidth] = useState(24);
  const [rowHeight, setRowHeight] = useState(17);
  const [showGhostNotes, setShowGhostNotes] = useState(true);
  const [showVelocityLane, setShowVelocityLane] = useState(true);
  const [followPlayhead, setFollowPlayhead] = useState(true);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [chordStamp, setChordStamp] = useState<MidiChordKind>('single');
  const [toolMode, setToolMode] = useState<PianoRollToolMode>('draw');
  const [snapSteps, setSnapSteps] = useState<1 | 2 | 4>(1);
  const [selectedNoteIds, setSelectedNoteIds] = useState<Set<string>>(() => new Set());
  const [hoverInfo, setHoverInfo] = useState<PianoRollHoverInfo | null>(null);
  const clipboardRef = useRef<MidiNoteEvent[]>([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [currentStep, setCurrentStep] = useState(-1);
  const [noteLength, setNoteLength] = useState<number>(1);
  const [defaultVelocity, setDefaultVelocity] = useState(102);
  const [activeKeyPitch, setActiveKeyPitch] = useState<number | null>(null);

  // Audio graph refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const dryBusRef = useRef<GainNode | null>(null);
  const reverbWetRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const visualizerRafRef = useRef<number | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const projectRef = useRef(project);
  const loopRef = useRef(loop);
  const metronomeRef = useRef(metronomeOn);
  const stepRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);

  projectRef.current = project;
  loopRef.current = loop;
  metronomeRef.current = metronomeOn;
  isPlayingRef.current = isPlaying;

  const selectedTrack = useMemo(
    () => project.tracks.find((t) => t.id === selectedTrackId) ?? project.tracks[0],
    [project.tracks, selectedTrackId],
  );

  const commitProject = useCallback((updater: (prev: MidiProject) => MidiProject) => {
    setProject((prev) => {
      const next = updater(prev);
      if (next === prev) return prev;
      setUndoStack((stack) => [...stack.slice(-(MAX_HISTORY - 1)), prev]);
      setRedoStack([]);
      return { ...next, updatedAt: new Date().toISOString() };
    });
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setRedoStack((r) => [...r.slice(-(MAX_HISTORY - 1)), projectRef.current]);
      setProject(previous);
      if (!previous.tracks.some((t) => t.id === selectedTrackId) && previous.tracks[0]) {
        setSelectedTrackId(previous.tracks[0].id);
      }
      return stack.slice(0, -1);
    });
  }, [selectedTrackId]);

  const handleRedo = useCallback(() => {
    setRedoStack((stack) => {
      if (stack.length === 0) return stack;
      const next = stack[stack.length - 1];
      setUndoStack((u) => [...u.slice(-(MAX_HISTORY - 1)), projectRef.current]);
      setProject(next);
      if (!next.tracks.some((t) => t.id === selectedTrackId) && next.tracks[0]) {
        setSelectedTrackId(next.tracks[0].id);
      }
      return stack.slice(0, -1);
    });
  }, [selectedTrackId]);

  const ensureAudioGraph = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;

    if (!audioCtxRef.current) {
      const ctx = new Ctx();
      audioCtxRef.current = ctx;

      const dryBus = ctx.createGain();
      const masterGain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.ratio.value = 4;

      const convolver = ctx.createConvolver();
      convolver.buffer = createReverbImpulse(ctx, 1.4, 2.5);
      const wetGain = ctx.createGain();
      wetGain.gain.value = (projectRef.current.reverbMix ?? 0.22) * 0.5;

      masterGain.gain.value = projectRef.current.masterVolume ?? 0.88;

      dryBus.connect(compressor);
      dryBus.connect(convolver);
      convolver.connect(wetGain);
      wetGain.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      dryBusRef.current = dryBus;
      masterGainRef.current = masterGain;
      reverbWetRef.current = wetGain;
      analyserRef.current = analyser;
      noiseBufferRef.current = createNoiseBuffer(ctx);
    }

    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        project.masterVolume ?? 0.88,
        audioCtxRef.current.currentTime,
        0.02,
      );
    }
    if (reverbWetRef.current && audioCtxRef.current) {
      reverbWetRef.current.gain.setTargetAtTime(
        (project.reverbMix ?? 0.22) * 0.5,
        audioCtxRef.current.currentTime,
        0.03,
      );
    }
  }, [project.masterVolume, project.reverbMix]);

  const triggerMetronome = useCallback(
    (isDownbeat: boolean) => {
      const ctx = ensureAudioGraph();
      if (!ctx || !masterGainRef.current) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isDownbeat ? 1100 : 760, now);
      gain.gain.setValueAtTime(isDownbeat ? 0.14 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(masterGainRef.current);
      osc.start(now);
      osc.stop(now + 0.05);
    },
    [ensureAudioGraph],
  );

  const triggerSound = useCallback(
    (
      instrument: MidiInstrumentKind,
      pitch: number,
      durationSec: number,
      velocity: number,
      volume: number,
      pan = 0,
    ) => {
      const ctx = ensureAudioGraph();
      if (!ctx || !dryBusRef.current || !noiseBufferRef.current) return;
      scheduleMidiVoice(
        ctx,
        dryBusRef.current,
        noiseBufferRef.current,
        instrument,
        pitch,
        ctx.currentTime,
        durationSec,
        velocity,
        volume,
        pan,
      );
    },
    [ensureAudioGraph],
  );

  // Live waveform visualizer
  useEffect(() => {
    const canvas = visualizerCanvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx2d.clearRect(0, 0, width, height);

      ctx2d.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      ctx2d.moveTo(0, height / 2);
      ctx2d.lineTo(width, height / 2);
      ctx2d.stroke();

      const analyser = analyserRef.current;
      if (analyser && isPlayingRef.current) {
        const buffer = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteTimeDomainData(buffer);
        ctx2d.strokeStyle = '#3b82f6';
        ctx2d.lineWidth = 1.75;
        ctx2d.beginPath();
        const slice = width / buffer.length;
        for (let i = 0; i < buffer.length; i++) {
          const v = buffer[i] / 128.0;
          const y = (v * height) / 2;
          if (i === 0) ctx2d.moveTo(0, y);
          else ctx2d.lineTo(i * slice, y);
        }
        ctx2d.stroke();
      }
      visualizerRafRef.current = window.requestAnimationFrame(draw);
    };

    visualizerRafRef.current = window.requestAnimationFrame(draw);
    return () => {
      if (visualizerRafRef.current !== null) {
        window.cancelAnimationFrame(visualizerRafRef.current);
      }
    };
  }, []);

  const stopPlayback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    isPlayingRef.current = false;
    setCurrentStep(-1);
    stepRef.current = 0;
  }, []);

  const scheduleNextStep = useCallback(() => {
    const currentProject = projectRef.current;
    const step = stepRef.current;
    const stepDurationMs = 60_000 / Math.max(40, currentProject.bpm) / 4;
    const swingRatio = Math.max(0, Math.min(0.4, currentProject.swing / 100));
    const thisStepMs =
      step % 2 === 0
        ? stepDurationMs * (1 + swingRatio * 0.5)
        : stepDurationMs * (1 - swingRatio * 0.5);

    setCurrentStep(step);

    if (metronomeRef.current && step % 4 === 0) {
      triggerMetronome(step % 16 === 0);
    }

    const anySolo = currentProject.tracks.some((t) => t.solo);
    for (const track of currentProject.tracks) {
      const audible = anySolo ? track.solo : !track.muted;
      if (!audible) continue;
      for (const note of track.notes) {
        if (note.step === step) {
          triggerSound(
            track.instrument,
            note.pitch,
            (note.length * stepDurationMs) / 1000,
            note.velocity,
            track.volume,
            track.pan ?? 0,
          );
        }
      }
    }

    const next = step + 1;
    if (next >= currentProject.stepCount) {
      if (!loopRef.current) {
        stopPlayback();
        return;
      }
      stepRef.current = 0;
    } else {
      stepRef.current = next;
    }

    timerRef.current = window.setTimeout(scheduleNextStep, Math.max(32, thisStepMs));
  }, [stopPlayback, triggerMetronome, triggerSound]);

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setIsPlaying(false);
      isPlayingRef.current = false;
      return;
    }
    ensureAudioGraph();
    if (currentStep < 0) stepRef.current = 0;
    setIsPlaying(true);
    isPlayingRef.current = true;
    scheduleNextStep();
  }, [currentStep, ensureAudioGraph, scheduleNextStep]);

  const handleSeekStep = useCallback((step: number) => {
    stepRef.current = step;
    setCurrentStep(step);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && selectedTrack) {
        e.preventDefault();
        setSelectedNoteIds(new Set(selectedTrack.notes.map((n) => n.id)));
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && selectedTrack) {
        const picked = selectedTrack.notes.filter((n) => selectedNoteIds.has(n.id));
        if (picked.length > 0) {
          e.preventDefault();
          const minStep = Math.min(...picked.map((n) => n.step));
          clipboardRef.current = picked.map((n) => ({ ...n, step: n.step - minStep }));
          onNotify?.(`${picked.length} nota(s) copiada(s).`, 'info');
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v' && selectedTrack) {
        if (clipboardRef.current.length > 0) {
          e.preventDefault();
          const pasteAt = currentStep >= 0 ? currentStep : 0;
          const pasted = clipboardRef.current
            .map((n) => ({
              ...n,
              id: createMidiId('n'),
              step: n.step + pasteAt,
            }))
            .filter((n) => n.step < projectRef.current.stepCount);
          if (pasted.length > 0) {
            setSelectedNoteIds(new Set(pasted.map((n) => n.id)));
            commitProject((prev) => ({
              ...prev,
              tracks: prev.tracks.map((t) =>
                t.id === selectedTrack.id ? { ...t, notes: [...t.notes, ...pasted] } : t,
              ),
            }));
            onNotify?.(`${pasted.length} nota(s) colada(s) no passo ${pasteAt + 1}.`, 'success');
          }
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedTrack) {
        const picked = selectedTrack.notes.filter((n) => selectedNoteIds.has(n.id));
        if (picked.length > 0) {
          e.preventDefault();
          const minStep = Math.min(...picked.map((n) => n.step));
          const maxEnd = Math.max(...picked.map((n) => n.step + n.length));
          const span = Math.max(snapSteps, maxEnd - minStep);
          const dup = picked
            .map((n) => ({ ...n, id: createMidiId('n'), step: n.step + span }))
            .filter((n) => n.step < projectRef.current.stepCount);
          if (dup.length > 0) {
            setSelectedNoteIds(new Set(dup.map((n) => n.id)));
            commitProject((prev) => ({
              ...prev,
              tracks: prev.tracks.map((t) =>
                t.id === selectedTrack.id ? { ...t, notes: [...t.notes, ...dup] } : t,
              ),
            }));
          }
        }
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedTrack && selectedNoteIds.size > 0) {
        e.preventDefault();
        commitProject((prev) => ({
          ...prev,
          tracks: prev.tracks.map((t) =>
            t.id === selectedTrack.id
              ? { ...t, notes: t.notes.filter((n) => !selectedNoteIds.has(n.id)) }
              : t,
          ),
        }));
        setSelectedNoteIds(new Set());
        return;
      }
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
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
        return;
      }

      const lower = e.key.toLowerCase();
      if (
        !e.repeat &&
        QWERTY_KEY_TO_MIDI[lower] !== undefined &&
        selectedTrack &&
        selectedTrack.instrument !== 'drums'
      ) {
        const pitch = QWERTY_KEY_TO_MIDI[lower];
        setActiveKeyPitch(pitch);
        triggerSound(
          selectedTrack.instrument,
          pitch,
          0.32,
          defaultVelocity,
          selectedTrack.volume,
          selectedTrack.pan ?? 0,
        );
      }
    };
    const onKeyUp = () => setActiveKeyPitch(null);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [commitProject, currentStep, defaultVelocity, handleRedo, handleUndo, isFullscreen, onNotify, selectedNoteIds, selectedTrack, snapSteps, togglePlay, triggerSound]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (visualizerRafRef.current !== null) window.cancelAnimationFrame(visualizerRafRef.current);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const updateTrack = useCallback(
    (trackId: string, updater: (track: MidiTrackData) => MidiTrackData) => {
      commitProject((prev) => ({
        ...prev,
        tracks: prev.tracks.map((t) => (t.id === trackId ? updater(t) : t)),
      }));
    },
    [commitProject],
  );

  const handleAddTrack = () => {
    if (project.tracks.length >= MAX_TRACKS) {
      onNotify?.(`Limite de ${MAX_TRACKS} faixas simultâneas atingido.`, 'warning');
      return;
    }
    const usedChannels = new Set(project.tracks.map((t) => t.channel));
    let nextChannel = 0;
    while (nextChannel < 16 && (nextChannel === 9 || usedChannels.has(nextChannel))) {
      nextChannel++;
    }
    const color = MIDI_TRACK_COLORS[project.tracks.length % MIDI_TRACK_COLORS.length];
    const newTrack: MidiTrackData = {
      id: createMidiId('t'),
      name: `Faixa ${project.tracks.length + 1}`,
      instrument: 'electric-piano',
      channel: nextChannel < 16 ? nextChannel : 0,
      program: 4,
      volume: 0.78,
      pan: 0,
      muted: false,
      solo: false,
      color,
      notes: [],
    };
    commitProject((prev) => ({ ...prev, tracks: [...prev.tracks, newTrack] }));
    setSelectedTrackId(newTrack.id);
    onNotify?.(`Faixa "${newTrack.name}" adicionada.`, 'info');
  };

  const handleDuplicateTrack = (track: MidiTrackData) => {
    if (project.tracks.length >= MAX_TRACKS) {
      onNotify?.(`Limite de ${MAX_TRACKS} faixas simultâneas atingido.`, 'warning');
      return;
    }
    const copy: MidiTrackData = {
      ...track,
      id: createMidiId('t'),
      name: `${track.name} (cópia)`,
      notes: track.notes.map((n) => ({ ...n, id: createMidiId('n') })),
    };
    commitProject((prev) => ({ ...prev, tracks: [...prev.tracks, copy] }));
    setSelectedTrackId(copy.id);
  };

  const handleDeleteTrack = (trackId: string) => {
    if (project.tracks.length <= 1) {
      onNotify?.('Mantenha pelo menos uma faixa no projeto.', 'warning');
      return;
    }
    commitProject((prev) => ({
      ...prev,
      tracks: prev.tracks.filter((t) => t.id !== trackId),
    }));
    if (selectedTrackId === trackId) {
      const remaining = project.tracks.find((t) => t.id !== trackId);
      if (remaining) setSelectedTrackId(remaining.id);
    }
  };

  const handleTranspose = (semitones: number) => {
    if (!selectedTrack || selectedTrack.instrument === 'drums') return;
    const def = PITCH_RANGE_DEFS[pitchRangeMode];
    updateTrack(selectedTrack.id, (t) => ({
      ...t,
      notes: transposeTrackNotes(t.notes, semitones, def.min, def.max),
    }));
    onNotify?.(
      `Faixa "${selectedTrack.name}" transposta em ${semitones > 0 ? '+' : ''}${semitones} st.`,
      'info',
    );
  };

  const handleHumanize = () => {
    if (!selectedTrack || selectedTrack.notes.length === 0) return;
    updateTrack(selectedTrack.id, (t) => ({
      ...t,
      notes: humanizeTrackNotes(t.notes, 16),
    }));
    onNotify?.(`Dinâmica humanizada na faixa "${selectedTrack.name}".`, 'info');
  };

  const handleDoubleSong = () => {
    const idx = MIDI_STEP_COUNT_OPTIONS.indexOf(project.stepCount);
    if (idx === -1 || idx >= MIDI_STEP_COUNT_OPTIONS.length - 1) {
      onNotify?.('O projeto já está no tamanho máximo de 2048 passos (128 compassos).', 'warning');
      return;
    }
    const nextSteps = MIDI_STEP_COUNT_OPTIONS[idx + 1];
    commitProject((prev) => ({
      ...prev,
      stepCount: nextSteps,
      tracks: prev.tracks.map((t) => ({
        ...t,
        notes: doubleTrackPattern(t.notes, prev.stepCount, nextSteps),
      })),
    }));
    onNotify?.(`Padrão duplicado para ${nextSteps} passos (${nextSteps / 16} compassos).`, 'success');
  };

  const handleArpeggiate = (direction: MidiArpDirection) => {
    if (!selectedTrack || selectedTrack.notes.length === 0) return;
    updateTrack(selectedTrack.id, (t) => ({
      ...t,
      notes: arpeggiateTrackNotes(t.notes, snapSteps, direction, project.stepCount),
    }));
    onNotify?.(`Acordes da faixa "${selectedTrack.name}" arpejados (${direction}).`, 'success');
  };

  const handleQuantize = () => {
    if (!selectedTrack || selectedTrack.notes.length === 0) return;
    updateTrack(selectedTrack.id, (t) => ({
      ...t,
      notes: quantizeTrackNotes(t.notes, snapSteps, project.stepCount),
    }));
    onNotify?.(`Notas quantizadas na grade de ${snapSteps} passo(s).`, 'info');
  };

  const handleLegato = () => {
    if (!selectedTrack || selectedTrack.notes.length === 0) return;
    updateTrack(selectedTrack.id, (t) => ({
      ...t,
      notes: applyLegatoToNotes(t.notes, project.stepCount),
    }));
    onNotify?.(`Legato aplicado na faixa "${selectedTrack.name}".`, 'info');
  };

  const handleStaccato = () => {
    if (!selectedTrack || selectedTrack.notes.length === 0) return;
    updateTrack(selectedTrack.id, (t) => ({
      ...t,
      notes: applyStaccatoToNotes(t.notes),
    }));
    onNotify?.(`Staccato aplicado na faixa "${selectedTrack.name}".`, 'info');
  };

  const handleReverseTrack = () => {
    if (!selectedTrack || selectedTrack.notes.length === 0) return;
    updateTrack(selectedTrack.id, (t) => ({
      ...t,
      notes: reverseTrackNotes(t.notes, project.stepCount),
    }));
    onNotify?.(`Notas da faixa "${selectedTrack.name}" invertidas.`, 'info');
  };

  const handleGenerateRiff = () => {
    if (!selectedTrack) return;
    if (selectedTrack.instrument === 'drums') {
      const generated = Array.from({ length: project.stepCount }, (_, step) => {
        const list = [];
        if (step % 4 === 0) list.push({ id: createMidiId('n'), pitch: 36, step, length: 1, velocity: 112 });
        if (step % 8 === 4) list.push({ id: createMidiId('n'), pitch: 38, step, length: 1, velocity: 102 });
        if (step % 2 === 0 || Math.random() < 0.35) {
          list.push({
            id: createMidiId('n'),
            pitch: step % 16 === 14 ? 46 : 42,
            step,
            length: 1,
            velocity: Math.round(64 + Math.random() * 34),
          });
        }
        return list;
      }).flat();
      updateTrack(selectedTrack.id, (t) => ({ ...t, notes: generated }));
      onNotify?.('Ritmo de bateria gerado.', 'success');
      return;
    }
    const generated = generateScaleRiff(
      project.stepCount,
      project.scaleRoot ?? 0,
      project.scaleKind ?? 'major',
      48,
      74,
      0.48,
    );
    updateTrack(selectedTrack.id, (t) => ({ ...t, notes: generated }));
    onNotify?.(`Riff melódico gerado na escala (${generated.length} notas).`, 'success');
  };

  const handleSaveProject = () => {
    const entry: MidiProject = {
      ...project,
      updatedAt: new Date().toISOString(),
    };
    const next = [entry, ...savedProjects.filter((p) => p.id !== entry.id)].slice(0, 20);
    setSavedProjects(next);
    persistProjects(next);
    onNotify?.(`Projeto MIDI "${entry.name}" salvo localmente.`, 'success');
  };

  const handleLoadProject = (item: MidiProject) => {
    stopPlayback();
    setUndoStack([]);
    setRedoStack([]);
    setProject(JSON.parse(JSON.stringify(item)) as MidiProject);
    setSelectedTrackId(item.tracks[0]?.id ?? 't-melody');
    setShowSavedModal(false);
    onNotify?.(`Projeto "${item.name}" carregado.`, 'info');
  };

  const handleDeleteSaved = (id: string) => {
    const next = savedProjects.filter((p) => p.id !== id);
    setSavedProjects(next);
    persistProjects(next);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      stopPlayback();
      if (file.name.toLowerCase().endsWith('.json')) {
        const text = await file.text();
        const parsed = JSON.parse(text) as MidiProject;
        if (!Array.isArray(parsed.tracks)) throw new Error('JSON sem faixas válidas.');
        setUndoStack([]);
        setRedoStack([]);
        setProject({ ...parsed, id: createMidiId('imp') });
        setSelectedTrackId(parsed.tracks[0]?.id ?? 't-melody');
        onNotify?.(`Projeto JSON "${parsed.name}" importado.`, 'success');
      } else {
        const buf = await file.arrayBuffer();
        const imported = parseMidiFileBytes(new Uint8Array(buf), file.name);
        setUndoStack([]);
        setRedoStack([]);
        setProject(imported);
        setSelectedTrackId(imported.tracks[0]?.id ?? 't-melody');
        onNotify?.(
          `Arquivo MIDI "${file.name}" importado (${imported.tracks.length} faixas, ${imported.stepCount} passos, ${imported.bpm} BPM).`,
          'success',
        );
      }
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'Falha ao importar o arquivo selecionado.',
        'warning',
      );
    }
  };

  const handleExportMidi = () => {
    try {
      downloadMidiFile(project);
      onNotify?.(`Arquivo .mid de "${project.name}" exportado.`, 'success');
    } catch {
      onNotify?.('Não foi possível exportar o arquivo MIDI.', 'warning');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(project.name || 'projeto-midi').toLowerCase().replace(/[^a-z0-9-_]+/gi, '-')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify?.('Projeto MIDI exportado em JSON.', 'info');
  };

  const handleRunAudioExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(2);
    setExportStage('render');
    try {
      if (exportFormat === 'mp3') {
        const res = await exportMidiProjectToMp3(project, {
          bitrate: exportBitrate,
          loops: exportLoops,
          fadeOut: exportFadeOut,
          onProgress: (pct, stage) => {
            setExportProgress(pct);
            setExportStage(stage);
          },
        });
        const kb = Math.round(res.bytes / 1024);
        onNotify?.(
          `MP3 "${res.filename}" exportado (${exportBitrate} kbps · ${formatDuration(res.durationSeconds)} · ${kb} KB).`,
          'success',
        );
      } else {
        setExportProgress(40);
        const res = await exportMidiProjectToWav(project, {
          loops: exportLoops,
          fadeOut: exportFadeOut,
        });
        setExportProgress(100);
        const kb = Math.round(res.bytes / 1024);
        onNotify?.(
          `WAV "${res.filename}" exportado (${formatDuration(res.durationSeconds)} · ${kb} KB).`,
          'success',
        );
      }
      setShowAudioExportModal(false);
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'Não foi possível exportar o áudio.',
        'warning',
      );
    } finally {
      setIsExporting(false);
      setExportStage('idle');
      setExportProgress(0);
    }
  };

  const isDrums = selectedTrack?.instrument === 'drums';
  const scaleRoot = project.scaleRoot ?? 0;
  const scaleKind: MidiScaleKind = project.scaleKind ?? 'chromatic';

  const rows = useMemo<PianoRollRow[]>(() => {
    if (isDrums) {
      return MIDI_DRUM_LANES.map((d) => ({
        pitch: d.pitch,
        label: d.label,
        black: false,
        inScale: true,
        isOctaveC: false,
      }));
    }
    const def = PITCH_RANGE_DEFS[pitchRangeMode];
    const list: PianoRollRow[] = [];
    for (let p = def.max; p >= def.min; p--) {
      list.push({
        pitch: p,
        label: noteNumberToName(p),
        black: isBlackKey(p),
        inScale: isPitchInScale(p, scaleRoot, scaleKind),
        isOctaveC: p % 12 === 0,
      });
    }
    return list;
  }, [isDrums, pitchRangeMode, scaleKind, scaleRoot]);

  const noteCountTotal = project.tracks.reduce((acc, t) => acc + t.notes.length, 0);
  const loopDurationSec = estimateMidiDurationSeconds(project, 1);
  const exportDurationSec = estimateMidiDurationSeconds(project, exportLoops) + 1.25;

  return (
    <div
      className={`flex flex-col bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 overflow-hidden ${
        isFullscreen
          ? 'fixed inset-0 z-40 h-screen w-screen'
          : 'rounded-lg border border-neutral-200 dark:border-neutral-800 shadow-sm'
      }`}
    >
      <input
        ref={importInputRef}
        type="file"
        accept=".mid,.midi,.json"
        className="hidden"
        onChange={handleImportFile}
      />

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          {onBackToApps && !isFullscreen && (
            <button
              type="button"
              onClick={onBackToApps}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              aplicativos
            </button>
          )}
          <div className="flex items-center gap-1.5 min-w-0">
            <Music className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <input
              type="text"
              value={project.name}
              onChange={(e) => setProject((prev) => ({ ...prev, name: e.target.value }))}
              aria-label="Nome do projeto MIDI"
              className="px-2 py-1 text-sm font-semibold rounded border border-transparent hover:border-neutral-300 dark:hover:border-neutral-700 focus:border-blue-500 bg-transparent focus:bg-white dark:focus:bg-neutral-950 outline-none w-40 sm:w-52"
            />
          </div>
          <select
            aria-label="Modelos MIDI"
            value=""
            onChange={(e) => {
              const found = presets.find((p) => p.id === e.target.value);
              if (found) {
                stopPlayback();
                setUndoStack([]);
                setRedoStack([]);
                setProject({
                  ...(JSON.parse(JSON.stringify(found)) as MidiProject),
                  id: createMidiId('proj'),
                });
                setSelectedTrackId(found.tracks[0].id);
              }
            }}
            className="text-xs px-2 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 whitespace-nowrap shrink-0"
          >
            <option value="">Modelos...</option>
            {presets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title="Desfazer (Ctrl+Z)"
              className="p-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              title="Refazer (Ctrl+Y)"
              className="p-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Importar
          </button>
          <button
            type="button"
            onClick={handleSaveProject}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            Salvar
          </button>
          <button
            type="button"
            onClick={() => setShowSavedModal(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            Abrir ({savedProjects.length})
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            title="Exportar projeto em JSON"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            <FileJson className="w-3.5 h-3.5" />
            JSON
          </button>
          <button
            type="button"
            onClick={handleExportMidi}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            .mid
          </button>
          <button
            type="button"
            onClick={() => {
              setExportFormat('mp3');
              setShowAudioExportModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <FileAudio className="w-3.5 h-3.5" />
            Exportar MP3
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            title={isFullscreen ? 'Sair da tela cheia (Esc)' : 'Expandir estúdio em tela cheia'}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium whitespace-nowrap shrink-0"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {isFullscreen ? 'Reduzir' : 'Expandir'}
          </button>
        </div>
      </div>

      {/* Transport & Master Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-1.5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/60">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowTracksPanel((v) => !v)}
            title={showTracksPanel ? 'Ocultar painel de faixas para mais espaço' : 'Mostrar painel de faixas'}
            className="p-1.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            {showTracksPanel ? (
              <PanelLeftClose className="w-3.5 h-3.5" />
            ) : (
              <PanelLeftOpen className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold whitespace-nowrap shrink-0 ${
              isPlaying
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pausar' : 'Tocar'}
          </button>
          <button
            type="button"
            onClick={stopPlayback}
            aria-label="Parar"
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            <Square className="w-3 h-3" />
            Parar
          </button>
          <button
            type="button"
            onClick={() => setLoop((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-xs font-medium whitespace-nowrap shrink-0 ${
              loop
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-600 dark:text-neutral-300'
            }`}
          >
            <Repeat className="w-3 h-3" />
            Loop
          </button>
          <button
            type="button"
            onClick={() => setMetronomeOn((v) => !v)}
            className={`px-2 py-1 rounded border text-xs font-medium whitespace-nowrap shrink-0 ${
              metronomeOn
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950'
            }`}
          >
            Metrônomo
          </button>

          <canvas
            ref={visualizerCanvasRef}
            width={100}
            height={24}
            className="rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-950 shrink-0"
            title="Osciloscópio de saída"
          />

          <span className="text-[11px] font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
            {currentStep >= 0 ? String(currentStep + 1).padStart(3, '0') : '---'}/{project.stepCount} · {project.stepCount / 16} comp. · {formatDuration(loopDurationSec)} · {noteCountTotal} notas
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1 whitespace-nowrap">
            <span className="text-neutral-600 dark:text-neutral-400">BPM</span>
            <input
              type="range"
              min={60}
              max={200}
              value={project.bpm}
              onChange={(e) => setProject((prev) => ({ ...prev, bpm: Number(e.target.value) }))}
              className="w-16 accent-blue-600"
            />
            <span className="font-mono tabular-nums w-7 text-right font-semibold">{project.bpm}</span>
          </label>
          <label className="flex items-center gap-1 whitespace-nowrap">
            <span className="text-neutral-600 dark:text-neutral-400">Swing</span>
            <input
              type="range"
              min={0}
              max={40}
              value={project.swing}
              onChange={(e) => setProject((prev) => ({ ...prev, swing: Number(e.target.value) }))}
              className="w-12 accent-blue-600"
            />
            <span className="font-mono tabular-nums w-7 text-right">{project.swing}%</span>
          </label>
          <label className="flex items-center gap-1 whitespace-nowrap">
            <span className="text-neutral-600 dark:text-neutral-400">Reverb</span>
            <input
              type="range"
              min={0}
              max={60}
              value={Math.round((project.reverbMix ?? 0.22) * 100)}
              onChange={(e) =>
                setProject((prev) => ({ ...prev, reverbMix: Number(e.target.value) / 100 }))
              }
              className="w-12 accent-indigo-600"
            />
          </label>
          <label className="flex items-center gap-1 whitespace-nowrap">
            <span className="text-neutral-600 dark:text-neutral-400">Master</span>
            <input
              type="range"
              min={10}
              max={100}
              value={Math.round((project.masterVolume ?? 0.88) * 100)}
              onChange={(e) =>
                setProject((prev) => ({ ...prev, masterVolume: Number(e.target.value) / 100 }))
              }
              className="w-12 accent-emerald-600"
            />
          </label>
        </div>
      </div>

      {/* Power Arranger, Tool Mode, Scale, Snap, Zoom & Space Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Editing tool buttons */}
          <div className="flex items-center rounded border border-neutral-300 dark:border-neutral-700 overflow-hidden">
            <button
              type="button"
              onClick={() => setToolMode('draw')}
              title="Lápis: desenhar, mover e redimensionar notas"
              className={`px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                toolMode === 'draw'
                  ? 'bg-blue-600 text-white'
                  : 'bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
            >
              <Pencil className="w-3 h-3" />
              Lápis
            </button>
            <button
              type="button"
              onClick={() => setToolMode('select')}
              title="Seleção em caixa (Ctrl+C, Ctrl+V, Ctrl+D, Del)"
              className={`px-1.5 py-0.5 inline-flex items-center gap-1 border-x border-neutral-300 dark:border-neutral-700 whitespace-nowrap shrink-0 ${
                toolMode === 'select'
                  ? 'bg-blue-600 text-white'
                  : 'bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
            >
              <BoxSelect className="w-3 h-3" />
              Selecionar
            </button>
            <button
              type="button"
              onClick={() => setToolMode('erase')}
              title="Borracha: clique ou arraste para apagar notas"
              className={`px-1.5 py-0.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                toolMode === 'erase'
                  ? 'bg-rose-600 text-white'
                  : 'bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
            >
              <Eraser className="w-3 h-3" />
              Apagar
            </button>
          </div>

          <select
            aria-label="Grade de encaixe"
            value={snapSteps}
            onChange={(e) => setSnapSteps(Number(e.target.value) as 1 | 2 | 4)}
            className="px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[11px] font-mono"
          >
            <option value={1}>Grade 1/16</option>
            <option value={2}>Grade 1/8</option>
            <option value={4}>Grade 1/4</option>
          </select>

          <select
            aria-label="Extensão de notas"
            value={pitchRangeMode}
            onChange={(e) => setPitchRangeMode(e.target.value as PitchRangeMode)}
            className="px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[11px]"
          >
            {(Object.keys(PITCH_RANGE_DEFS) as PitchRangeMode[]).map((mode) => (
              <option key={mode} value={mode}>
                {PITCH_RANGE_DEFS[mode].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Tom da escala"
            value={scaleRoot}
            onChange={(e) => setProject((prev) => ({ ...prev, scaleRoot: Number(e.target.value) }))}
            className="px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[11px]"
          >
            {NOTE_NAMES.map((name, idx) => (
              <option key={name} value={idx}>
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Tipo de escala"
            value={scaleKind}
            onChange={(e) =>
              setProject((prev) => ({ ...prev, scaleKind: e.target.value as MidiScaleKind }))
            }
            className="px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[11px]"
          >
            {MIDI_SCALE_OPTIONS.map((sc) => (
              <option key={sc.value} value={sc.value}>
                {sc.label}
              </option>
            ))}
          </select>

          {!isDrums && (
            <select
              aria-label="Carimbo de acorde"
              value={chordStamp}
              onChange={(e) => setChordStamp(e.target.value as MidiChordKind)}
              className="px-1.5 py-0.5 rounded border border-indigo-400 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 text-[11px] font-medium"
            >
              {MIDI_CHORD_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  Acorde: {c.label}
                </option>
              ))}
            </select>
          )}

          {!isDrums && (
            <select
              aria-label="Arpejar acordes"
              value=""
              onChange={(e) => {
                if (e.target.value) handleArpeggiate(e.target.value as MidiArpDirection);
              }}
              className="px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-[11px]"
            >
              <option value="">Arpejar...</option>
              <option value="up">Subindo (↑)</option>
              <option value="down">Descendo (↓)</option>
              <option value="up-down">Sobe/Desce (↕)</option>
            </select>
          )}

          {!isDrums && (
            <div className="flex items-center gap-0.5">
              {([-12, -1, 1, 12] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleTranspose(st)}
                  title={`Transpor faixa em ${st > 0 ? '+' : ''}${st} semitons`}
                  className="px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 font-mono whitespace-nowrap shrink-0"
                >
                  {st > 0 ? `+${st}` : st}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleQuantize}
            title="Alinhar notas à grade atual"
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3 h-3 text-indigo-500" />
            Quant.
          </button>
          <button
            type="button"
            onClick={handleLegato}
            title="Estender notas até a próxima nota"
            className="px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            Legato
          </button>
          <button
            type="button"
            onClick={handleStaccato}
            title="Encurtar duração das notas pela metade"
            className="px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
          >
            Staccato
          </button>
          <button
            type="button"
            onClick={handleDoubleSong}
            title="Duplicar todos os compassos e dobrar o tamanho da música"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 font-medium whitespace-nowrap shrink-0"
          >
            <Copy className="w-3 h-3" />
            ×2 comp.
          </button>
          <button
            type="button"
            onClick={handleReverseTrack}
            title="Inverter a ordem das notas desta faixa"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 font-medium whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="w-3 h-3" />
            Inverter
          </button>
          <button
            type="button"
            onClick={handleHumanize}
            title="Varia suavemente a intensidade das notas"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 font-medium whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3 h-3 text-amber-500" />
            Humanizar
          </button>
          <button
            type="button"
            onClick={handleGenerateRiff}
            title="Gerar riff automático na escala atual"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 font-medium whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3 h-3 text-blue-500" />
            Gerar riff
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="text-neutral-500 dark:text-neutral-400">Passos:</span>
            <select
              aria-label="Quantidade de passos"
              value={project.stepCount}
              onChange={(e) => {
                const count = Number(e.target.value) as MidiStepCount;
                commitProject((prev) => ({
                  ...prev,
                  stepCount: count,
                  tracks: prev.tracks.map((t) => ({
                    ...t,
                    notes: t.notes.filter((n) => n.step < count),
                  })),
                }));
              }}
              className="px-1.5 py-0.5 rounded border border-blue-500 bg-blue-50/60 dark:bg-blue-950/60 font-mono text-[11px] font-semibold"
            >
              {MIDI_STEP_COUNT_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count} passos ({count / 16} comp.)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-neutral-500 dark:text-neutral-400">Dur.:</span>
            {[1, 2, 4, 8, 16].map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => setNoteLength(len)}
                className={`px-1.5 py-0.5 rounded border font-mono whitespace-nowrap shrink-0 ${
                  noteLength === len
                    ? 'border-blue-500 bg-blue-600 text-white'
                    : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950'
                }`}
              >
                {len}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-1 whitespace-nowrap" title="Zoom horizontal">
            <ZoomIn className="w-3 h-3 text-neutral-500" />
            <span className="text-neutral-500">H</span>
            <input
              type="range"
              min={8}
              max={48}
              value={cellWidth}
              onChange={(e) => setCellWidth(Number(e.target.value))}
              className="w-12 accent-blue-600"
            />
          </label>
          <label className="flex items-center gap-1 whitespace-nowrap" title="Zoom vertical">
            <span className="text-neutral-500">V</span>
            <input
              type="range"
              min={10}
              max={28}
              value={rowHeight}
              onChange={(e) => setRowHeight(Number(e.target.value))}
              className="w-12 accent-blue-600"
            />
          </label>

          <button
            type="button"
            onClick={() => setShowGhostNotes((v) => !v)}
            title="Mostrar notas fantasmas das outras faixas"
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border whitespace-nowrap shrink-0 ${
              showGhostNotes
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                : 'border-neutral-300 dark:border-neutral-700'
            }`}
          >
            <Layers className="w-3 h-3" />
            Fantasmas
          </button>
          <button
            type="button"
            onClick={() => setShowVelocityLane((v) => !v)}
            className={`px-1.5 py-0.5 rounded border whitespace-nowrap shrink-0 ${
              showVelocityLane
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                : 'border-neutral-300 dark:border-neutral-700'
            }`}
          >
            Dinâmica
          </button>
          <button
            type="button"
            onClick={() => setFollowPlayhead((v) => !v)}
            className={`px-1.5 py-0.5 rounded border whitespace-nowrap shrink-0 ${
              followPlayhead
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                : 'border-neutral-300 dark:border-neutral-700'
            }`}
          >
            Seguir
          </button>
        </div>
      </div>

      {/* Main Split: Collapsible Track Rail + HiDPI Canvas Piano Roll */}
      <div
        className={`flex flex-col lg:flex-row min-w-0 flex-1 overflow-hidden ${
          isFullscreen ? '' : 'min-h-[560px]'
        }`}
      >
        {showTracksPanel && (
          <aside className="w-full lg:w-[264px] shrink-0 border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 p-2 flex flex-col gap-2 overflow-hidden">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Faixas ({project.tracks.length}/{MAX_TRACKS})
              </span>
              <button
                type="button"
                onClick={handleAddTrack}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[11px] font-medium whitespace-nowrap shrink-0"
              >
                <Plus className="w-3 h-3" />
                Faixa
              </button>
            </div>

            <div className="flex flex-col gap-1.5 overflow-y-auto flex-1 pr-0.5 max-h-[260px] lg:max-h-none">
              {project.tracks.map((track) => {
                const active = track.id === selectedTrack?.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => setSelectedTrackId(track.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedTrackId(track.id);
                      }
                    }}
                    className={`rounded-md border p-2 cursor-pointer transition-colors ${
                      active
                        ? 'border-blue-500 bg-white dark:bg-neutral-950 shadow-sm'
                        : 'border-neutral-200 dark:border-neutral-800 bg-white/70 dark:bg-neutral-950/60 hover:border-neutral-300 dark:hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: track.color }}
                        />
                        <input
                          type="text"
                          value={track.name}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            updateTrack(track.id, (t) => ({ ...t, name: e.target.value }))
                          }
                          aria-label={`Nome da faixa ${track.name}`}
                          className="text-xs font-semibold bg-transparent border border-transparent focus:border-blue-500 rounded px-1 min-w-0 flex-1 outline-none"
                        />
                      </div>
                      <span className="text-[10px] font-mono tabular-nums text-neutral-500 shrink-0">
                        {track.notes.length}
                      </span>
                    </div>

                    <div className="mb-1" onClick={(e) => e.stopPropagation()}>
                      <select
                        aria-label={`Instrumento da faixa ${track.name}`}
                        value={track.instrument}
                        onChange={(e) => {
                          const kind = e.target.value as MidiInstrumentKind;
                          const opt = MIDI_INSTRUMENT_OPTIONS.find((o) => o.value === kind);
                          updateTrack(track.id, (t) => ({
                            ...t,
                            instrument: kind,
                            program: opt?.program ?? 0,
                            channel: kind === 'drums' ? 9 : t.channel === 9 ? 0 : t.channel,
                          }));
                        }}
                        className="w-full text-[11px] px-1.5 py-0.5 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
                      >
                        {MIDI_INSTRUMENT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1 mb-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => updateTrack(track.id, (t) => ({ ...t, muted: !t.muted }))}
                        className={`px-1.5 py-0.5 rounded border text-[10px] whitespace-nowrap shrink-0 ${
                          track.muted
                            ? 'border-red-500 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                            : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                        }`}
                      >
                        {track.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTrack(track.id, (t) => ({ ...t, solo: !t.solo }))}
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                          track.solo
                            ? 'border-amber-500 bg-amber-500 text-white'
                            : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                        }`}
                      >
                        S
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(track.volume * 100)}
                        aria-label={`Volume da faixa ${track.name}`}
                        onChange={(e) =>
                          updateTrack(track.id, (t) => ({
                            ...t,
                            volume: Number(e.target.value) / 100,
                          }))
                        }
                        className="flex-1 min-w-0 accent-blue-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleDuplicateTrack(track)}
                        title="Duplicar faixa"
                        className="p-1 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                      >
                        <Copy className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTrack(track.id, (t) => ({ ...t, notes: [] }))}
                        title="Limpar notas"
                        className="p-1 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:text-amber-600"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                      {project.tracks.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteTrack(track.id)}
                          title="Remover faixa"
                          className="p-1 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:text-red-600"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1.5 text-[10px] text-neutral-500 dark:text-neutral-400"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="font-mono w-3">E</span>
                      <input
                        type="range"
                        min={-100}
                        max={100}
                        value={Math.round((track.pan ?? 0) * 100)}
                        aria-label={`Panorama estéreo da faixa ${track.name}`}
                        onChange={(e) =>
                          updateTrack(track.id, (t) => ({
                            ...t,
                            pan: Number(e.target.value) / 100,
                          }))
                        }
                        className="flex-1 min-w-0 accent-indigo-500"
                      />
                      <span className="font-mono w-3 text-right">D</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-1.5 border-t border-neutral-200 dark:border-neutral-800 text-[10px] leading-snug text-neutral-500 dark:text-neutral-400">
              Arraste notas para mover · Borda direita redimensiona · Botão direito apaga · Shift+clique remove rápido.
            </div>
          </aside>
        )}

        {/* High-Performance Canvas Piano Roll */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          {selectedTrack && (
            <MidiPianoRollCanvas
              rows={rows}
              stepCount={project.stepCount}
              tracks={project.tracks}
              activeTrack={selectedTrack}
              isDrums={isDrums}
              scaleKind={scaleKind}
              currentStep={currentStep}
              followPlayhead={followPlayhead}
              showGhostNotes={showGhostNotes}
              showVelocityLane={showVelocityLane}
              cellWidth={cellWidth}
              rowHeight={rowHeight}
              noteLength={noteLength}
              snapSteps={snapSteps}
              defaultVelocity={defaultVelocity}
              chordStamp={chordStamp}
              toolMode={toolMode}
              selectedNoteIds={selectedNoteIds}
              onSelectNoteIds={setSelectedNoteIds}
              onHoverInfo={setHoverInfo}
              heightClass={isFullscreen ? 'h-full' : 'h-[620px]'}
              onSeekStep={handleSeekStep}
              onAuditionNote={(pitch) =>
                triggerSound(
                  selectedTrack.instrument,
                  pitch,
                  0.28,
                  defaultVelocity,
                  selectedTrack.volume,
                  selectedTrack.pan ?? 0,
                )
              }
              onUpdateTrackNotes={(notes) =>
                updateTrack(selectedTrack.id, (t) => ({ ...t, notes }))
              }
            />
          )}

          {/* Live Studio Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/90 text-[10.5px] font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
            <span>
              {hoverInfo
                ? `Nota: ${hoverInfo.pitchLabel} · Compasso ${hoverInfo.bar} · Passo ${hoverInfo.step}${hoverInfo.velocity !== undefined ? ` · Vel. ${hoverInfo.velocity}` : ''}`
                : `Pronto · ${rows.length} notas × ${project.stepCount} passos (${project.stepCount / 16} compassos)`}
            </span>
            <span>
              {selectedNoteIds.size > 0
                ? `${selectedNoteIds.size} selecionada(s) · Ctrl+C/V/D · Del`
                : `Grade 1/${Math.round(16 / snapSteps)} · Ctrl+Z/Y · Espaço Tocar`}
            </span>
          </div>

          {/* Bottom Keyboard & Default Velocity Strip */}
          {!isDrums && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 overflow-x-auto">
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 mr-1.5 whitespace-nowrap shrink-0">
                  Teclado (A–K):
                </span>
                {KEYBOARD_PREVIEW_PITCHES.map((pitch) => {
                  const black = isBlackKey(pitch);
                  const pressed = activeKeyPitch === pitch;
                  return (
                    <button
                      key={pitch}
                      type="button"
                      onClick={() =>
                        selectedTrack &&
                        triggerSound(
                          selectedTrack.instrument,
                          pitch,
                          0.36,
                          defaultVelocity,
                          selectedTrack.volume,
                          selectedTrack.pan ?? 0,
                        )
                      }
                      className={`px-2 py-1 rounded border text-[10px] font-mono whitespace-nowrap shrink-0 transition-transform active:scale-95 ${
                        pressed
                          ? 'bg-blue-600 text-white border-blue-700 scale-95'
                          : black
                            ? 'bg-neutral-900 text-white border-neutral-700 hover:bg-neutral-800'
                            : 'bg-white text-neutral-900 border-neutral-300 hover:bg-blue-50 dark:bg-neutral-200 dark:border-neutral-400'
                      }`}
                    >
                      {noteNumberToName(pitch)}
                    </button>
                  );
                })}
              </div>
              <label className="flex items-center gap-1.5 text-[11px] whitespace-nowrap shrink-0">
                <span className="text-neutral-500 dark:text-neutral-400">Força nova</span>
                <input
                  type="range"
                  min={30}
                  max={127}
                  value={defaultVelocity}
                  onChange={(e) => setDefaultVelocity(Number(e.target.value))}
                  className="w-16 accent-blue-600"
                />
                <span className="font-mono tabular-nums w-7 text-right">{defaultVelocity}</span>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* MP3 / WAV Audio Export Modal */}
      {showAudioExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileAudio className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-semibold">Exportar Áudio (MP3 / WAV)</h3>
              </div>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setShowAudioExportModal(false)}
                className="text-xs px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40"
              >
                Fechar
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['mp3', 'wav'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  disabled={isExporting}
                  onClick={() => setExportFormat(fmt)}
                  className={`p-2.5 rounded-md border text-left transition ${
                    exportFormat === fmt
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-100'
                      : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                  }`}
                >
                  <div className="text-xs font-bold uppercase">.{fmt}</div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    {fmt === 'mp3' ? 'Compacto (LAME stereo)' : 'Sem perdas (PCM 16-bit)'}
                  </div>
                </button>
              ))}
            </div>

            {exportFormat === 'mp3' && (
              <div className="space-y-1">
                <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  Qualidade MP3 (bitrate)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([128, 192, 320] as Mp3BitrateKbps[]).map((kbps) => (
                    <button
                      key={kbps}
                      type="button"
                      disabled={isExporting}
                      onClick={() => setExportBitrate(kbps)}
                      className={`py-1.5 rounded border text-xs font-mono ${
                        exportBitrate === kbps
                          ? 'border-indigo-500 bg-indigo-600 text-white font-semibold'
                          : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                      }`}
                    >
                      {kbps} kbps
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Repetições do padrão (duração total aprox. {formatDuration(exportDurationSec)})
              </span>
              <div className="grid grid-cols-3 gap-2">
                {([1, 2, 4] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setExportLoops(n)}
                    className={`py-1.5 rounded border text-xs font-mono ${
                      exportLoops === n
                        ? 'border-indigo-500 bg-indigo-600 text-white font-semibold'
                        : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                    }`}
                  >
                    {n}x ({formatDuration(estimateMidiDurationSeconds(project, n))})
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={exportFadeOut}
                disabled={isExporting}
                onChange={(e) => setExportFadeOut(e.target.checked)}
                className="accent-indigo-600"
              />
              <span>Aplicar fade-out suave ao final da faixa</span>
            </label>

            {isExporting && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                  <span>
                    {exportStage === 'render' ? 'Renderizando mixagem estéreo...' : 'Codificando MP3...'}
                  </span>
                  <span>{exportProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-150"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setShowAudioExportModal(false)}
                className="px-3 py-1.5 rounded border border-neutral-300 dark:border-neutral-700 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isExporting || noteCountTotal === 0}
                onClick={handleRunAudioExport}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                {isExporting ? 'Exportando...' : `Baixar .${exportFormat}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Saved Projects Modal */}
      {showSavedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Projetos MIDI salvos</h3>
              <button
                type="button"
                onClick={() => setShowSavedModal(false)}
                className="text-xs px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Fechar
              </button>
            </div>
            {savedProjects.length === 0 ? (
              <p className="text-xs text-neutral-500 py-6 text-center">
                Nenhum projeto MIDI salvo ainda neste navegador.
              </p>
            ) : (
              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                {savedProjects.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{item.name}</p>
                      <p className="text-[11px] text-neutral-500 font-mono tabular-nums">
                        {item.bpm} BPM · {item.stepCount}p ·{' '}
                        {item.tracks.reduce((a, t) => a + t.notes.length, 0)} notas
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadProject(item)}
                        className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                      >
                        Abrir
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(item.id)}
                        aria-label={`Excluir ${item.name}`}
                        className="p-1 rounded border border-neutral-300 dark:border-neutral-700 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MidiEditorApp;

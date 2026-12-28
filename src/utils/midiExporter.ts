export type MidiInstrumentKind =
  | 'piano'
  | 'electric-piano'
  | 'organ'
  | 'strings'
  | 'synth'
  | 'square'
  | 'guitar'
  | 'bass'
  | 'drums';

export type MidiScaleKind =
  | 'chromatic'
  | 'major'
  | 'minor'
  | 'pentatonic'
  | 'dorian'
  | 'blues';

export interface MidiNoteEvent {
  id: string;
  /** MIDI note number (e.g., 60 = C4) or drum lane pitch (36, 38, 42, 46, 39, 45, 49, 51). */
  pitch: number;
  /** Step index (0..stepCount-1). */
  step: number;
  /** Duration in steps (e.g., 1, 2, 3, 4). */
  length: number;
  /** Velocity 1..127. */
  velocity: number;
}

export interface MidiTrackData {
  id: string;
  name: string;
  instrument: MidiInstrumentKind;
  /** 0-indexed MIDI channel (0..15; 9 is General MIDI percussion). */
  channel: number;
  /** GM Program Change number (0..127). */
  program: number;
  /** Track volume (0..1). */
  volume: number;
  /** Stereo panning (-1 left .. +1 right). Optional for backward compatibility. */
  pan?: number;
  muted: boolean;
  solo: boolean;
  color: string;
  notes: MidiNoteEvent[];
}

export type MidiStepCount = 16 | 32 | 64 | 128 | 256 | 512 | 1024 | 2048;

export interface MidiProject {
  id: string;
  name: string;
  bpm: number;
  swing: number; // 0..40 percent
  stepCount: MidiStepCount;
  masterVolume?: number; // 0..1
  reverbMix?: number; // 0..1
  scaleRoot?: number; // 0..11 (C=0 .. B=11)
  scaleKind?: MidiScaleKind;
  tracks: MidiTrackData[];
  updatedAt: string;
}

export const MIDI_STEP_COUNT_OPTIONS: MidiStepCount[] = [16, 32, 64, 128, 256, 512, 1024, 2048];

export const MIDI_DRUM_LANES: { pitch: number; label: string; shortLabel: string }[] = [
  { pitch: 49, label: 'Prato Crash', shortLabel: 'CRS' },
  { pitch: 51, label: 'Prato Ride', shortLabel: 'RDE' },
  { pitch: 56, label: 'Cowbell', shortLabel: 'CWB' },
  { pitch: 48, label: 'Tom Agudo', shortLabel: 'HT1' },
  { pitch: 45, label: 'Tom Médio', shortLabel: 'TOM' },
  { pitch: 39, label: 'Clap', shortLabel: 'CLP' },
  { pitch: 46, label: 'Hi-Hat Aberto', shortLabel: 'OHH' },
  { pitch: 42, label: 'Hi-Hat Fechado', shortLabel: 'CHH' },
  { pitch: 38, label: 'Caixa', shortLabel: 'SNR' },
  { pitch: 36, label: 'Bumbo', shortLabel: 'KCK' },
];

export type MidiChordKind = 'single' | 'major' | 'minor' | 'maj7' | 'min7' | 'sus4' | 'dim';

export const MIDI_CHORD_OPTIONS: { value: MidiChordKind; label: string; intervals: number[] }[] = [
  { value: 'single', label: 'Nota única', intervals: [0] },
  { value: 'major', label: 'Maior', intervals: [0, 4, 7] },
  { value: 'minor', label: 'Menor', intervals: [0, 3, 7] },
  { value: 'maj7', label: 'Maj7', intervals: [0, 4, 7, 11] },
  { value: 'min7', label: 'm7', intervals: [0, 3, 7, 10] },
  { value: 'sus4', label: 'Sus4', intervals: [0, 5, 7] },
  { value: 'dim', label: 'Dim', intervals: [0, 3, 6] },
];

export const MIDI_TRACK_COLORS = [
  '#2563eb',
  '#7c3aed',
  '#059669',
  '#ea580c',
  '#e11d48',
  '#0284c7',
  '#ca8a04',
  '#4f46e5',
];

export const MIDI_INSTRUMENT_OPTIONS: {
  value: MidiInstrumentKind;
  label: string;
  program: number;
}[] = [
  { value: 'piano', label: 'Piano Acústico', program: 0 },
  { value: 'electric-piano', label: 'Piano Elétrico', program: 4 },
  { value: 'organ', label: 'Órgão Elétrico', program: 16 },
  { value: 'guitar', label: 'Violão / Guitarra', program: 24 },
  { value: 'strings', label: 'Cordas / Pad', program: 48 },
  { value: 'synth', label: 'Synth Lead', program: 81 },
  { value: 'square', label: 'Onda Quadrada', program: 80 },
  { value: 'bass', label: 'Baixo Sintético', program: 38 },
  { value: 'drums', label: 'Bateria (GM)', program: 0 },
];

export const MIDI_SCALE_OPTIONS: { value: MidiScaleKind; label: string; intervals: number[] }[] = [
  { value: 'chromatic', label: 'Cromática', intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  { value: 'major', label: 'Maior', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { value: 'minor', label: 'Menor Natural', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { value: 'pentatonic', label: 'Pentatônica Menor', intervals: [0, 3, 5, 7, 10] },
  { value: 'dorian', label: 'Dórico', intervals: [0, 2, 3, 5, 7, 9, 10] },
  { value: 'blues', label: 'Blues', intervals: [0, 3, 5, 6, 7, 10] },
];

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function isPitchInScale(pitch: number, root = 0, scale: MidiScaleKind = 'chromatic'): boolean {
  if (scale === 'chromatic') return true;
  const def = MIDI_SCALE_OPTIONS.find((s) => s.value === scale);
  if (!def) return true;
  const semitone = (((Math.round(pitch) - root) % 12) + 12) % 12;
  return def.intervals.includes(semitone);
}

export function noteNumberToName(midi: number): string {
  const safe = Math.max(0, Math.min(127, Math.round(midi)));
  const octave = Math.floor(safe / 12) - 1;
  return `${NOTE_NAMES[safe % 12]}${octave}`;
}

export function isBlackKey(midi: number): boolean {
  const mod = ((Math.round(midi) % 12) + 12) % 12;
  return mod === 1 || mod === 3 || mod === 6 || mod === 8 || mod === 10;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function programToInstrumentKind(program: number, channel: number): MidiInstrumentKind {
  if (channel === 9) return 'drums';
  if (program >= 0 && program <= 3) return 'piano';
  if (program >= 4 && program <= 7) return 'electric-piano';
  if (program >= 16 && program <= 23) return 'organ';
  if (program >= 24 && program <= 31) return 'guitar';
  if (program >= 32 && program <= 39) return 'bass';
  if (program >= 40 && program <= 55) return 'strings';
  if (program === 80) return 'square';
  return 'synth';
}

/**
 * Encodes a non-negative integer into Standard MIDI Variable-Length Quantity bytes.
 */
export function encodeVlq(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const bytes: number[] = [v & 0x7f];
  v >>= 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

function uint16BE(value: number): number[] {
  const v = Math.max(0, Math.min(0xffff, Math.floor(value)));
  return [(v >> 8) & 0xff, v & 0xff];
}

function uint32BE(value: number): number[] {
  const v = Math.max(0, Math.floor(value)) >>> 0;
  return [(v >> 24) & 0xff, (v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff];
}

function asciiBytes(text: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    bytes.push(code >= 32 && code <= 126 ? code : 63);
  }
  return bytes;
}

function makeTrackChunk(events: number[]): number[] {
  return [...asciiBytes('MTrk'), ...uint32BE(events.length), ...events];
}

interface RawMidiEvent {
  tick: number;
  order: number; // smaller order runs first at equal ticks
  data: number[];
}

export const MIDI_PPQ = 480;

/**
 * Builds a valid Standard MIDI File (SMF Format 1) binary buffer.
 * Track 0 holds tempo & time signature meta-events; subsequent tracks hold channel events.
 */
export function buildMidiFileBytes(project: MidiProject): Uint8Array {
  const ticksPerStep = MIDI_PPQ / 4; // 16th note steps = 120 ticks
  const clampedBpm = Math.max(40, Math.min(240, project.bpm || 120));
  const microsecondsPerQuarter = Math.round(60_000_000 / clampedBpm);
  const swingFactor = Math.max(0, Math.min(0.4, (project.swing || 0) / 100));

  const anySolo = project.tracks.some((t) => t.solo);
  const activeTracks = project.tracks.filter((track) => (anySolo ? track.solo : !track.muted));

  // Track 0: tempo & metadata
  const conductorEvents: number[] = [
    // Track name
    ...encodeVlq(0),
    0xff,
    0x03,
    ...encodeVlq(asciiBytes(project.name || 'Projeto MIDI').length),
    ...asciiBytes(project.name || 'Projeto MIDI'),
    // Time signature 4/4
    ...encodeVlq(0),
    0xff,
    0x58,
    0x04,
    0x04,
    0x02,
    0x18,
    0x08,
    // Tempo meta-event (FF 51 03 tt tt tt)
    ...encodeVlq(0),
    0xff,
    0x51,
    0x03,
    (microsecondsPerQuarter >> 16) & 0xff,
    (microsecondsPerQuarter >> 8) & 0xff,
    microsecondsPerQuarter & 0xff,
    // End of track
    ...encodeVlq(0),
    0xff,
    0x2f,
    0x00,
  ];

  const trackChunks: number[][] = [makeTrackChunk(conductorEvents)];

  for (const track of activeTracks) {
    const channel = track.instrument === 'drums' ? 9 : Math.max(0, Math.min(15, track.channel));
    const events: RawMidiEvent[] = [];

    const nameBytes = asciiBytes(track.name || 'Faixa');
    events.push({
      tick: 0,
      order: 0,
      data: [0xff, 0x03, ...encodeVlq(nameBytes.length), ...nameBytes],
    });

    // Track volume CC 7
    const ccVolume = Math.max(0, Math.min(127, Math.round(track.volume * 127)));
    events.push({
      tick: 0,
      order: 1,
      data: [0xb0 | channel, 0x07, ccVolume],
    });

    // Track pan CC 10 (64 = center)
    const ccPan = Math.max(0, Math.min(127, Math.round(((track.pan ?? 0) + 1) * 63.5)));
    events.push({
      tick: 0,
      order: 1,
      data: [0xb0 | channel, 0x0a, ccPan],
    });

    // Program change for non-drum tracks
    if (channel !== 9) {
      events.push({
        tick: 0,
        order: 2,
        data: [0xc0 | channel, Math.max(0, Math.min(127, Math.round(track.program)))],
      });
    }

    for (const note of track.notes) {
      const pitch = Math.max(0, Math.min(127, Math.round(note.pitch)));
      const velocity = Math.max(1, Math.min(127, Math.round(note.velocity)));
      const isOffbeat = note.step % 2 === 1;
      const swingOffset = isOffbeat ? Math.round(ticksPerStep * swingFactor * 0.5) : 0;
      const startTick = Math.max(0, Math.round(note.step * ticksPerStep + swingOffset));
      const durationTicks = Math.max(15, Math.round(note.length * ticksPerStep));
      const endTick = startTick + durationTicks;

      events.push({
        tick: startTick,
        order: 4,
        data: [0x90 | channel, pitch, velocity],
      });
      events.push({
        tick: endTick,
        order: 3, // Note Off before Note On at identical tick
        data: [0x80 | channel, pitch, 0x00],
      });
    }

    events.sort((a, b) => (a.tick !== b.tick ? a.tick - b.tick : a.order - b.order));

    const trackBytes: number[] = [];
    let currentTick = 0;
    for (const ev of events) {
      const delta = Math.max(0, ev.tick - currentTick);
      currentTick = ev.tick;
      trackBytes.push(...encodeVlq(delta), ...ev.data);
    }

    // End of track
    trackBytes.push(...encodeVlq(0), 0xff, 0x2f, 0x00);
    trackChunks.push(makeTrackChunk(trackBytes));
  }

  // SMF Header: MThd <len=6> <format=1> <ntrks> <division=PPQ>
  const header = [
    ...asciiBytes('MThd'),
    ...uint32BE(6),
    ...uint16BE(1),
    ...uint16BE(trackChunks.length),
    ...uint16BE(MIDI_PPQ),
  ];

  const allBytes = [...header, ...trackChunks.flat()];
  return new Uint8Array(allBytes);
}

/**
 * Parses a Standard MIDI File (.mid) Format 0 or 1 into a MidiProject.
 */
export function parseMidiFileBytes(bytes: Uint8Array, fallbackName = 'Importado'): MidiProject {
  if (bytes.length < 14) {
    throw new Error('Arquivo MIDI inválido (tamanho insuficiente).');
  }
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== 'MThd') {
    throw new Error('Cabeçalho MIDI (MThd) não encontrado.');
  }

  const readU16 = (offset: number) => (bytes[offset] << 8) | bytes[offset + 1];
  const readU32 = (offset: number) =>
    ((bytes[offset] << 24) >>> 0) + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3];

  const headerLen = readU32(4);
  const trackCount = readU16(10);
  const division = readU16(12);
  if (division & 0x8000) {
    throw new Error('Divisão SMPTE não suportada neste importador.');
  }
  const ppq = Math.max(24, division || MIDI_PPQ);
  const ticksPerStep = ppq / 4;

  let offset = 8 + headerLen;
  let bpm = 120;
  let maxStep = 0;

  interface ParsedTrack {
    name: string;
    channel: number;
    program: number;
    volume: number;
    pan: number;
    notes: MidiNoteEvent[];
  }

  const parsedTracks: ParsedTrack[] = [];

  for (let t = 0; t < trackCount && offset + 8 <= bytes.length; t++) {
    const chunkMagic = String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3],
    );
    const chunkLen = readU32(offset + 4);
    offset += 8;
    const end = Math.min(bytes.length, offset + chunkLen);
    if (chunkMagic !== 'MTrk') {
      offset = end;
      continue;
    }

    const readVlq = (): number => {
      let val = 0;
      let count = 0;
      while (offset < end && count < 4) {
        const b = bytes[offset++];
        val = (val << 7) | (b & 0x7f);
        count++;
        if ((b & 0x80) === 0) break;
      }
      return val;
    };

    let tick = 0;
    let runningStatus = 0;
    let trackName = `Faixa ${t + 1}`;
    const byChannel = new Map<number, ParsedTrack>();
    const activeNotes = new Map<string, { tick: number; velocity: number }>();

    const getChannelTrack = (ch: number): ParsedTrack => {
      let tr = byChannel.get(ch);
      if (!tr) {
        tr = { name: trackName, channel: ch, program: 0, volume: 0.8, pan: 0, notes: [] };
        byChannel.set(ch, tr);
      }
      return tr;
    };

    while (offset < end) {
      const delta = readVlq();
      tick += delta;
      if (offset >= end) break;

      let status = bytes[offset];
      if (status < 0x80) {
        status = runningStatus;
      } else {
        offset++;
        if (status < 0xf0) runningStatus = status;
      }

      if (status === 0xff) {
        const metaType = bytes[offset++];
        const len = readVlq();
        const metaStart = offset;
        offset = Math.min(end, offset + len);
        if (metaType === 0x03 && len > 0) {
          let s = '';
          for (let i = metaStart; i < offset; i++) s += String.fromCharCode(bytes[i]);
          if (s.trim()) trackName = s.trim();
        } else if (metaType === 0x51 && len === 3) {
          const mpq =
            (bytes[metaStart] << 16) | (bytes[metaStart + 1] << 8) | bytes[metaStart + 2];
          if (mpq > 0) bpm = Math.max(40, Math.min(240, Math.round(60_000_000 / mpq)));
        } else if (metaType === 0x2f) {
          break;
        }
        continue;
      }

      if (status === 0xf0 || status === 0xf7) {
        const len = readVlq();
        offset = Math.min(end, offset + len);
        continue;
      }

      const eventType = status & 0xf0;
      const channel = status & 0x0f;

      if (eventType === 0xc0 || eventType === 0xd0) {
        const d1 = bytes[offset++] ?? 0;
        if (eventType === 0xc0) getChannelTrack(channel).program = d1;
        continue;
      }

      const d1 = bytes[offset++] ?? 0;
      const d2 = bytes[offset++] ?? 0;

      if (eventType === 0xb0) {
        const tr = getChannelTrack(channel);
        if (d1 === 7) tr.volume = Math.max(0.05, Math.min(1, d2 / 127));
        if (d1 === 10) tr.pan = Math.max(-1, Math.min(1, d2 / 63.5 - 1));
      } else if (eventType === 0x90 && d2 > 0) {
        activeNotes.set(`${channel}:${d1}`, { tick, velocity: d2 });
      } else if (eventType === 0x80 || (eventType === 0x90 && d2 === 0)) {
        const key = `${channel}:${d1}`;
        const start = activeNotes.get(key);
        if (start) {
          activeNotes.delete(key);
          const step = Math.round(start.tick / ticksPerStep);
          const length = Math.max(1, Math.round((tick - start.tick) / ticksPerStep));
          if (step < 2048) {
            const clampedLen = Math.min(length, 2048 - step);
            maxStep = Math.max(maxStep, step + clampedLen);
            getChannelTrack(channel).notes.push({
              id: createMidiId('n'),
              pitch: d1,
              step,
              length: clampedLen,
              velocity: Math.max(1, Math.min(127, start.velocity)),
            });
          }
        }
      }
    }

    for (const tr of byChannel.values()) {
      if (tr.notes.length > 0) {
        tr.name = tr.name || (tr.channel === 9 ? 'Bateria' : `Canal ${tr.channel + 1}`);
        parsedTracks.push(tr);
      }
    }

    offset = end;
  }

  if (parsedTracks.length === 0) {
    throw new Error('Nenhuma nota MIDI encontrada no arquivo.');
  }

  const stepCount: MidiStepCount =
    maxStep > 1024
      ? 2048
      : maxStep > 512
        ? 1024
        : maxStep > 256
          ? 512
          : maxStep > 128
            ? 256
            : maxStep > 64
              ? 128
              : maxStep > 32
                ? 64
                : maxStep > 16
                  ? 32
                  : 16;

  return {
    id: createMidiId('imp'),
    name: fallbackName.replace(/\.mid(i)?$/i, '') || 'MIDI Importado',
    bpm,
    swing: 0,
    stepCount,
    masterVolume: 0.88,
    reverbMix: 0.18,
    scaleRoot: 0,
    scaleKind: 'chromatic',
    updatedAt: new Date().toISOString(),
    tracks: parsedTracks.slice(0, 16).map((tr, i) => ({
      id: createMidiId('t'),
      name: tr.name,
      instrument: programToInstrumentKind(tr.program, tr.channel),
      channel: tr.channel,
      program: tr.program,
      volume: tr.volume,
      pan: tr.pan,
      muted: false,
      solo: false,
      color: MIDI_TRACK_COLORS[i % MIDI_TRACK_COLORS.length],
      notes: tr.notes,
    })),
  };
}

export function downloadMidiFile(project: MidiProject): void {
  const bytes = buildMidiFileBytes(project);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([buffer], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = sanitizeMidiSlug(project.name);
  link.href = url;
  link.download = `${slug}.mid`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeMidiSlug(name: string): string {
  const slug = (name || 'projeto-midi')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'projeto-midi';
}

export function createMidiId(prefix = 'midi'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function transposeTrackNotes(
  notes: MidiNoteEvent[],
  semitones: number,
  minPitch = 24,
  maxPitch = 96,
): MidiNoteEvent[] {
  return notes.map((n) => ({
    ...n,
    pitch: Math.max(minPitch, Math.min(maxPitch, n.pitch + semitones)),
  }));
}

export function humanizeTrackNotes(notes: MidiNoteEvent[], amount = 14): MidiNoteEvent[] {
  return notes.map((n) => {
    const delta = Math.round((Math.random() * 2 - 1) * amount);
    return {
      ...n,
      velocity: Math.max(30, Math.min(127, n.velocity + delta)),
    };
  });
}

export function buildChordNotes(
  rootPitch: number,
  step: number,
  length: number,
  velocity: number,
  chordKind: MidiChordKind,
  minPitch = 21,
  maxPitch = 108,
): MidiNoteEvent[] {
  const def = MIDI_CHORD_OPTIONS.find((c) => c.value === chordKind) ?? MIDI_CHORD_OPTIONS[0];
  return def.intervals
    .map((interval) => rootPitch + interval)
    .filter((p) => p >= minPitch && p <= maxPitch)
    .map((pitch) => ({
      id: createMidiId('n'),
      pitch,
      step,
      length,
      velocity,
    }));
}

export function doubleTrackPattern(
  notes: MidiNoteEvent[],
  currentStepCount: number,
  nextStepCount: number,
): MidiNoteEvent[] {
  const copies: MidiNoteEvent[] = [];
  for (const n of notes) {
    const shifted = n.step + currentStepCount;
    if (shifted < nextStepCount) {
      copies.push({
        ...n,
        id: createMidiId('n'),
        step: shifted,
        length: Math.min(n.length, nextStepCount - shifted),
      });
    }
  }
  return [...notes, ...copies];
}

export function reverseTrackNotes(notes: MidiNoteEvent[], stepCount: number): MidiNoteEvent[] {
  return notes.map((n) => {
    const end = n.step + n.length;
    const newStep = Math.max(0, stepCount - end);
    return {
      ...n,
      step: Math.min(stepCount - 1, newStep),
    };
  });
}

export function generateScaleRiff(
  stepCount: number,
  scaleRoot: number,
  scaleKind: MidiScaleKind,
  minPitch = 48,
  maxPitch = 72,
  density = 0.45,
): MidiNoteEvent[] {
  const allowed: number[] = [];
  for (let p = minPitch; p <= maxPitch; p++) {
    if (isPitchInScale(p, scaleRoot, scaleKind)) allowed.push(p);
  }
  if (allowed.length === 0) return [];
  const generated: MidiNoteEvent[] = [];
  let cursor = Math.floor(allowed.length / 2);
  let step = 0;
  while (step < stepCount) {
    if (Math.random() < density) {
      const jump = Math.floor(Math.random() * 5) - 2;
      cursor = Math.max(0, Math.min(allowed.length - 1, cursor + jump));
      const lenChoice = Math.random() < 0.25 ? 2 : 1;
      const length = Math.min(lenChoice, stepCount - step);
      const velocity = Math.round(78 + Math.random() * 40);
      generated.push({
        id: createMidiId('n'),
        pitch: allowed[cursor],
        step,
        length,
        velocity,
      });
      step += length;
    } else {
      step += 1;
    }
  }
  return generated;
}

export type MidiArpDirection = 'up' | 'down' | 'up-down';

export function arpeggiateTrackNotes(
  notes: MidiNoteEvent[],
  stepSize = 1,
  direction: MidiArpDirection = 'up',
  stepCount = 2048,
): MidiNoteEvent[] {
  if (notes.length === 0) return [];
  const byStep = new Map<number, MidiNoteEvent[]>();
  for (const n of notes) {
    const list = byStep.get(n.step) ?? [];
    list.push(n);
    byStep.set(n.step, list);
  }
  const out: MidiNoteEvent[] = [];
  for (const [step, group] of byStep.entries()) {
    if (group.length <= 1) {
      out.push(...group);
      continue;
    }
    const sorted = [...group].sort((a, b) => a.pitch - b.pitch);
    const ordered =
      direction === 'down'
        ? [...sorted].reverse()
        : direction === 'up-down'
          ? [...sorted, ...[...sorted].slice(1, -1).reverse()]
          : sorted;
    const maxLen = Math.max(...group.map((g) => g.length));
    const slots = Math.max(ordered.length, Math.floor(maxLen / Math.max(1, stepSize)));
    for (let i = 0; i < slots; i++) {
      const targetStep = step + i * stepSize;
      if (targetStep >= stepCount) break;
      const src = ordered[i % ordered.length];
      out.push({
        id: createMidiId('n'),
        pitch: src.pitch,
        step: targetStep,
        length: Math.max(1, Math.min(stepSize, stepCount - targetStep)),
        velocity: src.velocity,
      });
    }
  }
  return out.sort((a, b) => a.step - b.step || a.pitch - b.pitch);
}

export function applyLegatoToNotes(notes: MidiNoteEvent[], stepCount: number): MidiNoteEvent[] {
  if (notes.length === 0) return [];
  const sorted = [...notes].sort((a, b) => a.step - b.step || a.pitch - b.pitch);
  const uniqueSteps = Array.from(new Set(sorted.map((n) => n.step))).sort((a, b) => a - b);
  return sorted.map((n) => {
    const nextStepIdx = uniqueSteps.findIndex((s) => s > n.step);
    const endLimit = nextStepIdx >= 0 ? uniqueSteps[nextStepIdx] : stepCount;
    return {
      ...n,
      length: Math.max(1, endLimit - n.step),
    };
  });
}

export function applyStaccatoToNotes(notes: MidiNoteEvent[]): MidiNoteEvent[] {
  return notes.map((n) => ({
    ...n,
    length: Math.max(1, Math.floor(n.length * 0.5)),
  }));
}

export function quantizeTrackNotes(
  notes: MidiNoteEvent[],
  snapSteps: number,
  stepCount: number,
): MidiNoteEvent[] {
  const safeSnap = Math.max(1, Math.round(snapSteps));
  return notes.map((n) => {
    const snapped = Math.round(n.step / safeSnap) * safeSnap;
    const step = Math.max(0, Math.min(stepCount - 1, snapped));
    return {
      ...n,
      step,
      length: Math.max(1, Math.min(n.length, stepCount - step)),
    };
  });
}

function makeNote(pitch: number, step: number, length = 1, velocity = 100): MidiNoteEvent {
  return { id: createMidiId('n'), pitch, step, length, velocity };
}

export function createDefaultMidiPresets(): MidiProject[] {
  const now = new Date().toISOString();

  return [
    {
      id: 'preset-enciclopedia',
      name: 'Melodia Enciclopédia',
      bpm: 118,
      swing: 8,
      stepCount: 16,
      masterVolume: 0.9,
      reverbMix: 0.22,
      scaleRoot: 0,
      scaleKind: 'major',
      updatedAt: now,
      tracks: [
        {
          id: 't-melody',
          name: 'Melodia',
          instrument: 'piano',
          channel: 0,
          program: 0,
          volume: 0.85,
          pan: -0.1,
          muted: false,
          solo: false,
          color: '#2563eb',
          notes: [
            makeNote(60, 0, 2, 106),
            makeNote(64, 2, 2, 100),
            makeNote(67, 4, 2, 108),
            makeNote(72, 6, 2, 112),
            makeNote(71, 8, 2, 104),
            makeNote(67, 10, 2, 98),
            makeNote(69, 12, 2, 105),
            makeNote(64, 14, 2, 96),
          ],
        },
        {
          id: 't-chords',
          name: 'Acordes',
          instrument: 'strings',
          channel: 1,
          program: 48,
          volume: 0.52,
          pan: 0.15,
          muted: false,
          solo: false,
          color: '#7c3aed',
          notes: [
            makeNote(55, 0, 4, 72),
            makeNote(60, 0, 4, 74),
            makeNote(52, 4, 4, 70),
            makeNote(59, 4, 4, 72),
            makeNote(57, 8, 4, 72),
            makeNote(60, 8, 4, 74),
            makeNote(53, 12, 4, 74),
            makeNote(57, 12, 4, 72),
          ],
        },
        {
          id: 't-bass',
          name: 'Baixo',
          instrument: 'bass',
          channel: 2,
          program: 38,
          volume: 0.78,
          pan: 0,
          muted: false,
          solo: false,
          color: '#059669',
          notes: [
            makeNote(48, 0, 2, 110),
            makeNote(48, 3, 1, 88),
            makeNote(43, 4, 2, 108),
            makeNote(43, 7, 1, 84),
            makeNote(45, 8, 2, 108),
            makeNote(45, 11, 1, 86),
            makeNote(41, 12, 2, 110),
            makeNote(43, 14, 2, 96),
          ],
        },
        {
          id: 't-drums',
          name: 'Bateria',
          instrument: 'drums',
          channel: 9,
          program: 0,
          volume: 0.82,
          pan: 0,
          muted: false,
          solo: false,
          color: '#ea580c',
          notes: [
            makeNote(36, 0, 1, 116),
            makeNote(36, 4, 1, 112),
            makeNote(36, 8, 1, 118),
            makeNote(36, 12, 1, 112),
            makeNote(38, 4, 1, 104),
            makeNote(38, 12, 1, 108),
            makeNote(42, 0, 1, 78),
            makeNote(42, 2, 1, 84),
            makeNote(42, 4, 1, 74),
            makeNote(42, 6, 1, 84),
            makeNote(42, 8, 1, 78),
            makeNote(42, 10, 1, 84),
            makeNote(42, 12, 1, 74),
            makeNote(46, 14, 2, 88),
          ],
        },
      ],
    },
    {
      id: 'preset-synthwave',
      name: 'Synthwave Clássico',
      bpm: 108,
      swing: 0,
      stepCount: 32,
      masterVolume: 0.88,
      reverbMix: 0.28,
      scaleRoot: 9,
      scaleKind: 'minor',
      updatedAt: now,
      tracks: [
        {
          id: 't-melody',
          name: 'Lead Synth',
          instrument: 'synth',
          channel: 0,
          program: 81,
          volume: 0.7,
          pan: -0.15,
          muted: false,
          solo: false,
          color: '#2563eb',
          notes: [
            makeNote(69, 0, 2, 104),
            makeNote(72, 2, 2, 108),
            makeNote(76, 4, 2, 112),
            makeNote(74, 6, 2, 104),
            makeNote(72, 8, 2, 106),
            makeNote(69, 10, 2, 100),
            makeNote(67, 12, 2, 98),
            makeNote(69, 14, 2, 106),
            makeNote(72, 16, 2, 110),
            makeNote(74, 18, 2, 108),
            makeNote(76, 20, 4, 116),
            makeNote(74, 24, 2, 106),
            makeNote(72, 26, 2, 102),
            makeNote(69, 28, 4, 108),
          ],
        },
        {
          id: 't-chords',
          name: 'Arpejo Retro',
          instrument: 'square',
          channel: 1,
          program: 80,
          volume: 0.38,
          pan: 0.25,
          muted: false,
          solo: false,
          color: '#7c3aed',
          notes: [
            makeNote(57, 0, 4, 68),
            makeNote(60, 0, 4, 68),
            makeNote(53, 4, 4, 68),
            makeNote(57, 4, 4, 68),
            makeNote(48, 8, 4, 68),
            makeNote(55, 8, 4, 68),
            makeNote(55, 12, 4, 68),
            makeNote(59, 12, 4, 68),
            makeNote(57, 16, 4, 70),
            makeNote(60, 16, 4, 70),
            makeNote(53, 20, 4, 70),
            makeNote(57, 20, 4, 70),
            makeNote(48, 24, 4, 70),
            makeNote(55, 24, 4, 70),
            makeNote(55, 28, 4, 70),
            makeNote(59, 28, 4, 70),
          ],
        },
        {
          id: 't-bass',
          name: 'Baixo Pulsante',
          instrument: 'bass',
          channel: 2,
          program: 38,
          volume: 0.85,
          pan: 0,
          muted: false,
          solo: false,
          color: '#059669',
          notes: Array.from({ length: 32 }, (_, step) => {
            const barStep = step % 16;
            const pitch = barStep < 4 ? 45 : barStep < 8 ? 41 : barStep < 12 ? 36 : 43;
            return makeNote(pitch, step, 1, step % 2 === 0 ? 112 : 88);
          }),
        },
        {
          id: 't-drums',
          name: 'Bateria 80s',
          instrument: 'drums',
          channel: 9,
          program: 0,
          volume: 0.86,
          pan: 0,
          muted: false,
          solo: false,
          color: '#ea580c',
          notes: [
            ...Array.from({ length: 8 }, (_, i) => makeNote(36, i * 4, 1, 120)),
            makeNote(38, 4, 1, 114),
            makeNote(39, 4, 1, 90),
            makeNote(38, 12, 1, 114),
            makeNote(39, 12, 1, 90),
            makeNote(38, 20, 1, 114),
            makeNote(39, 20, 1, 90),
            makeNote(38, 28, 1, 116),
            makeNote(39, 28, 1, 94),
            makeNote(49, 0, 2, 86),
            makeNote(49, 16, 2, 86),
            ...Array.from({ length: 8 }, (_, i) => makeNote(42, i * 4 + 2, 1, 86)),
            makeNote(46, 14, 2, 92),
            makeNote(46, 30, 2, 96),
          ],
        },
      ],
    },
    {
      id: 'preset-lofi',
      name: 'Lo-Fi Estudo',
      bpm: 84,
      swing: 22,
      stepCount: 16,
      masterVolume: 0.86,
      reverbMix: 0.34,
      scaleRoot: 2,
      scaleKind: 'dorian',
      updatedAt: now,
      tracks: [
        {
          id: 't-ep',
          name: 'Rhodes',
          instrument: 'electric-piano',
          channel: 0,
          program: 4,
          volume: 0.78,
          pan: -0.12,
          muted: false,
          solo: false,
          color: '#7c3aed',
          notes: [
            makeNote(50, 0, 4, 78),
            makeNote(57, 0, 4, 74),
            makeNote(60, 0, 4, 76),
            makeNote(64, 0, 4, 72),
            makeNote(55, 8, 4, 76),
            makeNote(59, 8, 4, 74),
            makeNote(62, 8, 4, 76),
            makeNote(65, 8, 4, 72),
          ],
        },
        {
          id: 't-guitar',
          name: 'Melodia Suave',
          instrument: 'guitar',
          channel: 1,
          program: 24,
          volume: 0.65,
          pan: 0.2,
          muted: false,
          solo: false,
          color: '#0284c7',
          notes: [
            makeNote(69, 2, 2, 92),
            makeNote(67, 5, 1, 82),
            makeNote(65, 6, 2, 88),
            makeNote(62, 10, 2, 94),
            makeNote(64, 13, 2, 84),
          ],
        },
        {
          id: 't-bass',
          name: 'Baixo Quente',
          instrument: 'bass',
          channel: 2,
          program: 38,
          volume: 0.72,
          pan: 0,
          muted: false,
          solo: false,
          color: '#059669',
          notes: [
            makeNote(38, 0, 4, 98),
            makeNote(38, 6, 2, 82),
            makeNote(43, 8, 4, 96),
            makeNote(41, 14, 2, 84),
          ],
        },
        {
          id: 't-drums',
          name: 'Beat Lo-Fi',
          instrument: 'drums',
          channel: 9,
          program: 0,
          volume: 0.76,
          pan: 0,
          muted: false,
          solo: false,
          color: '#ea580c',
          notes: [
            makeNote(36, 0, 1, 108),
            makeNote(36, 7, 1, 90),
            makeNote(36, 10, 1, 102),
            makeNote(38, 4, 1, 92),
            makeNote(38, 12, 1, 96),
            makeNote(42, 0, 1, 66),
            makeNote(42, 2, 1, 58),
            makeNote(42, 4, 1, 68),
            makeNote(42, 6, 1, 56),
            makeNote(42, 8, 1, 66),
            makeNote(42, 10, 1, 58),
            makeNote(42, 12, 1, 68),
            makeNote(42, 14, 1, 56),
          ],
        },
      ],
    },
    {
      id: 'preset-blank',
      name: 'Projeto em Branco',
      bpm: 120,
      swing: 0,
      stepCount: 16,
      masterVolume: 0.88,
      reverbMix: 0.18,
      scaleRoot: 0,
      scaleKind: 'chromatic',
      updatedAt: now,
      tracks: [
        {
          id: 't-melody',
          name: 'Melodia',
          instrument: 'piano',
          channel: 0,
          program: 0,
          volume: 0.85,
          pan: 0,
          muted: false,
          solo: false,
          color: '#2563eb',
          notes: [],
        },
        {
          id: 't-chords',
          name: 'Acordes',
          instrument: 'electric-piano',
          channel: 1,
          program: 4,
          volume: 0.65,
          pan: 0.1,
          muted: false,
          solo: false,
          color: '#7c3aed',
          notes: [],
        },
        {
          id: 't-bass',
          name: 'Baixo',
          instrument: 'bass',
          channel: 2,
          program: 38,
          volume: 0.8,
          pan: 0,
          muted: false,
          solo: false,
          color: '#059669',
          notes: [],
        },
        {
          id: 't-drums',
          name: 'Bateria',
          instrument: 'drums',
          channel: 9,
          program: 0,
          volume: 0.85,
          pan: 0,
          muted: false,
          solo: false,
          color: '#ea580c',
          notes: [],
        },
      ],
    },
  ];
}

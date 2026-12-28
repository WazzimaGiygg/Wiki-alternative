import { describe, expect, it } from 'vitest';
import {
  applyColorAdjustmentsToPixels,
  applyFilterToPixels,
  clampByte,
  computeFuzzySelectionBounds,
  computeHistogram,
  floodFillPixels,
  hexToRgba,
  isPixelInSelection,
  rgbaToHex,
} from '../src/utils/gimpImageProcessing';
import {
  MIDI_PPQ,
  applyLegatoToNotes,
  applyStaccatoToNotes,
  arpeggiateTrackNotes,
  buildChordNotes,
  buildMidiFileBytes,
  createDefaultMidiPresets,
  doubleTrackPattern,
  encodeVlq,
  generateScaleRiff,
  humanizeTrackNotes,
  isPitchInScale,
  midiToFrequency,
  noteNumberToName,
  parseMidiFileBytes,
  quantizeTrackNotes,
  reverseTrackNotes,
  transposeTrackNotes,
} from '../src/utils/midiExporter';
import {
  encodeMp3Bytes,
  encodeWavBytes,
  estimateMidiDurationSeconds,
  floatToInt16Pcm,
} from '../src/utils/midiAudioRenderer';

function makePixels(width: number, height: number, fill: [number, number, number, number]): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    data[i * 4] = fill[0];
    data[i * 4 + 1] = fill[1];
    data[i * 4 + 2] = fill[2];
    data[i * 4 + 3] = fill[3];
  }
  return data;
}

describe('GIMP image processing engine', () => {
  it('converts hex and RGBA colors accurately and clamps bytes', () => {
    expect(clampByte(-12)).toBe(0);
    expect(clampByte(300)).toBe(255);
    expect(clampByte(127.6)).toBe(128);
    expect(hexToRgba('#3366cc', 200)).toEqual([51, 102, 204, 200]);
    expect(hexToRgba('#f0a', 255)).toEqual([255, 0, 170, 255]);
    expect(rgbaToHex(51, 102, 204)).toBe('#3366cc');
  });

  it('evaluates rectangular and elliptical selections', () => {
    const rect = { kind: 'rect' as const, x: 2, y: 2, width: 4, height: 4 };
    expect(isPixelInSelection(2, 2, rect)).toBe(true);
    expect(isPixelInSelection(5, 5, rect)).toBe(true);
    expect(isPixelInSelection(1, 2, rect)).toBe(false);
    expect(isPixelInSelection(6, 5, rect)).toBe(false);

    const ellipse = { kind: 'ellipse' as const, x: 0, y: 0, width: 10, height: 10 };
    expect(isPixelInSelection(5, 5, ellipse)).toBe(true);
    expect(isPixelInSelection(0, 0, ellipse)).toBe(false);
  });

  it('applies invert, desaturate, threshold, blur, and pixelate filters', () => {
    const inv = makePixels(2, 2, [10, 20, 30, 255]);
    applyFilterToPixels(inv, 2, 2, 'invert');
    expect([inv[0], inv[1], inv[2], inv[3]]).toEqual([245, 235, 225, 255]);

    const desat = makePixels(2, 2, [200, 50, 50, 255]);
    applyFilterToPixels(desat, 2, 2, 'desaturate');
    expect(desat[0]).toBe(desat[1]);
    expect(desat[1]).toBe(desat[2]);

    const thr = makePixels(2, 1, [20, 20, 20, 255]);
    thr[4] = 230;
    thr[5] = 230;
    thr[6] = 230;
    applyFilterToPixels(thr, 2, 1, 'threshold', 128);
    expect([thr[0], thr[1], thr[2]]).toEqual([0, 0, 0]);
    expect([thr[4], thr[5], thr[6]]).toEqual([255, 255, 255]);

    const blur = makePixels(3, 3, [0, 0, 0, 255]);
    blur[(1 * 3 + 1) * 4] = 255;
    applyFilterToPixels(blur, 3, 3, 'blur');
    expect(blur[(1 * 3 + 1) * 4]).toBeGreaterThan(0);
    expect(blur[(1 * 3 + 1) * 4]).toBeLessThan(255);

    const pix = makePixels(4, 4, [0, 0, 0, 255]);
    pix[0] = 200;
    applyFilterToPixels(pix, 4, 4, 'pixelate', 2);
    expect(pix[0]).toBe(pix[4]);
    expect(pix[0]).toBe(pix[16]);
  });

  it('applies color adjustments only inside the active selection', () => {
    const data = makePixels(4, 1, [100, 100, 100, 255]);
    applyColorAdjustmentsToPixels(
      data,
      4,
      1,
      { brightness: 20, contrast: 0, saturation: 0, hue: 0, exposure: 0 },
      { kind: 'rect', x: 0, y: 0, width: 2, height: 1 },
    );
    expect(data[0]).toBeGreaterThan(100);
    expect(data[4]).toBeGreaterThan(100);
    expect(data[8]).toBe(100);
    expect(data[12]).toBe(100);
  });

  it('performs flood fill, fuzzy selection bounds, and histogram computation', () => {
    const data = makePixels(4, 4, [255, 0, 0, 255]);
    // Put a blue barrier column at x = 2
    for (let y = 0; y < 4; y++) {
      const idx = (y * 4 + 2) * 4;
      data[idx] = 0;
      data[idx + 1] = 0;
      data[idx + 2] = 255;
    }

    const bounds = computeFuzzySelectionBounds(data, 4, 4, 0, 0, 10);
    expect(bounds).toEqual({ kind: 'rect', x: 0, y: 0, width: 2, height: 4 });

    const filled = floodFillPixels(data, 4, 4, 0, 0, [0, 255, 0, 255], 10);
    expect(filled).toBe(8);
    expect([data[0], data[1], data[2]]).toEqual([0, 255, 0]);
    expect([data[12], data[13], data[14]]).toEqual([255, 0, 0]);

    const hist = computeHistogram(data);
    expect(hist.red.length).toBe(64);
    expect(hist.green[63]).toBe(4);
    expect(hist.maxCount).toBe(4);
  });
});

describe('MIDI exporter and note utilities', () => {
  it('encodes Standard MIDI Variable-Length Quantities correctly', () => {
    expect(encodeVlq(0x00)).toEqual([0x00]);
    expect(encodeVlq(0x7f)).toEqual([0x7f]);
    expect(encodeVlq(0x80)).toEqual([0x81, 0x00]);
    expect(encodeVlq(0x3fff)).toEqual([0xff, 0x7f]);
    expect(encodeVlq(0x100000)).toEqual([0xc0, 0x80, 0x00]);
  });

  it('converts MIDI note numbers to names and frequencies', () => {
    expect(noteNumberToName(60)).toBe('C4');
    expect(noteNumberToName(69)).toBe('A4');
    expect(noteNumberToName(73)).toBe('C#5');
    expect(midiToFrequency(69)).toBeCloseTo(440, 4);
    expect(midiToFrequency(57)).toBeCloseTo(220, 4);
  });

  it('builds a valid Standard MIDI File (SMF Format 1) binary buffer', () => {
    const presets = createDefaultMidiPresets();
    expect(presets.length).toBeGreaterThanOrEqual(3);

    const project = presets[0];
    const bytes = buildMidiFileBytes(project);

    // MThd header magic
    const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    expect(magic).toBe('MThd');

    // Header length = 6
    expect((bytes[4] << 24) | (bytes[5] << 16) | (bytes[6] << 8) | bytes[7]).toBe(6);

    // Format 1
    expect((bytes[8] << 8) | bytes[9]).toBe(1);

    // Track count = 1 conductor + active tracks
    const numTracks = (bytes[10] << 8) | bytes[11];
    expect(numTracks).toBe(1 + project.tracks.length);

    // PPQ division
    expect((bytes[12] << 8) | bytes[13]).toBe(MIDI_PPQ);

    // Verify MTrk chunk count and End-of-Track (FF 2F 00) count
    let mtrkCount = 0;
    let eotCount = 0;
    let hasTempoMeta = false;
    let hasNoteOn = false;

    for (let i = 0; i <= bytes.length - 3; i++) {
      if (
        i <= bytes.length - 4 &&
        bytes[i] === 0x4d &&
        bytes[i + 1] === 0x54 &&
        bytes[i + 2] === 0x72 &&
        bytes[i + 3] === 0x6b
      ) {
        mtrkCount++;
      }
      if (bytes[i] === 0xff && bytes[i + 1] === 0x2f && bytes[i + 2] === 0x00) {
        eotCount++;
      }
      if (bytes[i] === 0xff && bytes[i + 1] === 0x51 && bytes[i + 2] === 0x03) {
        hasTempoMeta = true;
      }
      if ((bytes[i] & 0xf0) === 0x90) {
        hasNoteOn = true;
      }
    }

    expect(mtrkCount).toBe(numTracks);
    expect(eotCount).toBe(numTracks);
    expect(hasTempoMeta).toBe(true);
    expect(hasNoteOn).toBe(true);
  });

  it('round-trips MIDI export and import accurately', () => {
    const project = createDefaultMidiPresets()[0];
    const bytes = buildMidiFileBytes(project);
    const parsed = parseMidiFileBytes(bytes, 'Roundtrip.mid');

    expect(parsed.name).toBe('Roundtrip');
    expect(parsed.bpm).toBe(project.bpm);
    expect(parsed.tracks.length).toBe(project.tracks.length);
    const originalNotes = project.tracks.reduce((a, t) => a + t.notes.length, 0);
    const parsedNotes = parsed.tracks.reduce((a, t) => a + t.notes.length, 0);
    expect(parsedNotes).toBe(originalNotes);
  });

  it('evaluates musical scales, transposition, humanization, and duration estimation', () => {
    expect(isPitchInScale(60, 0, 'major')).toBe(true); // C
    expect(isPitchInScale(61, 0, 'major')).toBe(false); // C#
    expect(isPitchInScale(64, 0, 'major')).toBe(true); // E

    const sample = [{ id: '1', pitch: 60, step: 0, length: 1, velocity: 90 }];
    expect(transposeTrackNotes(sample, 12)[0].pitch).toBe(72);
    expect(transposeTrackNotes(sample, -100, 48, 72)[0].pitch).toBe(48);

    const humanized = humanizeTrackNotes(sample, 12);
    expect(humanized[0].velocity).toBeGreaterThanOrEqual(30);
    expect(humanized[0].velocity).toBeLessThanOrEqual(127);

    const dur = estimateMidiDurationSeconds(
      { ...createDefaultMidiPresets()[0], bpm: 120, stepCount: 16 },
      2,
    );
    expect(dur).toBeCloseTo(4, 3); // 16 16th-notes at 120 BPM = 2s per loop => 4s
  });

  it('encodes PCM16, WAV headers, and real MP3 frames', async () => {
    const sampleRate = 44100;
    const frameCount = 4410; // 0.1s stereo sine wave
    const left = new Float32Array(frameCount);
    const right = new Float32Array(frameCount);
    for (let i = 0; i < frameCount; i++) {
      const sample = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.5;
      left[i] = sample;
      right[i] = sample;
    }

    const pcm = floatToInt16Pcm(new Float32Array([-1.5, 0, 1.5]));
    expect(pcm[0]).toBe(-32768);
    expect(pcm[1]).toBe(0);
    expect(pcm[2]).toBe(32767);

    const wav = encodeWavBytes(left, right, sampleRate);
    expect(String.fromCharCode(wav[0], wav[1], wav[2], wav[3])).toBe('RIFF');
    expect(String.fromCharCode(wav[8], wav[9], wav[10], wav[11])).toBe('WAVE');
    expect(wav.byteLength).toBe(44 + frameCount * 4);

    const mp3 = await encodeMp3Bytes(left, right, sampleRate, 128);
    expect(mp3.byteLength).toBeGreaterThan(200);
    // Standard MPEG audio frame sync starts with 0xFF and top 3 bits of byte 1 set (0xE0)
    expect(mp3[0]).toBe(0xff);
    expect(mp3[1] & 0xe0).toBe(0xe0);
  });

  it('stamps chords, doubles/reverses patterns, generates scale riffs, and supports 128+ step MIDI round-trip', () => {
    const chord = buildChordNotes(60, 0, 4, 100, 'maj7');
    expect(chord.map((n) => n.pitch)).toEqual([60, 64, 67, 71]);

    const doubled = doubleTrackPattern(chord, 16, 32);
    expect(doubled.length).toBe(8);
    expect(doubled[4].step).toBe(16);

    const reversed = reverseTrackNotes([{ id: 'r1', pitch: 60, step: 0, length: 2, velocity: 90 }], 16);
    expect(reversed[0].step).toBe(14);

    const riff = generateScaleRiff(32, 0, 'major', 48, 72, 0.7);
    expect(riff.length).toBeGreaterThan(0);
    for (const n of riff) {
      expect(isPitchInScale(n.pitch, 0, 'major')).toBe(true);
    }

    const base = createDefaultMidiPresets()[0];
    const longProject = {
      ...base,
      stepCount: 128 as const,
      tracks: base.tracks.map((t, idx) =>
        idx === 0
          ? {
              ...t,
              notes: [
                ...t.notes,
                { id: 'far-note', pitch: 67, step: 112, length: 4, velocity: 105 },
              ],
            }
          : t,
      ),
    };
    const encoded = buildMidiFileBytes(longProject);
    const decoded = parseMidiFileBytes(encoded, 'LongSong.mid');
    expect(decoded.stepCount).toBe(128);
    expect(decoded.tracks.some((tr) => tr.notes.some((n) => n.step === 112))).toBe(true);
  });

  it('supports arpeggiation, legato, staccato, quantization, and 1024-step songs', () => {
    const chord = buildChordNotes(60, 0, 4, 100, 'major');
    const arpUp = arpeggiateTrackNotes(chord, 1, 'up', 32);
    expect(arpUp.map((n) => n.pitch)).toEqual([60, 64, 67, 60]);
    expect(arpUp.map((n) => n.step)).toEqual([0, 1, 2, 3]);

    const legato = applyLegatoToNotes(
      [
        { id: 'a', pitch: 60, step: 0, length: 1, velocity: 100 },
        { id: 'b', pitch: 64, step: 4, length: 1, velocity: 100 },
      ],
      16,
    );
    expect(legato[0].length).toBe(4);
    expect(legato[1].length).toBe(12);

    const staccato = applyStaccatoToNotes([{ id: 's', pitch: 60, step: 0, length: 4, velocity: 100 }]);
    expect(staccato[0].length).toBe(2);

    const quantized = quantizeTrackNotes(
      [{ id: 'q', pitch: 60, step: 3, length: 2, velocity: 100 }],
      4,
      16,
    );
    expect(quantized[0].step).toBe(4);

    const base = createDefaultMidiPresets()[0];
    const hugeProject = {
      ...base,
      stepCount: 1024 as const,
      tracks: base.tracks.map((t, i) =>
        i === 0
          ? {
              ...t,
              notes: [{ id: 'far-1024', pitch: 72, step: 960, length: 8, velocity: 110 }],
            }
          : t,
      ),
    };
    const decoded = parseMidiFileBytes(buildMidiFileBytes(hugeProject), 'Symphony.mid');
    expect(decoded.stepCount).toBe(1024);
    expect(decoded.tracks.some((tr) => tr.notes.some((n) => n.step === 960))).toBe(true);
  });
});

import { Mp3Encoder } from '@breezystack/lamejs';
import {
  MidiInstrumentKind,
  MidiProject,
  midiToFrequency,
  sanitizeMidiSlug,
} from './midiExporter';

export type Mp3BitrateKbps = 128 | 192 | 320;

export interface MidiAudioRenderOptions {
  loops?: number; // 1, 2, 4...
  sampleRate?: number; // default 44100
  fadeOut?: boolean;
  reverbTailSeconds?: number;
}

export interface MidiMp3ExportOptions extends MidiAudioRenderOptions {
  bitrate?: Mp3BitrateKbps;
  onProgress?: (percent: number, stage: 'render' | 'encode') => void;
}

export function estimateMidiDurationSeconds(project: MidiProject, loops = 1): number {
  const safeBpm = Math.max(40, Math.min(240, project.bpm || 120));
  const stepSec = 60 / safeBpm / 4;
  return project.stepCount * stepSec * Math.max(1, loops);
}

/**
 * Creates a reusable white-noise buffer for snare, clap, hi-hats, and cymbals.
 */
export function createNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.8));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Deterministic PRNG so offline renders & tests stay crisp and consistent
  let seed = 0x1a2b3c4d;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  return buffer;
}

/**
 * Creates a soft stereo room reverb impulse response for the ConvolverNode.
 */
export function createReverbImpulse(ctx: BaseAudioContext, durationSec = 1.6, decay = 2.6): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  let seed = 0x51f15e;
  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      const env = Math.pow(1 - i / length, decay);
      channelData[i] = white * env * 0.45;
    }
  }
  return impulse;
}

function createStereoPannerIfSupported(ctx: BaseAudioContext, pan: number): AudioNode | null {
  const clamped = Math.max(-1, Math.min(1, pan));
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.value = clamped;
    return panner;
  }
  return null;
}

/**
 * Schedules a single synthesized note or drum hit on either a live AudioContext
 * or an OfflineAudioContext so live preview and MP3/WAV export sound identical.
 */
export function scheduleMidiVoice(
  ctx: BaseAudioContext,
  destination: AudioNode,
  noiseBuffer: AudioBuffer,
  instrument: MidiInstrumentKind,
  pitch: number,
  startTime: number,
  durationSec: number,
  velocity: number,
  volume: number,
  pan = 0,
): void {
  const amp = Math.max(0.01, Math.min(1, (velocity / 127) * volume));
  const panner = createStereoPannerIfSupported(ctx, pan);
  const voiceTarget = panner ?? destination;
  if (panner) {
    panner.connect(destination);
  }

  if (instrument === 'drums') {
    const gain = ctx.createGain();
    gain.connect(voiceTarget);

    if (pitch === 36) {
      // Kick drum
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, startTime);
      osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);
      gain.gain.setValueAtTime(amp * 0.92, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);
      osc.connect(gain);
      osc.start(startTime);
      osc.stop(startTime + 0.24);
      return;
    }

    if (pitch === 45 || pitch === 48) {
      // Mid / High Tom drum
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const startFreq = pitch === 48 ? 245 : 185;
      const endFreq = pitch === 48 ? 120 : 86;
      osc.frequency.setValueAtTime(startFreq, startTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + 0.18);
      gain.gain.setValueAtTime(amp * 0.72, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.24);
      osc.connect(gain);
      osc.start(startTime);
      osc.stop(startTime + 0.26);
      return;
    }

    if (pitch === 56) {
      // Cowbell (dual detuned square oscillators)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const bp = ctx.createBiquadFilter();
      osc1.type = 'square';
      osc2.type = 'square';
      osc1.frequency.setValueAtTime(540, startTime);
      osc2.frequency.setValueAtTime(800, startTime);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(720, startTime);
      bp.Q.setValueAtTime(2.5, startTime);
      gain.gain.setValueAtTime(amp * 0.42, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.14);
      osc1.connect(bp);
      osc2.connect(bp);
      bp.connect(gain);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + 0.16);
      osc2.stop(startTime + 0.16);
      return;
    }

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();

    if (pitch === 38 || pitch === 39) {
      // Snare / Clap
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(pitch === 39 ? 1650 : 1950, startTime);
      filter.Q.setValueAtTime(1.1, startTime);
      const decay = pitch === 39 ? 0.17 : 0.14;
      gain.gain.setValueAtTime(amp * 0.56, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + decay);
      src.connect(filter);
      filter.connect(gain);
      src.start(startTime);
      src.stop(startTime + decay + 0.03);

      // Subtle body tone for snare
      if (pitch === 38) {
        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(190, startTime);
        body.frequency.exponentialRampToValueAtTime(110, startTime + 0.07);
        bodyGain.gain.setValueAtTime(amp * 0.35, startTime);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.09);
        body.connect(bodyGain);
        bodyGain.connect(voiceTarget);
        body.start(startTime);
        body.stop(startTime + 0.1);
      }
      return;
    }

    if (pitch === 49 || pitch === 51) {
      // Crash / Ride cymbal
      const decay = pitch === 49 ? 0.65 : 0.32;
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(pitch === 49 ? 4800 : 7200, startTime);
      gain.gain.setValueAtTime(amp * (pitch === 49 ? 0.32 : 0.24), startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + decay);
      src.connect(filter);
      filter.connect(gain);
      src.start(startTime);
      src.stop(startTime + decay + 0.03);
      return;
    }

    // Closed / Open Hi-Hat
    const decay = pitch === 46 ? 0.26 : 0.055;
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6800, startTime);
    gain.gain.setValueAtTime(amp * 0.34, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + decay);
    src.connect(filter);
    filter.connect(gain);
    src.start(startTime);
    src.stop(startTime + decay + 0.02);
    return;
  }

  const freq = midiToFrequency(pitch);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  const gain = ctx.createGain();
  filter.connect(gain);
  gain.connect(voiceTarget);

  const safeDur = Math.max(0.08, durationSec);

  if (instrument === 'piano') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const subGain = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    subGain.gain.setValueAtTime(0.22, startTime);
    filter.frequency.setValueAtTime(3200, startTime);
    filter.frequency.exponentialRampToValueAtTime(1200, startTime + Math.max(0.25, safeDur));
    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(amp * 0.36, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.max(0.22, safeDur * 1.45));
    osc1.connect(filter);
    osc2.connect(subGain);
    subGain.connect(filter);
    osc1.start(startTime);
    osc2.start(startTime);
    const stopAt = startTime + Math.max(0.24, safeDur * 1.5);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    return;
  }

  if (instrument === 'electric-piano') {
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    carrier.type = 'sine';
    mod.type = 'sine';
    carrier.frequency.setValueAtTime(freq, startTime);
    mod.frequency.setValueAtTime(freq * 2, startTime);
    modGain.gain.setValueAtTime(freq * 0.7, startTime);
    modGain.gain.exponentialRampToValueAtTime(freq * 0.05, startTime + Math.max(0.2, safeDur));
    filter.frequency.setValueAtTime(2600, startTime);
    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(amp * 0.34, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.max(0.32, safeDur * 1.6));
    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(filter);
    carrier.start(startTime);
    mod.start(startTime);
    const stopAt = startTime + Math.max(0.34, safeDur * 1.65);
    carrier.stop(stopAt);
    mod.stop(stopAt);
    return;
  }

  if (instrument === 'strings') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq * 0.996, startTime);
    osc2.frequency.setValueAtTime(freq * 1.004, startTime);
    filter.frequency.setValueAtTime(1400, startTime);
    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(amp * 0.14, startTime + Math.min(0.18, safeDur * 0.4));
    gain.gain.setValueAtTime(amp * 0.12, startTime + safeDur);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + safeDur + 0.35);
    osc1.connect(filter);
    osc2.connect(filter);
    osc1.start(startTime);
    osc2.start(startTime);
    const stopAt = startTime + safeDur + 0.38;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    return;
  }

  if (instrument === 'guitar') {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    filter.frequency.setValueAtTime(3400, startTime);
    filter.frequency.exponentialRampToValueAtTime(650, startTime + Math.max(0.15, safeDur));
    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(amp * 0.36, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.max(0.24, safeDur * 1.4));
    osc.connect(filter);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.26, safeDur * 1.45));
    return;
  }

  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(freq, startTime);

  if (instrument === 'organ') {
    osc.type = 'sine';
    filter.frequency.setValueAtTime(2200, startTime);
    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(amp * 0.28, startTime + 0.02);
    gain.gain.setValueAtTime(amp * 0.25, startTime + Math.max(0.05, safeDur - 0.02));
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + safeDur + 0.06);
  } else if (instrument === 'synth') {
    osc.type = 'sawtooth';
    filter.frequency.setValueAtTime(2800, startTime);
    filter.frequency.exponentialRampToValueAtTime(700, startTime + Math.max(0.12, safeDur));
    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(amp * 0.2, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + safeDur + 0.08);
  } else if (instrument === 'square') {
    osc.type = 'square';
    filter.frequency.setValueAtTime(1800, startTime);
    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(amp * 0.15, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + safeDur + 0.04);
  } else {
    // bass
    osc.type = 'sawtooth';
    filter.frequency.setValueAtTime(640, startTime);
    filter.frequency.exponentialRampToValueAtTime(175, startTime + Math.max(0.1, safeDur));
    gain.gain.setValueAtTime(0.0008, startTime);
    gain.gain.linearRampToValueAtTime(amp * 0.34, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.max(0.14, safeDur));
  }

  osc.connect(filter);
  osc.start(startTime);
  osc.stop(startTime + Math.max(0.2, safeDur + 0.4));
}

/**
 * Converts a normalized floating-point audio channel (-1..+1) into 16-bit signed PCM.
 */
export function floatToInt16Pcm(input: Float32Array): Int16Array {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
  }
  return output;
}

/**
 * Encodes stereo or mono floating-point audio channels into a standard RIFF WAVE (16-bit PCM) buffer.
 */
export function encodeWavBytes(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
): Uint8Array {
  const numChannels = 2;
  const frameCount = Math.min(left.length, right.length);
  const dataSize = frameCount * numChannels * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < frameCount; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    view.setInt16(offset + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    offset += 4;
  }

  return new Uint8Array(buffer);
}

/**
 * Encodes stereo floating-point audio into real MP3 bytes using @breezystack/lamejs.
 */
export async function encodeMp3Bytes(
  leftFloat: Float32Array,
  rightFloat: Float32Array,
  sampleRate = 44100,
  bitrate: Mp3BitrateKbps = 192,
  onProgress?: (percent: number) => void,
): Promise<Uint8Array> {
  const left = floatToInt16Pcm(leftFloat);
  const right = floatToInt16Pcm(rightFloat);
  const encoder = new Mp3Encoder(2, sampleRate, bitrate);
  const chunkSize = 1152;
  const total = Math.min(left.length, right.length);
  const mp3Parts: Uint8Array[] = [];
  let totalBytes = 0;

  let processedSinceYield = 0;
  for (let i = 0; i < total; i += chunkSize) {
    const end = Math.min(total, i + chunkSize);
    const lChunk = left.subarray(i, end);
    const rChunk = right.subarray(i, end);
    const encoded = encoder.encodeBuffer(lChunk, rChunk);
    if (encoded.length > 0) {
      const copy = new Uint8Array(encoded.length);
      copy.set(encoded);
      mp3Parts.push(copy);
      totalBytes += copy.length;
    }

    processedSinceYield += chunkSize;
    if (processedSinceYield >= chunkSize * 24) {
      processedSinceYield = 0;
      onProgress?.(Math.min(98, Math.round((end / total) * 100)));
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  const flushed = encoder.flush();
  if (flushed.length > 0) {
    const copy = new Uint8Array(flushed.length);
    copy.set(flushed);
    mp3Parts.push(copy);
    totalBytes += copy.length;
  }

  const merged = new Uint8Array(totalBytes);
  let pos = 0;
  for (const part of mp3Parts) {
    merged.set(part, pos);
    pos += part.length;
  }
  onProgress?.(100);
  return merged;
}

/**
 * Renders the full MIDI project offline into a stereo AudioBuffer with reverb & limiter.
 */
export async function renderMidiProjectToAudioBuffer(
  project: MidiProject,
  options: MidiAudioRenderOptions = {},
): Promise<AudioBuffer> {
  const sampleRate = options.sampleRate ?? 44100;
  const loops = Math.max(1, Math.min(8, options.loops ?? 2));
  const tailSec = options.reverbTailSeconds ?? 1.25;
  const bodyDuration = estimateMidiDurationSeconds(project, loops);
  const totalDuration = bodyDuration + tailSec;
  const totalFrames = Math.ceil(totalDuration * sampleRate);

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  if (!OfflineCtx) {
    throw new Error('Seu navegador não suporta renderização offline de áudio (OfflineAudioContext).');
  }

  const offlineCtx = new OfflineCtx(2, totalFrames, sampleRate);
  const noiseBuffer = createNoiseBuffer(offlineCtx);

  // Master bus: dry + reverb -> dynamics compressor -> master gain -> destination
  const masterGain = offlineCtx.createGain();
  const baseMaster = Math.max(0.05, Math.min(1, project.masterVolume ?? 0.9));
  masterGain.gain.setValueAtTime(baseMaster, 0);

  if (options.fadeOut !== false && tailSec > 0.2) {
    masterGain.gain.setValueAtTime(baseMaster, Math.max(0, bodyDuration));
    masterGain.gain.exponentialRampToValueAtTime(0.001, totalDuration);
  }

  const compressor = offlineCtx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, 0);
  compressor.knee.setValueAtTime(18, 0);
  compressor.ratio.setValueAtTime(4, 0);
  compressor.attack.setValueAtTime(0.005, 0);
  compressor.release.setValueAtTime(0.18, 0);

  compressor.connect(masterGain);
  masterGain.connect(offlineCtx.destination);

  const dryBus = offlineCtx.createGain();
  dryBus.gain.setValueAtTime(1, 0);
  dryBus.connect(compressor);

  const reverbMix = Math.max(0, Math.min(0.8, project.reverbMix ?? 0.2));
  if (reverbMix > 0.01) {
    const convolver = offlineCtx.createConvolver();
    convolver.buffer = createReverbImpulse(offlineCtx, 1.5, 2.5);
    const wetGain = offlineCtx.createGain();
    wetGain.gain.setValueAtTime(reverbMix * 0.55, 0);
    dryBus.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(compressor);
  }

  const safeBpm = Math.max(40, Math.min(240, project.bpm || 120));
  const stepSec = 60 / safeBpm / 4;
  const swingRatio = Math.max(0, Math.min(0.4, (project.swing || 0) / 100));
  const anySolo = project.tracks.some((t) => t.solo);

  for (let loopIdx = 0; loopIdx < loops; loopIdx++) {
    const loopStart = loopIdx * project.stepCount * stepSec;
    for (const track of project.tracks) {
      const audible = anySolo ? track.solo : !track.muted;
      if (!audible) continue;

      for (const note of track.notes) {
        if (note.step < 0 || note.step >= project.stepCount) continue;
        const offbeatOffset = note.step % 2 === 1 ? stepSec * swingRatio * 0.5 : 0;
        const startTime = loopStart + note.step * stepSec + offbeatOffset;
        const noteDur = Math.max(1, note.length) * stepSec;
        scheduleMidiVoice(
          offlineCtx,
          dryBus,
          noiseBuffer,
          track.instrument,
          note.pitch,
          startTime,
          noteDur,
          note.velocity,
          track.volume,
          track.pan ?? 0,
        );
      }
    }
  }

  return offlineCtx.startRendering();
}

function triggerDownload(bytes: Uint8Array, filename: string, mimeType: string): void {
  const buffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
  const blob = new Blob([buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportMidiProjectToMp3(
  project: MidiProject,
  options: MidiMp3ExportOptions = {},
): Promise<{ filename: string; bytes: number; durationSeconds: number }> {
  const sampleRate = options.sampleRate ?? 44100;
  const bitrate = options.bitrate ?? 192;
  const loops = options.loops ?? 2;

  options.onProgress?.(5, 'render');
  const rendered = await renderMidiProjectToAudioBuffer(project, {
    ...options,
    sampleRate,
    loops,
  });

  options.onProgress?.(30, 'encode');
  const left = rendered.getChannelData(0);
  const right = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : left;
  const mp3Bytes = await encodeMp3Bytes(left, right, rendered.sampleRate, bitrate, (pct) => {
    options.onProgress?.(30 + Math.round(pct * 0.7), 'encode');
  });

  const filename = `${sanitizeMidiSlug(project.name)}.mp3`;
  triggerDownload(mp3Bytes, filename, 'audio/mpeg');

  return {
    filename,
    bytes: mp3Bytes.byteLength,
    durationSeconds: rendered.duration,
  };
}

export async function exportMidiProjectToWav(
  project: MidiProject,
  options: MidiAudioRenderOptions = {},
): Promise<{ filename: string; bytes: number; durationSeconds: number }> {
  const sampleRate = options.sampleRate ?? 44100;
  const rendered = await renderMidiProjectToAudioBuffer(project, { ...options, sampleRate });
  const left = rendered.getChannelData(0);
  const right = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : left;
  const wavBytes = encodeWavBytes(left, right, rendered.sampleRate);

  const filename = `${sanitizeMidiSlug(project.name)}.wav`;
  triggerDownload(wavBytes, filename, 'audio/wav');

  return {
    filename,
    bytes: wavBytes.byteLength,
    durationSeconds: rendered.duration,
  };
}

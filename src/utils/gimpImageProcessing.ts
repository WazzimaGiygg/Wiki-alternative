import { GimpColorAdjustments, GimpHistogramData, GimpSelectionRect } from '../types/gimp';

export function clampByte(value: number): number {
  if (value < 0) return 0;
  if (value > 255) return 255;
  return Math.round(value);
}

export function hexToRgba(hex: string, alpha = 255): [number, number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  const normalized =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);
  const num = parseInt(normalized, 16);
  if (Number.isNaN(num)) return [0, 0, 0, alpha];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, alpha];
}

export function rgbaToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function isPixelInSelection(
  x: number,
  y: number,
  selection: GimpSelectionRect | null
): boolean {
  if (!selection || selection.width <= 0 || selection.height <= 0) return true;
  if (x < selection.x || y < selection.y) return false;
  if (x >= selection.x + selection.width || y >= selection.y + selection.height) return false;
  if (selection.kind === 'ellipse') {
    const rx = selection.width / 2;
    const ry = selection.height / 2;
    const cx = selection.x + rx;
    const cy = selection.y + ry;
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    return dx * dx + dy * dy <= 1;
  }
  return true;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
}

function hueToRgb(p: number, q: number, t: number): number {
  let tn = t;
  if (tn < 0) tn += 1;
  if (tn > 1) tn -= 1;
  if (tn < 1 / 6) return p + (q - p) * 6 * tn;
  if (tn < 1 / 2) return q;
  if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
  return p;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = clampByte(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    clampByte(hueToRgb(p, q, hn + 1 / 3) * 255),
    clampByte(hueToRgb(p, q, hn) * 255),
    clampByte(hueToRgb(p, q, hn - 1 / 3) * 255),
  ];
}

export function applyColorAdjustmentsToPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  adj: GimpColorAdjustments,
  selection: GimpSelectionRect | null = null
): void {
  const brightShift = adj.brightness * 2.55;
  const exposureFactor = Math.pow(2, adj.exposure / 50);
  const contrastVal = adj.contrast * 2.55;
  const contrastFactor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal));
  const satScale = 1 + adj.saturation / 100;
  const adjustHsl = adj.hue !== 0 || adj.saturation !== 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isPixelInSelection(x, y, selection)) continue;
      const idx = (y * width + x) * 4;
      if (data[idx + 3] === 0) continue;

      let r = data[idx] * exposureFactor + brightShift;
      let g = data[idx + 1] * exposureFactor + brightShift;
      let b = data[idx + 2] * exposureFactor + brightShift;

      r = contrastFactor * (r - 128) + 128;
      g = contrastFactor * (g - 128) + 128;
      b = contrastFactor * (b - 128) + 128;

      if (adjustHsl) {
        const [h, s, l] = rgbToHsl(clampByte(r), clampByte(g), clampByte(b));
        const ns = Math.max(0, Math.min(1, s * satScale));
        [r, g, b] = hslToRgb(h + adj.hue, ns, l);
      }

      data[idx] = clampByte(r);
      data[idx + 1] = clampByte(g);
      data[idx + 2] = clampByte(b);
    }
  }
}

export type GimpQuickFilter =
  | 'desaturate'
  | 'invert'
  | 'sepia'
  | 'solarize'
  | 'posterize'
  | 'threshold'
  | 'blur'
  | 'sharpen'
  | 'edge'
  | 'emboss'
  | 'noise'
  | 'pixelate'
  | 'vignette';

export function applyFilterToPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  filter: GimpQuickFilter,
  param = 4,
  selection: GimpSelectionRect | null = null
): void {
  if (filter === 'blur' || filter === 'sharpen' || filter === 'edge' || filter === 'emboss') {
    const src = new Uint8ClampedArray(data);
    let kernel: number[];
    let divisor = 1;
    let bias = 0;

    if (filter === 'blur') {
      kernel = [1, 2, 1, 2, 4, 2, 1, 2, 1];
      divisor = 16;
    } else if (filter === 'sharpen') {
      kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
    } else if (filter === 'edge') {
      kernel = [-1, -1, -1, -1, 8, -1, -1, -1, -1];
    } else {
      kernel = [-2, -1, 0, -1, 1, 1, 0, 1, 2];
      bias = 128;
    }

    const passes = filter === 'blur' ? Math.max(1, Math.min(4, Math.round(param / 2))) : 1;
    let workSrc = src;

    for (let pass = 0; pass < passes; pass++) {
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (!isPixelInSelection(x, y, selection)) continue;
          let r = 0;
          let g = 0;
          let b = 0;
          for (let ky = -1; ky <= 1; ky++) {
            const sy = Math.max(0, Math.min(height - 1, y + ky));
            for (let kx = -1; kx <= 1; kx++) {
              const sx = Math.max(0, Math.min(width - 1, x + kx));
              const w = kernel[(ky + 1) * 3 + (kx + 1)];
              const sIdx = (sy * width + sx) * 4;
              r += workSrc[sIdx] * w;
              g += workSrc[sIdx + 1] * w;
              b += workSrc[sIdx + 2] * w;
            }
          }
          const idx = (y * width + x) * 4;
          data[idx] = clampByte(r / divisor + bias);
          data[idx + 1] = clampByte(g / divisor + bias);
          data[idx + 2] = clampByte(b / divisor + bias);
        }
      }
      if (pass + 1 < passes) {
        workSrc = new Uint8ClampedArray(data);
      }
    }
    return;
  }

  if (filter === 'pixelate') {
    const block = Math.max(2, Math.min(32, Math.round(param)));
    for (let by = 0; by < height; by += block) {
      for (let bx = 0; bx < width; bx += block) {
        const bw = Math.min(block, width - bx);
        const bh = Math.min(block, height - by);
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;
        for (let dy = 0; dy < bh; dy++) {
          for (let dx = 0; dx < bw; dx++) {
            const x = bx + dx;
            const y = by + dy;
            if (!isPixelInSelection(x, y, selection)) continue;
            const idx = (y * width + x) * 4;
            if (data[idx + 3] === 0) continue;
            rSum += data[idx];
            gSum += data[idx + 1];
            bSum += data[idx + 2];
            count++;
          }
        }
        if (count === 0) continue;
        const avgR = clampByte(rSum / count);
        const avgG = clampByte(gSum / count);
        const avgB = clampByte(bSum / count);
        for (let dy = 0; dy < bh; dy++) {
          for (let dx = 0; dx < bw; dx++) {
            const x = bx + dx;
            const y = by + dy;
            if (!isPixelInSelection(x, y, selection)) continue;
            const idx = (y * width + x) * 4;
            data[idx] = avgR;
            data[idx + 1] = avgG;
            data[idx + 2] = avgB;
          }
        }
      }
    }
    return;
  }

  const cx = width / 2;
  const cy = height / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy) || 1;
  const levels = Math.max(2, Math.min(16, Math.round(param)));
  const step = 255 / (levels - 1);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isPixelInSelection(x, y, selection)) continue;
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      switch (filter) {
        case 'desaturate': {
          const gray = clampByte(0.299 * r + 0.587 * g + 0.114 * b);
          data[idx] = gray;
          data[idx + 1] = gray;
          data[idx + 2] = gray;
          break;
        }
        case 'invert': {
          data[idx] = 255 - r;
          data[idx + 1] = 255 - g;
          data[idx + 2] = 255 - b;
          break;
        }
        case 'sepia': {
          data[idx] = clampByte(0.393 * r + 0.769 * g + 0.189 * b);
          data[idx + 1] = clampByte(0.349 * r + 0.686 * g + 0.168 * b);
          data[idx + 2] = clampByte(0.272 * r + 0.534 * g + 0.131 * b);
          break;
        }
        case 'solarize': {
          data[idx] = r > 128 ? 255 - r : r;
          data[idx + 1] = g > 128 ? 255 - g : g;
          data[idx + 2] = b > 128 ? 255 - b : b;
          break;
        }
        case 'posterize': {
          data[idx] = clampByte(Math.round(r / step) * step);
          data[idx + 1] = clampByte(Math.round(g / step) * step);
          data[idx + 2] = clampByte(Math.round(b / step) * step);
          break;
        }
        case 'threshold': {
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const v = luma >= 128 ? 255 : 0;
          data[idx] = v;
          data[idx + 1] = v;
          data[idx + 2] = v;
          break;
        }
        case 'noise': {
          const amt = param * 8;
          const delta = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
          const n = (delta - 0.5) * amt * 2;
          data[idx] = clampByte(r + n);
          data[idx + 1] = clampByte(g + n);
          data[idx + 2] = clampByte(b + n);
          break;
        }
        case 'vignette': {
          const dx = x - cx;
          const dy = y - cy;
          const ratio = Math.sqrt(dx * dx + dy * dy) / maxDist;
          const falloff = Math.max(0.2, 1 - ratio * ratio * 0.85);
          data[idx] = clampByte(r * falloff);
          data[idx + 1] = clampByte(g * falloff);
          data[idx + 2] = clampByte(b * falloff);
          break;
        }
      }
    }
  }
}

export function floodFillPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  startX: number,
  startY: number,
  fillRgba: [number, number, number, number],
  tolerance = 24,
  selection: GimpSelectionRect | null = null
): number {
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return 0;
  if (!isPixelInSelection(sx, sy, selection)) return 0;

  const startIdx = (sy * width + sx) * 4;
  const sr = data[startIdx];
  const sg = data[startIdx + 1];
  const sb = data[startIdx + 2];
  const sa = data[startIdx + 3];

  const [fr, fg, fb, fa] = fillRgba;
  if (sr === fr && sg === fg && sb === fb && sa === fa) return 0;

  const tolSq = tolerance * tolerance * 4;
  const visited = new Uint8Array(width * height);
  const stack: number[] = [sx, sy];
  let filled = 0;

  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    const flatIdx = y * width + x;
    if (visited[flatIdx]) continue;
    visited[flatIdx] = 1;
    if (!isPixelInSelection(x, y, selection)) continue;

    const idx = flatIdx * 4;
    const dr = data[idx] - sr;
    const dg = data[idx + 1] - sg;
    const db = data[idx + 2] - sb;
    const da = data[idx + 3] - sa;
    if (dr * dr + dg * dg + db * db + da * da > tolSq) continue;

    data[idx] = fr;
    data[idx + 1] = fg;
    data[idx + 2] = fb;
    data[idx + 3] = fa;
    filled++;

    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }

  return filled;
}

export function computeFuzzySelectionBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  startX: number,
  startY: number,
  tolerance = 28
): GimpSelectionRect | null {
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return null;

  const startIdx = (sy * width + sx) * 4;
  const sr = data[startIdx];
  const sg = data[startIdx + 1];
  const sb = data[startIdx + 2];
  const sa = data[startIdx + 3];

  const tolSq = tolerance * tolerance * 4;
  const visited = new Uint8Array(width * height);
  const stack: number[] = [sx, sy];
  let minX = sx;
  let minY = sy;
  let maxX = sx;
  let maxY = sy;
  let count = 0;

  while (stack.length > 0 && count < width * height) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    const flatIdx = y * width + x;
    if (visited[flatIdx]) continue;
    visited[flatIdx] = 1;

    const idx = flatIdx * 4;
    const dr = data[idx] - sr;
    const dg = data[idx + 1] - sg;
    const db = data[idx + 2] - sb;
    const da = data[idx + 3] - sa;
    if (dr * dr + dg * dg + db * db + da * da > tolSq) continue;

    count++;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;

    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }

  if (count === 0) return null;
  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
    kind: 'rect',
  };
}

export function computeHistogram(data: Uint8ClampedArray): GimpHistogramData {
  const red = new Array<number>(64).fill(0);
  const green = new Array<number>(64).fill(0);
  const blue = new Array<number>(64).fill(0);
  const luma = new Array<number>(64).fill(0);

  let maxCount = 1;
  for (let i = 0; i < data.length; i += 16) {
    if (data[i + 3] === 0) continue;
    const rb = Math.min(63, data[i] >> 2);
    const gb = Math.min(63, data[i + 1] >> 2);
    const bb = Math.min(63, data[i + 2] >> 2);
    const lb = Math.min(63, Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) >> 2);
    red[rb]++;
    green[gb]++;
    blue[bb]++;
    luma[lb]++;
    if (red[rb] > maxCount) maxCount = red[rb];
    if (green[gb] > maxCount) maxCount = green[gb];
    if (blue[bb] > maxCount) maxCount = blue[bb];
    if (luma[lb] > maxCount) maxCount = luma[lb];
  }

  return { red, green, blue, luma, maxCount };
}

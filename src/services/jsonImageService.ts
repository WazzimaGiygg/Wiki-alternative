import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  JsonImageAdjustments,
  JsonImageDocument,
  JsonImageOutputFormat,
  JsonImageTransform,
  UserProfile,
  WikiFile,
  WikiFileLicense,
} from '../types';
import { getAuthSafe, getDbSafe, handleFirestoreError, OperationType } from './firebase';
import { FileStorageService } from './fileStorageService';

export const JSON_IMAGE_COLLECTION = 'wiki_json_images';
export const JSON_IMAGE_LOCAL_KEY = 'wikizero_json_images_v1';
export const JSON_IMAGE_MAX_DATA_URL_CHARS = 840_000;
export const JSON_IMAGE_MAX_THUMB_CHARS = 115_000;
export const JSON_IMAGE_MAX_TOTAL_BYTES = 940_000;
export const JSON_IMAGE_HARD_ONE_MB_BYTES = 1_000_000;
export const JSON_IMAGE_METADATA_BUDGET_BYTES = 8_000;
export const JSON_IMAGES_UPDATED_EVENT = 'wiki:json-images-updated';
export const JSON_IMAGE_UPDATE_ID = 'WAL.15.C.1607.7EA' as const;
export const JSON_IMAGE_CATEGORIES_UPDATE_ID = 'WAL.18.C.123429.7EA' as const;

export const JSON_IMAGE_CATEGORIES: readonly string[] = [
  'Imagens JSON',
  'Editor de Imagens',
  'Fotografias',
  'Diagramas e Gráficos',
  'Mapas',
  'Logotipos e Ícones',
  'Documentos e Evidências',
  'Ilustrações',
  'Ciência e Tecnologia',
  'Engenharia e Arquitetura',
  'Astronáutica e Espaço',
  'História',
  'Arqueologia e Patrimônio',
  'Natureza',
  'Meio Ambiente e Clima',
  'Oceanos e Hidrologia',
  'Saúde e Medicina',
  'Educação',
  'Cultura e Arte',
  'Música e Áudio',
  'Audiovisual e Vídeo',
  'Esportes',
  'Gastronomia',
  'Biografias',
  'Transporte e Infraestrutura',
  'Direito e Sociedade',
  'Economia e Dados',
  'Outros',
] as const;

export function normalizeJsonImageCategories(raw: string[] | string | undefined | null): string[] {
  const parts = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
    ? raw.split(',')
    : [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of parts) {
    const clean = String(part || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= 12) break;
  }
  return result;
}

export function collectJsonImageCategories(
  items: Array<{ categories?: string[] }>
): Array<{ name: string; count: number }> {
  const counts = new Map<string, { name: string; count: number }>();
  for (const item of items) {
    const uniqueForItem = new Set<string>();
    for (const rawCat of item.categories || []) {
      const clean = String(rawCat || '').trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (uniqueForItem.has(key)) continue;
      uniqueForItem.add(key);
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { name: clean, count: 1 });
      }
    }
  }
  return Array.from(counts.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.name.localeCompare(b.name, 'pt-BR');
  });
}

export const DEFAULT_JSON_IMAGE_ADJUSTMENTS: JsonImageAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  grayscale: 0,
  invert: 0,
  blur: 0,
};

export const DEFAULT_JSON_IMAGE_TRANSFORM: JsonImageTransform = {
  rotation: 0,
  flipX: false,
  flipY: false,
};

const VALID_LICENSES: WikiFileLicense[] = [
  'cc-by-sa-4.0',
  'cc-by-4.0',
  'cc0-public-domain',
  'gfdl',
  'fair-use',
  'own-work',
  'copyrighted-permission',
];

const VALID_OUTPUT_FORMATS: JsonImageOutputFormat[] = ['image/webp', 'image/png', 'image/jpeg'];
const DATA_URL_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const BANNED_SOURCE_PATTERNS = [
  /wikimedia/i,
  /commons\.wikimedia/i,
  /upload\.wikimedia/i,
  /wikipedia/i,
  /wikipédia/i,
  /wikimedia foundation/i,
  /wiki commons/i,
  /wikicommons/i,
  /wikidata/i,
  /wikisource/i,
];

export function sanitizeJsonImageName(rawName: string): string {
  const base = (rawName || 'imagem_editada')
    .trim()
    .replace(/^(?:Arquivo|Ficheiro|File|Imagem|Image):/i, '')
    .replace(/\s+/g, '_')
    .replace(/[/\\#?%<>[\]|^`{}]/g, '')
    .replace(/\.(png|jpe?g|webp|gif|svg)$/i, '');

  const cleaned = base.replace(/\.json$/i, '').replace(/[^a-zA-Z0-9_\-.]/g, '_') || 'imagem_editada';
  const trimmed = cleaned.slice(0, 140);
  return `${trimmed}.json`;
}

export function createJsonImageDocId(name: string): string {
  const slug = sanitizeJsonImageName(name)
    .replace(/\.json$/i, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 64) || 'img';
  const rand = Math.random().toString(36).slice(2, 8);
  return `jimg_${Date.now()}_${slug}_${rand}`.slice(0, 120);
}

export function calculateResizedDimensions(
  currentWidth: number,
  currentHeight: number,
  targetWidth: number | null,
  targetHeight: number | null,
  lockAspectRatio: boolean
): { width: number; height: number } {
  const safeCurW = Math.max(1, Math.round(currentWidth || 1));
  const safeCurH = Math.max(1, Math.round(currentHeight || 1));
  const ratio = safeCurW / safeCurH;

  let nextW = targetWidth !== null ? Math.round(targetWidth) : safeCurW;
  let nextH = targetHeight !== null ? Math.round(targetHeight) : safeCurH;

  if (lockAspectRatio) {
    if (targetWidth !== null && targetHeight === null) {
      nextH = Math.round(nextW / ratio);
    } else if (targetHeight !== null && targetWidth === null) {
      nextW = Math.round(nextH * ratio);
    }
  }

  return {
    width: Math.max(16, Math.min(2048, nextW || 16)),
    height: Math.max(16, Math.min(2048, nextH || 16)),
  };
}

export function estimateJsonByteSize(obj: unknown): number {
  const serialized = typeof obj === 'string' ? obj : JSON.stringify(obj);
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(serialized).length;
  }
  return serialized.length;
}

/**
 * Calcula o tamanho exato em bytes do payload JSON final exportado (com formatação legível).
 */
export function calculateTotalJsonBytes(doc: JsonImageDocument): number {
  return estimateJsonByteSize(createExportedJsonPayload(doc));
}

/**
 * Recompila uma imagem armazenada em JSON (objeto JsonImageDocument ou string JSON bruta)
 * em uma URL renderizável validada para exibição em artigos e páginas.
 */
export function recompileJsonImage(source: JsonImageDocument | string): {
  valid: boolean;
  src?: string;
  width?: number;
  height?: number;
  outputFormat?: JsonImageOutputFormat;
  sizeBytes?: number;
  name?: string;
  title?: string;
  description?: string;
  error?: string;
} {
  let doc: JsonImageDocument | null = null;
  if (typeof source === 'string') {
    const parsed = parseJsonImagePayload(source);
    if (!parsed.valid || !parsed.document) {
      return { valid: false, error: parsed.error || 'JSON de imagem inválido para recompilação.' };
    }
    doc = parsed.document;
  } else if (source && typeof source === 'object') {
    doc = source;
  }

  if (!doc || !doc.dataUrl || !DATA_URL_REGEX.test(doc.dataUrl)) {
    return { valid: false, error: 'Dados de imagem base64 ausentes ou em formato não suportado.' };
  }

  const sizeBytes = calculateTotalJsonBytes(doc);
  if (sizeBytes >= JSON_IMAGE_HARD_ONE_MB_BYTES) {
    return {
      valid: false,
      sizeBytes,
      error: `O JSON recompilado excede o limite de 1 MB (${Math.round(sizeBytes / 1024)} KB).`,
    };
  }

  return {
    valid: true,
    src: doc.dataUrl,
    width: doc.width,
    height: doc.height,
    outputFormat: doc.outputFormat,
    sizeBytes,
    name: doc.name,
    title: doc.title || `Arquivo:${doc.name}`,
    description: doc.description || '',
  };
}

export function buildFilterCss(adj: JsonImageAdjustments): string {
  return `brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%) grayscale(${adj.grayscale}%) invert(${adj.invert}%) blur(${adj.blur}px)`;
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(min, Math.min(max, num));
}

function detectRawBase64ImageMime(str: string): 'image/png' | 'image/jpeg' | 'image/webp' | null {
  const cleaned = str.replace(/\s+/g, '');
  if (cleaned.length < 24 || !/^[A-Za-z0-9+/=]+$/.test(cleaned)) return null;
  if (cleaned.startsWith('iVBORw0KGgo')) return 'image/png';
  if (cleaned.startsWith('/9j/')) return 'image/jpeg';
  if (cleaned.startsWith('UklGR')) return 'image/webp';
  return null;
}

function renderPixelGridToDataUrl(
  pixels: unknown,
  widthHint?: number,
  heightHint?: number
): { dataUrl: string; width: number; height: number } | null {
  if (typeof document === 'undefined' || !Array.isArray(pixels) || pixels.length === 0) {
    return null;
  }

  let rows = 0;
  let cols = 0;
  let getColor: (x: number, y: number) => string;

  if (Array.isArray(pixels[0])) {
    const matrix = pixels as unknown[][];
    rows = matrix.length;
    cols = Math.max(...matrix.map((r) => (Array.isArray(r) ? r.length : 0)));
    getColor = (x, y) => {
      const val = matrix[y]?.[x];
      return typeof val === 'string' ? val : '';
    };
  } else {
    const w = Math.round(Number(widthHint) || Math.sqrt(pixels.length));
    const h = Math.round(Number(heightHint) || Math.ceil(pixels.length / Math.max(1, w)));
    cols = w;
    rows = h;
    getColor = (x, y) => {
      const val = pixels[y * cols + x];
      return typeof val === 'string' ? val : '';
    };
  }

  if (cols < 1 || rows < 1 || cols > 512 || rows > 512) {
    return null;
  }

  // Escala pixels pequenos para ficarem nítidos e dentro de [16, 2048]
  const minDim = Math.min(cols, rows);
  const scale = minDim < 16 ? Math.ceil(16 / minDim) : Math.max(1, Math.min(16, Math.floor(512 / Math.max(cols, rows))));
  const outW = Math.max(16, Math.min(2048, cols * scale));
  const outH = Math.max(16, Math.min(2048, rows * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cellW = outW / cols;
  const cellH = outH / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const color = getColor(x, y).trim();
      if (!color || color.toLowerCase() === 'transparent') continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(x * cellW), Math.floor(y * cellH), Math.ceil(cellW), Math.ceil(cellH));
    }
  }

  const dataUrl = canvas.toDataURL('image/png');
  return DATA_URL_REGEX.test(dataUrl) ? { dataUrl, width: outW, height: outH } : null;
}

function extractImageDataUrlFromObject(parsed: any): {
  dataUrl: string;
  width?: number;
  height?: number;
  importedFromExternal: boolean;
} | null {
  const candidates = [
    parsed.dataUrl,
    parsed.dataURL,
    parsed.imageData,
    parsed.image,
    parsed.imagem,
    parsed.src,
    parsed.url,
    parsed.base64,
    parsed.img,
    parsed.content,
    parsed.data?.dataUrl,
    parsed.data?.image,
    parsed.data?.base64,
  ];

  const isNative = parsed.format === 'wzzm-image-json' && parsed.schemaVersion === '1.0';

  for (const cand of candidates) {
    if (typeof cand !== 'string') continue;
    const trimmed = cand.trim();
    if (!trimmed) continue;

    if (DATA_URL_REGEX.test(trimmed)) {
      return { dataUrl: trimmed, importedFromExternal: !isNative };
    }

    const detectedMime = detectRawBase64ImageMime(trimmed);
    if (detectedMime) {
      const cleaned = trimmed.replace(/\s+/g, '');
      return {
        dataUrl: `data:${detectedMime};base64,${cleaned}`,
        importedFromExternal: true,
      };
    }
  }

  // Suporte para arquivos JSON de grade de pixels (ex: pixel art exportado)
  const pixelSource = parsed.pixels || parsed.matrix || parsed.grid || parsed.data?.pixels;
  if (pixelSource) {
    const rendered = renderPixelGridToDataUrl(
      pixelSource,
      parsed.width ?? parsed.largura ?? parsed.data?.width,
      parsed.height ?? parsed.altura ?? parsed.data?.height
    );
    if (rendered) {
      return {
        dataUrl: rendered.dataUrl,
        width: rendered.width,
        height: rendered.height,
        importedFromExternal: true,
      };
    }
  }

  return null;
}

export function parseJsonImagePayload(
  raw: string | object,
  fallbackFileName?: string
): {
  valid: boolean;
  document?: JsonImageDocument;
  importedFromExternal?: boolean;
  error?: string;
} {
  let parsed: any;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { valid: false, error: 'O arquivo selecionado não contém um JSON válido.' };
    }
  } else {
    parsed = raw;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'Estrutura JSON inválida para imagem exportada.' };
  }

  const isNative = parsed.format === 'wzzm-image-json' && parsed.schemaVersion === '1.0';

  if (isNative) {
    const nativeDataUrl = typeof parsed.dataUrl === 'string' ? parsed.dataUrl.trim() : '';
    if (!DATA_URL_REGEX.test(nativeDataUrl)) {
      return {
        valid: false,
        error: 'O campo "dataUrl" do JSON deve ser uma imagem base64 válida (PNG, JPEG ou WebP).',
      };
    }
  }

  const extracted = extractImageDataUrlFromObject(parsed);
  if (!extracted) {
    return {
      valid: false,
      error:
        'Não foi encontrada uma imagem válida neste JSON. Suportamos "dataUrl"/"image"/"base64" (PNG, JPEG ou WebP) e matrizes de "pixels".',
    };
  }

  const dataUrl = extracted.dataUrl;
  const widthHint = parsed.width ?? parsed.largura ?? parsed.dimensions?.width ?? extracted.width;
  const heightHint = parsed.height ?? parsed.altura ?? parsed.dimensions?.height ?? extracted.height;
  const width = Math.round(clampNumber(widthHint, 16, 2048, 512));
  const height = Math.round(clampNumber(heightHint, 16, 2048, 512));
  const originalWidth = Math.round(clampNumber(parsed.originalWidth ?? parsed.larguraOriginal, 1, 8192, width));
  const originalHeight = Math.round(clampNumber(parsed.originalHeight ?? parsed.alturaOriginal, 1, 8192, height));

  const rawName =
    (typeof parsed.name === 'string' && parsed.name) ||
    (typeof parsed.fileName === 'string' && parsed.fileName) ||
    (typeof parsed.filename === 'string' && parsed.filename) ||
    (typeof parsed.nome === 'string' && parsed.nome) ||
    (typeof parsed.titulo === 'string' && parsed.titulo) ||
    (typeof parsed.title === 'string' && parsed.title) ||
    fallbackFileName ||
    'imagem_importada.json';
  const name = sanitizeJsonImageName(rawName);

  const rawLicense = parsed.license as WikiFileLicense;
  const license: WikiFileLicense = VALID_LICENSES.includes(rawLicense) ? rawLicense : 'own-work';
  const rawOutputFormat = parsed.outputFormat as JsonImageOutputFormat;
  const detectedMimeFromDataUrl = dataUrl.startsWith('data:image/png')
    ? 'image/png'
    : dataUrl.startsWith('data:image/jpeg')
    ? 'image/jpeg'
    : 'image/webp';
  const outputFormat: JsonImageOutputFormat = VALID_OUTPUT_FORMATS.includes(rawOutputFormat)
    ? rawOutputFormat
    : detectedMimeFromDataUrl;

  const rawAdj = parsed.adjustments && typeof parsed.adjustments === 'object' ? parsed.adjustments : {};
  const adjustments: JsonImageAdjustments = {
    brightness: clampNumber(rawAdj.brightness, 0, 200, 100),
    contrast: clampNumber(rawAdj.contrast, 0, 200, 100),
    saturation: clampNumber(rawAdj.saturation, 0, 200, 100),
    grayscale: clampNumber(rawAdj.grayscale, 0, 100, 0),
    invert: clampNumber(rawAdj.invert, 0, 100, 0),
    blur: clampNumber(rawAdj.blur, 0, 20, 0),
  };

  const rawTr = parsed.transform && typeof parsed.transform === 'object' ? parsed.transform : {};
  const transform: JsonImageTransform = {
    rotation: clampNumber(rawTr.rotation, 0, 360, 0),
    flipX: Boolean(rawTr.flipX),
    flipY: Boolean(rawTr.flipY),
  };

  const now = new Date().toISOString();
  const id =
    typeof parsed.id === 'string' && /^[a-zA-Z0-9_-]{3,128}$/.test(parsed.id)
      ? parsed.id
      : createJsonImageDocId(name);

  const thumbnailSm =
    typeof parsed.thumbnailSm === 'string' && DATA_URL_REGEX.test(parsed.thumbnailSm)
      ? parsed.thumbnailSm
      : dataUrl;

  const categories = Array.isArray(parsed.categories)
    ? parsed.categories
        .filter((c: unknown): c is string => typeof c === 'string' && c.trim().length > 0)
        .slice(0, 12)
    : ['Imagens JSON', 'Editor de Imagens'];

  const rawDesc =
    (typeof parsed.description === 'string' && parsed.description) ||
    (typeof parsed.descricao === 'string' && parsed.descricao) ||
    (typeof parsed.caption === 'string' && parsed.caption) ||
    (typeof parsed.legenda === 'string' && parsed.legenda) ||
    '';

  const rawAuthor =
    (typeof parsed.author === 'string' && parsed.author.trim()) ||
    (typeof parsed.autor === 'string' && parsed.autor.trim()) ||
    (typeof parsed.creator === 'string' && parsed.creator.trim()) ||
    '';

  const rawSource =
    (typeof parsed.source === 'string' && parsed.source.trim()) ||
    (typeof parsed.fonte === 'string' && parsed.fonte.trim()) ||
    '';

  const document: JsonImageDocument = {
    id,
    format: 'wzzm-image-json',
    schemaVersion: '1.0',
    updateId: JSON_IMAGE_UPDATE_ID,
    name,
    title: `Arquivo:${name}`,
    description: rawDesc.slice(0, 2000),
    mimeType: 'application/json',
    outputFormat,
    quality: clampNumber(parsed.quality, 0.1, 1, 0.88),
    width,
    height,
    originalWidth,
    originalHeight,
    resizeApplied: Boolean(parsed.resizeApplied ?? (width !== originalWidth || height !== originalHeight)),
    sizeBytes: Math.max(1, Number(parsed.sizeBytes) || dataUrl.length),
    dataUrl,
    thumbnailSm,
    adjustments,
    transform,
    license,
    author: rawAuthor.length >= 2 ? rawAuthor.slice(0, 160) : 'Editor da WikiWorldWeb',
    source: rawSource.length >= 2 ? rawSource.slice(0, 300) : 'Editor de Imagens JSON (WAL.15.C.1607.7EA)',
    categories,
    uploadedBy: typeof parsed.uploadedBy === 'string' && parsed.uploadedBy.trim() ? parsed.uploadedBy.trim().slice(0, 160) : 'Editor da WikiWorldWeb',
    uploadedByUid: typeof parsed.uploadedByUid === 'string' && parsed.uploadedByUid.trim() ? parsed.uploadedByUid.trim().slice(0, 128) : 'local',
    createdAt: typeof parsed.createdAt === 'string' && parsed.createdAt.trim() ? parsed.createdAt.slice(0, 64) : now,
    updatedAt: typeof parsed.updatedAt === 'string' && parsed.updatedAt.trim() ? parsed.updatedAt.slice(0, 64) : now,
  };

  return { valid: true, document, importedFromExternal: extracted.importedFromExternal };
}

export function validateJsonImageIndependence(doc: Pick<JsonImageDocument, 'name' | 'description' | 'author' | 'source'>): string | null {
  const combined = `${doc.name} ${doc.description} ${doc.author} ${doc.source}`.toLowerCase();
  if (BANNED_SOURCE_PATTERNS.some((pattern) => pattern.test(combined))) {
    return 'Violação da Política da WikiWorldWeb: Não é permitido anexar imagens ou metadados com origem em Wikimedia Commons / Wikipédia.';
  }
  return null;
}

export function createExportedJsonPayload(doc: JsonImageDocument): string {
  const clean: Omit<JsonImageDocument, 'storageTarget'> = {
    id: doc.id,
    format: 'wzzm-image-json',
    schemaVersion: '1.0',
    updateId: JSON_IMAGE_UPDATE_ID,
    name: doc.name,
    title: doc.title,
    description: doc.description,
    mimeType: 'application/json',
    outputFormat: doc.outputFormat,
    quality: doc.quality,
    width: doc.width,
    height: doc.height,
    originalWidth: doc.originalWidth,
    originalHeight: doc.originalHeight,
    resizeApplied: doc.resizeApplied,
    sizeBytes: doc.sizeBytes,
    dataUrl: doc.dataUrl,
    thumbnailSm: doc.thumbnailSm,
    adjustments: doc.adjustments,
    transform: doc.transform,
    license: doc.license,
    author: doc.author,
    source: doc.source,
    categories: doc.categories,
    uploadedBy: doc.uploadedBy,
    uploadedByUid: doc.uploadedByUid,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
  return JSON.stringify(clean, null, 2);
}

function buildCompactThumbnail(sourceCanvas: HTMLCanvasElement, maxThumbPx = 180): string {
  const thumbCanvas = document.createElement('canvas');
  let maxDim = maxThumbPx;
  for (let pass = 0; pass < 4; pass++) {
    const scale = Math.min(1, maxDim / Math.max(sourceCanvas.width, sourceCanvas.height, 1));
    thumbCanvas.width = Math.max(16, Math.round(sourceCanvas.width * scale));
    thumbCanvas.height = Math.max(16, Math.round(sourceCanvas.height * scale));
    const ctx = thumbCanvas.getContext('2d');
    if (!ctx) break;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, thumbCanvas.width, thumbCanvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);

    for (const q of [0.75, 0.58, 0.42]) {
      let candidate = thumbCanvas.toDataURL('image/webp', q);
      if (!DATA_URL_REGEX.test(candidate)) {
        candidate = thumbCanvas.toDataURL('image/jpeg', q);
      }
      if (DATA_URL_REGEX.test(candidate) && candidate.length <= JSON_IMAGE_MAX_THUMB_CHARS) {
        return candidate;
      }
    }
    maxDim = Math.max(48, Math.round(maxDim * 0.7));
  }
  return thumbCanvas.toDataURL('image/jpeg', 0.35);
}

/**
 * Gera uma miniatura compacta em base64 e garante que dataUrl + thumbnailSm + metadados
 * caibam estritamente abaixo de 1 MB (JSON_IMAGE_MAX_TOTAL_BYTES = 940 KB) para o Firestore.
 */
export function generateOptimizedRasterPair(
  sourceCanvas: HTMLCanvasElement,
  preferredFormat: JsonImageOutputFormat,
  preferredQuality: number,
  totalBudgetBytes: number = JSON_IMAGE_MAX_TOTAL_BYTES
): {
  dataUrl: string;
  thumbnailSm: string;
  outputFormat: JsonImageOutputFormat;
  quality: number;
  width: number;
  height: number;
  warning?: string;
} {
  let workingCanvas = sourceCanvas;
  let activeFormat: JsonImageOutputFormat = preferredFormat;
  let activeQuality = Math.max(0.1, Math.min(1, preferredQuality));
  let warning: string | undefined;

  const thumbnailSm = buildCompactThumbnail(sourceCanvas, 180);
  const safeMainCharBudget = Math.min(
    JSON_IMAGE_MAX_DATA_URL_CHARS,
    Math.max(40_000, totalBudgetBytes - thumbnailSm.length - JSON_IMAGE_METADATA_BUDGET_BYTES)
  );

  let dataUrl = workingCanvas.toDataURL(activeFormat, activeQuality);

  // Alguns navegadores retornam image/png quando não suportam WebP
  if (!DATA_URL_REGEX.test(dataUrl)) {
    activeFormat = 'image/png';
    dataUrl = workingCanvas.toDataURL('image/png');
  }

  // Passo 1: tenta comprimir qualidade em WebP/JPEG antes de reduzir dimensões
  if (dataUrl.length > safeMainCharBudget) {
    const candidateFormats: JsonImageOutputFormat[] =
      activeFormat === 'image/webp' ? ['image/webp', 'image/jpeg'] : ['image/jpeg', 'image/webp'];
    let fit = false;
    for (const fmt of candidateFormats) {
      for (const q of [0.82, 0.70, 0.58, 0.46, 0.34]) {
        const candidate = workingCanvas.toDataURL(fmt, q);
        if (DATA_URL_REGEX.test(candidate) && candidate.length <= safeMainCharBudget) {
          dataUrl = candidate;
          activeFormat = fmt;
          activeQuality = q;
          warning = `Imagem otimizada automaticamente em ${fmt === 'image/webp' ? 'WebP' : 'JPEG'} (${Math.round(q * 100)}%) para manter o JSON abaixo de 1 MB.`;
          fit = true;
          break;
        }
      }
      if (fit) break;
    }
  }

  // Passo 2: se ainda exceder o orçamento, reduz dimensões progressivamente até caber
  let pass = 0;
  while (dataUrl.length > safeMainCharBudget && pass < 8) {
    pass++;
    const ratio = Math.min(0.84, Math.sqrt(safeMainCharBudget / dataUrl.length) * 0.9);
    const nextW = Math.max(64, Math.round(workingCanvas.width * ratio));
    const nextH = Math.max(64, Math.round(workingCanvas.height * ratio));
    if (nextW === workingCanvas.width && nextH === workingCanvas.height) break;

    const tmp = document.createElement('canvas');
    tmp.width = nextW;
    tmp.height = nextH;
    const ctx = tmp.getContext('2d');
    if (!ctx) break;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, nextW, nextH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(workingCanvas, 0, 0, nextW, nextH);
    workingCanvas = tmp;

    activeFormat = 'image/jpeg';
    for (const q of [0.76, 0.62, 0.48, 0.36]) {
      const candidate = workingCanvas.toDataURL('image/jpeg', q);
      if (DATA_URL_REGEX.test(candidate)) {
        dataUrl = candidate;
        activeQuality = q;
        if (candidate.length <= safeMainCharBudget) break;
      }
    }
    warning = `Imagem redimensionada e comprimida automaticamente para ${workingCanvas.width}×${workingCanvas.height}px para garantir o JSON final abaixo de 1 MB.`;
  }

  return {
    dataUrl,
    thumbnailSm,
    outputFormat: activeFormat,
    quality: activeQuality,
    width: workingCanvas.width,
    height: workingCanvas.height,
    warning,
  };
}

/**
 * Redimensiona qualquer imagem (dataUrl PNG/JPEG/WebP/GIF/SVG) para novas dimensões em pixels
 * com reamostragem de alta qualidade, garantindo JSON final < 1 MB para o Firestore.
 */
export function resizeJsonImageDataUrl(
  sourceDataUrl: string,
  targetWidth: number,
  targetHeight: number,
  preferredFormat: JsonImageOutputFormat = 'image/webp',
  preferredQuality = 0.86
): Promise<{
  dataUrl: string;
  thumbnailSm: string;
  width: number;
  height: number;
  outputFormat: JsonImageOutputFormat;
  quality: number;
  warning?: string;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = Math.max(16, Math.min(2048, Math.round(targetWidth || img.naturalWidth || 512)));
        const h = Math.max(16, Math.min(2048, Math.round(targetHeight || img.naturalHeight || 512)));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Contexto gráfico 2D indisponível para redimensionar.'));
          return;
        }
        if (preferredFormat === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);

        const optimized = generateOptimizedRasterPair(canvas, preferredFormat, preferredQuality);
        resolve(optimized);
      } catch (err: any) {
        reject(new Error(err?.message || 'Erro ao redimensionar a imagem.'));
      }
    };
    img.onerror = () => reject(new Error('Não foi possível decodificar a imagem para redimensionamento.'));
    img.src = sourceDataUrl;
  });
}

/**
 * Converte um arquivo de imagem comum (PNG, JPG, GIF, WebP, SVG) em um JsonImageDocument
 * garantidamente menor que 1 MB, pronto para edição/redimensionamento e gravação no Firestore.
 */
export function convertImageFileToJsonDoc(
  file: File,
  options: {
    name?: string;
    description?: string;
    author?: string;
    source?: string;
    license?: WikiFileLicense;
    categories?: string[];
    maxDimension?: number;
  },
  user: UserProfile | null
): Promise<{
  doc: JsonImageDocument;
  originalDataUrl: string;
  originalWidth: number;
  originalHeight: number;
  jsonBytes: number;
  warning?: string;
}> {
  const validMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
  if (!validMimes.includes(file.type) && !/\.(jpe?g|png|gif|webp|svg)$/i.test(file.name)) {
    return Promise.reject(
      new Error('Formato não suportado. Envie PNG, JPG, GIF, WebP, SVG ou um arquivo .json já exportado.')
    );
  }
  if (file.size > 25 * 1024 * 1024) {
    return Promise.reject(new Error('A imagem excede o limite de leitura de 25 MB.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem selecionado.'));
    reader.onload = async () => {
      try {
        const rawDataUrl = String(reader.result || '');
        const img = new Image();
        img.onerror = () => reject(new Error('Não foi possível decodificar a imagem para conversão em JSON.'));
        img.onload = async () => {
          try {
            const origW = Math.max(16, img.naturalWidth || 800);
            const origH = Math.max(16, img.naturalHeight || 600);
            const maxDim = Math.max(128, Math.min(2048, options.maxDimension || 1280));
            const scale = Math.min(1, maxDim / Math.max(origW, origH));
            const targetW = Math.max(16, Math.round(origW * scale));
            const targetH = Math.max(16, Math.round(origH * scale));

            const optimized = await resizeJsonImageDataUrl(rawDataUrl, targetW, targetH, 'image/webp', 0.84);
            const cleanName = sanitizeJsonImageName(options.name || file.name);
            const now = new Date().toISOString();
            const author = (options.author || user?.displayName || user?.username || 'Colaborador WikiWorldWeb').trim();
            const source = (options.source || 'Trabalho próprio').trim();

            const doc: JsonImageDocument = {
              id: createJsonImageDocId(cleanName),
              format: 'wzzm-image-json',
              schemaVersion: '1.0',
              updateId: JSON_IMAGE_UPDATE_ID,
              name: cleanName,
              title: `Arquivo:${cleanName}`,
              description: (options.description || '').trim(),
              mimeType: 'application/json',
              outputFormat: optimized.outputFormat,
              quality: Number(optimized.quality.toFixed(2)),
              width: optimized.width,
              height: optimized.height,
              originalWidth: origW,
              originalHeight: origH,
              resizeApplied: optimized.width !== origW || optimized.height !== origH,
              sizeBytes: 1,
              dataUrl: optimized.dataUrl,
              thumbnailSm: optimized.thumbnailSm,
              adjustments: { ...DEFAULT_JSON_IMAGE_ADJUSTMENTS },
              transform: { ...DEFAULT_JSON_IMAGE_TRANSFORM },
              license: options.license || 'own-work',
              author,
              source,
              categories: options.categories?.length ? options.categories : ['Imagens JSON'],
              uploadedBy: user?.displayName || user?.username || author,
              uploadedByUid: user?.uid || 'local',
              createdAt: now,
              updatedAt: now,
            };

            const jsonBytes = calculateTotalJsonBytes(doc);
            doc.sizeBytes = jsonBytes;

            resolve({
              doc,
              originalDataUrl: rawDataUrl,
              originalWidth: origW,
              originalHeight: origH,
              jsonBytes,
              warning: optimized.warning,
            });
          } catch (err: any) {
            reject(new Error(err?.message || 'Falha ao converter imagem para JSON.'));
          }
        };
        img.src = rawDataUrl;
      } catch (err: any) {
        reject(new Error(err?.message || 'Falha ao processar imagem.'));
      }
    };
    reader.readAsDataURL(file);
  });
}

function readLocalCache(): JsonImageDocument[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(JSON_IMAGE_LOCAL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalCache(items: JsonImageDocument[]): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(JSON_IMAGE_LOCAL_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // Se quota do localStorage estiver cheia, mantém apenas os 10 mais recentes
    try {
      localStorage.setItem(JSON_IMAGE_LOCAL_KEY, JSON.stringify(items.slice(0, 10)));
    } catch {
      // ignora silenciosamente
    }
  }
}

export function jsonImageToWikiFile(doc: JsonImageDocument): WikiFile {
  return {
    id: doc.id,
    name: doc.name,
    title: `Arquivo:${doc.name}`,
    description:
      doc.description ||
      `Imagem exportada em JSON pelo Editor de Imagens (${JSON_IMAGE_UPDATE_ID}). Dimensões: ${doc.width}×${doc.height}px.`,
    license: doc.license,
    author: doc.author,
    source: doc.source,
    mimeType: 'application/json',
    sizeBytes: doc.sizeBytes,
    width: doc.width,
    height: doc.height,
    url: doc.dataUrl,
    thumbnails: {
      sm: doc.thumbnailSm || doc.dataUrl,
      md: doc.dataUrl,
      lg: doc.dataUrl,
    },
    uploadedBy: doc.uploadedBy,
    uploadedByUid: doc.uploadedByUid,
    uploadedAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    storageProvider: doc.storageTarget === 'firestore' ? 'firebase_storage' : 'local_fallback',
    firebasePlan: 'blaze',
    categories: doc.categories,
    history: [
      {
        id: `ver-${doc.id}-1`,
        versionNumber: 1,
        url: doc.dataUrl,
        thumbnails: {
          sm: doc.thumbnailSm || doc.dataUrl,
          md: doc.dataUrl,
          lg: doc.dataUrl,
        },
        sizeBytes: doc.sizeBytes,
        width: doc.width,
        height: doc.height,
        uploadedBy: doc.uploadedBy,
        uploadedByUid: doc.uploadedByUid,
        uploadedAt: doc.updatedAt,
        comment: `Anexado via Editor de Imagens JSON (${JSON_IMAGE_UPDATE_ID})`,
      },
    ],
  };
}

export function notifyJsonImagesUpdated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(JSON_IMAGES_UPDATED_EVENT));
}

export function subscribeJsonImages(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(JSON_IMAGES_UPDATED_EVENT, listener);
  return () => window.removeEventListener(JSON_IMAGES_UPDATED_EVENT, listener);
}

export const JsonImageService = {
  /**
   * Hidrata síncronamente o catálogo local com todas as imagens JSON já em cache
   * para que [[Arquivo:Nome.json]] seja recompilado imediatamente ao abrir artigos/páginas.
   */
  hydrateLocalCacheSync(): JsonImageDocument[] {
    const localItems = readLocalCache();
    localItems.forEach((item) => {
      if (item && item.dataUrl && DATA_URL_REGEX.test(item.dataUrl)) {
        FileStorageService.upsertJsonWikiFileSync(jsonImageToWikiFile(item));
      }
    });
    return localItems;
  },

  /**
   * Busca síncronamente uma imagem JSON em cache pelo nome do arquivo (ex: Foto.json ou Arquivo:Foto.json).
   */
  getCachedJsonImageByName(rawName: string): JsonImageDocument | null {
    if (!rawName) return null;
    const target = sanitizeJsonImageName(rawName).toLowerCase();
    const rawLower = rawName
      .trim()
      .replace(/^(?:Arquivo|Ficheiro|File|Imagem|Image):/i, '')
      .replace(/\s+/g, '_')
      .toLowerCase();
    const localItems = readLocalCache();
    return (
      localItems.find((item) => {
        if (!item || !item.name) return false;
        const itemName = item.name.trim().toLowerCase();
        return itemName === target || itemName === rawLower;
      }) || null
    );
  },

  subscribeJsonImages,

  /**
   * Lista imagens JSON salvas no Firestore (com mesclagem do cache local).
   */
  async listJsonImages(): Promise<JsonImageDocument[]> {
    const localItems = this.hydrateLocalCacheSync();
    const db = getDbSafe();
    if (!db) {
      return localItems;
    }

    try {
      const q = query(
        collection(db, JSON_IMAGE_COLLECTION),
        orderBy('updatedAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const remoteItems: JsonImageDocument[] = [];
      snap.forEach((d) => {
        const data = d.data() as JsonImageDocument;
        if (data && data.format === 'wzzm-image-json' && data.dataUrl) {
          remoteItems.push({ ...data, storageTarget: 'firestore' });
        }
      });

      // Mescla com itens locais ainda não enviados ao Firestore
      const mergedMap = new Map<string, JsonImageDocument>();
      remoteItems.forEach((item) => {
        mergedMap.set(item.id, item);
      });
      localItems.forEach((item) => {
        if (!mergedMap.has(item.id)) {
          mergedMap.set(item.id, item);
        }
      });

      const merged = Array.from(mergedMap.values()).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      // Garante que TODOS os itens (Firestore + cache local) estejam prontos p/ recompilação
      merged.forEach((item) => {
        FileStorageService.upsertJsonWikiFileSync(jsonImageToWikiFile(item));
      });
      writeLocalCache(merged);
      notifyJsonImagesUpdated();
      return merged;
    } catch (err) {
      console.warn('[JsonImageService] Falha ao listar wiki_json_images do Firestore, usando cache local:', err);
      return localItems;
    }
  },

  /**
   * Salva uma imagem exportada em JSON no Firestore (wiki_json_images) e registra em FileStorageService
   * para uso imediato via [[Arquivo:Nome.json]] em artigos e páginas.
   */
  async saveJsonImage(
    rawDoc: Omit<JsonImageDocument, 'sizeBytes' | 'title' | 'mimeType' | 'format' | 'schemaVersion' | 'updateId' | 'storageTarget'>,
    user: UserProfile | null
  ): Promise<{ success: boolean; document?: JsonImageDocument; wikiFile?: WikiFile; savedToFirestore: boolean; error?: string }> {
    const cleanName = sanitizeJsonImageName(rawDoc.name);
    const now = new Date().toISOString();
    const author = rawDoc.author.trim();
    const source = rawDoc.source.trim();
    const description = (rawDoc.description || '').trim().slice(0, 2000);

    if (author.length < 2) {
      return { success: false, savedToFirestore: false, error: 'O campo Autor é obrigatório (mínimo 2 caracteres).' };
    }
    if (source.length < 2) {
      return { success: false, savedToFirestore: false, error: 'O campo Fonte é obrigatório (mínimo 2 caracteres).' };
    }

    const independenceError = validateJsonImageIndependence({ name: cleanName, description, author, source });
    if (independenceError) {
      return { success: false, savedToFirestore: false, error: independenceError };
    }

    if (!DATA_URL_REGEX.test(rawDoc.dataUrl)) {
      return { success: false, savedToFirestore: false, error: 'Os dados de imagem gerados não são uma data URL PNG/JPEG/WebP válida.' };
    }

    if (rawDoc.dataUrl.length > JSON_IMAGE_MAX_DATA_URL_CHARS) {
      return {
        success: false,
        savedToFirestore: false,
        error: 'A imagem final excedeu o limite seguro do Firestore (~840 KB). Redimensione ou reduza a qualidade para anexar ao banco.',
      };
    }

    const auth = getAuthSafe();
    const firebaseUid = auth?.currentUser?.uid || null;
    const ownerUid = firebaseUid || user?.uid || 'local';
    const uploaderName = (user?.displayName || user?.username || rawDoc.uploadedBy || author || 'Editor da WikiWorldWeb').slice(0, 160);
    const id = /^[a-zA-Z0-9_-]{3,128}$/.test(rawDoc.id) ? rawDoc.id : createJsonImageDocId(cleanName);

    const payloadWithoutSize: Omit<JsonImageDocument, 'storageTarget'> = {
      id,
      format: 'wzzm-image-json',
      schemaVersion: '1.0',
      updateId: JSON_IMAGE_UPDATE_ID,
      name: cleanName,
      title: `Arquivo:${cleanName}`,
      description,
      mimeType: 'application/json',
      outputFormat: rawDoc.outputFormat,
      quality: Number(clampNumber(rawDoc.quality, 0.1, 1, 0.88).toFixed(2)),
      width: Math.round(clampNumber(rawDoc.width, 16, 2048, 512)),
      height: Math.round(clampNumber(rawDoc.height, 16, 2048, 512)),
      originalWidth: Math.round(clampNumber(rawDoc.originalWidth, 1, 8192, rawDoc.width)),
      originalHeight: Math.round(clampNumber(rawDoc.originalHeight, 1, 8192, rawDoc.height)),
      resizeApplied: Boolean(rawDoc.resizeApplied),
      sizeBytes: 1,
      dataUrl: rawDoc.dataUrl,
      thumbnailSm: DATA_URL_REGEX.test(rawDoc.thumbnailSm) && rawDoc.thumbnailSm.length <= JSON_IMAGE_MAX_THUMB_CHARS
        ? rawDoc.thumbnailSm
        : rawDoc.dataUrl.slice(0, JSON_IMAGE_MAX_THUMB_CHARS),
      adjustments: rawDoc.adjustments,
      transform: rawDoc.transform,
      license: rawDoc.license,
      author: author.slice(0, 160),
      source: source.slice(0, 300),
      categories: rawDoc.categories.filter((c) => c.trim().length > 0).slice(0, 12),
      uploadedBy: uploaderName,
      uploadedByUid: ownerUid,
      createdAt: rawDoc.createdAt || now,
      updatedAt: now,
    };

    const computedSize = estimateJsonByteSize(payloadWithoutSize);
    payloadWithoutSize.sizeBytes = Math.min(computedSize, JSON_IMAGE_MAX_TOTAL_BYTES);
    const prettySize = estimateJsonByteSize(createExportedJsonPayload(payloadWithoutSize));

    if (computedSize > JSON_IMAGE_MAX_TOTAL_BYTES || prettySize >= JSON_IMAGE_HARD_ONE_MB_BYTES) {
      return {
        success: false,
        savedToFirestore: false,
        error: `O arquivo JSON final (${Math.round(prettySize / 1024)} KB) deve ser menor que 1 MB (máximo ${Math.round(JSON_IMAGE_MAX_TOTAL_BYTES / 1024)} KB). Redimensione ou reduza a qualidade da imagem.`,
      };
    }

    let savedToFirestore = false;
    const db = getDbSafe();

    if (db && firebaseUid && user && user.role !== 'convidado') {
      try {
        await setDoc(doc(db, JSON_IMAGE_COLLECTION, id), payloadWithoutSize);
        savedToFirestore = true;
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `${JSON_IMAGE_COLLECTION}/${id}`);
        } catch (wrappedErr: any) {
          console.warn('[JsonImageService] Não foi possível gravar no Firestore, salvando apenas localmente:', wrappedErr?.message);
        }
      }
    }

    const storedDoc: JsonImageDocument = {
      ...payloadWithoutSize,
      storageTarget: savedToFirestore ? 'firestore' : 'local_fallback',
    };

    // Atualiza cache local e registra como [[Arquivo:Nome.json]]
    const cached = readLocalCache().filter((item) => item.id !== storedDoc.id);
    cached.unshift(storedDoc);
    writeLocalCache(cached);

    const wikiFile = jsonImageToWikiFile(storedDoc);
    FileStorageService.upsertJsonWikiFileSync(wikiFile);
    notifyJsonImagesUpdated();

    return {
      success: true,
      document: storedDoc,
      wikiFile,
      savedToFirestore,
    };
  },

  /**
   * Exclui uma imagem JSON do Firestore, do cache local e do catálogo FileStorageService.
   */
  async deleteJsonImage(id: string, user: UserProfile | null): Promise<{ success: boolean; error?: string }> {
    const auth = getAuthSafe();
    const firebaseUid = auth?.currentUser?.uid;
    const db = getDbSafe();

    const cached = readLocalCache();
    const target = cached.find((c) => c.id === id);

    if (db && firebaseUid && target?.storageTarget === 'firestore') {
      try {
        await deleteDoc(doc(db, JSON_IMAGE_COLLECTION, id));
      } catch (err: any) {
        try {
          handleFirestoreError(err, OperationType.DELETE, `${JSON_IMAGE_COLLECTION}/${id}`);
        } catch {
          return {
            success: false,
            error:
              user?.role === 'admin'
                ? 'Falha ao remover imagem JSON do banco Firestore.'
                : 'Apenas o autor do arquivo ou um administrador pode excluir esta imagem JSON.',
          };
        }
      }
    }

    writeLocalCache(cached.filter((item) => item.id !== id));
    FileStorageService.removeFileByIdSync(id);
    notifyJsonImagesUpdated();
    return { success: true };
  },

  /**
   * Atualiza exclusivamente as categorias de uma imagem JSON já anexada (WAL.18.C.123429.7EA),
   * preservando o payload válido exigido pelas regras do Firestore.
   */
  async updateJsonImageCategories(
    idOrName: string,
    categories: string[] | string,
    user: UserProfile | null
  ): Promise<{
    success: boolean;
    document?: JsonImageDocument;
    wikiFile?: WikiFile;
    savedToFirestore: boolean;
    error?: string;
  }> {
    const normalizedCategories = normalizeJsonImageCategories(categories);
    const list = await this.listJsonImages();
    const keyLower = (idOrName || '').trim().toLowerCase();
    const target = list.find(
      (item) => item.id === idOrName || item.name.toLowerCase() === keyLower
    );

    if (!target) {
      return {
        success: false,
        savedToFirestore: false,
        error: 'Imagem JSON não encontrada para atualização de categorias.',
      };
    }

    const updatedDoc: JsonImageDocument = {
      ...target,
      categories: normalizedCategories.length > 0 ? normalizedCategories : ['Imagens JSON'],
      updatedAt: new Date().toISOString(),
    };

    return this.saveJsonImage(updatedDoc, user);
  },

  /**
   * Faz download do arquivo .json exportado no navegador.
   */
  downloadJsonImage(doc: JsonImageDocument): void {
    const text = createExportedJsonPayload(doc);
    const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = sanitizeJsonImageName(doc.name);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};

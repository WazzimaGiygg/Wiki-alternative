import { describe, it, expect } from 'vitest';
import {
  calculateResizedDimensions,
  createExportedJsonPayload,
  DEFAULT_JSON_IMAGE_ADJUSTMENTS,
  DEFAULT_JSON_IMAGE_TRANSFORM,
  JSON_IMAGE_UPDATE_ID,
  parseJsonImagePayload,
  sanitizeJsonImageName,
  validateJsonImageIndependence,
} from '../src/services/jsonImageService';
import { IMPLEMENTED_UPDATE_SPECS, getUpdateSpecById } from '../src/data/implementedUpdateSpecs';
import { JsonImageDocument } from '../src/types';

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

describe('JSON Image Editor (WAL.15.C.1607.7EA & WAL.15.C.160721.7EA)', () => {
  it('registers implemented feature specs for both Update IDs', () => {
    const specFeatures = getUpdateSpecById('WAL.15.C.160721.7EA');
    const specEditor = getUpdateSpecById('WAL.15.C.1607.7EA');

    expect(specFeatures).toBeDefined();
    expect(specEditor).toBeDefined();
    expect(IMPLEMENTED_UPDATE_SPECS.length).toBeGreaterThanOrEqual(2);
    expect(specEditor?.features.some((f) => f.toLowerCase().includes('redimensionar'))).toBe(true);
  });

  it('sanitizes filenames cleanly into .json format', () => {
    expect(sanitizeJsonImageName('Arquivo:Meu Diagrama.png')).toBe('Meu_Diagrama.json');
    expect(sanitizeJsonImageName('Logo Oficial')).toBe('Logo_Oficial.json');
    expect(sanitizeJsonImageName('teste.json')).toBe('teste.json');
  });

  it('calculates resized dimensions with and without aspect ratio lock', () => {
    expect(calculateResizedDimensions(800, 400, 400, null, true)).toEqual({ width: 400, height: 200 });
    expect(calculateResizedDimensions(800, 400, null, 300, true)).toEqual({ width: 600, height: 300 });
    expect(calculateResizedDimensions(800, 400, 500, 500, false)).toEqual({ width: 500, height: 500 });
    // Bounds clamped to [16, 2048]
    expect(calculateResizedDimensions(800, 400, 5, 5, false)).toEqual({ width: 16, height: 16 });
    expect(calculateResizedDimensions(800, 400, 4000, 3000, false)).toEqual({ width: 2048, height: 2048 });
  });

  it('exports and re-imports valid wzzm-image-json payloads', () => {
    const doc: JsonImageDocument = {
      id: 'jimg_test_01',
      format: 'wzzm-image-json',
      schemaVersion: '1.0',
      updateId: JSON_IMAGE_UPDATE_ID,
      name: 'Diagrama_Teste.json',
      title: 'Arquivo:Diagrama_Teste.json',
      description: 'Imagem redimensionada para teste.',
      mimeType: 'application/json',
      outputFormat: 'image/png',
      quality: 0.9,
      width: 400,
      height: 200,
      originalWidth: 800,
      originalHeight: 400,
      resizeApplied: true,
      sizeBytes: 1200,
      dataUrl: SAMPLE_PNG_DATA_URL,
      thumbnailSm: SAMPLE_PNG_DATA_URL,
      adjustments: { ...DEFAULT_JSON_IMAGE_ADJUSTMENTS, brightness: 110 },
      transform: { ...DEFAULT_JSON_IMAGE_TRANSFORM, rotation: 90 },
      license: 'own-work',
      author: 'Autor Teste',
      source: 'Trabalho Próprio',
      categories: ['Diagramas'],
      uploadedBy: 'Autor Teste',
      uploadedByUid: 'uid_test_1',
      createdAt: '2026-12-21T16:07:00.000Z',
      updatedAt: '2026-12-21T16:07:00.000Z',
    };

    const exported = createExportedJsonPayload(doc);
    const parsed = parseJsonImagePayload(exported);

    expect(parsed.valid).toBe(true);
    expect(parsed.document?.format).toBe('wzzm-image-json');
    expect(parsed.document?.updateId).toBe('WAL.15.C.1607.7EA');
    expect(parsed.document?.width).toBe(400);
    expect(parsed.document?.height).toBe(200);
    expect(parsed.document?.resizeApplied).toBe(true);
    expect(parsed.document?.adjustments.brightness).toBe(110);
    expect(parsed.document?.transform.rotation).toBe(90);
  });

  it('imports external JSON image formats with aliases and raw base64', () => {
    const rawBase64Png =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const externalPayload = JSON.stringify({
      nome: 'Mapa_Ecossistema',
      descricao: 'Exportado de editor externo JSON',
      autor: 'WazzimaGiygg',
      fonte: 'Gerenciador do Ecossistema',
      largura: 640,
      altura: 360,
      imagem: rawBase64Png,
    });

    const parsed = parseJsonImagePayload(externalPayload, 'mapa_fallback.json');
    expect(parsed.valid).toBe(true);
    expect(parsed.importedFromExternal).toBe(true);
    expect(parsed.document?.format).toBe('wzzm-image-json');
    expect(parsed.document?.name).toBe('Mapa_Ecossistema.json');
    expect(parsed.document?.width).toBe(640);
    expect(parsed.document?.height).toBe(360);
    expect(parsed.document?.dataUrl.startsWith('data:image/png;base64,')).toBe(true);
    expect(parsed.document?.author).toBe('WazzimaGiygg');
  });

  it('rejects malformed or non-image JSON payloads', () => {
    expect(parseJsonImagePayload('not json').valid).toBe(false);
    expect(parseJsonImagePayload(JSON.stringify({ format: 'other' })).valid).toBe(false);
    expect(
      parseJsonImagePayload(
        JSON.stringify({ format: 'wzzm-image-json', schemaVersion: '1.0', dataUrl: 'javascript:alert(1)' })
      ).valid
    ).toBe(false);
  });

  it('enforces Wikimedia/Wikipedia independence policy', () => {
    expect(
      validateJsonImageIndependence({
        name: 'foto.json',
        description: 'Copiada do Wikimedia Commons',
        author: 'Editor',
        source: 'Web',
      })
    ).not.toBeNull();
    expect(
      validateJsonImageIndependence({
        name: 'diagrama.json',
        description: 'Criado no editor',
        author: 'Editor WikiWorldWeb',
        source: 'Trabalho próprio',
      })
    ).toBeNull();
  });

  it('recompiles valid JSON image documents and raw JSON strings under 1 MB', async () => {
    const { calculateTotalJsonBytes, recompileJsonImage, JSON_IMAGE_HARD_ONE_MB_BYTES } = await import(
      '../src/services/jsonImageService'
    );
    const doc: JsonImageDocument = {
      id: 'jimg_recompile_01',
      format: 'wzzm-image-json',
      schemaVersion: '1.0',
      updateId: JSON_IMAGE_UPDATE_ID,
      name: 'Ilustracao_Recompilada.json',
      title: 'Arquivo:Ilustracao_Recompilada.json',
      description: 'Teste de recompilação JSON para imagem.',
      mimeType: 'application/json',
      outputFormat: 'image/png',
      quality: 0.9,
      width: 320,
      height: 180,
      originalWidth: 640,
      originalHeight: 360,
      resizeApplied: true,
      sizeBytes: 500,
      dataUrl: SAMPLE_PNG_DATA_URL,
      thumbnailSm: SAMPLE_PNG_DATA_URL,
      adjustments: { ...DEFAULT_JSON_IMAGE_ADJUSTMENTS },
      transform: { ...DEFAULT_JSON_IMAGE_TRANSFORM },
      license: 'own-work',
      author: 'Editor Teste',
      source: 'Trabalho próprio',
      categories: ['Imagens JSON'],
      uploadedBy: 'Editor Teste',
      uploadedByUid: 'uid_recompile',
      createdAt: '2026-12-23T10:30:00.000Z',
      updatedAt: '2026-12-23T10:30:00.000Z',
    };

    const bytes = calculateTotalJsonBytes(doc);
    expect(bytes).toBeGreaterThan(0);
    expect(bytes).toBeLessThan(JSON_IMAGE_HARD_ONE_MB_BYTES);

    const fromObj = recompileJsonImage(doc);
    expect(fromObj.valid).toBe(true);
    expect(fromObj.src).toBe(SAMPLE_PNG_DATA_URL);
    expect(fromObj.width).toBe(320);
    expect(fromObj.height).toBe(180);

    const fromRaw = recompileJsonImage(createExportedJsonPayload(doc));
    expect(fromRaw.valid).toBe(true);
    expect(fromRaw.src).toBe(SAMPLE_PNG_DATA_URL);
    expect(fromRaw.name).toBe('Ilustracao_Recompilada.json');
  });

  it('rejects JSON images whose final serialized JSON reaches or exceeds 1 MB', async () => {
    const { recompileJsonImage, JsonImageService } = await import('../src/services/jsonImageService');
    const oversizedBase64 = 'A'.repeat(1_000_050);
    const oversizedDataUrl = `data:image/png;base64,${oversizedBase64}`;

    const oversizedDoc: JsonImageDocument = {
      id: 'jimg_huge_01',
      format: 'wzzm-image-json',
      schemaVersion: '1.0',
      updateId: JSON_IMAGE_UPDATE_ID,
      name: 'Gigante.json',
      title: 'Arquivo:Gigante.json',
      description: 'Acima de 1 MB',
      mimeType: 'application/json',
      outputFormat: 'image/png',
      quality: 1,
      width: 2048,
      height: 2048,
      originalWidth: 2048,
      originalHeight: 2048,
      resizeApplied: false,
      sizeBytes: 1_000_100,
      dataUrl: oversizedDataUrl,
      thumbnailSm: SAMPLE_PNG_DATA_URL,
      adjustments: { ...DEFAULT_JSON_IMAGE_ADJUSTMENTS },
      transform: { ...DEFAULT_JSON_IMAGE_TRANSFORM },
      license: 'own-work',
      author: 'Editor Teste',
      source: 'Trabalho próprio',
      categories: ['Imagens JSON'],
      uploadedBy: 'Editor Teste',
      uploadedByUid: 'uid_huge',
      createdAt: '2026-12-23T10:30:00.000Z',
      updatedAt: '2026-12-23T10:30:00.000Z',
    };

    expect(recompileJsonImage(oversizedDoc).valid).toBe(false);
    const saveRes = await JsonImageService.saveJsonImage(oversizedDoc, null);
    expect(saveRes.success).toBe(false);
  });
});

import { describe, it, expect } from 'vitest';
import {
  WAZZIMA_ACADEMIC_SOURCES,
  WAZZIMA_SOURCES_BY_ID,
  WAZZIMA_CATEGORY_LABELS,
  WAZZIMA_CORE_SOURCE_IDS,
  WAZZIMA_SOURCE_REPO_URL,
} from '../src/data/wazzimaAcademicSources';

describe('Biblioteca Científica WazzimaGiygg Acadêmico (344 fontes)', () => {
  it('importa exatamente todas as 344 fontes únicas do repositório origem', () => {
    expect(WAZZIMA_SOURCE_REPO_URL).toBe(
      'https://github.com/WazzimaGiygg/Biblioteca-Cient-fica---WazzimaGiygg-Acad-mico'
    );
    expect(WAZZIMA_ACADEMIC_SOURCES.length).toBe(344);
    const ids = WAZZIMA_ACADEMIC_SOURCES.map((s) => s.id);
    expect(new Set(ids).size).toBe(344);
  });

  it('mantém índice lookup consistente por ID e inclui todas as fontes principais', () => {
    expect(Object.keys(WAZZIMA_SOURCES_BY_ID).length).toBe(344);
    for (const coreId of WAZZIMA_CORE_SOURCE_IDS) {
      expect(WAZZIMA_SOURCES_BY_ID[coreId], `coreId ausente: ${coreId}`).toBeDefined();
    }
  });

  it('garante que todos os proxies genéricos (DSpace7, InvenioRDM, Dataverse) possuem baseUrl HTTPS válida', () => {
    const generic = WAZZIMA_ACADEMIC_SOURCES.filter(
      (s) => s.protocol === 'dspace7' || s.protocol === 'inveniordm' || s.protocol === 'dataverse'
    );
    expect(generic.length).toBe(304);
    for (const src of generic) {
      expect(src.baseUrl, `baseUrl ausente em ${src.id}`).toBeTruthy();
      expect(src.baseUrl).toMatch(/^https:\/\//i);
    }
  });

  it('classifica todas as fontes em categorias com rótulos definidos', () => {
    const counts: Record<string, number> = {};
    for (const src of WAZZIMA_ACADEMIC_SOURCES) {
      expect(WAZZIMA_CATEGORY_LABELS[src.category]).toBeTruthy();
      counts[src.category] = (counts[src.category] || 0) + 1;
    }
    expect(counts.universidades).toBe(162);
    expect(counts.brasil_latam).toBe(76);
    expect(counts.dataverse).toBe(57);
  });
});

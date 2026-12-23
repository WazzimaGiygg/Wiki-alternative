import { describe, it, expect } from 'vitest';
import {
  COLLECTION_TAXONOMY_TEMPLATES,
  buildCollectionTree,
  getCollectionPathLabel,
  getSuggestedRootCollections,
  getSuggestedSubcollections,
  mergePagesWithTaxonomy,
} from '../src/data/collectionsTaxonomy';
import type { WikiArticle, WikiPage } from '../src/types';

describe('collectionsTaxonomy', () => {
  it('possui UIDs únicos e 22 coleções principais + 83 subcoleções válidas', () => {
    const uids = COLLECTION_TAXONOMY_TEMPLATES.map((item) => item.uid.toLowerCase());
    expect(new Set(uids).size).toBe(COLLECTION_TAXONOMY_TEMPLATES.length);

    const roots = getSuggestedRootCollections();
    const subs = COLLECTION_TAXONOMY_TEMPLATES.filter((item) => Boolean(item.parentUid));

    expect(roots).toHaveLength(22);
    expect(subs).toHaveLength(83);

    const rootUidSet = new Set(roots.map((r) => r.uid.toLowerCase()));
    for (const sub of subs) {
      expect(sub.isSubcollection).toBe(true);
      expect(rootUidSet.has(sub.parentUid!.toLowerCase())).toBe(true);
    }

    expect(rootUidSet.has('engenharia_industria')).toBe(true);
    expect(rootUidSet.has('astronautica_espaco')).toBe(true);
    expect(rootUidSet.has('referencias_dados')).toBe(true);
  });

  it('retorna subcoleções ordenadas por ordem para uma coleção pai', () => {
    const techSubs = getSuggestedSubcollections('tecnologia_computacao');
    expect(techSubs.length).toBeGreaterThanOrEqual(4);
    expect(techSubs.map((s) => s.uid)).toContain('inteligencia_artificial');
    for (let i = 1; i < techSubs.length; i += 1) {
      expect(techSubs[i].ordem).toBeGreaterThanOrEqual(techSubs[i - 1].ordem);
    }
  });

  it('mescla coleções persistidas e sugeridas sem duplicação e soma artigos da subcoleção no pai', () => {
    const persistedPages: WikiPage[] = [
      {
        uid: 'tecnologia_computacao',
        titulo: 'Tecnologia & Computação',
        descricao: 'Coleção raiz salva',
        categoria: 'Tecnologia',
        criadoEm: '2026-12-23T00:00:00.000Z',
        status: 'ativo',
        articleCount: 0,
      },
      {
        uid: 'sub_custom_ia',
        titulo: 'Agentes Autônomos',
        descricao: 'Subcoleção personalizada',
        categoria: 'Tecnologia',
        parentUid: 'tecnologia_computacao',
        isSubcollection: true,
        criadoEm: '2026-12-23T00:00:00.000Z',
        status: 'ativo',
        articleCount: 0,
      },
      {
        uid: 'sub_orfa',
        titulo: 'Órfã',
        descricao: 'Pai inexistente',
        categoria: 'Geral',
        parentUid: 'pai_inexistente',
        isSubcollection: true,
        criadoEm: '2026-12-23T00:00:00.000Z',
        status: 'ativo',
        articleCount: 0,
      },
    ];

    const articles: WikiArticle[] = [
      {
        id: 'a1',
        pageUid: 'tecnologia_computacao',
        titulo: 'Computação Moderna',
        descricao: 'Resumo',
        categoria: 'Tecnologia',
        dataCriacao: '2026-12-23T00:00:00.000Z',
      },
      {
        id: 'a2',
        pageUid: 'inteligencia_artificial',
        titulo: 'Redes Neurais',
        descricao: 'Resumo',
        categoria: 'Tecnologia',
        dataCriacao: '2026-12-23T00:00:00.000Z',
      },
      {
        id: 'a3',
        pageUid: 'sub_custom_ia',
        titulo: 'Sistemas Multiagente',
        descricao: 'Resumo',
        categoria: 'Tecnologia',
        dataCriacao: '2026-12-23T00:00:00.000Z',
      },
    ];

    const merged = mergePagesWithTaxonomy(persistedPages, articles, true);
    const techMatches = merged.filter((e) => e.uid === 'tecnologia_computacao');
    expect(techMatches).toHaveLength(1);
    expect(techMatches[0].isPersisted).toBe(true);

    const tree = buildCollectionTree(persistedPages, articles, true);
    expect(tree.persistedCount).toBe(3);
    expect(tree.orphans.map((o) => o.uid)).toContain('sub_orfa');

    const techNode = tree.roots.find((n) => n.entry.uid === 'tecnologia_computacao');
    expect(techNode).toBeDefined();
    expect(techNode!.entry.directArticleCount).toBe(1);
    expect(techNode!.totalArticleCount).toBe(3);
    expect(techNode!.subcollections.map((s) => s.uid)).toContain('sub_custom_ia');
    expect(techNode!.subcollections.map((s) => s.uid)).toContain('inteligencia_artificial');
  });

  it('gera breadcrumb completo Pai › Subcoleção em getCollectionPathLabel', () => {
    const label = getCollectionPathLabel('inteligencia_artificial', []);
    expect(label).toBe('Tecnologia & Computação › Inteligência Artificial');

    const rootLabel = getCollectionPathLabel('ciencia_natureza', []);
    expect(rootLabel).toBe('Ciência & Natureza');
  });
});

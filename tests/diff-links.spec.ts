import { describe, it, expect } from 'vitest';
import {
  buildDiffUid,
  parseDiffUid,
  findMatchingRevisionPair,
  getNormalizedArticleHistory,
} from '../src/utils/diffLinks';
import { resolveNavigationUid, getFriendlyUidLabel, getCanonicalUid } from '../src/utils/urlRouter';
import { WikiArticle } from '../src/types';

const makeArticle = (overrides: Partial<WikiArticle> = {}): WikiArticle => ({
  id: 'art-test-1',
  pageUid: 'page-geral',
  titulo: 'Artigo de Teste Diff',
  descricao: 'Linha 1\nLinha 2 atual\nLinha 3 nova',
  autor: 'EditorTeste',
  dataCriacao: '2026-12-20T10:00:00.000Z',
  historico: [
    {
      id: 'rev-3',
      data: '2026-12-22T12:00:00.000Z',
      autor: 'EditorB',
      resumo: 'Adiciona linha 3',
      tamanho: 34,
      deltaBytes: 12,
      versao: 3,
      conteudo: 'Linha 1\nLinha 2 atual\nLinha 3 nova',
    },
    {
      id: 'rev-2',
      data: '2026-12-21T11:00:00.000Z',
      autor: 'EditorA',
      resumo: 'Atualiza linha 2',
      tamanho: 22,
      deltaBytes: 6,
      versao: 2,
      conteudo: 'Linha 1\nLinha 2 atual',
    },
    {
      id: 'rev-1',
      data: '2026-12-20T10:00:00.000Z',
      autor: 'EditorA',
      resumo: 'Criação inicial',
      tamanho: 16,
      deltaBytes: 16,
      versao: 1,
      conteudo: 'Linha 1\nLinha 2',
    },
  ],
  ...overrides,
});

describe('diffLinks helpers & routing', () => {
  it('builds and parses 3-part Diff UIDs including encoded characters', () => {
    const uid = buildDiffUid('art/especial 1', 'rev-old#1', 'rev-new?2');
    expect(uid).toBe('Diff:art%2Fespecial%201/rev-old%231/rev-new%3F2');
    const parsed = parseDiffUid(uid);
    expect(parsed).toEqual({
      articleId: 'art/especial 1',
      oldRevisionId: 'rev-old#1',
      newRevisionId: 'rev-new?2',
    });
  });

  it('parses 2-part Diff UIDs and rejects malformed strings', () => {
    expect(parseDiffUid('Diff:art-1/rev-5')).toEqual({
      articleId: 'art-1',
      newRevisionId: 'rev-5',
    });
    expect(parseDiffUid('Diff:onlyone')).toBeNull();
    expect(parseDiffUid('Diff:a/b/c/d')).toBeNull();
    expect(parseDiffUid('Page:geral')).toBeNull();
  });

  it('matches revision pairs by explicit IDs, version number, and date fallback', () => {
    const article = makeArticle();

    const byIds = findMatchingRevisionPair(article, {
      oldRevisionId: 'rev-1',
      revisionId: 'rev-3',
    });
    expect(byIds.oldRev.id).toBe('rev-1');
    expect(byIds.newRev.id).toBe('rev-3');
    expect(byIds.oldHasSnapshot).toBe(true);
    expect(byIds.newHasSnapshot).toBe(true);

    const byVersion = findMatchingRevisionPair(article, { targetVersion: 2 });
    expect(byVersion.newRev.id).toBe('rev-2');
    expect(byVersion.oldRev.id).toBe('rev-1');

    const byDate = findMatchingRevisionPair(article, {
      targetDate: '2026-12-22T12:00:10.000Z',
    });
    expect(byDate.newRev.id).toBe('rev-3');
    expect(byDate.oldRev.id).toBe('rev-2');
  });

  it('synthesizes initial revision and flags missing older snapshots safely', () => {
    const noHistory = makeArticle({ historico: [] });
    const normalized = getNormalizedArticleHistory(noHistory);
    expect(normalized).toHaveLength(1);
    expect(normalized[0].versao).toBe(1);

    const partial = makeArticle({
      historico: [
        {
          id: 'rev-2',
          data: '2026-12-21T11:00:00.000Z',
          autor: 'EditorA',
          resumo: 'Edit',
          tamanho: 10,
          deltaBytes: 2,
          versao: 2,
        },
        {
          id: 'rev-1',
          data: '2026-12-20T10:00:00.000Z',
          autor: 'EditorA',
          resumo: 'Init',
          tamanho: 8,
          deltaBytes: 8,
          versao: 1,
        },
      ],
    });
    const pair = findMatchingRevisionPair(partial, {
      oldRevisionId: 'rev-1',
      revisionId: 'rev-2',
    });
    expect(pair.newHasSnapshot).toBe(true);
    expect(pair.oldHasSnapshot).toBe(false);
  });

  it('resolves Diff UIDs in urlRouter and preserves canonical Diff UID while viewing', () => {
    const article = makeArticle();
    const resolved = resolveNavigationUid('Diff:art-test-1/rev-1/rev-3', [article], []);
    expect(resolved).toEqual({
      type: 'diff',
      articleId: 'art-test-1',
      oldRevisionId: 'rev-1',
      newRevisionId: 'rev-3',
    });

    expect(getFriendlyUidLabel('Diff:art-test-1/rev-1/rev-3')).toContain('art-test-1');
    expect(
      getCanonicalUid('article', {
        selectedArticle: article,
        activeDiffUid: 'Diff:art-test-1/rev-1/rev-3',
      })
    ).toBe('Diff:art-test-1/rev-1/rev-3');
  });
});

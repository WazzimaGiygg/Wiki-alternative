import { ArticleHistoryItem, WikiArticle } from '../types';
import { buildUidPermalink } from './urlRouter';

export interface ParsedDiffUid {
  articleId: string;
  oldRevisionId?: string;
  newRevisionId: string;
}

export interface RevisionPairResult {
  oldRev: ArticleHistoryItem;
  newRev: ArticleHistoryItem;
  oldContent: string;
  newContent: string;
  oldHasSnapshot: boolean;
  newHasSnapshot: boolean;
}

const safeDecode = (segment: string): string => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

/**
 * Builds the canonical UID string for a revision diff permalink.
 * Example: Diff:art-1/rev-old/rev-new
 */
export function buildDiffUid(
  articleId: string,
  oldRevisionId: string,
  newRevisionId: string
): string {
  const safeArticle = encodeURIComponent(articleId.trim());
  const safeOld = encodeURIComponent(oldRevisionId.trim());
  const safeNew = encodeURIComponent(newRevisionId.trim());
  return `Diff:${safeArticle}/${safeOld}/${safeNew}`;
}

/**
 * Parses a Diff UID in either 3-part format:
 *   Diff:<articleId>/<oldRevisionId>/<newRevisionId>
 * or 2-part format:
 *   Diff:<articleId>/<newRevisionId>
 */
export function parseDiffUid(rawUid: string): ParsedDiffUid | null {
  if (!rawUid) return null;
  const trimmed = rawUid.trim();
  const match = trimmed.match(/^diff:(.+)$/i);
  if (!match) return null;

  const parts = match[1]
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 3) {
    const articleId = safeDecode(parts[0]).trim();
    const oldRevisionId = safeDecode(parts[1]).trim();
    const newRevisionId = safeDecode(parts[2]).trim();
    if (!articleId || !oldRevisionId || !newRevisionId) return null;
    return { articleId, oldRevisionId, newRevisionId };
  }

  if (parts.length === 2) {
    const articleId = safeDecode(parts[0]).trim();
    const newRevisionId = safeDecode(parts[1]).trim();
    if (!articleId || !newRevisionId) return null;
    return { articleId, newRevisionId };
  }

  return null;
}

/**
 * Builds a full shareable permalink URL pointing directly to a specific revision diff.
 */
export function buildDiffPermalink(
  articleId: string,
  oldRevisionId: string,
  newRevisionId: string
): string {
  return buildUidPermalink(buildDiffUid(articleId, oldRevisionId, newRevisionId));
}

/**
 * Shares a diff link using the native Web Share API when available,
 * otherwise copies it directly to the clipboard.
 */
export async function copyDiffShareLink(
  url: string,
  title?: string,
  text?: string
): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof window === 'undefined' || !url) return 'failed';

  // Prefer native share sheet only on touch/mobile contexts where users expect it,
  // or fall back smoothly to clipboard on desktop so desktop clicks copy immediately.
  const isMobileShareLikely =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');

  if (isMobileShareLikely) {
    try {
      await navigator.share({
        title: title || 'Comparação de alterações — WikiWorldWeb',
        text: text || 'Veja as diferenças desta edição no WikiWorldWeb.',
        url,
      });
      return 'shared';
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return 'failed';
      }
      // Fall through to clipboard copy if share API fails for another reason
    }
  }

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return 'copied';
    }
  } catch {
    // Fall through to legacy textarea copy fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}

/**
 * Returns a normalized non-empty revision history list (newest first).
 */
export function getNormalizedArticleHistory(article: WikiArticle): ArticleHistoryItem[] {
  const raw = Array.isArray(article.historico) ? article.historico.filter(Boolean) : [];
  if (raw.length > 0) return raw;

  const content = article.descricao || '';
  return [
    {
      id: 'h-init',
      data: article.dataCriacao || new Date().toISOString(),
      autor: article.autor || 'Colaborador',
      autorEmail: article.autorEmail,
      resumo: 'Criação inicial do artigo',
      tamanho: content.length,
      deltaBytes: content.length,
      versao: 1,
      conteudo: content,
    },
  ];
}

/**
 * Finds the best matching (oldRev, newRev) pair from an article's history,
 * along with safe text content and snapshot availability flags.
 */
export function findMatchingRevisionPair(
  article: WikiArticle,
  options: {
    revisionId?: string;
    oldRevisionId?: string;
    targetVersion?: number;
    targetDate?: string;
  } = {}
): RevisionPairResult {
  const historyList = getNormalizedArticleHistory(article);
  const latest = historyList[0];

  let newIdx = -1;
  if (options.revisionId) {
    newIdx = historyList.findIndex((h) => h.id === options.revisionId);
  }
  if (newIdx === -1 && options.targetVersion !== undefined) {
    newIdx = historyList.findIndex((h) => h.versao === options.targetVersion);
  }
  if (newIdx === -1 && options.targetDate) {
    const targetMs = new Date(options.targetDate).getTime();
    if (!Number.isNaN(targetMs)) {
      let bestDiff = Infinity;
      historyList.forEach((h, idx) => {
        const hMs = new Date(h.data).getTime();
        if (!Number.isNaN(hMs)) {
          const diff = Math.abs(hMs - targetMs);
          if (diff < bestDiff && diff <= 60_000) {
            bestDiff = diff;
            newIdx = idx;
          }
        }
      });
    }
  }
  if (newIdx === -1) {
    newIdx = 0;
  }

  const newRev = historyList[newIdx] || latest;

  let oldIdx = -1;
  if (options.oldRevisionId) {
    oldIdx = historyList.findIndex((h) => h.id === options.oldRevisionId);
  }
  if (oldIdx === -1) {
    oldIdx = newIdx + 1 < historyList.length ? newIdx + 1 : newIdx;
  }

  const oldRev = historyList[oldIdx] || newRev;

  const newHasSnapshot = Boolean(
    (typeof newRev.conteudo === 'string' && newRev.conteudo.length > 0) ||
      newRev.id === latest.id
  );
  const oldHasSnapshot = Boolean(
    (typeof oldRev.conteudo === 'string' && oldRev.conteudo.length > 0) ||
      oldRev.id === latest.id
  );

  const getContent = (rev: ArticleHistoryItem): string => {
    if (typeof rev.conteudo === 'string' && rev.conteudo.length > 0) return rev.conteudo;
    if (rev.id === latest.id) return article.descricao || '';
    return '';
  };

  const oldContent = getContent(oldRev);
  const newContent = getContent(newRev);

  return {
    oldRev,
    newRev,
    oldContent: oldHasSnapshot ? oldContent : article.descricao || '',
    newContent: newHasSnapshot ? newContent : article.descricao || '',
    oldHasSnapshot,
    newHasSnapshot,
  };
}

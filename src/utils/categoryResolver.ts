import { Page, WikiArticle } from '../types';

export type CategoryMatchReason =
  | 'category-field'
  | 'tag'
  | 'wikitext-tag'
  | 'category-link';

export interface ExtractedCategoryEntry {
  name: string;
  sortKey?: string;
  kind: 'tag' | 'link';
}

export interface ResolvedCategoryMember {
  id: string;
  title: string;
  sortKey: string;
  kind: 'article' | 'page';
  summary?: string;
  updatedAt?: string;
  author?: string;
  namespace?: string;
  matchReasons: CategoryMatchReason[];
  article?: WikiArticle;
  page?: Page;
}

export interface AlphabeticalCategoryGroup {
  letter: string;
  items: ResolvedCategoryMember[];
}

/**
 * Normalizes a category name or title for case-, underscore-, and accent-insensitive comparison.
 */
export function normalizeCategoryKey(raw: string): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/^:\s*/, '')
    .replace(/^(?:categoria|category)\s*:\s*/i, '')
    .split('|')[0]
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Normalizes any page/article title for deduplication and matching.
 */
export function normalizeTitleKey(raw: string): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Extracts the category name if a title belongs to the Category namespace
 * (e.g. "Categoria:História", "Category:Science", ":Categoria:Tecnologia").
 */
export function parseCategoryPageTitle(title: string | null | undefined): string | null {
  if (!title) return null;
  const match = title.trim().match(/^:?\s*(?:Categoria|Category)\s*:\s*(.+)$/i);
  if (!match || !match[1]) return null;
  const cleaned = match[1].replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned || null;
}

export function isCategoryPageTitle(title: string | null | undefined): boolean {
  return parseCategoryPageTitle(title) !== null;
}

/**
 * Strips literal/code blocks so documentation examples (like [[Categoria:Exemplo]])
 * are not misinterpreted as live category tags or links.
 */
function stripCodeAndNowiki(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<nowiki>[\s\S]*?<\/nowiki>/gi, ' ')
    .replace(/<pre(?:\s+[^>]*)?>[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<syntaxhighlight(?:\s+[^>]*)?>[\s\S]*?<\/syntaxhighlight>/gi, ' ')
    .replace(/<code(?:\s+[^>]*)?>[\s\S]*?<\/code>/gi, ' ')
    .replace(/```[a-zA-Z0-9_-]*\n[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]+`/g, ' ');
}

/**
 * Extracts both category tags ([[Categoria:Nome]] / [[Category:Name]])
 * and inline category links ([[:Categoria:Nome]] / <a ... Categoria:Nome>) from content.
 */
export function extractCategoryEntriesFromContent(content: string): ExtractedCategoryEntry[] {
  if (!content) return [];
  const cleanContent = stripCodeAndNowiki(content);
  const results: ExtractedCategoryEntry[] = [];

  // 1. Wikitext category tags and explicit category links: [[Categoria:X]], [[Categoria:X|Sort]], [[:Categoria:X]]
  const wikiCatRegex = /\[\[\s*(:?)\s*(?:Categoria|Category)\s*:\s*([^\]|\r\n]+?)(?:\|([^\r\n\]]*))?\]\]/gi;
  let match: RegExpExecArray | null;
  while ((match = wikiCatRegex.exec(cleanContent)) !== null) {
    const leadingColon = match[1] === ':';
    const rawName = match[2].replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    const rawSortOrLabel = match[3] ? match[3].trim() : undefined;
    if (!rawName) continue;
    results.push({
      name: rawName,
      sortKey: !leadingColon && rawSortOrLabel ? rawSortOrLabel : undefined,
      kind: leadingColon ? 'link' : 'tag',
    });
  }

  // 2. HTML anchors linking directly to a category page (data-wiki-target or href="#wiki:Categoria:..." / "?uid=Categoria:...")
  const htmlLinkRegex =
    /<a\b[^>]*?(?:data-wiki-target=["']:?(?:Categoria|Category)\s*:\s*([^"'#?]+)|href=["'][^"']*?(?:#wiki:|:?\?uid=):?(?:Categoria|Category)\s*:\s*([^"'#?&]+))[^>]*>/gi;
  while ((match = htmlLinkRegex.exec(cleanContent)) !== null) {
    const rawEncoded = match[1] || match[2] || '';
    let decoded = rawEncoded;
    try {
      decoded = decodeURIComponent(rawEncoded);
    } catch {
      // Keep raw value if malformed URI
    }
    const cleanName = decoded.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanName) continue;
    results.push({
      name: cleanName,
      kind: 'link',
    });
  }

  return results;
}

/**
 * Extracts all unique display category names associated with a WikiArticle
 * (from article.categoria, article.tags, and wikitext [[Categoria:...]]).
 */
export function extractAllCategoriesFromArticle(article: WikiArticle): string[] {
  if (!article) return [];
  const seen = new Map<string, string>();

  const register = (raw?: string) => {
    if (!raw) return;
    const cleaned = raw
      .replace(/^#/, '')
      .split('|')[0]
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) return;
    const key = normalizeCategoryKey(cleaned);
    if (key && !seen.has(key)) {
      seen.set(key, cleaned);
    }
  };

  // 1. Explicit [[Categoria:...]] tags in wikitext source (preserves author tag order)
  const entries = extractCategoryEntriesFromContent(article.descricao || '');
  entries.forEach((entry) => {
    if (entry.kind === 'tag') {
      register(entry.name);
    }
  });

  // 2. Stored tags metadata
  if (Array.isArray(article.tags)) {
    article.tags.forEach((tag) => register(tag));
  }

  // 3. Explicit article.categoria field (only prepend/include 'Geral' when no other tags exist)
  if (article.categoria) {
    const catKey = normalizeCategoryKey(article.categoria);
    if (catKey && catKey !== 'geral') {
      register(article.categoria);
    }
  }

  return Array.from(seen.values());
}

/**
 * Finds an existing WikiArticle whose title represents the requested category page
 * (e.g., "Categoria:<categoryName>" or "Category:<categoryName>").
 */
export function findCategoryArticle(
  categoryName: string,
  articles: WikiArticle[]
): WikiArticle | null {
  const targetKey = normalizeCategoryKey(categoryName);
  if (!targetKey || !Array.isArray(articles)) return null;

  // Prefer exact case-insensitive match first, then normalized accent/underscore match
  const exactMatch = articles.find((art) => {
    const parsed = parseCategoryPageTitle(art?.titulo);
    return parsed !== null && parsed.toLowerCase() === categoryName.replace(/_/g, ' ').trim().toLowerCase();
  });
  if (exactMatch) return exactMatch;

  return (
    articles.find((art) => {
      const parsed = parseCategoryPageTitle(art?.titulo);
      return parsed !== null && normalizeCategoryKey(parsed) === targetKey;
    }) || null
  );
}

/**
 * Compares two resolved category members alphabetically (Portuguese collation, case-insensitive, natural numeric).
 */
export function compareMembersAlphabetically(
  a: Pick<ResolvedCategoryMember, 'sortKey' | 'title'>,
  b: Pick<ResolvedCategoryMember, 'sortKey' | 'title'>
): number {
  const primary = (a.sortKey || a.title).localeCompare(b.sortKey || b.title, 'pt-BR', {
    sensitivity: 'base',
    numeric: true,
  });
  if (primary !== 0) return primary;
  return a.title.localeCompare(b.title, 'pt-BR', {
    sensitivity: 'base',
    numeric: true,
  });
}

/**
 * Resolves all articles and pages belonging to or linking a category, sorted alphabetically.
 */
export function getPagesInCategory(
  categoryName: string,
  options: {
    articles?: WikiArticle[];
    pages?: Page[];
    excludeArticleId?: string;
  }
): ResolvedCategoryMember[] {
  const targetKey = normalizeCategoryKey(categoryName);
  if (!targetKey) return [];

  const memberMap = new Map<string, ResolvedCategoryMember>();
  const safeArticles = Array.isArray(options.articles) ? options.articles : [];
  const safePages = Array.isArray(options.pages) ? options.pages : [];

  const isSameCategoryPage = (title?: string): boolean => {
    const parsed = parseCategoryPageTitle(title);
    return parsed !== null && normalizeCategoryKey(parsed) === targetKey;
  };

  // 1. Scan WikiArticles (tags, categoria field, [[Categoria:...]], [[:Categoria:...]], HTML links)
  for (const art of safeArticles) {
    if (!art || !art.titulo) continue;
    if (options.excludeArticleId && art.id === options.excludeArticleId) continue;
    if (isSameCategoryPage(art.titulo)) continue;

    const reasons = new Set<CategoryMatchReason>();
    let customSortKey: string | undefined;

    if (art.categoria && normalizeCategoryKey(art.categoria) === targetKey) {
      reasons.add('category-field');
    }

    if (
      Array.isArray(art.tags) &&
      art.tags.some((t) => t && normalizeCategoryKey(t.replace(/^#/, '')) === targetKey)
    ) {
      reasons.add('tag');
    }

    const contentEntries = extractCategoryEntriesFromContent(art.descricao || '');
    for (const entry of contentEntries) {
      if (normalizeCategoryKey(entry.name) === targetKey) {
        if (entry.kind === 'tag') {
          reasons.add('wikitext-tag');
          if (entry.sortKey && !customSortKey) {
            customSortKey = entry.sortKey;
          }
        } else {
          reasons.add('category-link');
        }
      }
    }

    if (reasons.size === 0) continue;

    const key = normalizeTitleKey(art.titulo);
    const plainSummary = (art.resumo || art.descricao || '')
      .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
      .replace(/\{\{[^}]*\}\}/g, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[#*='`_~]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);

    memberMap.set(key, {
      id: art.id,
      title: art.titulo,
      sortKey: customSortKey || art.titulo,
      kind: 'article',
      summary: plainSummary,
      updatedAt: art.dataEdicao || art.dataCriacao,
      author: art.autor,
      matchReasons: Array.from(reasons),
      article: art,
    });
  }

  // 2. Scan PageService Pages (categories[], [[Categoria:...]], [[:Categoria:...]], HTML links)
  for (const page of safePages) {
    if (!page || !page.title) continue;
    if (isSameCategoryPage(page.title)) continue;
    if (page.namespace === 'category' && normalizeCategoryKey(page.title) === targetKey) continue;

    const reasons = new Set<CategoryMatchReason>();
    let customSortKey: string | undefined;

    if (
      Array.isArray(page.categories) &&
      page.categories.some((c) => c && normalizeCategoryKey(c) === targetKey)
    ) {
      reasons.add('tag');
    }

    const contentEntries = extractCategoryEntriesFromContent(page.content || '');
    for (const entry of contentEntries) {
      if (normalizeCategoryKey(entry.name) === targetKey) {
        if (entry.kind === 'tag') {
          reasons.add('wikitext-tag');
          if (entry.sortKey && !customSortKey) {
            customSortKey = entry.sortKey;
          }
        } else {
          reasons.add('category-link');
        }
      }
    }

    if (reasons.size === 0) continue;

    const titleKey = normalizeTitleKey(page.title);
    const existing = memberMap.get(titleKey);
    if (existing) {
      reasons.forEach((r) => {
        if (!existing.matchReasons.includes(r)) {
          existing.matchReasons.push(r);
        }
      });
      if (!existing.page) {
        existing.page = page;
      }
      continue;
    }

    const plainSummary = (page.content || '')
      .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1')
      .replace(/\{\{[^}]*\}\}/g, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[#*='`_~]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);

    memberMap.set(titleKey, {
      id: page.id,
      title: page.title,
      sortKey: customSortKey || page.title,
      kind: 'page',
      summary: plainSummary,
      updatedAt: page.updatedAt || page.createdAt,
      author: page.authorName,
      namespace: page.namespace,
      matchReasons: Array.from(reasons),
      page,
    });
  }

  return Array.from(memberMap.values()).sort(compareMembersAlphabetically);
}

/**
 * Groups an already alphabetically sorted list of category members by initial character (0-9, A-Z, #).
 */
export function groupCategoryMembersAlphabetically(
  members: ResolvedCategoryMember[]
): AlphabeticalCategoryGroup[] {
  const sorted = [...members].sort(compareMembersAlphabetically);
  const groups = new Map<string, ResolvedCategoryMember[]>();

  for (const item of sorted) {
    const basis = (item.sortKey || item.title || '').trim();
    const firstRaw = basis.charAt(0).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let letter = '#';
    if (/^[A-Z]$/.test(firstRaw)) {
      letter = firstRaw;
    } else if (/^[0-9]$/.test(firstRaw)) {
      letter = '0–9';
    }

    const bucket = groups.get(letter) || [];
    bucket.push(item);
    groups.set(letter, bucket);
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => {
      if (a === '0–9' && b !== '0–9') return -1;
      if (b === '0–9' && a !== '0–9') return 1;
      if (a === '#' && b !== '#') return 1;
      if (b === '#' && a !== '#') return -1;
      return a.localeCompare(b, 'pt-BR');
    })
    .map(([letter, items]) => ({ letter, items }));
}

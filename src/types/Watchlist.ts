/**
 * @file Watchlist.ts
 * @description Tipos para a funcionalidade de Lista de Vigilância (Watchlist) do WikiWorldWeb.
 */

export interface WatchlistItem {
  id?: string;
  userId: string;
  pageId: string;
  createdAt: string;
}

export interface WatchedPageDetail<TPage = unknown, TPageVersion = unknown> {
  pageId: string;
  page?: TPage | null;
  watchlistEntry: WatchlistItem;
  latestVersion?: TPageVersion | null;
  recentVersions?: TPageVersion[];
}

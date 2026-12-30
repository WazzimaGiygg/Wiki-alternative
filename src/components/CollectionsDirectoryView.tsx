import React, { useMemo, useState } from 'react';
import {
  FolderTree,
  FolderOpen,
  Folder,
  FolderPlus,
  Plus,
  Search,
  ChevronDown,
  ChevronRight,
  Lock,
  Database,
  Sparkles,
  ArrowLeft,
  BookOpen,
  ChevronsDown,
  ChevronsUp,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { UserProfile, WikiArticle, WikiPage } from '../types';
import {
  COLLECTION_TAXONOMY_TEMPLATES,
  MergedCollectionEntry,
  buildCollectionTree,
} from '../data/collectionsTaxonomy';
import { PermissionService } from '../services/PermissionService';

interface CollectionsDirectoryViewProps {
  pages: WikiPage[];
  articles: WikiArticle[];
  user: UserProfile | null;
  onBack: () => void;
  onSelectArticle: (articleId: string) => void;
  onSelectPage: (pageUid: string) => void;
  onCreateArticleInCollection: (collection: WikiPage) => void;
  onOpenCreateCollectionModal: (parentUid?: string | null) => void;
  onPublishTaxonomy: (items: Omit<WikiPage, 'criadoEm' | 'articleCount'>[]) => Promise<number>;
  onRequireLogin: (message: string) => void;
}

type FilterMode = 'all' | 'administrative' | 'persisted' | 'with-articles' | 'suggested';

export const CollectionsDirectoryView: React.FC<CollectionsDirectoryViewProps> = ({
  pages,
  articles,
  user,
  onBack,
  onSelectArticle,
  onSelectPage,
  onCreateArticleInCollection,
  onOpenCreateCollectionModal,
  onPublishTaxonomy,
  onRequireLogin,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [expandedRoots, setExpandedRoots] = useState<Record<string, boolean>>({});
  const [expandedArticlesFor, setExpandedArticlesFor] = useState<Record<string, boolean>>({});
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const isModeratorOrAdmin = PermissionService.isModeratorOrAdmin(user);

  const tree = useMemo(
    () => buildCollectionTree(pages, articles, true),
    [pages, articles]
  );

  const articlesByPageUid = useMemo(() => {
    const map = new Map<string, WikiArticle[]>();
    for (const art of articles) {
      if (!art?.pageUid) continue;
      const key = art.pageUid.toLowerCase();
      const list = map.get(key) || [];
      list.push(art);
      map.set(key, list);
    }
    return map;
  }, [articles]);

  const missingTaxonomyItems = useMemo(() => {
    const persistedSet = new Set(pages.map((p) => p.uid.toLowerCase()));
    return COLLECTION_TAXONOMY_TEMPLATES.filter((t) => !persistedSet.has(t.uid.toLowerCase()));
  }, [pages]);

  const administrativeCount = useMemo(
    () => tree.entries.filter((e) => Boolean(e.isAdministrative)).length,
    [tree.entries]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilter = (entry: MergedCollectionEntry, includeSubArticlesCount = false) => {
    if (filterMode === 'administrative' && !entry.isAdministrative) return false;
    if (filterMode === 'persisted' && !entry.isPersisted) return false;
    if (filterMode === 'suggested' && entry.isPersisted) return false;
    if (filterMode === 'with-articles') {
      const count = includeSubArticlesCount ? entry.directArticleCount : entry.directArticleCount;
      if (count === 0) return false;
    }
    return true;
  };

  const matchesSearch = (entry: MergedCollectionEntry) => {
    if (!normalizedQuery) return true;
    const haystack = [
      entry.titulo,
      entry.uid,
      entry.descricao,
      entry.categoria,
      ...(entry.tags || []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  };

  const filteredRoots = useMemo(() => {
    return tree.roots
      .map((node) => {
        const rootMatchesSearch = matchesSearch(node.entry);
        const filteredSubs = node.subcollections.filter((sub) => {
          const subFilterOk = matchesFilter(sub);
          if (!subFilterOk) return false;
          if (!normalizedQuery) return true;
          return rootMatchesSearch || matchesSearch(sub);
        });

        let rootPassesFilter = matchesFilter(node.entry);
        if (filterMode === 'with-articles') {
          rootPassesFilter = node.totalArticleCount > 0;
        } else if (filterMode === 'administrative') {
          rootPassesFilter = Boolean(node.entry.isAdministrative) || filteredSubs.length > 0;
        } else if (filterMode === 'persisted') {
          rootPassesFilter = node.entry.isPersisted || filteredSubs.length > 0;
        } else if (filterMode === 'suggested') {
          rootPassesFilter = !node.entry.isPersisted || filteredSubs.length > 0;
        }

        const shouldKeep =
          rootPassesFilter &&
          (!normalizedQuery || rootMatchesSearch || filteredSubs.length > 0);

        if (!shouldKeep) return null;

        return {
          ...node,
          subcollections: filteredSubs,
        };
      })
      .filter((n): n is NonNullable<typeof n> => n !== null);
  }, [tree.roots, filterMode, normalizedQuery]);

  const filteredOrphans = useMemo(() => {
    return tree.orphans.filter((entry) => matchesFilter(entry) && matchesSearch(entry));
  }, [tree.orphans, filterMode, normalizedQuery]);

  const isRootExpanded = (uid: string) => {
    if (normalizedQuery) return true;
    if (filterMode === 'administrative' || filterMode === 'with-articles' || filterMode === 'suggested') return true;
    if (expandedRoots[uid] !== undefined) return expandedRoots[uid];
    return false;
  };

  const toggleRoot = (uid: string) => {
    setExpandedRoots((prev) => ({
      ...prev,
      [uid]: !isRootExpanded(uid),
    }));
  };

  const handleExpandAll = () => {
    const next: Record<string, boolean> = {};
    for (const node of tree.roots) {
      next[node.entry.uid] = true;
    }
    setExpandedRoots(next);
  };

  const handleCollapseAll = () => {
    const next: Record<string, boolean> = {};
    for (const node of tree.roots) {
      next[node.entry.uid] = false;
    }
    setExpandedRoots(next);
  };

  const toggleArticlesPreview = (uid: string) => {
    setExpandedArticlesFor((prev) => ({
      ...prev,
      [uid]: !prev[uid],
    }));
  };

  const handlePublishMissingTaxonomy = async () => {
    if (!user || user.isGuest) {
      onRequireLogin('Faça login para publicar a estrutura de coleções e subcoleções no banco de dados.');
      return;
    }
    if (missingTaxonomyItems.length === 0) {
      setPublishFeedback({
        type: 'info',
        text: 'Todas as coleções e subcoleções da taxonomia base já estão salvas no banco de dados.',
      });
      return;
    }

    setIsPublishing(true);
    setPublishFeedback(null);
    try {
      const payload: Omit<WikiPage, 'criadoEm' | 'articleCount'>[] = missingTaxonomyItems.map((tpl) => ({
        uid: tpl.uid,
        titulo: tpl.titulo,
        descricao: tpl.descricao,
        categoria: tpl.categoria,
        icon: tpl.icon,
        tags: tpl.tags,
        parentUid: tpl.parentUid,
        isSubcollection: Boolean(tpl.isSubcollection),
        ordem: tpl.ordem,
        autor: user.displayName || user.username || 'Colaborador WikiWorldWeb',
        status: 'ativo',
      }));
      const count = await onPublishTaxonomy(payload);
      setPublishFeedback({
        type: 'success',
        text: `${count} coleção(ões) e subcoleção(ões) publicadas com sucesso no Firestore.`,
      });
    } catch (err) {
      console.error('Erro ao publicar taxonomia de coleções:', err);
      setPublishFeedback({
        type: 'error',
        text: 'Não foi possível publicar todas as coleções. Verifique sua conexão e permissões.',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleLockedClick = (entry: MergedCollectionEntry) => {
    setPublishFeedback({
      type: 'error',
      text: `A coleção "${entry.titulo}" está protegida pela moderação${entry.lockReason ? `: ${entry.lockReason}` : '.'}`,
    });
  };

  const renderStatusBadge = (entry: MergedCollectionEntry) => {
    return (
      <>
        {entry.isAdministrative && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            <ShieldCheck size={9} /> Adm
          </span>
        )}
        {entry.isPersisted ? (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <Database size={9} /> Salva
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <Sparkles size={9} /> Padrão
          </span>
        )}
      </>
    );
  };

  const renderInlineArticles = (uid: string) => {
    const list = articlesByPageUid.get(uid.toLowerCase()) || [];
    if (!expandedArticlesFor[uid]) return null;
    if (list.length === 0) {
      return (
        <div className="mt-2 px-3 py-2 rounded bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
          Nenhum artigo publicado ainda nesta coleção. Clique em <strong>+ Artigo</strong> para criar o primeiro.
        </div>
      );
    }
    return (
      <div className="mt-2 pl-2 border-l-2 border-blue-200 dark:border-blue-800 space-y-1">
        {list.slice(0, 12).map((art) => (
          <button
            key={art.id}
            type="button"
            onClick={() => onSelectArticle(art.id)}
            className="w-full text-left flex items-center justify-between gap-2 px-2 py-1 rounded text-[11px] text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-300 transition cursor-pointer"
          >
            <span className="flex items-center gap-1.5 truncate">
              <FileText size={11} className="text-blue-500 flex-shrink-0" />
              <span className="truncate font-medium">{art.titulo}</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">
              {art.idioma || 'pt'}
            </span>
          </button>
        ))}
        {list.length > 12 && (
          <button
            type="button"
            onClick={() => onSelectPage(uid)}
            className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline px-2 py-0.5 cursor-pointer"
          >
            Ver todos os {list.length} artigos...
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 pb-10">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer mb-1"
            >
              <ArrowLeft size={12} /> Voltar à Página Principal
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-serif-heading flex items-center gap-2">
              <FolderTree size={20} className="text-blue-600 dark:text-blue-400" />
              Coleções &amp; Subcoleções
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              Navegue pelas coleções principais e suas subcoleções temáticas — organizadas como categorias e
              subcategorias para evitar sobrecarga ao criar artigos. Cada item possui seu próprio botão{' '}
              <strong>+ Artigo</strong> para adicionar conteúdo diretamente no local exato.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            {missingTaxonomyItems.length > 0 && (
              <button
                type="button"
                id="btn-publish-taxonomy"
                onClick={handlePublishMissingTaxonomy}
                disabled={isPublishing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition disabled:opacity-60 cursor-pointer"
                title="Salva todas as coleções e subcoleções padrão no Firestore (documentos)"
              >
                {isPublishing ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Database size={13} />
                )}
                <span>
                  {isPublishing
                    ? 'Publicando...'
                    : `Publicar Taxonomia (${missingTaxonomyItems.length})`}
                </span>
              </button>
            )}
            <button
              type="button"
              id="btn-new-collection-from-dir"
              onClick={() => onOpenCreateCollectionModal(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition cursor-pointer"
            >
              <FolderPlus size={13} />
              <span>Nova Coleção / Subcoleção</span>
            </button>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
              Coleções Principais
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-white font-mono">
              {tree.totalRootCount}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
              Subcoleções
            </div>
            <div className="text-base font-bold text-blue-700 dark:text-blue-300 font-mono">
              {tree.totalSubcollectionCount}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
              Salvas no Banco
            </div>
            <div className="text-base font-bold text-emerald-700 dark:text-emerald-300 font-mono">
              {tree.persistedCount}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
              Estrutura Padrão
            </div>
            <div className="text-base font-bold text-amber-700 dark:text-amber-300 font-mono">
              {tree.suggestedOnlyCount}
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {publishFeedback && (
        <div
          className={`flex items-start gap-2 px-3.5 py-2.5 rounded border text-xs ${
            publishFeedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : publishFeedback.type === 'error'
              ? 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
              : 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200'
          }`}
        >
          {publishFeedback.type === 'success' ? (
            <CheckCircle2 size={15} className="flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
          )}
          <span className="flex-1">{publishFeedback.text}</span>
          <button
            type="button"
            onClick={() => setPublishFeedback(null)}
            className="text-[11px] font-bold opacity-70 hover:opacity-100 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar coleção, subcoleção, tag ou uid..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'Todas' },
              { id: 'administrative', label: `Administrativas (${administrativeCount})` },
              { id: 'persisted', label: 'Salvas no Banco' },
              { id: 'with-articles', label: 'Com Artigos' },
              { id: 'suggested', label: 'Padrão (Não Publicadas)' },
            ] as { id: FilterMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition border cursor-pointer ${
                filterMode === tab.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <div className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

          <button
            type="button"
            onClick={handleExpandAll}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
            title="Expandir todas as coleções"
          >
            <ChevronsDown size={12} /> Expandir
          </button>
          <button
            type="button"
            onClick={handleCollapseAll}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
            title="Recolher todas as coleções"
          >
            <ChevronsUp size={12} /> Recolher
          </button>
        </div>
      </div>

      {/* Tree Listing */}
      {filteredRoots.length === 0 && filteredOrphans.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg p-8 text-center space-y-2">
          <FolderTree size={28} className="mx-auto text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Nenhuma coleção encontrada para este filtro
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ajuste sua busca, limpe os filtros ou crie uma nova coleção ou subcoleção.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRoots.map(({ entry, subcollections, totalArticleCount }) => {
            const expanded = isRootExpanded(entry.uid);
            const isLockedForUser = Boolean(entry.isLocked && !isModeratorOrAdmin);

            return (
              <section
                key={entry.uid}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg overflow-hidden shadow-xs"
              >
                {/* Root Collection Row */}
                <div className="p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleRoot(entry.uid)}
                      aria-label={expanded ? `Recolher ${entry.titulo}` : `Expandir ${entry.titulo}`}
                      className="mt-0.5 p-1 rounded text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition cursor-pointer flex-shrink-0"
                    >
                      {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </button>

                    <div
                      onClick={() => toggleRoot(entry.uid)}
                      className="min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="text-base leading-none">{entry.icon || '📚'}</span>
                        {expanded ? (
                          <FolderOpen size={14} className="text-blue-600 dark:text-blue-400 flex-shrink-0" />
                        ) : (
                          <Folder size={14} className="text-slate-500 dark:text-slate-400 flex-shrink-0" />
                        )}
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white font-serif-heading">
                          {entry.titulo}
                        </h2>
                        <span className="text-[10px] font-mono text-slate-400">
                          ({entry.uid})
                        </span>
                        {renderStatusBadge(entry)}
                        {entry.isLocked && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                            <Lock size={9} /> Protegida
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {entry.descricao || 'Coleção temática da enciclopédia WikiWorldWeb.'}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                          {entry.categoria}
                        </span>
                        <span>
                          {subcollections.length} subcoleção(ões)
                        </span>
                        <span>·</span>
                        <span>
                          {entry.directArticleCount} artigo(s) na raiz
                        </span>
                        <span>·</span>
                        <span className="text-blue-700 dark:text-blue-300 font-semibold">
                          {totalArticleCount} total
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Root Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 pl-8 md:pl-0 flex-shrink-0">
                    {entry.directArticleCount > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleArticlesPreview(entry.uid)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <BookOpen size={11} />
                        <span>Artigos ({entry.directArticleCount})</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenCreateCollectionModal(entry.uid)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-slate-50 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 transition cursor-pointer"
                      title={`Criar nova subcoleção dentro de ${entry.titulo}`}
                    >
                      <FolderPlus size={11} />
                      <span>+ Subcoleção</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        isLockedForUser
                          ? handleLockedClick(entry)
                          : onCreateArticleInCollection(entry)
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold transition border cursor-pointer ${
                        isLockedForUser
                          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                          : 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-xs'
                      }`}
                      title={`Adicionar um novo artigo diretamente em ${entry.titulo}`}
                    >
                      {isLockedForUser ? <Lock size={11} /> : <Plus size={11} />}
                      <span>{isLockedForUser ? 'Protegida' : '+ Artigo'}</span>
                    </button>
                  </div>
                </div>

                {/* Expanded Area: Root direct articles + Subcollections */}
                {expanded && (
                  <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3.5 sm:px-5 py-3 space-y-2.5">
                    {renderInlineArticles(entry.uid)}

                    {subcollections.length === 0 ? (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 italic flex items-center justify-between gap-2 py-1">
                        <span>Esta coleção ainda não possui subcoleções exibidas para o filtro atual.</span>
                        <button
                          type="button"
                          onClick={() => onOpenCreateCollectionModal(entry.uid)}
                          className="text-blue-600 dark:text-blue-400 hover:underline font-semibold not-italic cursor-pointer"
                        >
                          Criar primeira subcoleção
                        </button>
                      </div>
                    ) : (
                      <div className="pl-3 sm:pl-5 border-l-2 border-slate-300 dark:border-slate-700 space-y-2">
                        {subcollections.map((sub) => {
                          const subLocked = Boolean(sub.isLocked && !isModeratorOrAdmin);
                          return (
                            <div
                              key={sub.uid}
                              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md px-3 py-2.5 hover:border-blue-400 dark:hover:border-blue-600 transition"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center flex-wrap gap-1.5">
                                    <span className="text-sm leading-none">{sub.icon || '📂'}</span>
                                    <h3
                                      onClick={() => onSelectPage(sub.uid)}
                                      className="text-xs font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                                    >
                                      {sub.titulo}
                                    </h3>
                                    <span className="text-[10px] font-mono text-slate-400">
                                      ({sub.uid})
                                    </span>
                                    {renderStatusBadge(sub)}
                                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                      · {sub.directArticleCount} artigo(s)
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                                    {sub.descricao || 'Subcoleção temática vinculada.'}
                                  </p>
                                </div>

                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => toggleArticlesPreview(sub.uid)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 cursor-pointer"
                                    title={`Ver artigos de ${sub.titulo}`}
                                  >
                                    <BookOpen size={11} />
                                    <span>Artigos ({sub.directArticleCount})</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      subLocked
                                        ? handleLockedClick(sub)
                                        : onCreateArticleInCollection(sub)
                                    }
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold transition border cursor-pointer ${
                                      subLocked
                                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                                        : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-xs'
                                    }`}
                                    title={`Adicionar novo artigo individualmente em ${sub.titulo}`}
                                  >
                                    {subLocked ? <Lock size={11} /> : <Plus size={11} />}
                                    <span>{subLocked ? 'Protegida' : '+ Artigo'}</span>
                                  </button>
                                </div>
                              </div>

                              {renderInlineArticles(sub.uid)}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}

          {/* Orphaned Subcollections (if parentUid points to a non-existent root) */}
          {filteredOrphans.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 rounded-lg p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider font-mono text-amber-700 dark:text-amber-300">
                Outras Subcoleções ({filteredOrphans.length})
              </h2>
              <div className="space-y-2">
                {filteredOrphans.map((sub) => (
                  <div
                    key={sub.uid}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded p-2.5"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span>{sub.icon || '📂'}</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {sub.titulo}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          (pai: {sub.parentUid})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{sub.descricao}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCreateArticleInCollection(sub)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer flex-shrink-0"
                    >
                      <Plus size={11} /> + Artigo
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

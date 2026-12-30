/**
 * @file CategoryListView.tsx
 * @description Exibe a listagem alfabética automática de todas as páginas e artigos vinculados a uma categoria no WikiWorldWeb.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Tag, BookOpen, Clock, ArrowLeft, Search, RefreshCw, FilePlus2, FolderOpen, FolderTree } from 'lucide-react';
import { PageService } from '../services/PageService';
import { Page, WikiArticle } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  findCategoryArticle,
  getPagesInCategory,
  groupCategoryMembersAlphabetically,
  ResolvedCategoryMember,
} from '../utils/categoryResolver';
import { findRelatedTaxonomyForCategory } from '../data/collectionsTaxonomy';

interface CategoryListViewProps {
  categoryName: string;
  allArticles?: WikiArticle[];
  onNavigateToArticle: (pageIdOrTitle: string) => void;
  onNavigateToArticleById?: (articleId: string) => void;
  onCreateCategoryPage?: (categoryName: string) => void;
  onBack?: () => void;
}

export const CategoryListView: React.FC<CategoryListViewProps> = ({
  categoryName,
  allArticles = [],
  onNavigateToArticle,
  onNavigateToArticleById,
  onCreateCategoryPage,
  onBack,
}) => {
  const { currentLanguage, isUniversalTranslationActive, translateText } = useLanguage();
  const [servicePages, setServicePages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    PageService.getAllPages()
      .then((results) => {
        if (!cancelled && Array.isArray(results)) {
          setServicePages(results);
        }
      })
      .catch((err) => {
        console.error('Erro ao carregar páginas da categoria:', err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [categoryName]);

  const existingCategoryArticle = useMemo(
    () => findCategoryArticle(categoryName, allArticles),
    [categoryName, allArticles]
  );

  const members = useMemo(
    () =>
      getPagesInCategory(categoryName, {
        articles: allArticles,
        pages: servicePages,
        excludeArticleId: existingCategoryArticle?.id,
      }),
    [categoryName, allArticles, servicePages, existingCategoryArticle?.id]
  );

  const filteredMembers = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => m.title.toLowerCase().includes(q));
  }, [members, searchFilter]);

  const groupedMembers = useMemo(
    () => groupCategoryMembersAlphabetically(filteredMembers),
    [filteredMembers]
  );

  const relatedTaxonomy = useMemo(
    () => findRelatedTaxonomyForCategory(categoryName),
    [categoryName]
  );

  const handleOpenMember = (member: ResolvedCategoryMember) => {
    if (member.kind === 'article' && member.article) {
      if (onNavigateToArticleById) {
        onNavigateToArticleById(member.article.id);
      } else {
        onNavigateToArticle(member.article.titulo);
      }
      return;
    }
    onNavigateToArticle(member.title);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 font-sans space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar</span>
            </button>
          )}
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-600 text-white shadow-xs">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Categoria: {isUniversalTranslationActive ? translateText(categoryName, currentLanguage.code) : categoryName}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Páginas e artigos com a tag ou link desta categoria, em ordem alfabética automática
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
            {members.length} {members.length === 1 ? 'página' : 'páginas'} (A–Z)
          </span>

          {existingCategoryArticle ? (
            <button
              type="button"
              onClick={() => handleOpenMember({
                id: existingCategoryArticle.id,
                title: existingCategoryArticle.titulo,
                sortKey: existingCategoryArticle.titulo,
                kind: 'article',
                matchReasons: [],
                article: existingCategoryArticle,
              })}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Abrir página da categoria</span>
            </button>
          ) : (
            onCreateCategoryPage && (
              <button
                type="button"
                onClick={() => onCreateCategoryPage(categoryName)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Criar página Categoria:{categoryName}</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Busca rápida */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Filtrar páginas nesta categoria..."
          className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Subcategorias / categoria pai relacionadas da taxonomia */}
      {(relatedTaxonomy.parent || relatedTaxonomy.subcategories.length > 0) && (
        <section
          aria-label="Subcategorias relacionadas"
          className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              <FolderTree className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>
                {relatedTaxonomy.parent
                  ? 'Categoria pai e subcategorias relacionadas'
                  : `Subcategorias (${relatedTaxonomy.subcategories.length})`}
              </span>
            </div>
            {relatedTaxonomy.parent && (
              <button
                type="button"
                onClick={() => onNavigateToArticle(`Categoria:${relatedTaxonomy.parent!.titulo}`)}
                className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                {relatedTaxonomy.parent.icon} {relatedTaxonomy.parent.titulo} ↑
              </button>
            )}
          </div>
          {relatedTaxonomy.subcategories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {relatedTaxonomy.subcategories.map((sub) => (
                <button
                  key={sub.uid}
                  type="button"
                  onClick={() => onNavigateToArticle(`Categoria:${sub.titulo}`)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 transition cursor-pointer"
                  title={sub.descricao}
                >
                  <span>{sub.icon}</span>
                  <span>{sub.titulo}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Lista alfabética agrupada */}
      {loading && members.length === 0 ? (
        <div className="p-12 text-center text-slate-500 space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-600" />
          <p className="text-xs font-medium">Carregando artigos da categoria...</p>
        </div>
      ) : groupedMembers.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
          <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            Nenhuma página encontrada nesta categoria
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Adicione <code>[[Categoria:{categoryName}]]</code> ou um link{' '}
            <code>[[:Categoria:{categoryName}]]</code> ao editar qualquer artigo para citá-lo aqui automaticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedMembers.map((group) => (
            <div key={group.letter} className="space-y-2.5">
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-1">
                <span className="text-sm font-bold font-mono text-emerald-700 dark:text-emerald-400">
                  {group.letter}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  ({group.items.length})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {group.items.map((member) => (
                  <div
                    key={`${member.kind}-${member.id}`}
                    onClick={() => handleOpenMember(member)}
                    className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-emerald-500/50 hover:shadow-xs transition-all cursor-pointer group flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors break-words">
                        {isUniversalTranslationActive ? translateText(member.title, currentLanguage.code) : member.title}
                      </h3>
                      {member.summary && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                          {member.summary}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/60 text-[10px] text-slate-400">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {member.updatedAt
                            ? new Date(member.updatedAt).toLocaleDateString('pt-BR')
                            : 'Enciclopédia'}
                        </span>
                      </div>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 group-hover:underline">
                        Ler artigo →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

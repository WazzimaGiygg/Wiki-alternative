import React, { useEffect, useState } from 'react';
import {
  X,
  User,
  Building,
  Award,
  BookOpen,
  ExternalLink,
  Download,
  RefreshCw,
  Users,
  Globe,
  Check,
  AlertCircle,
} from 'lucide-react';
import { AcademicPublication } from '../types/academic';
import {
  ExternalScholarAuthorProfile,
  fetchScholarAuthorProfile,
} from '../services/academicRepoService';
import { sanitizeExternalAcademicUrl } from '../utils/scholarQuery';

interface AcademicAuthorProfileModalProps {
  authorName: string | null;
  localPublications: AcademicPublication[];
  onClose: () => void;
  onSelectAuthor: (name: string) => void;
  onOpenPublication: (pub: AcademicPublication) => void;
  onImportGlobalWork?: (pub: AcademicPublication) => Promise<void> | void;
}

export const AcademicAuthorProfileModal: React.FC<AcademicAuthorProfileModalProps> = ({
  authorName,
  localPublications,
  onClose,
  onSelectAuthor,
  onOpenPublication,
  onImportGlobalWork,
}) => {
  const [profile, setProfile] = useState<ExternalScholarAuthorProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importedIds, setImportedIds] = useState<Record<string, boolean>>({});
  const [importingId, setImportingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authorName) {
      setProfile(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);
    fetchScholarAuthorProfile(authorName, localPublications)
      .then((res) => {
        if (!cancelled) setProfile(res);
      })
      .catch((err: any) => {
        if (!cancelled) setErrorMsg(err?.message || 'Falha ao consultar perfil do pesquisador.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authorName, localPublications]);

  if (!authorName) return null;

  const maxCitedYear = Math.max(
    1,
    ...(profile?.countsByYear.map((row) => row.citedByCount) || [1])
  );

  const handleImportWork = async (work: AcademicPublication) => {
    if (!onImportGlobalWork) return;
    setImportingId(work.id);
    try {
      await onImportGlobalWork(work);
      setImportedIds((prev) => ({ ...prev, [work.id]: true }));
    } finally {
      setImportingId(null);
    }
  };

  const scholarProfileSearchUrl = `https://scholar.google.com/scholar?q=author:${encodeURIComponent(
    `"${authorName}"`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-950/60">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-blue-700 text-white font-serif font-bold text-lg flex items-center justify-center shrink-0">
              {authorName.trim().charAt(0).toUpperCase() || <User className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-serif font-bold text-slate-900 dark:text-slate-50 truncate">
                {profile?.name || authorName}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                {profile?.affiliation && (
                  <span className="inline-flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate max-w-md">{profile.affiliation}</span>
                  </span>
                )}
                {profile?.orcid && (
                  <a
                    href={sanitizeExternalAcademicUrl(
                      profile.orcid.startsWith('http')
                        ? profile.orcid
                        : `https://orcid.org/${profile.orcid}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>ORCID</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <a
                  href={scholarProfileSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline font-medium"
                >
                  <span>Google Acadêmico</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            aria-label="Fechar perfil do pesquisador"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="py-16 text-center space-y-3 text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-7 h-7 animate-spin text-blue-600 mx-auto" />
              <p className="text-xs font-medium">
                Consultando métricas bibliométricas e produção científica (OpenAlex & Acervo Local)...
              </p>
            </div>
          ) : errorMsg ? (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          ) : profile ? (
            <>
              {/* Tabela Bibliométrica estilo Google Acadêmico */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Citações Totais
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                    {profile.citedByCount.toLocaleString('pt-BR')}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Índice h
                  </div>
                  <div className="text-2xl font-bold text-blue-700 dark:text-blue-400 mt-1 tabular-nums">
                    {profile.hIndex}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Índice i10
                  </div>
                  <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                    {profile.i10Index}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Obras Indexadas
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 tabular-nums">
                    {profile.worksCount.toLocaleString('pt-BR')}
                  </div>
                </div>
              </div>

              {/* Áreas de Pesquisa e Evolução Anual */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.countsByYear.length > 0 && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-500" />
                      Citações por Ano
                    </h3>
                    <div className="flex items-end gap-2 h-28 pt-2">
                      {profile.countsByYear.map((row) => {
                        const pct = Math.max(8, Math.round((row.citedByCount / maxCitedYear) * 100));
                        return (
                          <div
                            key={row.year}
                            className="flex-1 flex flex-col items-center justify-end gap-1 min-w-0"
                            title={`${row.year}: ${row.citedByCount} citações (${row.worksCount} obras)`}
                          >
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                              {row.citedByCount > 999
                                ? `${(row.citedByCount / 1000).toFixed(1)}k`
                                : row.citedByCount}
                            </span>
                            <div
                              className="w-full max-w-[32px] rounded-t bg-blue-600/85 dark:bg-blue-500/85 transition-all"
                              style={{ height: `${pct}%` }}
                            />
                            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                              {row.year}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
                  {profile.topics.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 mb-2">
                        Linhas de Pesquisa
                      </h3>
                      <div className="flex flex-wrap gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {profile.topics.map((t, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"
                          >
                            {t.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {profile.coauthors.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        Coautores Frequentes
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.coauthors.map((co, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => onSelectAuthor(co)}
                            className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
                          >
                            {co}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Obras no Acervo Wiki Universitário */}
              {profile.localWorks.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    No Repositório Wiki Universitário ({profile.localWorks.length})
                  </h3>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    {profile.localWorks.map((work) => (
                      <div
                        key={work.id}
                        className="p-3.5 bg-white dark:bg-slate-900 flex items-start justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              onOpenPublication(work);
                              onClose();
                            }}
                            className="text-sm font-serif font-bold text-blue-700 dark:text-blue-400 hover:underline text-left"
                          >
                            {work.titulo}
                          </button>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {work.periodicoOuEvento || work.universidadeOuInstituicao} · {work.anoPublicacao}
                          </div>
                        </div>
                        <span className="text-xs font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0 tabular-nums">
                          {work.totalCitacoes} cit.
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Produção Global Indexada (OpenAlex) */}
              {profile.globalWorks.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-emerald-600" />
                    Obras Indexadas na Rede Científica Global ({profile.globalWorks.length})
                  </h3>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                    {profile.globalWorks.map((work) => {
                      const isAlreadyLocal = localPublications.some(
                        (lp) =>
                          (work.doi && lp.doi && lp.doi.toLowerCase() === work.doi.toLowerCase()) ||
                          lp.titulo.toLowerCase() === work.titulo.toLowerCase()
                      );
                      const isImported = isAlreadyLocal || importedIds[work.id];
                      return (
                        <div
                          key={work.id}
                          className="p-3.5 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-serif font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {work.titulo}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {work.autores.map((a) => a.nome).slice(0, 4).join(', ')} ·{' '}
                              {work.periodicoOuEvento || 'Publicação Científica'} · {work.anoPublicacao} ·{' '}
                              <span className="font-mono tabular-nums">{work.totalCitacoes} cit.</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onOpenPublication(work);
                                onClose();
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 whitespace-nowrap"
                            >
                              Ler
                            </button>
                            {onImportGlobalWork && (
                              <button
                                type="button"
                                disabled={isImported || importingId === work.id}
                                onClick={() => handleImportWork(work)}
                                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-60 flex items-center gap-1 whitespace-nowrap"
                              >
                                {isImported ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>No Acervo</span>
                                  </>
                                ) : importingId === work.id ? (
                                  <>
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                    <span>Importando...</span>
                                  </>
                                ) : (
                                  <>
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Importar</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  KeyRound,
  Lock,
  LogIn,
  Search,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { UserProfile, WikiArticle, WikiPage } from '../types';
import {
  AUTHORIZED_ACCESS_LEVEL_LABELS,
  AUTHORIZED_PAGE_CATALOG,
  AuthorizedPageCatalogEntry,
  evaluatePageAuthorization,
  getUserAccessContext,
  hasRequiredAccessLevel,
} from '../utils/authorizedAccess';
import { getAuthSafe } from '../services/firebase';

interface AuthorizedAccessViewProps {
  currentUser: UserProfile | null;
  articles: WikiArticle[];
  pages: WikiPage[];
  onNavigateByUid: (uid: string) => void;
  onNavigateBack: () => void;
  onLoginClick: () => void;
}

export const AuthorizedAccessView: React.FC<AuthorizedAccessViewProps> = ({
  currentUser,
  articles,
  pages,
  onNavigateByUid,
  onNavigateBack,
  onLoginClick,
}) => {
  const [targetInput, setTargetInput] = useState('Special:AuthorizedAccess');
  const [filterQuery, setFilterQuery] = useState('');
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  const emailVerified = Boolean(getAuthSafe()?.currentUser?.emailVerified);
  const accessCtx = useMemo(
    () => getUserAccessContext(currentUser, { emailVerified }),
    [currentUser, emailVerified]
  );

  const evaluation = useMemo(
    () =>
      evaluatePageAuthorization(targetInput, currentUser, articles, pages, {
        emailVerified,
      }),
    [targetInput, currentUser, articles, pages, emailVerified]
  );

  const authorizedEntries = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return AUTHORIZED_PAGE_CATALOG.filter((entry) => {
      if (!hasRequiredAccessLevel(entry.requiredLevel, accessCtx)) {
        return false;
      }
      if (!q) return true;
      return (
        entry.label.toLowerCase().includes(q) ||
        entry.uid.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [accessCtx, filterQuery]);

  const groupedEntries = useMemo(() => {
    const map = new Map<string, AuthorizedPageCatalogEntry[]>();
    authorizedEntries.forEach((entry) => {
      const list = map.get(entry.category) || [];
      list.push(entry);
      map.set(entry.category, list);
    });
    return Array.from(map.entries());
  }, [authorizedEntries]);

  const handleCopyLink = async (uid: string, link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedUid(uid);
      setTimeout(() => setCopiedUid(null), 2000);
    } catch {
      setCopiedUid(null);
    }
  };

  const renderStatusBadge = () => {
    switch (evaluation.status) {
      case 'authorized':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 size={14} />
            Autorizado
          </span>
        );
      case 'login_required':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <LogIn size={14} />
            Requer login
          </span>
        );
      case 'restricted':
      case 'banned':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
            <Lock size={14} />
            Acesso restrito
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <AlertTriangle size={14} />
            Não encontrada
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onNavigateBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft size={14} />
            Voltar
          </button>
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <KeyRound className="text-blue-600 dark:text-blue-400" size={22} />
              Link Dedicado de Acesso Autorizado
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Verifique sua autorização e abra ou copie o link direto de qualquer página permitida para o seu perfil.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
          <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400" />
          <span className="text-slate-500 dark:text-slate-400">Perfil atual:</span>
          <span className="font-semibold text-slate-900 dark:text-white">{accessCtx.roleLabel}</span>
          {!accessCtx.isAuthenticated && (
            <button
              onClick={onLoginClick}
              className="ml-2 rounded bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
            >
              Entrar
            </button>
          )}
        </div>
      </div>

      {/* Verificador de Link Direto */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <label
          htmlFor="authorized-target-uid"
          className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400"
        >
          Destino ou UID da página
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="authorized-target-uid"
              type="text"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              placeholder="Ex: Special:Notifications, Special:AdminDashboard, art-1, User:Nome"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <button
            onClick={() => handleCopyLink(evaluation.canonicalUid, evaluation.dedicatedLink)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copiedUid === evaluation.canonicalUid ? (
              <>
                <Check size={14} className="text-emerald-600" />
                Link copiado
              </>
            ) : (
              <>
                <Copy size={14} />
                Copiar link
              </>
            )}
          </button>
          <button
            disabled={!evaluation.allowed}
            onClick={() => onNavigateByUid(evaluation.canonicalUid)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ExternalLink size={14} />
            Abrir página
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/60">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {evaluation.label}
              </span>
              {renderStatusBadge()}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">{evaluation.reason}</p>
            <p className="font-mono text-[11px] text-slate-500 break-all">
              {evaluation.dedicatedLink}
            </p>
          </div>
          <div className="text-left text-[11px] text-slate-500 sm:text-right dark:text-slate-400">
            <div>Nível exigido:</div>
            <div className="font-semibold text-slate-700 dark:text-slate-300">
              {AUTHORIZED_ACCESS_LEVEL_LABELS[evaluation.requiredLevel]}
            </div>
            {evaluation.status === 'login_required' && (
              <button
                onClick={onLoginClick}
                className="mt-2 inline-flex items-center gap-1 rounded bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
              >
                <LogIn size={12} />
                Fazer login
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Catálogo de páginas autorizadas */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Páginas autorizadas para o seu perfil ({authorizedEntries.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Apenas páginas que você tem autorização para acessar são listadas abaixo.
            </p>
          </div>
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filtrar páginas autorizadas..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 sm:w-64 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        {groupedEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
            Nenhuma página autorizada corresponde ao filtro informado.
          </div>
        ) : (
          groupedEntries.map(([category, entries]) => (
            <div key={category} className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {category}
              </h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {entries.map((entry) => {
                  const directLink =
                    typeof window !== 'undefined'
                      ? `${window.location.origin}/?uid=${encodeURIComponent(entry.uid)}&access=direct`
                      : `/?uid=${encodeURIComponent(entry.uid)}&access=direct`;

                  return (
                    <div
                      key={entry.uid}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {entry.label}
                          </h4>
                          <span className="shrink-0 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            Liberado
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {entry.description}
                        </p>
                        <p className="font-mono text-[10px] text-slate-400">{entry.uid}</p>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => onNavigateByUid(entry.uid)}
                          className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                        >
                          <ExternalLink size={12} />
                          Acessar
                        </button>
                        <button
                          onClick={() => handleCopyLink(entry.uid, directLink)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          {copiedUid === entry.uid ? (
                            <>
                              <Check size={12} className="text-emerald-600" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              Copiar link
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  Bell,
  Plus,
  Trash2,
  RefreshCw,
  ExternalLink,
  Search,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  AcademicPublication,
  AcademicResearchAlert,
} from '../types/academic';
import { checkScholarAlertMatches } from '../services/academicRepoService';
import {
  buildGoogleScholarAlertUrl,
  ScholarSearchField,
} from '../utils/scholarQuery';

const STORAGE_KEY_ALERTS = 'wiki_academic_research_alerts_v1';

interface AcademicResearchAlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  localPublications: AcademicPublication[];
  onRunQuery: (queryText: string) => void;
}

export const AcademicResearchAlertsModal: React.FC<AcademicResearchAlertsModalProps> = ({
  isOpen,
  onClose,
  localPublications,
  onRunQuery,
}) => {
  const [alerts, setAlerts] = useState<AcademicResearchAlert[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ALERTS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [newQuery, setNewQuery] = useState('');
  const [newScope, setNewScope] = useState<ScholarSearchField>('all');
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [checkingAll, setCheckingAll] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ALERTS, JSON.stringify(alerts));
    } catch {
      // ignora erro de quota
    }
  }, [alerts]);

  if (!isOpen) return null;

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newQuery.trim();
    if (!cleaned) return;
    const nowIso = new Date().toISOString();
    const createdId = `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let matches = 0;
    try {
      matches = await checkScholarAlertMatches(cleaned, nowIso, localPublications);
    } catch {
      matches = 0;
    }

    const entry: AcademicResearchAlert = {
      id: createdId,
      query: cleaned,
      scope: newScope,
      createdAt: nowIso,
      lastCheckedAt: nowIso,
      latestMatchCount: matches,
    };

    setAlerts((prev) => [entry, ...prev]);
    setNewQuery('');
    setStatusMessage(`Alerta "${cleaned}" criado (${matches.toLocaleString('pt-BR')} resultados no radar).`);
  };

  const handleCheckSingle = async (alert: AcademicResearchAlert) => {
    setCheckingId(alert.id);
    try {
      const count = await checkScholarAlertMatches(
        alert.query,
        alert.lastCheckedAt || alert.createdAt,
        localPublications
      );
      const nowIso = new Date().toISOString();
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alert.id
            ? { ...a, lastCheckedAt: nowIso, latestMatchCount: count }
            : a
        )
      );
      setStatusMessage(`Alerta "${alert.query}" verificado: ${count.toLocaleString('pt-BR')} resultados.`);
    } finally {
      setCheckingId(null);
    }
  };

  const handleCheckAll = async () => {
    if (alerts.length === 0) return;
    setCheckingAll(true);
    try {
      const updated = await Promise.all(
        alerts.map(async (alert) => {
          try {
            const count = await checkScholarAlertMatches(
              alert.query,
              alert.lastCheckedAt || alert.createdAt,
              localPublications
            );
            return {
              ...alert,
              lastCheckedAt: new Date().toISOString(),
              latestMatchCount: count,
            };
          } catch {
            return alert;
          }
        })
      );
      setAlerts(updated);
      setStatusMessage(`${updated.length} alerta(s) de pesquisa atualizados.`);
    } finally {
      setCheckingAll(false);
    }
  };

  const handleDelete = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-slate-900 dark:text-slate-50">
                Alertas de Pesquisa Acadêmica
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monitore novas publicações científicas (Acervo Local + OpenAlex) e gere alertas no Google Acadêmico.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            aria-label="Fechar alertas de pesquisa"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Criar novo alerta */}
          <form
            onSubmit={handleCreateAlert}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3"
          >
            <div className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
              Novo Alerta de Monitoramento
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newQuery}
                onChange={(e) => setNewQuery(e.target.value)}
                placeholder='Ex: "scielo" epidemiologia OR author:"Silva"'
                className="flex-1 px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <select
                value={newScope}
                onChange={(e) => setNewScope(e.target.value as ScholarSearchField)}
                className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="all">Qualquer campo</option>
                <option value="title">Apenas Título</option>
                <option value="author">Autor</option>
                <option value="abstract">Resumo</option>
              </select>
              <button
                type="submit"
                disabled={!newQuery.trim()}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Criar Alerta</span>
              </button>
            </div>
          </form>

          {statusMessage && (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Lista de Alertas */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Alertas Salvos ({alerts.length})
              </h3>
              {alerts.length > 0 && (
                <button
                  type="button"
                  onClick={handleCheckAll}
                  disabled={checkingAll}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${checkingAll ? 'animate-spin' : ''}`} />
                  <span>Verificar Todos Agora</span>
                </button>
              )}
            </div>

            {alerts.length === 0 ? (
              <div className="py-10 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                Nenhum alerta configurado ainda. Crie acima para acompanhar tópicos, autores ou periódicos.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 break-all">
                        {alert.query}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                        <span>Escopo: {alert.scope}</span>
                        <span>·</span>
                        <span className="tabular-nums">
                          {alert.latestMatchCount.toLocaleString('pt-BR')} resultados
                        </span>
                        <span>·</span>
                        <span>
                          Verificado em {new Date(alert.lastCheckedAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          onRunQuery(alert.query);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 flex items-center gap-1"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>Filtrar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCheckSingle(alert)}
                        disabled={checkingId === alert.id}
                        className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                        title="Verificar correspondências recentes"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${checkingId === alert.id ? 'animate-spin' : ''}`}
                        />
                      </button>

                      <a
                        href={buildGoogleScholarAlertUrl(alert.query)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
                        title="Configurar alerta por e-mail no Google Acadêmico"
                      >
                        <span>Google Alert</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDelete(alert.id)}
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Remover alerta"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

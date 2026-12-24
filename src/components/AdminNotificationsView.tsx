import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Eye,
  EyeOff,
  CheckCheck,
  ShieldAlert,
  AtSign,
  ShieldCheck,
  FileText,
  User as UserIcon,
  Search,
  RefreshCw,
} from 'lucide-react';
import { NotificationItem, UserProfile } from '../types';
import { StorageService } from '../services/storageService';

interface AdminNotificationsViewProps {
  currentUser: UserProfile | null;
  onNavigateToUser?: (identifier: string) => void;
  onSelectArticle?: (articleId: string) => void;
  onBack?: () => void;
}

type AdminNotifFilter = 'all' | 'unseen' | 'seen' | 'spam' | 'mentions';

function formatDate(raw?: string): string {
  if (!raw) return '—';
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw;
  return new Date(parsed).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isSpamNotif(n: NotificationItem): boolean {
  return (
    n.category === 'spam_alert' ||
    n.category === 'bot_alert' ||
    n.id?.startsWith('spam-')
  );
}

function isMentionNotif(n: NotificationItem): boolean {
  return n.category === 'user_mention' || n.id?.startsWith('mention-');
}

export const AdminNotificationsView: React.FC<AdminNotificationsViewProps> = ({
  currentUser,
  onNavigateToUser,
  onSelectArticle,
}) => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<AdminNotifFilter>('all');
  const [search, setSearch] = useState('');
  const [markingId, setMarkingId] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    const unsub = StorageService.subscribeToAllNotificationsForAdmin((list) => {
      setItems(list);
      setIsLoading(false);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const counts = useMemo(() => {
    const unseen = items.filter((n) => !n.seen).length;
    const seen = items.filter((n) => Boolean(n.seen)).length;
    const spam = items.filter(isSpamNotif).length;
    const mentions = items.filter(isMentionNotif).length;
    return { total: items.length, unseen, seen, spam, mentions };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((n) => {
      if (filter === 'unseen' && n.seen) return false;
      if (filter === 'seen' && !n.seen) return false;
      if (filter === 'spam' && !isSpamNotif(n)) return false;
      if (filter === 'mentions' && !isMentionNotif(n)) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q) ||
        (n.senderName || '').toLowerCase().includes(q) ||
        (n.articleTitle || '').toLowerCase().includes(q) ||
        (n.recipientUid || '').toLowerCase().includes(q)
      );
    });
  }, [items, filter, search]);

  const handleMarkSeen = async (notif: NotificationItem) => {
    setMarkingId(notif.id);
    try {
      await StorageService.markNotificationSeen(notif.id, currentUser);
      setItems((prev) =>
        prev.map((item) => {
          const same = item.id === notif.id;
          const sameGroup = Boolean(notif.groupId && item.groupId === notif.groupId);
          const sameSource =
            Boolean(
              notif.sourceNotificationId &&
                (item.id === notif.sourceNotificationId ||
                  item.sourceNotificationId === notif.sourceNotificationId)
            ) || item.sourceNotificationId === notif.id;
          if (!same && !sameGroup && !sameSource) return item;
          return {
            ...item,
            read: true,
            seen: true,
            seenAt: item.seenAt || new Date().toISOString(),
            seenByUid: item.seenByUid || currentUser?.uid,
            seenByName:
              item.seenByName ||
              currentUser?.displayName ||
              currentUser?.username ||
              'Admin',
          };
        })
      );
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Notificações da Administração & Burocratas
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
                  WAL.18.C.123412.7EA
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Acompanhe alertas de spam ignorados, menções e avisos do sistema. Quando um usuário
                clica em <strong>Visto</strong>, o status é sincronizado automaticamente aqui e vice-versa.
              </p>
            </div>
          </div>
        </div>

        {/* Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-slate-500">Total</div>
            <div className="text-base font-bold font-mono text-slate-900 dark:text-white">
              {counts.total}
            </div>
          </div>
          <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-300">
              Não vistos
            </div>
            <div className="text-base font-bold font-mono text-amber-700 dark:text-amber-300">
              {counts.unseen}
            </div>
          </div>
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-300">
              Vistos
            </div>
            <div className="text-base font-bold font-mono text-emerald-700 dark:text-emerald-300">
              {counts.seen}
            </div>
          </div>
          <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/40 px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-rose-700 dark:text-rose-300">
              Alertas Spam
            </div>
            <div className="text-base font-bold font-mono text-rose-700 dark:text-rose-300">
              {counts.spam}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-indigo-700 dark:text-indigo-300">
              Menções
            </div>
            <div className="text-base font-bold font-mono text-indigo-700 dark:text-indigo-300">
              {counts.mentions}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `Todas (${counts.total})` },
                { id: 'unseen', label: `Não vistos (${counts.unseen})` },
                { id: 'seen', label: `Vistos (${counts.seen})` },
                { id: 'spam', label: `Alertas de Spam (${counts.spam})` },
                { id: 'mentions', label: `Menções (${counts.mentions})` },
              ] as { id: AdminNotifFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  filter === tab.id
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-auto sm:min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por artigo, usuário..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Feed */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>Carregando notificações sincronizadas...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-10 text-center text-xs text-slate-500 dark:text-slate-400">
          Nenhuma notificação encontrada para os filtros selecionados.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((notif) => {
            const spam = isSpamNotif(notif);
            const mention = isMentionNotif(notif);
            const isSeen = Boolean(notif.seen);

            return (
              <article
                key={notif.id}
                className={`bg-white dark:bg-slate-800 border rounded-xl p-4 shadow-xs transition ${
                  spam && !isSeen
                    ? 'border-rose-400 dark:border-rose-600 bg-rose-50/30 dark:bg-rose-950/20'
                    : !isSeen
                    ? 'border-amber-300 dark:border-amber-600 bg-amber-50/20 dark:bg-amber-950/15'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                      spam
                        ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                        : mention
                        ? 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                        : 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    {spam ? (
                      <ShieldAlert className="w-4 h-4" />
                    ) : mention ? (
                      <AtSign className="w-4 h-4" />
                    ) : notif.category === 'lgpd' ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : (
                      <Bell className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white break-words">
                          {notif.title}
                        </h3>
                        {spam && (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 font-bold">
                            Spam / Bot
                          </span>
                        )}
                        {notif.targetAudience === 'bureaucrat' && (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-bold">
                            Burocrata
                          </span>
                        )}
                        {notif.targetAudience === 'admin' && (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-300 font-bold">
                            Admin
                          </span>
                        )}
                        {isSeen ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            <Eye className="w-3 h-3" /> Visto
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            <EyeOff className="w-3 h-3" /> Não visto
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        {formatDate(notif.date)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                      {notif.message}
                    </p>

                    {isSeen && (notif.seenByName || notif.seenAt) && (
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>
                          Visto por <strong>{notif.seenByName || 'usuário'}</strong>
                          {notif.seenAt ? ` em ${formatDate(notif.seenAt)}` : ''}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {notif.articleId && onSelectArticle && (
                        <button
                          type="button"
                          onClick={() => onSelectArticle(notif.articleId!)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Abrir Artigo</span>
                        </button>
                      )}

                      {notif.senderUid &&
                        notif.senderUid !== 'bot-anti-spam' &&
                        notif.senderUid !== 'editor-local' &&
                        onNavigateToUser && (
                          <button
                            type="button"
                            onClick={() => onNavigateToUser(notif.senderUid!)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                          >
                            <UserIcon className="w-3 h-3" />
                            <span>Perfil de {notif.senderName || 'editor'}</span>
                          </button>
                        )}

                      {!isSeen && (
                        <button
                          type="button"
                          disabled={markingId === notif.id}
                          onClick={() => void handleMarkSeen(notif)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer disabled:opacity-50"
                        >
                          <Eye className="w-3 h-3" />
                          <span>{markingId === notif.id ? 'Marcando...' : 'Visto'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

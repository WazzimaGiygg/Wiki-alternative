import React, { useMemo, useState } from 'react';
import {
  Bell,
  AtSign,
  CheckCheck,
  Check,
  ArrowLeft,
  ShieldCheck,
  FileText,
  User as UserIcon,
  History,
  Sparkles,
  LogIn,
  Eye,
  EyeOff,
  ShieldAlert,
} from 'lucide-react';
import type { NotificationItem, UserProfile } from '../types';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  user: UserProfile | null;
  onBack: () => void;
  onMarkAllRead: () => void;
  onMarkRead: (notificationId: string) => void;
  onMarkSeen?: (notificationId: string) => void;
  onNotificationClick: (notif: NotificationItem) => void;
  onOpenUserPage: (identifier: string) => void;
  onOpenLoginModal: () => void;
  onOpenMyData: () => void;
}

type NotificationFilter = 'all' | 'unseen' | 'seen' | 'spam' | 'mentions' | 'unread' | 'system';

function formatNotifDate(rawDate: string): string {
  if (!rawDate) return '';
  if (rawDate === 'Agora') return 'Agora';
  const parsed = Date.parse(rawDate);
  if (Number.isNaN(parsed)) return rawDate;
  return new Date(parsed).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isMentionNotif(n: NotificationItem): boolean {
  return n.category === 'user_mention' || n.id?.startsWith('mention-');
}

function isLgpdNotif(n: NotificationItem): boolean {
  return (
    n.category === 'lgpd' ||
    n.id?.startsWith('lgpd-') ||
    n.link === '#mydata' ||
    n.title.toLowerCase().includes('lgpd') ||
    n.title.toLowerCase().includes('privacidade')
  );
}

function isSpamNotif(n: NotificationItem): boolean {
  return (
    n.category === 'spam_alert' ||
    n.category === 'bot_alert' ||
    n.id?.startsWith('spam-')
  );
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  user,
  onBack,
  onMarkAllRead,
  onMarkRead,
  onMarkSeen,
  onNotificationClick,
  onOpenUserPage,
  onOpenLoginModal,
  onOpenMyData,
}) => {
  const [filter, setFilter] = useState<NotificationFilter>('all');

  const counts = useMemo(() => {
    const mentions = notifications.filter(isMentionNotif).length;
    const unread = notifications.filter((n) => !n.read).length;
    const unseen = notifications.filter((n) => !n.seen).length;
    const seen = notifications.filter((n) => Boolean(n.seen)).length;
    const spam = notifications.filter(isSpamNotif).length;
    const unreadMentions = notifications.filter((n) => !n.read && isMentionNotif(n)).length;
    const system = notifications.filter((n) => !isMentionNotif(n) && !isSpamNotif(n)).length;
    return { total: notifications.length, mentions, unread, unseen, seen, spam, unreadMentions, system };
  }, [notifications]);

  const filtered = useMemo(() => {
    if (filter === 'unseen') return notifications.filter((n) => !n.seen);
    if (filter === 'seen') return notifications.filter((n) => Boolean(n.seen));
    if (filter === 'spam') return notifications.filter(isSpamNotif);
    if (filter === 'mentions') return notifications.filter(isMentionNotif);
    if (filter === 'unread') return notifications.filter((n) => !n.read);
    if (filter === 'system') return notifications.filter((n) => !isMentionNotif(n) && !isSpamNotif(n));
    return notifications;
  }, [notifications, filter]);

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-10">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer mb-1"
            >
              <ArrowLeft size={12} /> Voltar à Página Principal
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-serif-heading flex items-center gap-2">
              <Bell size={20} className="text-blue-600 dark:text-blue-400" />
              Página de Notificações
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              Acompanhe todas as referências e menções feitas ao seu usuário em artigos da enciclopédia,
              além de avisos de atualizações e privacidade (LGPD).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={onOpenMyData}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition cursor-pointer"
            >
              <ShieldCheck size={13} />
              <span>Preferências LGPD</span>
            </button>

            {counts.unread > 0 && (
              <button
                type="button"
                id="btn-notifications-mark-all"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition cursor-pointer"
              >
                <CheckCheck size={13} />
                <span>Marcar todas como lidas ({counts.unread})</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
              Total
            </div>
            <div className="text-base font-bold font-mono text-slate-900 dark:text-white">
              {counts.total}
            </div>
          </div>
          <div className="bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-indigo-700 dark:text-indigo-300">
              Menções (@)
            </div>
            <div className="text-base font-bold font-mono text-indigo-700 dark:text-indigo-300">
              {counts.mentions}
            </div>
          </div>
          <div className="bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-blue-700 dark:text-blue-300">
              Não lidas
            </div>
            <div className="text-base font-bold font-mono text-blue-700 dark:text-blue-300">
              {counts.unread}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded px-3 py-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
              Sistema / LGPD
            </div>
            <div className="text-base font-bold font-mono text-slate-800 dark:text-slate-200">
              {counts.system}
            </div>
          </div>
        </div>
      </div>

      {/* Login reminder if guest/logged out */}
      {(!user || user.isGuest) && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-amber-900 dark:text-amber-200">
            <strong>Faça login</strong> para receber em tempo real as notificações quando outros editores
            referenciarem seu usuário em artigos.
          </div>
          <button
            type="button"
            onClick={onOpenLoginModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex-shrink-0 cursor-pointer"
          >
            <LogIn size={13} /> Entrar na Conta
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg p-2.5 flex flex-wrap items-center gap-1.5 shadow-xs">
        {(
          [
            { id: 'all', label: `Todas (${counts.total})` },
            { id: 'unseen', label: `Não vistos (${counts.unseen})` },
            { id: 'seen', label: `Vistos (${counts.seen})` },
            ...(counts.spam > 0 ? [{ id: 'spam' as NotificationFilter, label: `Alertas de Spam (${counts.spam})` }] : []),
            {
              id: 'mentions',
              label: `Menções em Artigos (${counts.mentions})`,
            },
            { id: 'unread', label: `Não lidas (${counts.unread})` },
            { id: 'system', label: `Sistema & LGPD (${counts.system})` },
          ] as { id: NotificationFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1 rounded text-xs font-semibold transition border cursor-pointer ${
              filter === tab.id
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg p-10 text-center space-y-2">
          {filter === 'mentions' ? (
            <AtSign size={28} className="mx-auto text-indigo-400 opacity-70" />
          ) : (
            <Sparkles size={28} className="mx-auto text-slate-400 opacity-70" />
          )}
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {filter === 'mentions'
              ? 'Nenhuma menção ao seu usuário ainda'
              : filter === 'unread'
              ? 'Tudo em dia — nenhuma notificação não lida'
              : 'Nenhuma notificação nesta categoria'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {filter === 'mentions'
              ? 'Quando alguém referenciar seu usuário em um artigo usando @seu_usuario ou [[Usuário:seu_id]], o alerta aparecerá aqui automaticamente.'
              : 'As notificações futuras aparecerão automaticamente nesta página.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((notif) => {
            const mention = isMentionNotif(notif);
            const spam = isSpamNotif(notif);
            const lgpd = isLgpdNotif(notif);
            const isSeen = Boolean(notif.seen);
            const isRecent =
              notif.link === 'recentchanges' || notif.link === '#recentchanges';

            return (
              <article
                key={notif.id}
                className={`bg-white dark:bg-slate-900 border rounded-lg p-3.5 sm:p-4 shadow-xs transition ${
                  spam && !isSeen
                    ? 'border-rose-400 dark:border-rose-600 bg-rose-50/30 dark:bg-rose-950/20'
                    : !notif.read
                    ? 'border-blue-400 dark:border-blue-600 bg-blue-50/30 dark:bg-blue-950/20'
                    : 'border-slate-300 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${
                      spam
                        ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                        : mention
                        ? 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                        : lgpd
                        ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : isRecent
                        ? 'bg-cyan-100 dark:bg-cyan-950/80 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800'
                        : 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                    }`}
                  >
                    {spam ? (
                      <ShieldAlert size={15} />
                    ) : mention ? (
                      <AtSign size={15} />
                    ) : lgpd ? (
                      <ShieldCheck size={15} />
                    ) : isRecent ? (
                      <History size={15} />
                    ) : (
                      <Bell size={15} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center flex-wrap gap-1.5">
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" title="Não lida" />
                        )}
                        <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white break-words">
                          {notif.title}
                        </h2>
                        {spam && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 font-bold">
                            Alerta Spam
                          </span>
                        )}
                        {mention && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold">
                            Menção
                          </span>
                        )}
                        {lgpd && !mention && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-bold">
                            LGPD
                          </span>
                        )}
                        {isSeen ? (
                          <span
                            className="inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            title="Sincronizado com a administração"
                          >
                            <Eye size={10} /> Visto
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            <EyeOff size={10} /> Não visto
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">
                        {formatNotifDate(notif.date)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                      {notif.message}
                    </p>

                    {isSeen && notif.seenAt && (
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCheck size={11} />
                        <span>
                          Marcada como vista em {formatNotifDate(notif.seenAt)} (sincronizado com a administração).
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {notif.link && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!notif.read) onMarkRead(notif.id);
                            onNotificationClick(notif);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer"
                        >
                          <FileText size={11} />
                          <span>{mention ? 'Abrir Artigo' : 'Abrir Destino'}</span>
                        </button>
                      )}

                      {mention && notif.senderUid && (
                        <button
                          type="button"
                          onClick={() => onOpenUserPage(notif.senderUid!)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                        >
                          <UserIcon size={11} />
                          <span>Ver perfil de {notif.senderName || 'autor'}</span>
                        </button>
                      )}

                      {!isSeen && (
                        <button
                          type="button"
                          onClick={() => {
                            if (onMarkSeen) {
                              onMarkSeen(notif.id);
                            } else {
                              onMarkRead(notif.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
                          title="Ao pressionar Visto, o status também será atualizado na página dos administradores"
                        >
                          <Eye size={11} />
                          <span>Visto</span>
                        </button>
                      )}

                      {!notif.read && (
                        <button
                          type="button"
                          onClick={() => onMarkRead(notif.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                        >
                          <Check size={11} />
                          <span>Marcar como lida</span>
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

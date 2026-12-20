import { Landmark, MessageSquareText } from 'lucide-react';
import type { ZapThreadSummary } from '../../domain/episode/types';
import { Avatar } from '../../shared/Avatar';

interface ZapConversationListProps {
  threads: ZapThreadSummary[];
  pendingThreads: number;
  unreadSms: number;
  onOpenSms: () => void;
  onOpenBank: () => void;
  onOpenThread: (threadId: string) => void;
}

export function ZapConversationList({
  threads,
  pendingThreads,
  unreadSms,
  onOpenSms,
  onOpenBank,
  onOpenThread,
}: ZapConversationListProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
        <div>
          <p className="font-display text-base font-bold leading-tight">ZapChat</p>
           <p className="text-xs text-emerald-100">
            {pendingThreads > 0 ? `${pendingThreads} conversas aguardando ação` : 'Tudo respondido!'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSms}
             className="relative flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
            aria-label={`Abrir SMS (2FA)${unreadSms ? `, ${unreadSms} não lidas` : ''}`}
          >
            <MessageSquareText className="h-4 w-4" aria-hidden="true" />
            {unreadSms > 0 && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[var(--alert-coral)]" />}
          </button>
          <button
            type="button"
            onClick={onOpenBank}
             className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
            aria-label="Abrir App do Banco/Pix"
          >
            <Landmark className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto">
        {threads.map((thread) => (
          <button
            key={thread.threadId}
            type="button"
            onClick={() => onOpenThread(thread.threadId)}
             className="flex min-h-16 w-full items-center gap-3 px-3.5 py-3 text-left transition hover:bg-[var(--bg-canvas)]"
          >
            <Avatar id={thread.avatarId} size={44} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-bold text-[var(--ink-primary)]">{thread.title}</p>
                 <span className="shrink-0 text-xs text-[var(--ink-secondary)]">{thread.timestamp}</span>
              </div>
              <p className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">{thread.previewText}</p>
              <div className="mt-1">
                {thread.status === 'INFO_ONLY' && (
                   <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">Grupo · Pistas</span>
                )}
                {(thread.status === 'UNREAD' || thread.status === 'IN_PROGRESS') && (
                   <span className="rounded-full bg-[var(--clue-amber-soft)] px-2 py-0.5 text-xs font-bold text-amber-900">Aguardando sua ação</span>
                )}
                {thread.status === 'RESOLVED' && (
                   <span className="rounded-full bg-[var(--brand-teal-soft)] px-2 py-0.5 text-xs font-bold text-[var(--brand-teal)]">Decisão registrada</span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

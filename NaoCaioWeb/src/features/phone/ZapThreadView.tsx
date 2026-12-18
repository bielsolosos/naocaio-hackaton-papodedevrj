import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCheck, Landmark, MessageSquareText, Search } from 'lucide-react';
import type { ActiveZapThread } from '../../domain/episode/types';
import { Avatar } from '../../shared/Avatar';

interface ZapThreadViewProps {
  thread: ActiveZapThread;
  isTyping: boolean;
  unreadSmsCount: number;
  onBack: () => void;
  onOpenBank: () => void;
  onOpenSms: () => void;
  onInspectClue: (threadId: string) => void;
  onReply: (choiceId: string) => void;
}

export function ZapThreadView({
  thread,
  isTyping,
  unreadSmsCount,
  onBack,
  onOpenBank,
  onOpenSms,
  onInspectClue,
  onReply,
}: ZapThreadViewProps) {
  const [revealedClues, setRevealedClues] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [thread.messages.length, isTyping]);

  function handleInspect(clueId: string) {
    setRevealedClues((prev) => ({ ...prev, [clueId]: true }));
    onInspectClue(thread.threadId);
  }

  return (
    <div className="flex h-full flex-col">
      {/* ZapChat Header */}
      <div className="flex items-center justify-between gap-2 bg-[#075E54] px-2.5 py-2.5 text-white">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full p-1 hover:bg-white/15"
            aria-label="Voltar às conversas"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Avatar id={thread.avatarId} size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">{thread.title}</p>
            <p className="truncate text-[10px] text-emerald-100">{thread.subtitle}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onOpenSms}
            className="relative rounded-full bg-white/15 p-1.5 hover:bg-white/25"
            aria-label={`Abrir SMS (2FA)${unreadSmsCount ? `, ${unreadSmsCount} não lidas` : ''}`}
          >
            <MessageSquareText className="h-4 w-4" />
            {unreadSmsCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[var(--alert-coral)]" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenBank}
            className="rounded-full bg-white/15 p-1.5 hover:bg-white/25"
            aria-label="Abrir App do Banco/Pix"
          >
            <Landmark className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#efeae2] p-3">
        {thread.messages.map((msg) => {
          if (msg.from === 'system') {
            return (
              <div key={msg.id} className="flex justify-center">
                <span className="rounded-xl bg-white/90 px-3 py-1.5 text-center text-xs font-medium text-[var(--ink-secondary)] shadow-xs">
                  {msg.text}
                </span>
              </div>
            );
          }

          const isPlayer = msg.from === 'player';
          const clueOpen = msg.inspectable ? Boolean(revealedClues[msg.inspectable.id]) : false;

          return (
            <div key={msg.id} className={`flex flex-col ${isPlayer ? 'items-end' : 'items-start'}`}>
              <div className={`flex max-w-[90%] items-end gap-1.5 ${isPlayer ? 'flex-row-reverse' : ''}`}>
                {!isPlayer && thread.isGroup && msg.senderAvatarId && (
                  <Avatar id={msg.senderAvatarId} size={26} />
                )}
                <div
                  className={`rounded-2xl px-3 py-2 text-sm leading-snug shadow-xs ${
                    isPlayer
                      ? 'rounded-tr-sm bg-[#d9fdd3] text-[#111b21]'
                      : 'rounded-tl-sm bg-white text-[var(--ink-primary)]'
                  }`}
                >
                  {msg.senderLabel && (
                    <p className="mb-0.5 text-[11px] font-bold text-[var(--brand-teal)]">
                      {msg.senderLabel}
                    </p>
                  )}
                  <p className="break-words">{msg.text}</p>
                  <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[var(--ink-secondary)]">
                    <span>{msg.timestamp}</span>
                    {isPlayer && <CheckCheck className="h-3.5 w-3.5 text-sky-600" />}
                  </div>
                </div>
              </div>

              {!isPlayer && msg.inspectable && (
                <div className="mt-1.5 max-w-[90%]">
                  {!clueOpen ? (
                    <button
                      type="button"
                      onClick={() => handleInspect(msg.inspectable!.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-[var(--clue-amber-soft)] px-2.5 py-1 text-[11px] font-semibold text-amber-900 shadow-xs hover:bg-amber-100"
                    >
                      <Search className="h-3 w-3 text-[var(--clue-amber)]" />
                      <span>{msg.inspectable.label}</span>
                    </button>
                  ) : (
                    <div className="rounded-xl border border-amber-300 bg-[var(--clue-amber-soft)] p-2.5 text-xs text-amber-950">
                      <p className="font-mono-code text-[11px] font-semibold text-[var(--clue-amber)]">
                        Pista: {msg.inspectable.highlightText}
                      </p>
                      <p className="mt-0.5 leading-snug">{msg.inspectable.clueText}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-xs">
              <span className="typing-dot h-2 w-2 rounded-full bg-[var(--ink-secondary)]" />
              <span className="typing-dot h-2 w-2 rounded-full bg-[var(--ink-secondary)]" />
              <span className="typing-dot h-2 w-2 rounded-full bg-[var(--ink-secondary)]" />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Area */}
      <div className="border-t border-[var(--border-subtle)] bg-white p-3">
        {!thread.requiresDecision ? (
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
            <span>Grupo da família (use como pista!)</span>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg bg-[var(--bg-canvas)] px-3 py-1.5 font-semibold text-[var(--ink-primary)] hover:bg-slate-200"
            >
              Voltar
            </button>
          </div>
        ) : thread.isResolved ? (
          <div className="rounded-xl bg-[var(--bg-canvas)] p-2.5 text-center">
            <p className="text-xs font-bold text-[var(--ink-primary)]">
              Registrado: {thread.resolvedActionLabel}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
              Sem spoiler! Resolva as outras conversas para abrir os Flashcards Finais.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="mt-2 w-full rounded-xl bg-[var(--brand-teal)] py-2 text-xs font-semibold text-white hover:bg-[var(--brand-teal-dark)]"
            >
              Voltar às conversas
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            {thread.choices.map((choice) => (
              <button
                key={choice.choiceId}
                type="button"
                disabled={isTyping}
                onClick={() => onReply(choice.choiceId)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-left text-xs font-semibold text-[var(--ink-primary)] transition hover:border-[var(--brand-teal)] hover:bg-[var(--brand-teal-soft)]/40 disabled:opacity-50"
              >
                {choice.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

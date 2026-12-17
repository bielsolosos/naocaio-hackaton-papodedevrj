import { useState } from 'react';
import {
  BellRing,
  FileSearch,
  Landmark,
  MessageCircle,
  MessageSquareText,
} from 'lucide-react';
import type { EpisodeRepository } from '../../domain/episode/EpisodeRepository';
import type { ActiveZapThread, FinalDossier, SmsMessage } from '../../domain/episode/types';
import { localEpisodeRepository } from '../../infra/mock/LocalEpisodeAdapter';
import { Avatar } from '../../shared/Avatar';
import { BankAppView } from './BankAppView';
import { DossierFlashcards } from './DossierFlashcards';
import { PhoneFrame } from './PhoneFrame';
import { SmsAppView } from './SmsAppView';
import { ZapThreadView } from './ZapThreadView';

type PhoneScreen =
  | { kind: 'home' }
  | { kind: 'zap-list' }
  | { kind: 'zap-chat'; threadId: string }
  | { kind: 'sms'; returnThreadId?: string }
  | { kind: 'bank'; returnThreadId?: string };

interface PhoneSimulatorProps {
  repository?: EpisodeRepository;
}

export function PhoneSimulator({ repository = localEpisodeRepository }: PhoneSimulatorProps) {
  const [screen, setScreen] = useState<PhoneScreen>({ kind: 'zap-list' });
  const [activeThread, setActiveThread] = useState<ActiveZapThread | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [smsPush, setSmsPush] = useState<SmsMessage | null>(null);
  const [dossier, setDossier] = useState<FinalDossier | null>(null);
  const [, setTick] = useState(0);

  const refresh = () => setTick((t) => t + 1);

  const threads = repository.getZapThreads();
  const { resolved, total } = repository.getPendingDecisionCount();
  const allResolved = resolved === total;
  const pendingZap = total - resolved;
  const unreadSms = repository.getUnreadSmsCount();

  function openThread(threadId: string) {
    setActiveThread(repository.openZapThread(threadId));
    setScreen({ kind: 'zap-chat', threadId });
    refresh();
  }

  function openSms(returnThreadId?: string) {
    setSmsPush(null);
    repository.markAllSmsRead();
    setScreen({ kind: 'sms', returnThreadId });
    refresh();
  }

  function handleReply(choiceId: string) {
    if (!activeThread || isTyping) return;
    setIsTyping(true);
    const currentId = activeThread.threadId;
    window.setTimeout(() => {
      const result = repository.replyToThread(currentId, choiceId);
      setActiveThread(result.thread);
      setIsTyping(false);
      if (result.incomingSmsPush) {
        setSmsPush(result.incomingSmsPush);
      }
      refresh();
    }, 600);
  }

  function handleOpenDossier() {
    setDossier(repository.getFinalDossier());
  }

  function handleReplay() {
    repository.resetEpisode();
    setDossier(null);
    setActiveThread(null);
    setSmsPush(null);
    setScreen({ kind: 'zap-list' });
    refresh();
  }

  if (dossier) {
    return <DossierFlashcards dossier={dossier} onReplay={handleReplay} />;
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
      {/* Compact episode header */}
      <div className="w-full text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-teal)]">
          Episódio 1 · Sexta-Feira no Zap ({resolved}/{total} decisões)
        </p>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Nem tudo é golpe. Cruze pistas no <strong>Grupo da Família</strong>, no{' '}
          <strong>SMS (2FA)</strong> e no <strong>Banco/Pix</strong> antes de responder.
        </p>
      </div>

      {allResolved && (
        <button
          type="button"
          onClick={handleOpenDossier}
          className="inline-flex items-center gap-2 rounded-2xl bg-[var(--alert-coral)] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95"
        >
          <FileSearch className="h-4 w-4" />
          <span>Tudo resolvido! Abrir Flashcards da Autópsia</span>
        </button>
      )}

      {/* Smartphone Frame with Live Push Banner */}
      <div className="relative w-full max-w-[390px]">
        {smsPush && (
          <button
            type="button"
            onClick={() =>
              openSms(screen.kind === 'zap-chat' ? screen.threadId : undefined)
            }
            className="absolute left-4 right-4 top-12 z-30 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-[#141824] p-3 text-left text-white shadow-xl transition hover:bg-slate-900"
          >
            <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-amber-300">
                Novo SMS · {smsPush.sender} ({smsPush.senderCode})
              </p>
              <p className="truncate text-xs text-white/90">{smsPush.body}</p>
              <p className="mt-0.5 text-[10px] font-semibold text-teal-300">
                Toque para abrir o App de SMS
              </p>
            </div>
          </button>
        )}

        <PhoneFrame
          showHomeButton={screen.kind !== 'home'}
          onHome={() => setScreen({ kind: 'home' })}
        >
          {screen.kind === 'home' && (
            <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#1e293b] via-[#172536] to-[#0f172a] p-5 text-white">
              <div className="pt-4 text-center">
                <p className="text-xs text-slate-300">Sexta-feira, 17 de dezembro</p>
                <p className="font-display mt-1 text-4xl font-extrabold">14:24</p>
                {allResolved && (
                  <button
                    type="button"
                    onClick={handleOpenDossier}
                    className="mt-5 w-full rounded-2xl bg-[var(--alert-coral)] p-3 text-xs font-bold text-white shadow-lg"
                  >
                    Abrir Flashcards Finais
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-3xl bg-white/10 p-3.5 backdrop-blur">
                <button
                  type="button"
                  onClick={() => setScreen({ kind: 'zap-list' })}
                  className="relative flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-white/10"
                >
                  {pendingZap > 0 && (
                    <span className="absolute right-2 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--alert-coral)] text-[10px] font-bold">
                      {pendingZap}
                    </span>
                  )}
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#25D366] shadow-md">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-semibold">ZapChat</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSms()}
                  className="relative flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-white/10"
                >
                  {unreadSms > 0 && (
                    <span className="absolute right-2 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--alert-coral)] text-[10px] font-bold">
                      {unreadSms}
                    </span>
                  )}
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3b82f6] shadow-md">
                    <MessageSquareText className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-semibold">SMS / 2FA</span>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen({ kind: 'bank' })}
                  className="flex flex-col items-center gap-1.5 rounded-2xl p-2 hover:bg-white/10"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-teal)] shadow-md">
                    <Landmark className="h-6 w-6" />
                  </div>
                  <span className="text-[11px] font-semibold">Banco/Pix</span>
                </button>
              </div>
            </div>
          )}

          {screen.kind === 'zap-list' && (
            <div className="flex h-full flex-col bg-white">
              <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
                <div>
                  <p className="font-display text-base font-bold leading-tight">ZapChat</p>
                  <p className="text-[11px] text-emerald-100">
                    {pendingZap > 0 ? `${pendingZap} conversas aguardando ação` : 'Tudo respondido!'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openSms()}
                    className="relative rounded-full bg-white/15 p-1.5 hover:bg-white/25"
                    title="Abrir SMS (2FA)"
                  >
                    <MessageSquareText className="h-4 w-4" />
                    {unreadSms > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[var(--alert-coral)]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen({ kind: 'bank' })}
                    className="rounded-full bg-white/15 p-1.5 hover:bg-white/25"
                    title="Abrir App do Banco/Pix"
                  >
                    <Landmark className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto">
                {threads.map((t) => (
                  <button
                    key={t.threadId}
                    type="button"
                    onClick={() => openThread(t.threadId)}
                    className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition hover:bg-[var(--bg-canvas)]"
                  >
                    <Avatar id={t.avatarId} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[var(--ink-primary)]">
                          {t.title}
                        </p>
                        <span className="text-[10px] text-[var(--ink-secondary)]">
                          {t.timestamp}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[var(--ink-secondary)]">
                        {t.previewText}
                      </p>
                      <div className="mt-1">
                        {t.status === 'INFO_ONLY' && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            Grupo · Pistas
                          </span>
                        )}
                        {(t.status === 'UNREAD' || t.status === 'IN_PROGRESS') && (
                          <span className="rounded-full bg-[var(--clue-amber-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--clue-amber)]">
                            Aguardando sua ação
                          </span>
                        )}
                        {t.status === 'RESOLVED' && (
                          <span className="rounded-full bg-[var(--brand-teal-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--brand-teal)]">
                            Decisão registrada
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {screen.kind === 'zap-chat' && activeThread && (
            <ZapThreadView
              thread={activeThread}
              isTyping={isTyping}
              unreadSmsCount={unreadSms}
              onBack={() => setScreen({ kind: 'zap-list' })}
              onOpenSms={() => openSms(activeThread.threadId)}
              onOpenBank={() => setScreen({ kind: 'bank', returnThreadId: activeThread.threadId })}
              onInspectClue={(id) => repository.markInspectorUsed(id)}
              onReply={handleReply}
            />
          )}

          {screen.kind === 'sms' && (
            <SmsAppView
              messages={repository.getSmsMessages()}
              onBack={() =>
                screen.returnThreadId
                  ? openThread(screen.returnThreadId)
                  : setScreen({ kind: 'zap-list' })
              }
            />
          )}

          {screen.kind === 'bank' && (
            <BankAppView
              repository={repository}
              onBack={() =>
                screen.returnThreadId
                  ? openThread(screen.returnThreadId)
                  : setScreen({ kind: 'zap-list' })
              }
            />
          )}
        </PhoneFrame>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BellRing,
  FileSearch,
  Lock,
  Play,
  Smartphone,
} from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../infra/http/apiClient';
import type { EpisodeRepository, SessionSnapshot } from '../../domain/episode/EpisodeRepository';
import type { ActiveZapThread, FinalDossier, SmsMessage } from '../../domain/episode/types';
import {
  fetchEpisodeCatalog,
  httpEpisodeRepository,
  type EpisodeCatalogItem,
} from '../../infra/http/HttpEpisodeAdapter';
import { localEpisodeRepository } from '../../infra/mock/LocalEpisodeAdapter';
import { useAuth } from '../../shared/auth/AuthContext';
import { BankAppView } from './BankAppView';
import { DossierFlashcards } from './DossierFlashcards';
import { PhoneFrame } from './PhoneFrame';
import { PhoneHomeScreen } from './PhoneHomeScreen';
import { SmsAppView } from './SmsAppView';
import { ZapConversationList } from './ZapConversationList';
import { ZapThreadView } from './ZapThreadView';

type PhoneScreen =
  | { kind: 'home' }
  | { kind: 'zap-list' }
  | { kind: 'zap-chat'; threadId: string }
  | { kind: 'sms'; returnThreadId?: string }
  | { kind: 'bank'; returnThreadId?: string };

const ACTIVE_SESSION_KEY = 'naocaio_active_session_v1';

function readSavedSession(): { sessionId: string; episodeSlug: string } | null {
  try {
    const raw = sessionStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    if (raw.startsWith('{')) {
      return JSON.parse(raw) as { sessionId: string; episodeSlug: string };
    }
    return { sessionId: raw, episodeSlug: 'sexta-feira-no-zap' };
  } catch {
    return null;
  }
}

function saveSessionMeta(sessionId: string | null, episodeSlug?: string): void {
  try {
    if (sessionId && episodeSlug) {
      sessionStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify({ sessionId, episodeSlug }));
    } else {
      sessionStorage.removeItem(ACTIVE_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function PhoneSimulator() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSlug = searchParams.get('episode') || 'sexta-feira-no-zap';
  const requestedDraftId = searchParams.get('draftId') || undefined;

  const repoRef = useRef<EpisodeRepository>(httpEpisodeRepository);
  const initialBootRef = useRef(false);
  const exitTriggerRef = useRef<HTMLButtonElement>(null);
  const exitDialogRef = useRef<HTMLDivElement>(null);
  const [catalog, setCatalog] = useState<EpisodeCatalogItem[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(requestedSlug);
  const [confirmExit, setConfirmExit] = useState(false);
  const [interactionError, setInteractionError] = useState<string | null>(null);
  const [dossierLoading, setDossierLoading] = useState(false);
  const [authRequiredMsg, setAuthRequiredMsg] = useState<string | null>(null);
  const [bootError, setBootError] = useState<string | null>(null);
  const [backendMode, setBackendMode] = useState<'api' | 'local'>('api');
  const [session, setSession] = useState<SessionSnapshot | null>(null);
  const [screen, setScreen] = useState<PhoneScreen>({ kind: 'zap-list' });
  const [activeThread, setActiveThread] = useState<ActiveZapThread | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [smsPush, setSmsPush] = useState<SmsMessage | null>(null);
  const [smsReadLocally, setSmsReadLocally] = useState(false);
  const [dossier, setDossier] = useState<FinalDossier | null>(null);

  useEffect(() => {
    if (!confirmExit) return;

    const dialog = exitDialogRef.current;
    const firstButton = dialog?.querySelector<HTMLButtonElement>('button');
    firstButton?.focus();

    function keepFocusInside(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setConfirmExit(false);
        window.requestAnimationFrame(() => exitTriggerRef.current?.focus());
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;
      const buttons = dialog.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
      if (buttons.length === 0) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', keepFocusInside);
    return () => document.removeEventListener('keydown', keepFocusInside);
  }, [confirmExit]);

  useEffect(() => {
    fetchEpisodeCatalog()
      .then(setCatalog)
      .finally(() => setCatalogLoaded(true));
  }, []);

  useEffect(() => {
    setSelectedSlug(requestedSlug);
  }, [requestedSlug]);

  const bootSession = useCallback(
    async (forceNew = false, targetSlug = requestedSlug, targetDraftId = requestedDraftId) => {
      setAuthRequiredMsg(null);
      setBootError(null);
      const sessionKey = targetDraftId ? `draft:${targetDraftId}` : targetSlug;
      try {
        const saved = forceNew ? null : readSavedSession();
        let snap: SessionSnapshot;
        if (saved && saved.episodeSlug === sessionKey) {
          try {
            snap = await httpEpisodeRepository.getSessionState(saved.sessionId);
          } catch {
            saveSessionMeta(null);
            snap = await httpEpisodeRepository.startSession(targetSlug, targetDraftId);
          }
        } else {
          saveSessionMeta(null);
          snap = await httpEpisodeRepository.startSession(targetSlug, targetDraftId);
        }
        saveSessionMeta(snap.sessionId, sessionKey);
        repoRef.current = httpEpisodeRepository;
        setBackendMode('api');
        setSession(snap);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (err instanceof ApiError && err.status === 401) {
          setAuthRequiredMsg(msg || 'Este episódio da comunidade exige login para jogar.');
          return;
        }
        if (err instanceof ApiError && err.status) {
          setBootError(`Não foi possível carregar este episódio (erro ${err.status}). ${msg}`);
          return;
        }
        saveSessionMeta(null);
        const snap = await localEpisodeRepository.startSession('sexta-feira-no-zap');
        repoRef.current = localEpisodeRepository;
        setBackendMode('local');
        setSession(snap);
      }
      setSmsReadLocally(false);
      setSmsPush(null);
      setActiveThread(null);
      setDossier(null);
      setScreen({ kind: 'zap-list' });
    },
    [requestedSlug, requestedDraftId],
  );

  useEffect(() => {
    if (!catalogLoaded || initialBootRef.current) return;
    initialBootRef.current = true;

    const saved = readSavedSession();
    if (requestedDraftId) {
      void bootSession(true, requestedSlug, requestedDraftId);
    } else if (saved?.episodeSlug === requestedSlug) {
      void bootSession();
    } else if (requestedSlug !== 'sexta-feira-no-zap' && !catalog.some((item) => item.slug === requestedSlug)) {
      // Deep links to unlisted episodes are intentionally absent from the public catalog.
      void bootSession(true, requestedSlug);
    }
  }, [bootSession, catalog, catalogLoaded, requestedDraftId, requestedSlug]);

  if (authRequiredMsg) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-[var(--border-subtle)] bg-white p-6 text-center shadow-sm">
        <Lock className="mx-auto h-8 w-8 text-[var(--brand-teal)]" />
        <h2 className="font-display mt-3 text-xl font-extrabold text-[var(--ink-primary)]">
          Episódio da Comunidade
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">{authRequiredMsg}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Link
            to="/entrar"
            state={{ from: `${location.pathname}${location.search}` }}
            className="rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white"
          >
            Entrar na conta
          </Link>
          <button
            type="button"
            onClick={() => setSearchParams({ episode: 'sexta-feira-no-zap' })}
            className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--ink-primary)]"
          >
            Voltar para Demo Oficial
          </button>
        </div>
      </div>
    );
  }

  if (bootError) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-[var(--border-subtle)] bg-white p-6 text-center shadow-sm">
        <h2 className="font-display text-xl font-extrabold text-[var(--ink-primary)]">Não conseguimos abrir o treino</h2>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">{bootError}</p>
        <button type="button" onClick={() => void bootSession()} className="mt-5 rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white">
          Tentar novamente
        </button>
      </div>
    );
  }

  if (dossier) {
    return <DossierFlashcards dossier={dossier} onReplay={() => void bootSession(true)} onChooseEpisode={returnToSelection} />;
  }

  if (!session) {
    if (!catalogLoaded) {
      return (
        <div className="mx-auto max-w-md py-16 text-center text-sm text-[var(--ink-secondary)]">
          Preparando seus treinos...
        </div>
      );
    }

    const selectedEpisode = catalog.find((item) => item.slug === selectedSlug);
    const selectedEpisodeIsLocked = Boolean(selectedEpisode && !selectedEpisode.official && !isAuthenticated);

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
            <Smartphone className="h-3.5 w-3.5" />Treino sem cadastro
          </span>
          <h1 className="font-display mt-3 text-2xl font-extrabold text-[var(--ink-primary)]">Escolha seu treino</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Você vai investigar uma conversa e receber um Dossiê com dicas práticas. Depois de começar, o episódio fica travado até você concluir ou sair do treino.
          </p>

          {catalog.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-[var(--bg-canvas)] p-4 text-sm text-[var(--ink-secondary)]">Nenhum treino está disponível no momento.</p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {catalog.map((episode) => {
                const active = episode.slug === selectedSlug;
                const locked = !episode.official && !isAuthenticated;
                return (
                  <button
                    key={episode.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedSlug(episode.slug);
                      setSearchParams({ episode: episode.slug });
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${active ? 'border-[var(--brand-teal)] bg-[var(--brand-teal-soft)]/40 ring-1 ring-[var(--brand-teal)]' : 'border-[var(--border-subtle)] bg-white hover:border-[var(--brand-teal)]'}`}
                  >
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${episode.official ? 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]' : 'bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'}`}>
                      {locked && <Lock className="h-3 w-3" />}
                      {episode.official ? 'Oficial' : 'Comunidade'}
                    </span>
                    <span className="mt-2 block font-display text-base font-extrabold text-[var(--ink-primary)]">{episode.title}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-[var(--ink-secondary)]">{episode.subtitle}</span>
                  </button>
                );
              })}
            </div>
          )}

          {selectedEpisodeIsLocked ? (
            <Link
              to="/entrar"
              state={{ from: `${location.pathname}?episode=${encodeURIComponent(selectedSlug)}` }}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ink-primary)] px-5 py-3 text-sm font-bold text-white sm:w-auto"
            >
              <Lock className="h-4 w-4" />Entrar para jogar este cenário
            </Link>
          ) : (
            <button
              type="button"
              disabled={!selectedEpisode}
              onClick={() => void bootSession(true, selectedSlug)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white disabled:opacity-50 sm:w-auto"
            >
              <Play className="h-4 w-4" />Começar treino
            </button>
          )}
        </section>
      </div>
    );
  }

  const allResolved =
    session.totalDecisionCount > 0 && session.resolvedCount === session.totalDecisionCount;
  const pendingZap = session.totalDecisionCount - session.resolvedCount;
  const unreadSms = smsReadLocally ? 0 : session.unreadSmsCount;

  async function refreshSession(sessionId: string) {
    const snap = await repoRef.current.getSessionState(sessionId);
    setSession(snap);
  }

  async function openThread(threadId: string) {
    if (!session) return;
    setInteractionError(null);
    try {
      const thread = await repoRef.current.openZapThread(session.sessionId, threadId);
      setActiveThread(thread);
      setScreen({ kind: 'zap-chat', threadId });
      await refreshSession(session.sessionId);
    } catch (error) {
      setInteractionError(error instanceof Error ? error.message : 'Não foi possível abrir esta conversa. Tente novamente.');
    }
  }

  function openSms(returnThreadId?: string) {
    setSmsPush(null);
    setSmsReadLocally(true);
    setScreen({ kind: 'sms', returnThreadId });
  }

  async function openBank(returnThreadId?: string) {
    if (!session) return;
    setInteractionError(null);
    try {
      await repoRef.current.markBankChecked(session.sessionId);
      setScreen({ kind: 'bank', returnThreadId });
    } catch (error) {
      setInteractionError(error instanceof Error ? error.message : 'Não foi possível abrir o Banco/Pix. Tente novamente.');
    }
  }

  async function handleReply(choiceId: string) {
    if (!session || !activeThread || isTyping) return;
    setIsTyping(true);
    const currentSessionId = session.sessionId;
    const currentThreadId = activeThread.threadId;

    setInteractionError(null);
    await new Promise<void>((resolve) => window.setTimeout(resolve, 550));
    try {
      const result = await repoRef.current.replyToThread(
        currentSessionId,
        currentThreadId,
        choiceId,
      );
      setActiveThread(result.thread);
      setIsTyping(false);
      if (result.incomingSmsPush) {
        setSmsPush(result.incomingSmsPush);
        setSmsReadLocally(false);
      }
      await refreshSession(currentSessionId);
    } catch (error) {
      setInteractionError(error instanceof Error ? error.message : 'Sua resposta não foi enviada. Tente novamente.');
    } finally {
      setIsTyping(false);
    }
  }

  async function handleOpenDossier() {
    if (!session) return;
    setInteractionError(null);
    setDossierLoading(true);
    try {
      const loaded = await repoRef.current.getFinalDossier(session.sessionId);
      setDossier(loaded);
    } catch (error) {
      setInteractionError(error instanceof Error ? error.message : 'Não foi possível abrir o Dossiê. Tente novamente.');
    } finally {
      setDossierLoading(false);
    }
  }

  function returnToSelection() {
    saveSessionMeta(null);
    setSession(null);
    setActiveThread(null);
    setDossier(null);
    setSmsPush(null);
    setConfirmExit(false);
    setSearchParams({});
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
      <div className="w-full text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-teal)]">
            Episódio 1 · {session.episodeTitle} ({session.resolvedCount}/{session.totalDecisionCount}{' '}
            decisões)
          </p>
          <span
            className={`font-mono-code rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              backendMode === 'api'
                ? 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {backendMode === 'api' ? 'Java API' : 'Demo Local'}
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">{session.episodeSubtitle}</p>

        {requestedDraftId && (
          <p className="mt-2 inline-block rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-[11px] font-bold text-[var(--brand-teal)]">
            Modo Treino de Rascunho — não entra nas estatísticas globais
          </p>
        )}
        <button ref={exitTriggerRef} type="button" onClick={() => setConfirmExit(true)} className="mx-auto mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-1.5 text-xs font-bold text-[var(--ink-secondary)] hover:border-[var(--brand-teal)] hover:text-[var(--ink-primary)]">
          <Lock className="h-3.5 w-3.5" />Sair e escolher outro treino
        </button>
      </div>

      {confirmExit && (
        <div ref={exitDialogRef} role="alertdialog" aria-modal="true" aria-labelledby="exit-training-title" aria-describedby="exit-training-description" className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-white p-5 text-center shadow-lg">
          <h2 id="exit-training-title" className="font-display text-base font-extrabold">Sair deste treino?</h2>
          <p id="exit-training-description" className="mt-1.5 text-sm text-[var(--ink-secondary)]">A partida atual será encerrada. Você poderá escolher outro episódio depois.</p>
          <div className="mt-4 flex justify-center gap-2">
            <button type="button" onClick={() => { setConfirmExit(false); window.requestAnimationFrame(() => exitTriggerRef.current?.focus()); }} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">Continuar jogando</button>
            <button type="button" onClick={returnToSelection} className="rounded-xl bg-[var(--alert-coral)] px-4 py-2 text-xs font-bold text-white">Sair do treino</button>
          </div>
        </div>
      )}

      {allResolved && (
        <button
          type="button"
          onClick={() => void handleOpenDossier()}
          disabled={dossierLoading}
          className="inline-flex items-center gap-2 rounded-2xl bg-[var(--alert-coral)] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95"
        >
          <FileSearch className="h-4 w-4" />
          <span>{dossierLoading ? 'Abrindo Dossiê…' : 'Tudo resolvido! Abrir Flashcards da Autópsia'}</span>
        </button>
      )}

      {interactionError && (
        <div role="alert" className="w-full max-w-[390px] rounded-xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)] px-4 py-3 text-sm font-semibold text-[var(--alert-coral)]">
          {interactionError}
        </div>
      )}

      <div className="relative w-full max-w-[390px]">
        {smsPush && (
          <button
            type="button"
            onClick={() =>
              openSms(screen.kind === 'zap-chat' ? screen.threadId : undefined)
            }
            className="absolute left-4 right-4 top-12 z-30 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-[#141824] p-3 text-left text-white shadow-xl transition hover:bg-slate-900"
            aria-label={`Novo SMS de ${smsPush.sender}. Toque para abrir as mensagens.`}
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
            <PhoneHomeScreen
              pendingThreads={pendingZap}
              unreadSms={unreadSms}
              allResolved={allResolved}
              dossierLoading={dossierLoading}
              onOpenChats={() => setScreen({ kind: 'zap-list' })}
              onOpenSms={() => openSms()}
              onOpenBank={() => void openBank()}
              onOpenDossier={() => void handleOpenDossier()}
            />
          )}

          {screen.kind === 'zap-list' && (
            <ZapConversationList
              threads={session.threads}
              pendingThreads={pendingZap}
              unreadSms={unreadSms}
              onOpenSms={() => openSms()}
              onOpenBank={() => void openBank()}
              onOpenThread={(threadId) => void openThread(threadId)}
            />
          )}

          {screen.kind === 'zap-chat' && activeThread && (
            <ZapThreadView
              thread={activeThread}
              isTyping={isTyping}
              unreadSmsCount={unreadSms}
              onBack={() => setScreen({ kind: 'zap-list' })}
              onOpenSms={() => openSms(activeThread.threadId)}
              onOpenBank={() => void openBank(activeThread.threadId)}
              onInspectClue={(id) => void repoRef.current.markInspectorUsed(session.sessionId, id).catch((error: unknown) => {
                setInteractionError(error instanceof Error ? error.message : 'Não foi possível registrar esta pista.');
              })}
              onReply={(choiceId) => void handleReply(choiceId)}
            />
          )}

          {screen.kind === 'sms' && (
            <SmsAppView
              messages={session.smsMessages}
              onBack={() =>
                screen.returnThreadId
                  ? void openThread(screen.returnThreadId)
                  : setScreen({ kind: 'zap-list' })
              }
            />
          )}

          {screen.kind === 'bank' && (
            <BankAppView
              transactions={session.bankTransactions}
              onLookupPix={(key) => repoRef.current.lookupPixKey(session.sessionId, key)}
              onBack={() =>
                screen.returnThreadId
                  ? void openThread(screen.returnThreadId)
                  : setScreen({ kind: 'zap-list' })
              }
            />
          )}
        </PhoneFrame>
      </div>
    </div>
  );
}

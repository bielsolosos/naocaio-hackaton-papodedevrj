import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  FileSearch,
  Lock,
  Play,
  Smartphone,
} from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ApiError } from '../../infra/http/apiClient';
import type { SessionSnapshot } from '../../domain/episode/EpisodeRepository';
import type { ActiveZapThread, FinalDossier, SmsMessage } from '../../domain/episode/types';
import {
  fetchEpisodeCatalog,
  httpEpisodeRepository,
  type EpisodeCatalogItem,
} from '../../infra/http/HttpEpisodeAdapter';
import { fetchCampaign } from '../../infra/http/HttpCampaignAdapter';
import type { Campaign } from '../../domain/campaign/types';
import { SimulatorCatalogSkeleton } from '../../shared/LoadingSkeleton';
import { EpisodeBriefing } from './EpisodeBriefing';
import { useAuth } from '../../shared/auth/AuthContext';
import { useTelemetryConsent } from '../../shared/consent/TelemetryConsentContext';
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
  const { ensureConsent } = useTelemetryConsent();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSlug = searchParams.get('episode') || 'sexta-feira-no-zap';
  const hasEpisodeLink = searchParams.has('episode');
  const requestedDraftId = searchParams.get('draftId') || undefined;
  const campaignSlug = searchParams.get('campaign') || undefined;

  const initialBootRef = useRef(false);
  const exitTriggerRef = useRef<HTMLButtonElement>(null);
  const exitDialogRef = useRef<HTMLDivElement>(null);
  const [catalog, setCatalog] = useState<EpisodeCatalogItem[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [catalogError, setCatalogError] = useState(false);
  const [campaignError, setCampaignError] = useState(false);
  const [reload, setReload] = useState(0);
  const [selectedSlug, setSelectedSlug] = useState(requestedSlug);
  const [confirmExit, setConfirmExit] = useState(false);
  const [interactionError, setInteractionError] = useState<string | null>(null);
  const [dossierLoading, setDossierLoading] = useState(false);
  const [authRequiredMsg, setAuthRequiredMsg] = useState<string | null>(null);
  const [bootError, setBootError] = useState<string | null>(null);
  const [session, setSession] = useState<SessionSnapshot | null>(null);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [showEpisodeIntro, setShowEpisodeIntro] = useState(false);
  const [screen, setScreen] = useState<PhoneScreen>({ kind: 'zap-list' });
  const [activeThread, setActiveThread] = useState<ActiveZapThread | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [smsPush, setSmsPush] = useState<SmsMessage | null>(null);
  const [smsReadLocally, setSmsReadLocally] = useState(false);
  const [dossier, setDossier] = useState<FinalDossier | null>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [campaignLoading, setCampaignLoading] = useState(Boolean(campaignSlug));

  useEffect(() => {
    if (!campaignSlug) {
      setCampaign(null);
      setCampaignLoading(false);
      return;
    }
    let active = true;
    setCampaign(null);
    setCampaignError(false);
    setCampaignLoading(true);
    void fetchCampaign(campaignSlug)
      .then((item) => { if (active) setCampaign(item); })
      .catch(() => { if (active) setCampaignError(true); })
      .finally(() => { if (active) setCampaignLoading(false); });
    return () => { active = false; };
  }, [campaignSlug, reload]);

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
    let active = true;
    setCatalogLoaded(false);
    setCatalogError(false);
    void fetchEpisodeCatalog()
      .then((items) => { if (active) setCatalog(items); })
      .catch(() => { if (active) setCatalogError(true); })
      .finally(() => { if (active) setCatalogLoaded(true); });
    return () => { active = false; };
  }, [reload]);

  useEffect(() => {
    setSelectedSlug(requestedSlug);
  }, [requestedSlug]);

  const runBootSession = useCallback(
    async (forceNew: boolean, targetSlug: string, targetDraftId: string | undefined, telemetryConsent: boolean) => {
      setSessionLoading(true);
      setAuthRequiredMsg(null);
      setBootError(null);
      const sessionKey = targetDraftId ? `draft:${targetDraftId}` : targetSlug;
      const campaignContextSlug = campaign && campaign.episodeSlugs.includes(targetSlug) ? campaign.slug : undefined;
      const installSession = (snapshot: SessionSnapshot) => {
        saveSessionMeta(snapshot.sessionId, sessionKey);
        setSession(snapshot);
        let introSeen = false;
        try {
          introSeen = sessionStorage.getItem(`naocaio_intro_seen_${snapshot.sessionId}`) === 'true';
        } catch {
          // The introduction can still be dismissed when session storage is unavailable.
        }
        setShowEpisodeIntro(!introSeen);
      };
      try {
        const saved = forceNew ? null : readSavedSession();
        let snap: SessionSnapshot;
        if (saved && saved.episodeSlug === sessionKey) {
          try {
            snap = await httpEpisodeRepository.getSessionState(saved.sessionId);
           } catch (error) {
             if (!(error instanceof ApiError && error.status === 404)) throw error;
             saveSessionMeta(null);
              snap = await httpEpisodeRepository.startSession(targetSlug, targetDraftId, campaignContextSlug, telemetryConsent);
          }
        } else {
          saveSessionMeta(null);
          snap = await httpEpisodeRepository.startSession(targetSlug, targetDraftId, campaignContextSlug, telemetryConsent);
        }
         installSession(snap);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (err instanceof ApiError && err.status === 401) {
          setAuthRequiredMsg(msg || 'Este episódio da comunidade exige login para jogar.');
          return;
        }
         setBootError(err instanceof ApiError && err.status === 404
           ? 'Este episódio não foi encontrado. Confira o link ou escolha outro treino.'
           : `Não conseguimos carregar o treino solicitado. ${msg || 'Confira sua conexão e tente novamente.'}`);
      } finally {
        setSessionLoading(false);
      }
      setSmsReadLocally(false);
      setSmsPush(null);
      setActiveThread(null);
      setDossier(null);
      setScreen({ kind: 'zap-list' });
    },
    [campaign],
  );

  const bootSession = useCallback(
    async (forceNew = false, targetSlug = requestedSlug, targetDraftId = requestedDraftId) => {
      if (targetDraftId) {
        await runBootSession(forceNew, targetSlug, targetDraftId, false);
        return;
      }
      ensureConsent((granted) => {
        void runBootSession(forceNew, targetSlug, targetDraftId, granted);
      });
    },
    [requestedSlug, requestedDraftId, runBootSession, ensureConsent],
  );

  useEffect(() => {
    if (!catalogLoaded || catalogError || campaignError || initialBootRef.current) return;
    if (campaignSlug && !campaign) return;
    initialBootRef.current = true;

    const saved = readSavedSession();
    if (requestedDraftId) {
      void bootSession(true, requestedSlug, requestedDraftId);
    } else if (campaignSlug && campaign?.episodeSlugs.includes(requestedSlug)) {
      void bootSession(true, requestedSlug);
    } else if (saved?.episodeSlug === requestedSlug) {
      void bootSession();
    } else if (hasEpisodeLink && catalog.some((item) => item.slug === requestedSlug && item.official)) {
      void bootSession(true, requestedSlug);
    } else if (requestedSlug !== 'sexta-feira-no-zap' && !catalog.some((item) => item.slug === requestedSlug)) {
      // Deep links to unlisted episodes are intentionally absent from the public catalog.
      void bootSession(true, requestedSlug);
    }
  }, [bootSession, campaign, campaignSlug, campaignError, catalog, catalogLoaded, catalogError, hasEpisodeLink, requestedDraftId, requestedSlug]);

  const markCampaignEpisodeComplete = useCallback(() => {
    if (!campaign) return;
    try {
      const key = `naocaio_campaign_progress_${campaign.slug}`;
      const previous = JSON.parse(localStorage.getItem(key) || '[]') as string[];
      if (!previous.includes(requestedSlug)) localStorage.setItem(key, JSON.stringify([...previous, requestedSlug]));
    } catch {
      // Campaign progress is a convenience; gameplay remains complete without browser storage.
    }
  }, [campaign, requestedSlug]);

  const currentCampaignEpisodeIndex = campaign?.episodeSlugs.indexOf(requestedSlug) ?? -1;
  const nextCampaignEpisodeSlug = currentCampaignEpisodeIndex >= 0
    ? campaign?.episodeSlugs[currentCampaignEpisodeIndex + 1]
    : undefined;
  const continueCampaign = useCallback(() => {
    if (!campaign || !nextCampaignEpisodeSlug) return;
    setDossier(null);
    setSelectedSlug(nextCampaignEpisodeSlug);
    setSearchParams({ episode: nextCampaignEpisodeSlug, campaign: campaign.slug });
    void bootSession(true, nextCampaignEpisodeSlug);
  }, [bootSession, campaign, nextCampaignEpisodeSlug, setSearchParams]);

  function enterEpisode() {
    if (session) {
      try {
        sessionStorage.setItem(`naocaio_intro_seen_${session.sessionId}`, 'true');
      } catch {
        // The current view can proceed even when session storage is unavailable.
      }
    }
    setShowEpisodeIntro(false);
  }

  function retryCatalog() {
    initialBootRef.current = false;
    setReload((value) => value + 1);
  }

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

  if (sessionLoading) {
    return <SimulatorCatalogSkeleton />;
  }

  if (dossier) {
    const shareEpisodeUrl = `/simulador?episode=${encodeURIComponent(requestedSlug)}${campaign ? `&campaign=${encodeURIComponent(campaign.slug)}` : ''}`;
    return <DossierFlashcards dossier={dossier} onReplay={() => void bootSession(true)} campaignUrl={campaign ? `/campanhas/${campaign.slug}` : undefined} shareEpisodeUrl={shareEpisodeUrl} campaignByInvite={campaign?.visibility === 'UNLISTED'} nextEpisodeUrl={nextCampaignEpisodeSlug && campaign ? `/simulador?episode=${encodeURIComponent(nextCampaignEpisodeSlug)}&campaign=${encodeURIComponent(campaign.slug)}` : undefined} onContinueCampaign={continueCampaign} onCampaignComplete={markCampaignEpisodeComplete} />;
  }

  if (session && showEpisodeIntro) {
    return (
      <EpisodeBriefing
        title={session.episodeTitle}
        intro={session.scenarioIntro ?? {
          persona: 'Você está usando um celular simulado no NãoCaio.',
          situation: session.episodeSubtitle,
          objective: 'Observe as conversas e as pistas antes de decidir como responder.',
        }}
        onEnter={enterEpisode}
      />
    );
  }

  if (!session) {
    if (campaignLoading || !catalogLoaded) {
      return <SimulatorCatalogSkeleton />;
    }

    if (catalogError || campaignError) {
      return (
        <section role="alert" className="mx-auto max-w-md rounded-3xl border border-[var(--border-subtle)] bg-white p-6 text-center">
          <h1 className="font-display text-xl font-extrabold">Não conseguimos preparar os treinos</h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">Não foi possível carregar {campaignError ? 'esta campanha' : 'os episódios'}. Confira sua conexão e tente novamente.</p>
          <button type="button" onClick={retryCatalog} className="mt-5 rounded-xl bg-[var(--brand-teal)] px-5 py-3 font-bold text-white">Tentar novamente</button>
        </section>
      );
    }

    if (campaignSlug && !campaign) {
      return (
        <div className="mx-auto max-w-md rounded-3xl border border-[var(--border-subtle)] bg-white p-6 text-center shadow-sm">
          <h1 className="font-display text-xl font-extrabold text-[var(--ink-primary)]">Campanha não encontrada</h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">Não conseguimos carregar esta campanha. Volte à lista para escolher outro percurso.</p>
          <Link to="/campanhas" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white"><ArrowLeft className="h-4 w-4"/>Voltar às campanhas</Link>
        </div>
      );
    }

    if (campaignSlug && campaign?.episodeSlugs.includes(requestedSlug)) {
      return <SimulatorCatalogSkeleton />;
    }

    const selectedEpisode = catalog.find((item) => item.slug === selectedSlug);
    const campaignCoversSelected = Boolean(campaign && campaign.episodeSlugs.includes(selectedSlug));
    const selectedEpisodeIsLocked = Boolean(selectedEpisode && !selectedEpisode.official && !isAuthenticated && !campaignCoversSelected);
    const orderedCatalog = [...catalog].sort((a, b) => Number(b.official) - Number(a.official));

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link to="/campanhas" className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-bold text-[var(--brand-teal)] hover:bg-[var(--brand-teal-soft)]">
          <ArrowLeft className="h-4 w-4" />Voltar às campanhas
        </Link>
        <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
            <Smartphone className="h-3.5 w-3.5" />Treino sem cadastro
          </span>
          <h1 className="font-display mt-3 text-2xl font-extrabold text-[var(--ink-primary)]">Escolha seu treino</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Você vai investigar uma conversa e receber um Dossiê com dicas práticas. Depois de começar, o episódio fica travado até você concluir ou sair do treino.
          </p>
          <p className="mt-3 rounded-2xl border border-[var(--brand-teal)]/20 bg-[var(--brand-teal-soft)]/40 p-3 text-sm leading-relaxed text-[var(--ink-primary)]">
            <strong>Comece pelos oficiais:</strong> eles são gratuitos e não exigem cadastro. Episódios da comunidade pedem uma conta para jogar.
          </p>

          {catalog.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-[var(--bg-canvas)] p-4 text-sm text-[var(--ink-secondary)]">Nenhum treino está disponível no momento.</p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {orderedCatalog.map((episode) => {
                const active = episode.slug === selectedSlug;
                const locked = !episode.official && !isAuthenticated && !(campaign && campaign.episodeSlugs.includes(episode.slug));
                const cardContent = (
                  <>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${episode.official ? 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]' : 'bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'}`}>
                      {episode.official ? 'Oficial · sem cadastro' : 'Comunidade · disponível'}
                    </span>
                    <span className="mt-2 block font-display text-base font-extrabold text-[var(--ink-primary)]">{episode.title}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-[var(--ink-secondary)]">{episode.subtitle}</span>
                  </>
                );

                if (locked) {
                  return (
                    <article key={episode.id} aria-disabled="true" className="rounded-2xl border border-slate-300 bg-slate-100 p-4 text-slate-700">
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                        <Lock className="h-3 w-3" />Bloqueado · requer conta
                      </span>
                      <span className="mt-2 block font-display text-base font-extrabold text-slate-700">{episode.title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-600">{episode.subtitle}</span>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">Este episódio da Comunidade fica indisponível até você entrar na sua conta.</p>
                      <Link
                        to="/entrar"
                        state={{ from: `${location.pathname}?episode=${encodeURIComponent(episode.slug)}` }}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-400 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
                      >
                        <Lock className="h-3.5 w-3.5" />Entrar para desbloquear
                      </Link>
                    </article>
                  );
                }

                return (
                  <button
                    key={episode.id}
                    type="button"
                    aria-pressed={active}
                    data-episode-card="true"
                    onClick={() => {
                      setSelectedSlug(episode.slug);
                      setSearchParams({ episode: episode.slug });
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${active ? 'border-[var(--brand-teal)] bg-[var(--brand-teal-soft)]/40 ring-1 ring-[var(--brand-teal)]' : 'border-[var(--border-subtle)] bg-white hover:border-[var(--brand-teal)]'}`}
                  >
                    {cardContent}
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
              <Lock className="h-4 w-4" />Entrar para liberar este episódio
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
     const snap = await httpEpisodeRepository.getSessionState(sessionId);
    setSession(snap);
  }

  async function openThread(threadId: string) {
    if (!session) return;
    setInteractionError(null);
    try {
       const thread = await httpEpisodeRepository.openZapThread(session.sessionId, threadId);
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
       await httpEpisodeRepository.markBankChecked(session.sessionId);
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
       const result = await httpEpisodeRepository.replyToThread(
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
       const loaded = await httpEpisodeRepository.getFinalDossier(session.sessionId);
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
        {campaign && (
          <p className="mb-3 text-xs font-semibold text-[var(--ink-secondary)]">
            {campaign.title} · etapa {currentCampaignEpisodeIndex + 1} de {campaign.episodeSlugs.length}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-teal)]">
            {campaign && currentCampaignEpisodeIndex >= 0 ? `Episódio ${currentCampaignEpisodeIndex + 1}` : 'Episódio'} · {session.episodeTitle} ({session.resolvedCount}/{session.totalDecisionCount}{' '}
            decisões)
          </p>
        </div>
         <p className="mt-1 text-base text-[var(--ink-secondary)]">{session.episodeSubtitle}</p>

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

       <div role="status" aria-live="polite" className="sr-only">
         {smsPush ? `Novo SMS de ${smsPush.sender}. Abra as mensagens para conferir.` : ''}
       </div>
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
              onInspectClue={(id) => void httpEpisodeRepository.markInspectorUsed(session.sessionId, id).catch((error: unknown) => {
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
              onLookupPix={(key) => httpEpisodeRepository.lookupPixKey(session.sessionId, key)}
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

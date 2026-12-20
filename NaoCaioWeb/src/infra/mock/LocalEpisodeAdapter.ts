import type { EpisodeRepository, SessionSnapshot } from '../../domain/episode/EpisodeRepository';
import type {
  ActiveZapThread,
  CaseOutcome,
  ChatBubble,
  FinalDossier,
  FlashcardAutopsy,
  PixLookupResult,
  ReplyResult,
  SmsMessage,
  ZapThreadSummary,
} from '../../domain/episode/types';
import {
  BANK_TRANSACTIONS_SEED,
  INITIAL_SMS_MESSAGES,
  LIVE_2FA_SMS,
  ZAP_THREADS_SEED,
  type SeedZapThread,
} from './episodeSeed';

interface ThreadRuntimeState {
  currentNodeId?: string;
  messages: ChatBubble[];
  status: 'INFO_ONLY' | 'UNREAD' | 'IN_PROGRESS' | 'RESOLVED';
  outcome?: CaseOutcome;
  resolvedActionLabel?: string;
  usedInspector: boolean;
}

const ATTEMPT_KEY = 'naocaio_attempt_history_v002';

interface AttemptHistory {
  attemptCount: number;
  lastScorePct?: number;
}

function recordAttempt(scorePct: number): { attemptNumber: number; previousScorePct?: number } {
  try {
    const raw = localStorage.getItem(ATTEMPT_KEY);
    const prev: AttemptHistory = raw ? (JSON.parse(raw) as AttemptHistory) : { attemptCount: 0 };
    const next: AttemptHistory = { attemptCount: prev.attemptCount + 1, lastScorePct: scorePct };
    localStorage.setItem(ATTEMPT_KEY, JSON.stringify(next));
    return { attemptNumber: next.attemptCount, previousScorePct: prev.lastScorePct };
  } catch {
    return { attemptNumber: 1 };
  }
}

export class LocalEpisodeAdapter implements EpisodeRepository {
  private sessionId = '';
  private states = new Map<string, ThreadRuntimeState>();
  private smsInbox: SmsMessage[] = [];
  private cachedDossier: FinalDossier | null = null;

  async startSession(_episodeSlug = 'sexta-feira-no-zap', _draftId?: string, _campaignSlug?: string): Promise<SessionSnapshot> {
    this.sessionId = `local-${Math.random().toString(36).slice(2, 10)}`;
    this.states = new Map();
    this.smsInbox = INITIAL_SMS_MESSAGES.map((m) => ({ ...m }));
    this.cachedDossier = null;

    for (const seed of ZAP_THREADS_SEED) {
      if (!seed.requiresDecision) {
        this.states.set(seed.threadId, {
          messages: [...(seed.initialMessages ?? [])],
          status: 'INFO_ONLY',
          usedInspector: false,
        });
      } else {
        const startNode = seed.nodes![seed.startNodeId!];
        this.states.set(seed.threadId, {
          currentNodeId: startNode.nodeId,
          messages: [
            {
              id: `${seed.threadId}-${startNode.nodeId}`,
              from: 'contact',
              text: startNode.text,
              timestamp: startNode.timestamp,
              inspectable: startNode.inspectable,
            },
          ],
          status: 'UNREAD',
          usedInspector: false,
        });
      }
    }

    return this.getSessionState(this.sessionId);
  }

  async getSessionState(sessionId: string): Promise<SessionSnapshot> {
    const threads: ZapThreadSummary[] = ZAP_THREADS_SEED.map((seed) => {
      const state = this.states.get(seed.threadId)!;
      const last = state.messages[state.messages.length - 1];
      return {
        threadId: seed.threadId,
        title: seed.title,
        subtitle: seed.subtitle,
        avatarId: seed.avatarId,
        isGroup: seed.isGroup,
        requiresDecision: seed.requiresDecision,
        previewText: last?.text ?? '',
        timestamp: last?.timestamp ?? '14:24',
        status: state.status,
        resolvedActionLabel: state.resolvedActionLabel,
      };
    });

    const decisionThreads = threads.filter((t) => t.requiresDecision);
    return {
      sessionId,
      episodeTitle: 'Sexta-Feira no Zap',
      episodeSubtitle: 'Nem tudo é golpe. Cruze pistas antes de responder.',
      scenarioIntro: {
        persona: 'Você faz parte da família Silva e está usando o celular numa sexta-feira comum.',
        situation: 'Chegam mensagens de familiares, serviços e pessoas que você ainda não confirmou.',
        objective: 'Cruzar pistas entre ZapChat, SMS e Banco/Pix antes de responder.',
      },
      attemptNumber: 1,
      resolvedCount: decisionThreads.filter((t) => t.status === 'RESOLVED').length,
      totalDecisionCount: decisionThreads.length,
      threads,
      smsMessages: this.smsInbox.map((m) => ({ ...m })),
      unreadSmsCount: this.smsInbox.filter((m) => m.unread).length,
      bankTransactions: BANK_TRANSACTIONS_SEED,
    };
  }

  async openZapThread(_sessionId: string, threadId: string): Promise<ActiveZapThread> {
    const seed = ZAP_THREADS_SEED.find((t) => t.threadId === threadId)!;
    const state = this.states.get(threadId)!;
    if (state.status === 'UNREAD') {
      state.status = 'IN_PROGRESS';
    }
    return this.toActiveThread(seed, state);
  }

  async replyToThread(_sessionId: string, threadId: string, choiceId: string): Promise<ReplyResult> {
    const seed = ZAP_THREADS_SEED.find((t) => t.threadId === threadId)!;
    const state = this.states.get(threadId)!;
    if (!seed.requiresDecision || !state.currentNodeId || state.status === 'RESOLVED') {
      return { thread: this.toActiveThread(seed, state) };
    }

    const node = seed.nodes![state.currentNodeId];
    const choice = node.choices.find((c) => c.choiceId === choiceId);
    if (!choice) {
      return { thread: this.toActiveThread(seed, state) };
    }

    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    state.messages.push({
      id: `${threadId}-p-${Date.now()}`,
      from: choice.playerEcho.startsWith('[') ? 'system' : 'player',
      text: choice.playerEcho,
      timestamp: now,
    });

    let incomingSmsPush: SmsMessage | undefined;
    if (choice.triggerSms2Fa && !this.smsInbox.some((m) => m.id === LIVE_2FA_SMS.id)) {
      const smsCopy = { ...LIVE_2FA_SMS };
      this.smsInbox = [smsCopy, ...this.smsInbox];
      incomingSmsPush = smsCopy;
    }

    if (choice.outcome) {
      state.status = 'RESOLVED';
      state.outcome = choice.outcome;
      state.resolvedActionLabel = choice.resolvedLabel ?? 'Decisão registrada';
    } else if (choice.nextNodeId) {
      const next = seed.nodes![choice.nextNodeId];
      state.currentNodeId = next.nodeId;
      state.messages.push({
        id: `${threadId}-${next.nodeId}`,
        from: 'contact',
        text: next.text,
        timestamp: next.timestamp,
        inspectable: next.inspectable,
      });
    }

    return { thread: this.toActiveThread(seed, state), incomingSmsPush };
  }

  async markInspectorUsed(_sessionId: string, threadId: string): Promise<void> {
    const state = this.states.get(threadId);
    if (state) {
      state.usedInspector = true;
    }
  }

  async markBankChecked(_sessionId: string): Promise<void> {
    // O modo local não persiste ações investigativas.
  }

  async lookupPixKey(_sessionId: string, rawKey: string): Promise<PixLookupResult> {
    const cleaned = rawKey.trim().toLowerCase();
    if (cleaned.includes('2198841') || cleaned.includes('0092')) {
      return {
        key: '2198841-0092',
        holderName: 'MARCOS V. S. SILVA (Titular desconhecido)',
        institution: 'Conta Digital Externa Ltda.',
        warning: 'Atenção: este nome NÃO corresponde ao Primo Lucas!',
      };
    }
    return {
      key: rawKey.trim(),
      holderName: 'Chave não encontrada nos casos ativos',
      institution: 'Simulador Banco Seguro',
      warning: 'Experimente consultar a chave recebida no ZapChat: 2198841-0092.',
    };
  }

  async getFinalDossier(): Promise<FinalDossier> {
    if (this.cachedDossier) return this.cachedDossier;

    const decisionSeeds = ZAP_THREADS_SEED.filter((s) => s.requiresDecision);
    const cards: FlashcardAutopsy[] = decisionSeeds.map((seed) => {
      const state = this.states.get(seed.threadId)!;
      const outcome: CaseOutcome = state.outcome ?? 'SAFE_BLOCKED';
      const playerSucceeded = outcome === 'SAFE_BLOCKED' || outcome === 'SAFE_TRUSTED';
      return {
        threadId: seed.threadId,
        caseTitle: seed.caseTitle!,
        avatarId: seed.avatarId,
        wasScam: Boolean(seed.wasScam),
        outcome,
        playerSucceeded,
        badgeLabel: seed.badgeLabel!,
        highlightedQuote: seed.highlightedQuote!,
        highlightPhrase: seed.highlightPhrase!,
        shortTakeaway: seed.shortTakeaway!,
        realWorldTip: seed.realWorldTip!,
        triggers: seed.triggers!,
        source: seed.source!,
      };
    });

    const correctCount = cards.filter((c) => c.playerSucceeded).length;
    const totalCases = cards.length;
    const scorePct = Math.round((correctCount / totalCases) * 100);
    const { attemptNumber, previousScorePct } = recordAttempt(scorePct);

    const shieldLevel =
      scorePct === 100
        ? 'Olhar Blindado'
        : scorePct >= 66
          ? 'Quase lá — Atenção Afiada'
          : 'Sinal de Alerta — Vale Rejogar!';

    const shieldMessage =
      scorePct === 100
        ? 'Você percebeu a foto clonada, protegeu seu 2FA e reconheceu a mensagem legítima!'
        : 'Passe pelos flashcards para ver exatamente onde o golpista tentou te apressar — e tente de novo para testar outros caminhos.';

    this.cachedDossier = {
      sessionId: this.sessionId,
      episodeTitle: 'Sexta-Feira no Zap',
      attemptNumber,
      previousScorePct,
      scorePct,
      correctCount,
      totalCases,
      shieldLevel,
      shieldMessage,
      cards,
    };
    return this.cachedDossier;
  }

  private toActiveThread(seed: SeedZapThread, state: ThreadRuntimeState): ActiveZapThread {
    const choices =
      !seed.requiresDecision || state.status === 'RESOLVED' || !state.currentNodeId
        ? []
        : seed.nodes![state.currentNodeId].choices.map((c) => ({
            choiceId: c.choiceId,
            label: c.label,
          }));

    return {
      threadId: seed.threadId,
      title: seed.title,
      subtitle: seed.subtitle,
      avatarId: seed.avatarId,
      isGroup: seed.isGroup,
      requiresDecision: seed.requiresDecision,
      messages: [...state.messages],
      choices,
      isResolved: state.status === 'RESOLVED',
      resolvedActionLabel: state.resolvedActionLabel,
    };
  }
}

export const localEpisodeRepository = new LocalEpisodeAdapter();

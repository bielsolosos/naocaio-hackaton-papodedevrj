import type {
  ActiveZapThread,
  BankTransaction,
  FinalDossier,
  PixLookupResult,
  ReplyResult,
  SmsMessage,
  ZapThreadSummary,
} from './types';

export interface SessionSnapshot {
  sessionId: string;
  episodeTitle: string;
  episodeSubtitle: string;
  scenarioIntro?: ScenarioIntro;
  attemptNumber: number;
  resolvedCount: number;
  totalDecisionCount: number;
  threads: ZapThreadSummary[];
  smsMessages: SmsMessage[];
  unreadSmsCount: number;
  bankTransactions: BankTransaction[];
}

export interface ScenarioIntro {
  persona: string;
  situation: string;
  objective: string;
}

export interface EpisodeRepository {
  startSession(episodeSlug?: string, draftId?: string, campaignSlug?: string, telemetryConsent?: boolean): Promise<SessionSnapshot>;
  getSessionState(sessionId: string): Promise<SessionSnapshot>;
  openZapThread(sessionId: string, threadId: string): Promise<ActiveZapThread>;
  replyToThread(sessionId: string, threadId: string, choiceId: string): Promise<ReplyResult>;
  markInspectorUsed(sessionId: string, threadId: string): Promise<void>;
  markBankChecked(sessionId: string): Promise<void>;
  lookupPixKey(sessionId: string, rawKey: string): Promise<PixLookupResult>;
  getFinalDossier(sessionId: string): Promise<FinalDossier>;
}

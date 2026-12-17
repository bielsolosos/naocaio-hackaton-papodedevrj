import type {
  ActiveZapThread,
  BankTransaction,
  FinalDossier,
  PixLookupResult,
  ReplyResult,
  SmsMessage,
  ZapThreadSummary,
} from './types';

/**
 * Domain port for Episode execution.
 * Currently fulfilled by LocalEpisodeAdapter; later swapped for HttpEpisodeAdapter (NaoCaioApi Java).
 */
export interface EpisodeRepository {
  getZapThreads(): ZapThreadSummary[];
  getPendingDecisionCount(): { resolved: number; total: number };
  openZapThread(threadId: string): ActiveZapThread;
  replyToThread(threadId: string, choiceId: string): ReplyResult;
  markInspectorUsed(threadId: string): void;
  getSmsMessages(): SmsMessage[];
  getUnreadSmsCount(): number;
  markAllSmsRead(): void;
  getBankTransactions(): BankTransaction[];
  lookupPixKey(rawKey: string): PixLookupResult;
  getFinalDossier(): FinalDossier;
  resetEpisode(): void;
}

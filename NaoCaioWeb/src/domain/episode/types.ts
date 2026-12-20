export type PhoneAppId = 'zapchat' | 'sms' | 'bank';

export type AvatarId =
  | 'lucas'
  | 'familia-group'
  | 'clinica'
  | 'farmacia'
  | 'tia-cida'
  | 'advogado'
  | 'defesa-civil'
  | 'vizinha'
  | 'vizinhos-group'
  | 'fiscal'
  | 'contador'
  | 'loja'
  | 'rh';

export type TriggerType =
  | 'URGENCIA'
  | 'AUTORIDADE'
  | 'VINCULO_EMOCIONAL'
  | 'ROUBO_2FA'
  | 'FOTO_CLONADA'
  | 'FALSO_ALARME'
  | 'FAMILIARIDADE'
  | 'GANANCIA'
  | 'MEDO';

export type CaseOutcome =
  | 'SAFE_BLOCKED'
  | 'FELL_FOR_SCAM'
  | 'SAFE_TRUSTED'
  | 'FALSE_ALARM';

export interface InspectableClue {
  id: string;
  label: string;
  highlightText: string;
  clueText: string;
}

export interface ChoiceOption {
  choiceId: string;
  label: string;
}

export interface ChatBubble {
  id: string;
  from: 'contact' | 'player' | 'system';
  senderLabel?: string;
  senderAvatarId?: AvatarId;
  text: string;
  timestamp: string;
  inspectable?: InspectableClue;
}

export interface ZapThreadSummary {
  threadId: string;
  title: string;
  subtitle: string;
  avatarId: AvatarId;
  isGroup: boolean;
  requiresDecision: boolean;
  previewText: string;
  timestamp: string;
  status: 'INFO_ONLY' | 'UNREAD' | 'IN_PROGRESS' | 'RESOLVED';
  resolvedActionLabel?: string;
}

export interface ActiveZapThread {
  threadId: string;
  title: string;
  subtitle: string;
  avatarId: AvatarId;
  isGroup: boolean;
  requiresDecision: boolean;
  messages: ChatBubble[];
  choices: ChoiceOption[];
  isResolved: boolean;
  resolvedActionLabel?: string;
}

export interface SmsMessage {
  id: string;
  sender: string;
  senderCode: string;
  body: string;
  timestamp: string;
  category: '2FA' | 'BANK';
  unread: boolean;
}

export interface BankTransaction {
  id: string;
  title: string;
  date: string;
  amount: string;
  type: 'debit' | 'info';
}

export interface PixLookupResult {
  key: string;
  holderName: string;
  institution: string;
  warning: string;
}

export interface OfficialSourceRef {
  code: string;
  title: string;
  organization: string;
  url: string;
}

export interface FlashcardAutopsy {
  threadId: string;
  caseTitle: string;
  avatarId: AvatarId;
  wasScam: boolean;
  outcome: CaseOutcome;
  playerSucceeded: boolean;
  badgeLabel: string;
  highlightedQuote: string;
  highlightPhrase: string;
  shortTakeaway: string;
  realWorldTip: string;
  triggers: TriggerType[];
  source: OfficialSourceRef;
}

export interface FinalDossier {
  sessionId: string;
  episodeTitle: string;
  attemptNumber: number;
  previousScorePct?: number;
  scorePct: number;
  correctCount: number;
  totalCases: number;
  shieldLevel: string;
  shieldMessage: string;
  cards: FlashcardAutopsy[];
}

export interface ReplyResult {
  thread: ActiveZapThread;
  incomingSmsPush?: SmsMessage;
}

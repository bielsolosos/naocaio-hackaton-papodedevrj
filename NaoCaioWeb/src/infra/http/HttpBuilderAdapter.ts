export interface ValidationIssue {
  severity: 'ERROR' | 'WARNING';
  path: string;
  message: string;
}

export interface ValidationReport {
  valid: boolean;
  issues: ValidationIssue[];
}

export type EpisodeVisibility = 'PUBLIC' | 'UNLISTED' | 'PRIVATE';

export interface BuilderTemplateSummary {
  id: string;
  slug: string;
  revision: number;
  status: 'DRAFT' | 'PUBLISHED';
  visibility: EpisodeVisibility;
  title: string;
  subtitle: string;
  official: boolean;
}

export interface BuilderChoice {
  choiceId: string;
  label: string;
  playerEcho: string;
  nextNodeId: string | null;
  triggerSms2Fa: boolean;
  outcome: 'SAFE_BLOCKED' | 'SAFE_TRUSTED' | 'FELL_FOR_SCAM' | 'FALSE_ALARM' | null;
  resolvedLabel: string | null;
}

export interface BuilderNode {
  nodeId: string;
  text: string;
  timestamp: string;
  inspectable?: {
    id: string;
    label: string;
    highlightText: string;
    clueText: string;
  } | null;
  choices: BuilderChoice[];
}

export interface BuilderStaticBubble {
  id: string;
  from: 'contact' | 'player' | 'system';
  senderLabel?: string;
  senderAvatarId?: string;
  text: string;
  timestamp: string;
}

export interface BuilderThread {
  threadId: string;
  title: string;
  subtitle: string;
  avatarId: string;
  isGroup: boolean;
  requiresDecision: boolean;
  initialMessages: BuilderStaticBubble[];
  caseTitle: string;
  wasScam: boolean;
  badgeLabel: string;
  highlightedQuote: string;
  highlightPhrase: string;
  shortTakeaway: string;
  realWorldTip: string;
  triggers: string[];
  source: {
    code: string;
    organization: string;
    title: string;
    url: string;
  };
  startNodeId: string;
  nodes: Record<string, BuilderNode>;
}

export interface BuilderSms {
  id: string;
  sender: string;
  senderCode: string;
  body: string;
  timestamp: string;
  category: string;
  unread: boolean;
}

export interface BuilderBankTx {
  id: string;
  title: string;
  date: string;
  amount: string;
  type: 'debit' | 'info';
}

export interface BuilderPixEntry {
  key: string;
  holderName: string;
  institution: string;
  warning: string;
}

export interface BuilderEpisodeDefinition {
  id?: string;
  slug: string;
  title: string;
  subtitle: string;
  threads: BuilderThread[];
  initialSms: BuilderSms[];
  live2faSms: BuilderSms | null;
  bankTransactions: BuilderBankTx[];
  pixDirectory: BuilderPixEntry[];
}

export interface BuilderTemplateDetail extends BuilderTemplateSummary {
  definition: BuilderEpisodeDefinition;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function requestBuilderJson<T>(
  path: string,
  accessToken: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (!res.ok) {
    let message = `Erro HTTP ${res.status}`;
    try {
      const body = (await res.json()) as { detail?: string; message?: string };
      message = body.detail ?? body.message ?? message;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function validateEpisodeGraph(
  accessToken: string,
  definition: BuilderEpisodeDefinition,
): Promise<ValidationReport> {
  return requestBuilderJson<ValidationReport>('/api/builder/episodes/validate', accessToken, {
    method: 'POST',
    body: JSON.stringify(definition),
  });
}

export async function listMyBuilderTemplates(
  accessToken: string,
): Promise<BuilderTemplateSummary[]> {
  return requestBuilderJson<BuilderTemplateSummary[]>('/api/builder/episodes', accessToken);
}

export async function getMyBuilderTemplate(
  accessToken: string,
  templateId: string,
): Promise<BuilderTemplateDetail> {
  return requestBuilderJson<BuilderTemplateDetail>(
    `/api/builder/episodes/${templateId}`,
    accessToken,
  );
}

export async function saveEpisodeDraft(
  accessToken: string,
  definition: BuilderEpisodeDefinition,
  visibility: EpisodeVisibility = 'PUBLIC',
): Promise<BuilderTemplateSummary> {
  return requestBuilderJson<BuilderTemplateSummary>(
    `/api/builder/episodes/draft?visibility=${visibility}`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(definition),
    },
  );
}

export async function updateEpisodeDraft(
  accessToken: string,
  templateId: string,
  definition: BuilderEpisodeDefinition,
  visibility: EpisodeVisibility = 'PUBLIC',
): Promise<BuilderTemplateSummary> {
  return requestBuilderJson<BuilderTemplateSummary>(
    `/api/builder/episodes/${templateId}?visibility=${visibility}`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify(definition),
    },
  );
}

export async function createNewEpisodeRevision(
  accessToken: string,
  templateId: string,
  definition: BuilderEpisodeDefinition,
  visibility: EpisodeVisibility = 'PUBLIC',
): Promise<BuilderTemplateSummary> {
  return requestBuilderJson<BuilderTemplateSummary>(
    `/api/builder/episodes/${templateId}/new-revision?visibility=${visibility}`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(definition),
    },
  );
}

export async function publishEpisodeDraft(
  accessToken: string,
  templateId: string,
): Promise<BuilderTemplateSummary> {
  return requestBuilderJson<BuilderTemplateSummary>(
    `/api/builder/episodes/${templateId}/publish`,
    accessToken,
    { method: 'POST' },
  );
}

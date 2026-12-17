import type { EpisodeRepository, SessionSnapshot } from '../../domain/episode/EpisodeRepository';
import type {
  ActiveZapThread,
  FinalDossier,
  PixLookupResult,
  ReplyResult,
} from '../../domain/episode/types';

const CLIENT_TOKEN_KEY = 'naocaio_client_token_v1';
const AUTH_STORAGE_KEY = 'naocaio_auth_v1';
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export interface EpisodeCatalogItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  official: boolean;
}

function getStoredAccessToken(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return (JSON.parse(raw) as { accessToken?: string }).accessToken ?? null;
  } catch {
    return null;
  }
}

function getOrCreateClientToken(): string {
  try {
    const existing = localStorage.getItem(CLIENT_TOKEN_KEY);
    if (existing) return existing;
    const generated = `cli-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(CLIENT_TOKEN_KEY, generated);
    return generated;
  } catch {
    return 'cli-anon';
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredAccessToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`Erro na API (${res.status}): ${await res.text()}`);
  }
  return (await res.json()) as T;
}

export async function fetchEpisodeCatalog(): Promise<EpisodeCatalogItem[]> {
  try {
    return await requestJson<EpisodeCatalogItem[]>('/api/episodes');
  } catch {
    return [
      {
        id: '11111111-1111-4111-8111-111111111111',
        slug: 'sexta-feira-no-zap',
        title: 'Sexta-Feira no Zap',
        subtitle: 'Episódio oficial de demonstração',
        official: true,
      },
    ];
  }
}

export interface CommunityEpisodeFeedItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  official: boolean;
  authorDisplayName: string;
  totalPlays: number;
  completedPlays: number;
  averageScorePercentage: number;
}

export async function fetchCommunityFeed(): Promise<CommunityEpisodeFeedItem[]> {
  try {
    return await requestJson<CommunityEpisodeFeedItem[]>('/api/episodes/community');
  } catch {
    return [
      {
        id: '11111111-1111-4111-8111-111111111111',
        slug: 'sexta-feira-no-zap',
        title: 'Sexta-Feira no Zap',
        subtitle: 'Episódio oficial de demonstração',
        official: true,
        authorDisplayName: 'Equipe NãoCaio',
        totalPlays: 0,
        completedPlays: 0,
        averageScorePercentage: 0,
      },
    ];
  }
}

export class HttpEpisodeAdapter implements EpisodeRepository {
  async startSession(episodeSlug = 'sexta-feira-no-zap', draftId?: string): Promise<SessionSnapshot> {
    return requestJson<SessionSnapshot>('/api/sessions', {
      method: 'POST',
      body: JSON.stringify({
        episodeSlug,
        draftId: draftId ?? null,
        clientToken: getOrCreateClientToken(),
      }),
    });
  }

  async getSessionState(sessionId: string): Promise<SessionSnapshot> {
    return requestJson<SessionSnapshot>(`/api/sessions/${sessionId}`);
  }

  async openZapThread(sessionId: string, threadId: string): Promise<ActiveZapThread> {
    return requestJson<ActiveZapThread>(`/api/sessions/${sessionId}/threads/${threadId}/open`, {
      method: 'POST',
    });
  }

  async replyToThread(
    sessionId: string,
    threadId: string,
    choiceId: string,
  ): Promise<ReplyResult> {
    return requestJson<ReplyResult>(`/api/sessions/${sessionId}/threads/${threadId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ choiceId }),
    });
  }

  async markInspectorUsed(sessionId: string, threadId: string): Promise<void> {
    await fetch(`${API_BASE}/api/sessions/${sessionId}/threads/${threadId}/inspect`, {
      method: 'POST',
    });
  }

  async markBankChecked(sessionId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/sessions/${sessionId}/bank/check`, { method: 'POST' });
    if (!res.ok) throw new Error(`Erro ao registrar consulta ao banco (${res.status})`);
  }

  async lookupPixKey(sessionId: string, rawKey: string): Promise<PixLookupResult> {
    const q = encodeURIComponent(rawKey);
    return requestJson<PixLookupResult>(`/api/sessions/${sessionId}/bank/pix?key=${q}`);
  }

  async getFinalDossier(sessionId: string): Promise<FinalDossier> {
    return requestJson<FinalDossier>(`/api/sessions/${sessionId}/dossier`);
  }
}

export const httpEpisodeRepository = new HttpEpisodeAdapter();

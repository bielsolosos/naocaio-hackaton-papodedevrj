import type { EpisodeRepository, SessionSnapshot } from '../../domain/episode/EpisodeRepository';
import type {
  ActiveZapThread,
  FinalDossier,
  PixLookupResult,
  ReplyResult,
} from '../../domain/episode/types';
import { apiClient } from './apiClient';

const CLIENT_TOKEN_KEY = 'naocaio_client_token_v1';
const AUTH_STORAGE_KEY = 'naocaio_auth_v1';

export interface EpisodeCatalogItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  official: boolean;
}

interface ApiEpisodeCatalogItem extends Omit<EpisodeCatalogItem, 'official'> {
  official?: boolean;
  isOfficial?: boolean;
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

async function requestJson<T>(path: string, init?: { method?: string; body?: string }): Promise<T> {
  const token = getStoredAccessToken();
  const { data } = await apiClient.request<T>({
    url: path,
    method: init?.method ?? 'GET',
    data: init?.body,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  return data;
}

export async function fetchEpisodeCatalog(): Promise<EpisodeCatalogItem[]> {
  try {
    const items = await requestJson<ApiEpisodeCatalogItem[]>('/api/episodes');
    return items.map(({ official, isOfficial, ...item }) => ({
      ...item,
      official: official ?? isOfficial ?? false,
    }));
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
    await apiClient.post(`/api/sessions/${sessionId}/threads/${threadId}/inspect`);
  }

  async markBankChecked(sessionId: string): Promise<void> {
    await apiClient.post(`/api/sessions/${sessionId}/bank/check`);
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

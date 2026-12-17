import type { EpisodeRepository, SessionSnapshot } from '../../domain/episode/EpisodeRepository';
import type {
  ActiveZapThread,
  FinalDossier,
  PixLookupResult,
  ReplyResult,
} from '../../domain/episode/types';

const CLIENT_TOKEN_KEY = 'naocaio_client_token_v1';
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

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
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    throw new Error(`Erro na API (${res.status}): ${await res.text()}`);
  }
  return (await res.json()) as T;
}

export class HttpEpisodeAdapter implements EpisodeRepository {
  async startSession(episodeSlug = 'sexta-feira-no-zap'): Promise<SessionSnapshot> {
    return requestJson<SessionSnapshot>('/api/sessions', {
      method: 'POST',
      body: JSON.stringify({ episodeSlug, clientToken: getOrCreateClientToken() }),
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

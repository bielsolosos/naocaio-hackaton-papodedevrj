import type { AuthConfig, SendOtpResponse, TokenResponse, UserProfile } from '../../domain/auth/types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';
const CLIENT_TOKEN_KEY = 'naocaio_client_token_v1';

function getStoredClientToken(): string | undefined {
  try {
    return localStorage.getItem(CLIENT_TOKEN_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { detail?: string; message?: string };
    return body.detail ?? body.message ?? `Erro HTTP ${res.status}`;
  } catch {
    return `Erro HTTP ${res.status}`;
  }
}

async function requestAuthJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return (await res.json()) as T;
}

export async function fetchAuthConfig(): Promise<AuthConfig> {
  return requestAuthJson<AuthConfig>('/api/auth/config');
}

export async function registerAccount(email: string, password: string, displayName: string): Promise<TokenResponse> {
  return requestAuthJson<TokenResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, displayName, clientToken: getStoredClientToken() }),
  });
}

export async function loginAccount(email: string, password: string): Promise<TokenResponse> {
  return requestAuthJson<TokenResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, clientToken: getStoredClientToken() }),
  });
}

export async function requestPasswordReset(email: string): Promise<SendOtpResponse> {
  return requestAuthJson<SendOtpResponse>('/api/auth/password/forgot', { method: 'POST', body: JSON.stringify({ email }) });
}

export async function resetPassword(email: string, code: string, newPassword: string): Promise<void> {
  await requestAuthJson<void>('/api/auth/password/reset', { method: 'POST', body: JSON.stringify({ email, code, newPassword }) });
}

export async function refreshAuthSession(refreshToken: string): Promise<TokenResponse> {
  return requestAuthJson<TokenResponse>('/api/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

export async function fetchCurrentUser(accessToken: string): Promise<UserProfile> {
  return requestAuthJson<UserProfile>('/api/users/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function logoutAuthSession(refreshToken: string): Promise<void> {
  await fetch(`${API_BASE}/api/auth/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  }).catch(() => {});
}

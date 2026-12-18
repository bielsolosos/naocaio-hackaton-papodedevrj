import type { AuthConfig, PasswordResetRequestResponse, TokenResponse, UserProfile } from '../../domain/auth/types';
import { resetRequestResponseSchema, tokenResponseSchema } from '../../domain/auth/schemas';
import { apiClient } from './apiClient';

const CLIENT_TOKEN_KEY = 'naocaio_client_token_v1';

function getStoredClientToken(): string | undefined {
  try {
    return localStorage.getItem(CLIENT_TOKEN_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export async function fetchAuthConfig(): Promise<AuthConfig> {
  return (await apiClient.get<AuthConfig>('/api/auth/config')).data;
}

export async function registerAccount(email: string, password: string, displayName: string): Promise<TokenResponse> {
  const { data } = await apiClient.post('/api/auth/register', { email, password, displayName, clientToken: getStoredClientToken() });
  return tokenResponseSchema.parse(data);
}

export async function loginAccount(email: string, password: string): Promise<TokenResponse> {
  const { data } = await apiClient.post('/api/auth/login', { email, password, clientToken: getStoredClientToken() });
  return tokenResponseSchema.parse(data);
}

export async function requestPasswordReset(email: string): Promise<PasswordResetRequestResponse> {
  const { data } = await apiClient.post('/api/auth/password/forgot', { email });
  return resetRequestResponseSchema.parse(data);
}

export async function resetPassword(email: string, code: string, newPassword: string): Promise<void> {
  await apiClient.post<void>('/api/auth/password/reset', { email, code, newPassword });
}

export async function refreshAuthSession(refreshToken: string): Promise<TokenResponse> {
  const { data } = await apiClient.post('/api/auth/refresh', { refreshToken });
  return tokenResponseSchema.parse(data);
}

export async function fetchCurrentUser(accessToken: string): Promise<UserProfile> {
  return (await apiClient.get<UserProfile>('/api/users/me', { headers: { Authorization: `Bearer ${accessToken}` } })).data;
}

export async function updateCurrentUserProfile(accessToken: string, displayName: string): Promise<UserProfile> {
  return (await apiClient.patch<UserProfile>('/api/users/me', { displayName }, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })).data;
}

export async function changeCurrentPassword(
  accessToken: string,
  currentPassword: string,
  newPassword: string,
): Promise<TokenResponse> {
  const { data } = await apiClient.put('/api/users/me/password', { currentPassword, newPassword }, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return tokenResponseSchema.parse(data);
}

export async function logoutAuthSession(refreshToken: string): Promise<void> {
  await apiClient.post('/api/auth/logout', { refreshToken }).catch(() => {});
}

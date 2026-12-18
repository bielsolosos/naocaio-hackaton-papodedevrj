export type UserRole = 'USER' | 'CREATOR' | 'MASTER';

export interface AdminUserItem {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AppConfigData {
  id: string;
  discordWebhookUrl: string;
  discordNotificationsEnabled: boolean;
  emailInvitesEnabled: boolean;
  updatedAt: string;
}

export interface AdminEpisodeItem {
  id: string;
  slug: string;
  revision: number;
  title: string;
  visibility: string;
  official: boolean;
  authorDisplayName: string;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function requestAdminJson<T>(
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

export async function fetchAdminUsers(accessToken: string): Promise<AdminUserItem[]> {
  return requestAdminJson<AdminUserItem[]>('/api/admin/users', accessToken);
}

export async function updateAdminUserRole(
  accessToken: string,
  userId: string,
  role: UserRole,
): Promise<AdminUserItem> {
  return requestAdminJson<AdminUserItem>(`/api/admin/users/${userId}/role`, accessToken, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

export async function updateAdminUserStatus(
  accessToken: string,
  userId: string,
  active: boolean,
): Promise<AdminUserItem> {
  return requestAdminJson<AdminUserItem>(`/api/admin/users/${userId}/status`, accessToken, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  });
}

export async function fetchAdminAppConfig(accessToken: string): Promise<AppConfigData> {
  return requestAdminJson<AppConfigData>('/api/admin/config', accessToken);
}

export async function updateAdminAppConfig(
  accessToken: string,
  payload: {
    discordWebhookUrl: string;
    discordNotificationsEnabled: boolean;
    emailInvitesEnabled: boolean;
  },
): Promise<AppConfigData> {
  return requestAdminJson<AppConfigData>('/api/admin/config', accessToken, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminEpisodes(accessToken: string): Promise<AdminEpisodeItem[]> {
  return requestAdminJson<AdminEpisodeItem[]>('/api/admin/episodes', accessToken);
}

export async function promoteAdminEpisode(
  accessToken: string,
  episodeId: string,
): Promise<void> {
  await requestAdminJson(`/api/admin/episodes/${episodeId}/promote`, accessToken, {
    method: 'POST',
  });
}

export async function inviteUsersForEpisode(
  accessToken: string,
  episodeId: string,
): Promise<{ slug: string; queuedRecipients: number }> {
  return requestAdminJson<{ slug: string; queuedRecipients: number }>(
    `/api/admin/episodes/${episodeId}/invite`,
    accessToken,
    { method: 'POST' },
  );
}

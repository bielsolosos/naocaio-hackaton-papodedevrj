import { apiClient } from './apiClient';

export interface AdminOverview {
  episodes: number;
  communityEpisodes: number;
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  return (await apiClient.get<AdminOverview>('/api/admin/overview')).data;
}

export async function promoteEpisodeToOfficial(id: string): Promise<void> {
  await apiClient.post(`/api/admin/episodes/${encodeURIComponent(id)}/promote`);
}

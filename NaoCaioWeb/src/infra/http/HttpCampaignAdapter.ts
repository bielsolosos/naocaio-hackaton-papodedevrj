import type { Campaign, CampaignWriteRequest } from '../../domain/campaign/types';
import { localCampaigns } from '../mock/campaignSeed';
import { apiClient } from './apiClient';

export async function fetchCampaigns(): Promise<Campaign[]> {
  try {
    const response = await apiClient.get<Campaign[]>('/api/campaigns');
    return response.data.filter((campaign) => campaign.visibility === 'PUBLIC');
  } catch {
    return localCampaigns.filter((campaign) => campaign.visibility === 'PUBLIC');
  }
}

export async function fetchCampaign(slug: string): Promise<Campaign | null> {
  try {
    const response = await apiClient.get<Campaign>(`/api/campaigns/${encodeURIComponent(slug)}`);
    return response.data;
  } catch {
    return localCampaigns.find((campaign) => campaign.slug === slug) ?? null;
  }
}

export async function fetchJoinedCampaigns(token: string): Promise<Campaign[]> {
  const { data } = await apiClient.get<Campaign[]>('/api/campaigns/mine', { headers: authHeader(token) });
  return data;
}

export async function fetchCampaignInvite(token: string): Promise<Campaign> {
  const { data } = await apiClient.get<Campaign>(`/api/campaigns/invite/${encodeURIComponent(token)}`);
  return data;
}

export async function joinCampaignInvite(inviteToken: string, accessToken: string): Promise<Campaign> {
  const { data } = await apiClient.post<Campaign>(`/api/campaigns/invite/${encodeURIComponent(inviteToken)}/join`, undefined, { headers: authHeader(accessToken) });
  return data;
}

const builderPath = '/api/builder/campaigns';
const authHeader = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function listMyCampaigns(token: string): Promise<Campaign[]> {
  const { data } = await apiClient.get<Campaign[]>(builderPath, { headers: authHeader(token) });
  return data;
}

export async function getMyCampaign(token: string, slug: string): Promise<Campaign> {
  const { data } = await apiClient.get<Campaign>(`${builderPath}/${encodeURIComponent(slug)}`, { headers: authHeader(token) });
  return data;
}

export async function createCampaignDraft(token: string, request: CampaignWriteRequest): Promise<Campaign> {
  const { data } = await apiClient.post<Campaign>(`${builderPath}/draft`, request, { headers: authHeader(token) });
  return data;
}

export async function updateCampaignDraft(token: string, slug: string, request: CampaignWriteRequest): Promise<Campaign> {
  const { data } = await apiClient.put<Campaign>(`${builderPath}/${encodeURIComponent(slug)}`, request, { headers: authHeader(token) });
  return data;
}

export async function publishCampaignDemo(token: string, slug: string): Promise<Campaign> {
  const { data } = await apiClient.post<Campaign>(`${builderPath}/${encodeURIComponent(slug)}/publish-demo`, undefined, { headers: authHeader(token) });
  return data;
}

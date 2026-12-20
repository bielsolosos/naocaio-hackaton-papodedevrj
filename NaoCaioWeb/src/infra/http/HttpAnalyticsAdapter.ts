import type { CommunityAnalyticsSummary } from '../../domain/analytics/types';
import { apiClient } from './apiClient';

export async function fetchCommunityAnalytics(): Promise<{
  data: CommunityAnalyticsSummary;
}> {
  const { data } = await apiClient.get<CommunityAnalyticsSummary>('/api/analytics/summary');
  return { data };
}

import type { CommunityAnalyticsSummary } from '../../domain/analytics/types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export async function fetchCommunityAnalytics(): Promise<{
  data: CommunityAnalyticsSummary;
  source: 'api' | 'mock';
}> {
  try {
    const res = await fetch(`${API_BASE}/api/analytics/summary`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as CommunityAnalyticsSummary;
    return { data, source: 'api' };
  } catch {
    return {
      source: 'mock',
      data: {
        totalDecisions: 42,
        overallSuccessRatePercentage: 69,
        firstAttemptSuccessPercentage: 58,
        retrySuccessPercentage: 89,
        cases: [
          {
            threadId: 'zap-foto-clonada',
            caseTitle: 'Foto Clonada do Primo Lucas',
            wasScam: true,
            totalDecisions: 14,
            successRatePercentage: 64,
          },
          {
            threadId: 'zap-golpe-2fa',
            caseTitle: 'Golpe do Código 2FA por SMS',
            wasScam: true,
            totalDecisions: 14,
            successRatePercentage: 57,
          },
          {
            threadId: 'zap-farmacia-legitima',
            caseTitle: 'Aviso Legítimo da Farmácia',
            wasScam: false,
            totalDecisions: 14,
            successRatePercentage: 86,
          },
        ],
      },
    };
  }
}

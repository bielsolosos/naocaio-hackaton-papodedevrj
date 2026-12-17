export interface CaseAnalyticsItem {
  episodeId: string;
  episodeRevision: number;
  threadId: string;
  caseTitle: string;
  wasScam: boolean;
  totalDecisions: number;
  successRatePercentage: number;
}

export interface CommunityAnalyticsSummary {
  totalDecisions: number;
  overallSuccessRatePercentage: number;
  firstAttemptSuccessPercentage: number | null;
  retrySuccessPercentage: number | null;
  cases: CaseAnalyticsItem[];
}

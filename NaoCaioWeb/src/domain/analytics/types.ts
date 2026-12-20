export interface CaseAnalyticsItem {
  episodeId: string;
  episodeRevision: number;
  threadId: string;
  caseTitle: string;
  wasScam: boolean;
  totalDecisions: number;
  successRatePercentage: number;
  inspectedDecisions: number;
}

export interface CommunityAnalyticsSummary {
  sessionsStarted: number;
  sessionsCompleted: number;
  sessionCompletionRatePercentage: number;
  totalDecisions: number;
  inspectedDecisions: number;
  overallSuccessRatePercentage: number;
  firstAttemptSuccessPercentage: number | null;
  retrySuccessPercentage: number | null;
  cases: CaseAnalyticsItem[];
}

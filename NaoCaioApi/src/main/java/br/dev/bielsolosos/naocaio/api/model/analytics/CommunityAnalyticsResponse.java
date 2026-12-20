package br.dev.bielsolosos.naocaio.api.model.analytics;

import java.util.List;

public record CommunityAnalyticsResponse(
        long sessionsStarted,
        long sessionsCompleted,
        int sessionCompletionRatePercentage,
        long totalDecisions,
        long inspectedDecisions,
        int overallSuccessRatePercentage,
        Integer firstAttemptSuccessPercentage,
        Integer retrySuccessPercentage,
        List<CaseAnalyticsItemResponse> cases
) {}

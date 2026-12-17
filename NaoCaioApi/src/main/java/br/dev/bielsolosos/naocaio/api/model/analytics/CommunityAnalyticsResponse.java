package br.dev.bielsolosos.naocaio.api.model.analytics;

import java.util.List;

public record CommunityAnalyticsResponse(
        long totalDecisions,
        int overallSuccessRatePercentage,
        Integer firstAttemptSuccessPercentage,
        Integer retrySuccessPercentage,
        List<CaseAnalyticsItemResponse> cases
) {}

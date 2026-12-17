package br.dev.bielsolosos.naocaio.api.model.analytics;

public record CaseAnalyticsItemResponse(
        String threadId,
        String caseTitle,
        boolean wasScam,
        long totalDecisions,
        int successRatePercentage
) {}

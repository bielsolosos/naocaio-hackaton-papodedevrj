package br.dev.bielsolosos.naocaio.api.model.analytics;

import java.util.UUID;

public record CaseAnalyticsItemResponse(
        UUID episodeId,
        int episodeRevision,
        String threadId,
        String caseTitle,
        boolean wasScam,
        long totalDecisions,
        int successRatePercentage,
        long inspectedDecisions
) {}

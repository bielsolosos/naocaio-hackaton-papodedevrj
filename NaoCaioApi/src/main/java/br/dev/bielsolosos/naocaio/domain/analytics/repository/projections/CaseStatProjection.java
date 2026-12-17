package br.dev.bielsolosos.naocaio.domain.analytics.repository.projections;

public record CaseStatProjection(
        String threadId,
        String caseTitle,
        boolean wasScam,
        long totalDecisions,
        long successCount,
        long firstAttemptDecisions,
        long firstAttemptSuccess,
        long retryDecisions,
        long retrySuccess
) {}

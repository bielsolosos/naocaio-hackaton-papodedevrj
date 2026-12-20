package br.dev.bielsolosos.naocaio.domain.analytics;

import br.dev.bielsolosos.naocaio.domain.analytics.repository.CommunityStatsRepository;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.CommunityStatsRepository.CaseStatistics;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.CommunityStatsRepository.SessionStatistics;
import br.dev.bielsolosos.naocaio.domain.analytics.service.AnalyticsService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceTest {
    @Mock CommunityStatsRepository repository;
    @InjectMocks AnalyticsService service;

    @Test
    void aggregatesRealisticFirstAttemptAndReplayRatesPerVersionedCase() {
        UUID episodeId = UUID.randomUUID();
        CaseStatistics scam = row(episodeId, "fake-primo", "Pix do primo", true,
                3, 2, 1, 0, 2, 2);
        CaseStatistics legitimate = row(episodeId, "official-pharmacy", "Aviso da farmácia", false,
                1, 1, 1, 1, 0, 0);
        when(repository.aggregateByCaseAndRevision()).thenReturn(List.of(scam, legitimate));
        SessionStatistics sessionCounts = sessions(5, 3);
        when(repository.aggregateSessionCounts()).thenReturn(sessionCounts);
        var inspectionCounts = List.of(inspection(episodeId, "fake-primo", 1));
        when(repository.aggregateInspectorUsage()).thenReturn(inspectionCounts);

        var summary = service.getSummary();

        assertThat(summary.totalDecisions()).isEqualTo(4);
        assertThat(summary.sessionsStarted()).isEqualTo(5);
        assertThat(summary.sessionsCompleted()).isEqualTo(3);
        assertThat(summary.sessionCompletionRatePercentage()).isEqualTo(60);
        assertThat(summary.inspectedDecisions()).isEqualTo(1);
        assertThat(summary.overallSuccessRatePercentage()).isEqualTo(75);
        assertThat(summary.firstAttemptSuccessPercentage()).isEqualTo(50);
        assertThat(summary.retrySuccessPercentage()).isEqualTo(100);
        assertThat(summary.cases()).hasSize(2);
        assertThat(summary.cases()).extracting("caseTitle").containsExactly("Pix do primo", "Aviso da farmácia");
        assertThat(summary.cases()).extracting("successRatePercentage").containsExactly(67, 100);
        assertThat(summary.cases()).extracting("inspectedDecisions").containsExactly(1L, 0L);
    }

    @Test
    void returnsNoAttemptComparisonWhenThereIsNoDataOrNoRetryDenominator() {
        when(repository.aggregateByCaseAndRevision()).thenReturn(List.of());
        SessionStatistics noSessions = sessions(0, 0);
        when(repository.aggregateSessionCounts()).thenReturn(noSessions);
        when(repository.aggregateInspectorUsage()).thenReturn(List.of());
        var empty = service.getSummary();
        assertThat(empty.totalDecisions()).isZero();
        assertThat(empty.sessionsStarted()).isZero();
        assertThat(empty.sessionsCompleted()).isZero();
        assertThat(empty.sessionCompletionRatePercentage()).isZero();
        assertThat(empty.inspectedDecisions()).isZero();
        assertThat(empty.overallSuccessRatePercentage()).isZero();
        assertThat(empty.firstAttemptSuccessPercentage()).isNull();
        assertThat(empty.retrySuccessPercentage()).isNull();

        CaseStatistics firstAttemptCase = row(UUID.randomUUID(), "case-one", "Caso", true, 2, 1, 2, 1, 0, 0);
        when(repository.aggregateByCaseAndRevision()).thenReturn(List.of(firstAttemptCase));
        var firstAttemptOnly = service.getSummary();
        assertThat(firstAttemptOnly.firstAttemptSuccessPercentage()).isEqualTo(50);
        assertThat(firstAttemptOnly.retrySuccessPercentage()).isNull();
    }

    private CaseStatistics row(UUID episodeId, String threadId, String title, boolean scam,
                               long total, long success, long first, long firstSuccess,
                               long retry, long retrySuccess) {
        CaseStatistics row = mock(CaseStatistics.class);
        when(row.getEpisodeId()).thenReturn(episodeId);
        when(row.getEpisodeRevision()).thenReturn(1);
        when(row.getThreadId()).thenReturn(threadId);
        when(row.getCaseTitle()).thenReturn(title);
        when(row.isWasScam()).thenReturn(scam);
        when(row.getTotal()).thenReturn(total);
        when(row.getSuccess()).thenReturn(success);
        when(row.getFirst()).thenReturn(first);
        when(row.getFirstSuccess()).thenReturn(firstSuccess);
        when(row.getRetry()).thenReturn(retry);
        when(row.getRetrySuccess()).thenReturn(retrySuccess);
        return row;
    }

    private CommunityStatsRepository.InspectionStatistics inspection(UUID episodeId, String threadId,
                                                                      long count) {
        var row = mock(CommunityStatsRepository.InspectionStatistics.class);
        when(row.getEpisodeId()).thenReturn(episodeId);
        when(row.getEpisodeRevision()).thenReturn(1);
        when(row.getThreadId()).thenReturn(threadId);
        when(row.getInspectedDecisions()).thenReturn(count);
        return row;
    }

    private SessionStatistics sessions(long started, long completed) {
        SessionStatistics stats = mock(SessionStatistics.class);
        when(stats.getStarted()).thenReturn(started);
        when(stats.getCompleted()).thenReturn(completed);
        return stats;
    }
}

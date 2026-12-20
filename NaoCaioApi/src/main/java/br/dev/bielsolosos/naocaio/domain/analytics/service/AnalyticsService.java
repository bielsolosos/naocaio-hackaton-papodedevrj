package br.dev.bielsolosos.naocaio.domain.analytics.service;

import br.dev.bielsolosos.naocaio.api.model.analytics.CaseAnalyticsItemResponse;
import br.dev.bielsolosos.naocaio.api.model.analytics.CommunityAnalyticsResponse;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.CommunityStatsRepository;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.CommunityStatsRepository.CaseStatistics;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Transforma contagens do Mongo em números legíveis no painel da comunidade.
 *
 * <p>O repositório faz o trabalho pesado no banco; aqui só consolidamos as
 * projeções por caso e calculamos percentuais. Não carregamos todas as partidas
 * na JVM para fazer um grande bolão em memória.</p>
 */
@Service
@RequiredArgsConstructor
public class AnalyticsService {
    private final CommunityStatsRepository repository;

    /**
     * Soma decisões, acertos e evolução entre primeira tentativa e rejogadas.
     * Casos permanecem separados por episódio/revisão; se o grafo mudou,
     * misturar os placares seria comparar prova diferente com a mesma régua.
     *
     * @return métricas agregadas; sem amostra, taxas globais valem zero e
     *         comparativos sem denominador ficam {@code null}.
     */
    public CommunityAnalyticsResponse getSummary() {
        List<CaseStatistics> rows = repository.aggregateByCaseAndRevision();
        var sessions = repository.aggregateSessionCounts();

        long total = 0, success = 0, first = 0, firstSuccess = 0, retry = 0, retrySuccess = 0;
        for (CaseStatistics row : rows) {
            total += row.getTotal();
            success += row.getSuccess();
            first += row.getFirst();
            firstSuccess += row.getFirstSuccess();
            retry += row.getRetry();
            retrySuccess += row.getRetrySuccess();
        }

        var inspectorUsage = repository.aggregateInspectorUsage();
        long inspected = inspectorUsage.stream().mapToLong(CommunityStatsRepository.InspectionStatistics::getInspectedDecisions).sum();

        List<CaseAnalyticsItemResponse> cases = rows.stream()
                .map(row -> new CaseAnalyticsItemResponse(row.getEpisodeId(), row.getEpisodeRevision(),
                        row.getThreadId(), row.getCaseTitle(), row.isWasScam(), row.getTotal(),
                        percent(row.getSuccess(), row.getTotal()), inspectedFor(row.getEpisodeId(),
                                row.getEpisodeRevision(), row.getThreadId(), inspectorUsage)))
                .toList();

        return new CommunityAnalyticsResponse(sessions.getStarted(), sessions.getCompleted(),
                percent(sessions.getCompleted(), sessions.getStarted()), total, inspected, percent(success, total),
                first == 0 ? null : percent(firstSuccess, first),
                retry == 0 ? null : percent(retrySuccess, retry), cases);
    }

    /** Zero decisões não é divisão por zero nem evidência de que todo mundo acertou. */
    private int percent(long numerator, long denominator) {
        return denominator == 0 ? 0 : (int) Math.round(numerator * 100.0 / denominator);
    }

    private long inspectedFor(java.util.UUID episodeId, int revision, String threadId,
                              List<CommunityStatsRepository.InspectionStatistics> usage) {
        return usage.stream()
                .filter(row -> row.getEpisodeId().equals(episodeId)
                        && row.getEpisodeRevision() == revision && row.getThreadId().equals(threadId))
                .mapToLong(CommunityStatsRepository.InspectionStatistics::getInspectedDecisions)
                .sum();
    }
}

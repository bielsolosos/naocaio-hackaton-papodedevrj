package br.dev.bielsolosos.naocaio.domain.analytics.service;

import br.dev.bielsolosos.naocaio.api.model.analytics.CaseAnalyticsItemResponse;
import br.dev.bielsolosos.naocaio.api.model.analytics.CommunityAnalyticsResponse;
import br.dev.bielsolosos.naocaio.domain.analytics.model.CaseOutcome;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.CaseOutcomeRepository;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.projections.CaseStatProjection;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeDefinition.ThreadDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeStateMachine;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Serviço de telemetria 100% anônima (sem dados pessoais, IP ou identificação de usuário *POR ENQUANTO*).
 *
 * <p>Registra cada decisão concluída no simulador e consolida indicadores de impacto social
 * on-demand com uma única query agregada ({@link CaseOutcomeRepository#aggregateByCase()}),
 * permitindo comparar a taxa de acerto na primeira tentativa contra rejogadas.</p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final CaseOutcomeRepository caseOutcomeRepository;
    private final ObjectMapper objectMapper;

    /**
     * Grava o desfecho anônimo de uma conversa concluída pelo jogador.
     *
     * @param sessionId     UUID da sessão.
     * @param episodeId     UUID do episódio.
     * @param threadDef     Definição da conversa concluída.
     * @param outcome       Desfecho final obtido.
     * @param attemptNumber Número da tentativa do cliente neste episódio.
     * @param usedInspector Se a Lupa de Inspeção foi acionada durante o caso.
     */
    public void recordOutcome(
            UUID sessionId,
            UUID episodeId,
            ThreadDefinition threadDef,
            String outcome,
            int attemptNumber,
            boolean usedInspector
    ) {
        String triggersJson = objectMapper.writeValueAsString(
                threadDef.triggers() != null ? threadDef.triggers() : List.of()
        );
        CaseOutcome entity = new CaseOutcome(
                sessionId,
                episodeId,
                threadDef.threadId(),
                threadDef.caseTitle() != null ? threadDef.caseTitle() : threadDef.title(),
                Boolean.TRUE.equals(threadDef.wasScam()),
                outcome,
                EpisodeStateMachine.isSuccessfulOutcome(outcome),
                attemptNumber,
                usedInspector,
                triggersJson,
                OffsetDateTime.now()
        );
        caseOutcomeRepository.save(entity);
        log.info("[OUTCOME_RECORDED] sessionId={} threadId={} outcome={} succeeded={} attempt={}",
                sessionId, threadDef.threadId(), outcome, entity.isPlayerSucceeded(), attemptNumber);
    }

    /**
     * Calcula o resumo comunitário on-demand a partir de uma única consulta agrupada por caso,
     * somando os totais globais e percentuais de evolução em memória no Java.
     *
     * @return Estatísticas gerais, evolução 1ª tentativa vs. rejogada e ranking por caso.
     */
    public CommunityAnalyticsResponse getSummary() {
        List<CaseStatProjection> rows = caseOutcomeRepository.aggregateByCase();

        long totalDecisions = 0;
        long totalSuccess = 0;
        long firstDecisions = 0;
        long firstSuccess = 0;
        long retryDecisions = 0;
        long retrySuccess = 0;

        for (CaseStatProjection row : rows) {
            totalDecisions += row.totalDecisions();
            totalSuccess += row.successCount();
            firstDecisions += row.firstAttemptDecisions();
            firstSuccess += row.firstAttemptSuccess();
            retryDecisions += row.retryDecisions();
            retrySuccess += row.retrySuccess();
        }

        List<CaseAnalyticsItemResponse> cases = rows.stream()
                .map(row -> new CaseAnalyticsItemResponse(
                        row.threadId(),
                        row.caseTitle(),
                        row.wasScam(),
                        row.totalDecisions(),
                        toPercentage(row.successCount(), row.totalDecisions())
                ))
                .toList();

        CommunityAnalyticsResponse summary = new CommunityAnalyticsResponse(
                totalDecisions,
                toPercentage(totalSuccess, totalDecisions),
                firstDecisions > 0 ? toPercentage(firstSuccess, firstDecisions) : null,
                retryDecisions > 0 ? toPercentage(retrySuccess, retryDecisions) : null,
                cases
        );
        log.info("[ANALYTICS_SUMMARY] totalDecisions={} overallSuccessPct={}% cases={}",
                summary.totalDecisions(), summary.overallSuccessRatePercentage(), summary.cases().size());
        return summary;
    }

    private int toPercentage(long numerator, long denominator) {
        if (denominator <= 0) return 0;
        return (int) Math.round((numerator * 100.0) / denominator);
    }
}

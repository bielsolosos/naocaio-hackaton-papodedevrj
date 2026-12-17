package br.dev.bielsolosos.naocaio.domain.analytics.repository;

import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.ConditionalOperators;
import org.springframework.data.mongodb.core.aggregation.Fields;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;

/**
 * Consulta agregada das partidas para o painel comunitário.
 *
 * <p>{@code outcomes} mora dentro de cada sessão. O pipeline abre essa lista
 * com {@code $unwind}, agrupa por episódio/versão e conversa, conta acertos e
 * separa primeiras tentativas de rejogadas. O Mongo devolve uma linha pequena
 * por caso: nada de trazer todos os chats para o Java contar no dedo.</p>
 *
 * <p>Como o painel é global, esta consulta percorre as sessões. A DSL do Spring
 * Data facilita ler o pipeline, mas não coloca turbo mágico no {@code $group}.</p>
 */
@Repository
public class CommunityStatsRepository {
    private final MongoTemplate mongo;

    public CommunityStatsRepository(MongoTemplate mongo) {
        this.mongo = mongo;
    }

    /**
     * Agrega resultados por ID da versão e ID da conversa, sem juntar grafos
     * diferentes que coincidentemente reutilizem o mesmo {@code threadId}.
     *
     * @return contagens tipadas por caso, inclusive para o cálculo de evolução.
     */
    public List<CaseStatistics> aggregateByCaseAndRevision() {
        Criteria firstAttempt = Criteria.where("attemptNumber").is(1);
        Criteria retry = Criteria.where("attemptNumber").gt(1);
        Criteria success = Criteria.where("outcomes.playerSucceeded").is(true);
        Criteria firstSuccess = new Criteria().andOperator(firstAttempt, success);
        Criteria retrySuccess = new Criteria().andOperator(retry, success);

        Aggregation pipeline = newAggregation(
                match(Criteria.where("practiceDraft").ne(true)),
                unwind("outcomes"),
                group(Fields.from(Fields.field("episodeId", "episodeId"),
                                Fields.field("threadId", "outcomes.threadId")))
                        .first("episodeRevision").as("episodeRevision")
                        .first("outcomes.caseTitle").as("caseTitle")
                        .first("outcomes.wasScam").as("wasScam")
                        .count().as("total")
                        .sum(countIf(success)).as("success")
                        .sum(countIf(firstAttempt)).as("first")
                        .sum(countIf(firstSuccess)).as("firstSuccess")
                        .sum(countIf(retry)).as("retry")
                        .sum(countIf(retrySuccess)).as("retrySuccess"),
                project("episodeRevision", "caseTitle", "wasScam", "total", "success",
                        "first", "firstSuccess", "retry", "retrySuccess")
                        .and("_id.episodeId").as("episodeId")
                        .and("_id.threadId").as("threadId"),
                sort(org.springframework.data.domain.Sort.Direction.DESC, "total")
        );

        return mongo.aggregate(pipeline, GameSession.class, CaseStatistics.class).getMappedResults();
    }

    /**
     * Agrega total de partidas e taxa média de acerto por slug de episódio publicado,
     * ignorando sessões de treino de rascunho ({@code practiceDraft=true}).
     */
    public List<EpisodePlayStatistics> aggregateByEpisodeSlug() {
        Aggregation pipeline = newAggregation(
                match(Criteria.where("practiceDraft").ne(true)),
                group("episodeSlug")
                        .count().as("totalPlays")
                        .sum(ConditionalOperators.when(Criteria.where("completed").is(true)).then(1).otherwise(0))
                        .as("completedPlays")
                        .avg("scorePct").as("averageScorePct"),
                project("totalPlays", "completedPlays", "averageScorePct")
                        .and("_id").as("slug")
        );

        return mongo.aggregate(pipeline, GameSession.class, EpisodePlayStatistics.class).getMappedResults();
    }

    /** Conta apenas documentos que satisfazem a condição ({@code $cond: 1/0}). */
    private ConditionalOperators.Cond countIf(Criteria condition) {
        return ConditionalOperators.when(condition).then(1).otherwise(0);
    }

    /**
     * Projeção enxuta da agregação. Não é uma coleção nem uma sessão disfarçada:
     * só os números que o serviço precisa para montar o painel.
     */
    @Getter
    @NoArgsConstructor
    public static class CaseStatistics {
        private UUID episodeId;
        private int episodeRevision;
        private String threadId;
        private String caseTitle;
        private boolean wasScam;
        private long total;
        private long success;
        private long first;
        private long firstSuccess;
        private long retry;
        private long retrySuccess;
    }

    @Getter
    @NoArgsConstructor
    public static class EpisodePlayStatistics {
        private String slug;
        private long totalPlays;
        private long completedPlays;
        private Double averageScorePct;
    }
}

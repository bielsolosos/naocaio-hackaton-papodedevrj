package br.dev.bielsolosos.naocaio.domain.episode.repository;

import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * CRUD de uma partida por documento. {@code @Version} no {@link GameSession}
 * protege as escritas concorrentes sem abrir transação entre coleções.
 *
 * <p>As projeções abaixo evitam carregar histórico de chat só para perguntar
 * "qual era o número da tentativa?" ou "quanto marcou da última vez?".</p>
 */
public interface GameSessionRepository extends MongoRepository<GameSession, UUID> {
    /** Só o contador necessário para calcular a próxima tentativa. */
    interface AttemptView {
        int getAttemptNumber();
    }

    /** Só o placar necessário para o comparativo do dossiê. */
    interface ScoreView {
        Integer getScorePct();
    }

    /** Última tentativa do mesmo navegador na mesma revisão de episódio. */
    Optional<AttemptView> findFirstByClientTokenAndEpisodeIdOrderByAttemptNumberDesc(
            String clientToken, UUID episodeId);

    /** Última tentativa concluída anterior à sessão atual, sem misturar versões. */
    Optional<ScoreView> findFirstByClientTokenAndEpisodeIdAndCompletedTrueAndAttemptNumberLessThanOrderByAttemptNumberDesc(
            String clientToken, UUID episodeId, int attemptNumber);

    /** Sessões anônimas de um navegador para vincular à conta após login. */
    List<GameSession> findByClientTokenAndUserIdIsNull(String clientToken);

    long countByUserId(UUID userId);

    long countByUserIdAndCompletedTrue(UUID userId);

    boolean existsByEpisodeId(UUID episodeId);

    boolean existsByUserIdAndEpisodeSlugAndPracticeDraftFalse(UUID userId, String episodeSlug);
}

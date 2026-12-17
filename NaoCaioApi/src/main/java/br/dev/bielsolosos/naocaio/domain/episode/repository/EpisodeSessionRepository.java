package br.dev.bielsolosos.naocaio.domain.episode.repository;

import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeSession;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.CrudRepository;

import java.util.Optional;
import java.util.UUID;

public interface EpisodeSessionRepository extends CrudRepository<EpisodeSession, UUID> {

    int countByClientTokenAndEpisodeId(String clientToken, UUID episodeId);

    @Query("""
            SELECT score_pct FROM episode_sessions
            WHERE client_token = :clientToken
              AND episode_id = :episodeId
              AND completed = TRUE
              AND id <> :currentSessionId
            ORDER BY attempt_number DESC
            LIMIT 1
            """)
    Optional<Integer> findPreviousCompletedScore(String clientToken, UUID episodeId, UUID currentSessionId);
}

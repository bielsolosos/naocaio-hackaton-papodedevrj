package br.dev.bielsolosos.naocaio.domain.analytics.repository;

import br.dev.bielsolosos.naocaio.domain.analytics.model.CaseOutcome;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.projections.CaseStatProjection;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.CrudRepository;

import java.util.List;
import java.util.UUID;

public interface CaseOutcomeRepository extends CrudRepository<CaseOutcome, UUID> {

    @Query("""
            SELECT thread_id,
                   MAX(case_title) AS case_title,
                   BOOL_OR(was_scam) AS was_scam,
                   COUNT(*) AS total_decisions,
                   SUM(CASE WHEN player_succeeded THEN 1 ELSE 0 END) AS success_count,
                   SUM(CASE WHEN attempt_number = 1 THEN 1 ELSE 0 END) AS first_attempt_decisions,
                   SUM(CASE WHEN attempt_number = 1 AND player_succeeded THEN 1 ELSE 0 END) AS first_attempt_success,
                   SUM(CASE WHEN attempt_number > 1 THEN 1 ELSE 0 END) AS retry_decisions,
                   SUM(CASE WHEN attempt_number > 1 AND player_succeeded THEN 1 ELSE 0 END) AS retry_success
            FROM case_outcomes
            GROUP BY thread_id
            ORDER BY total_decisions DESC
            """)
    List<CaseStatProjection> aggregateByCase();
}

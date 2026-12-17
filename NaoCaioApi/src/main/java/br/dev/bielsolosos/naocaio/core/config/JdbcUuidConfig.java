package br.dev.bielsolosos.naocaio.core.config;

import br.dev.bielsolosos.naocaio.domain.analytics.model.CaseOutcome;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeSession;
import br.dev.bielsolosos.naocaio.domain.episode.model.SessionThreadState;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.relational.core.mapping.event.BeforeConvertCallback;

import java.util.UUID;

@Configuration
public class JdbcUuidConfig {

    @Bean
    public BeforeConvertCallback<EpisodeSession> episodeSessionUuidGenerator() {
        return session -> {
            if (session.getId() == null) {
                session.setId(UUID.randomUUID());
            }
            return session;
        };
    }

    @Bean
    public BeforeConvertCallback<SessionThreadState> threadStateUuidGenerator() {
        return state -> {
            if (state.getId() == null) {
                state.setId(UUID.randomUUID());
            }
            return state;
        };
    }

    @Bean
    public BeforeConvertCallback<CaseOutcome> caseOutcomeUuidGenerator() {
        return outcome -> {
            if (outcome.getId() == null) {
                outcome.setId(UUID.randomUUID());
            }
            return outcome;
        };
    }
}

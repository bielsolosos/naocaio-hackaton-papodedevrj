package br.dev.bielsolosos.naocaio.infrastructure.bootstrap;

import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.stereotype.Component;

/** Índices declarados na infra e criados explicitamente antes dos seeds. */
@Component
@RequiredArgsConstructor
public class MongoIndexes {
    private final MongoTemplate mongo;

    public void create() {
        mongo.indexOps(EpisodeTemplate.class).createIndex(new Index()
                .on("slug", Sort.Direction.ASC)
                .on("revision", Sort.Direction.ASC)
                .unique());
        mongo.indexOps(EpisodeTemplate.class).createIndex(new Index()
                .on("status", Sort.Direction.ASC)
                .on("slug", Sort.Direction.ASC)
                .on("revision", Sort.Direction.DESC));
        mongo.indexOps(GameSession.class).createIndex(new Index()
                .on("clientToken", Sort.Direction.ASC)
                .on("episodeId", Sort.Direction.ASC)
                .on("attemptNumber", Sort.Direction.ASC)
                .unique());
    }
}

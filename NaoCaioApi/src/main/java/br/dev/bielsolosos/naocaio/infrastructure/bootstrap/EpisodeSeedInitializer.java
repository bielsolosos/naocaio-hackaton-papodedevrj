package br.dev.bielsolosos.naocaio.infrastructure.bootstrap;

import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Prepara o Mongo na subida da API, independentemente de alguém abrir o catálogo.
 * A revisão 1 é inserida uma vez; reiniciar não reescreve gabaritos publicados.
 * Isto é bootstrap do MVP, não substitui migrations versionadas.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class EpisodeSeedInitializer implements ApplicationRunner {
    private final MongoIndexes indexes;
    private final EpisodeTemplateRepository repository;
    private final ObjectMapper objectMapper;

    @Override
    public void run(ApplicationArguments args) throws IOException {
        indexes.create();
        log.info("[MONGO_BOOTSTRAP] índices de templates e sessões prontos");

        String json = new ClassPathResource("seed/episode-sexta-feira-no-zap.json")
                .getContentAsString(StandardCharsets.UTF_8);
        EpisodeDefinition episode = objectMapper.readValue(json, EpisodeDefinition.class);

        if (repository.findBySlugAndRevision(episode.slug(), 1).isEmpty()) {
            repository.insert(new EpisodeTemplate(episode.id(), episode.slug(), 1,
                    EpisodeTemplate.Status.PUBLISHED, episode.title(), episode.subtitle(), true, episode));
            log.info("[SEED_LOADED] slug={} revision=1", episode.slug());
        } else {
            log.info("[SEED_SKIPPED] slug={} revision=1 já existe", episode.slug());
        }

        String codigoJson = new ClassPathResource("seed/episode-codigo-que-nao-pedi.json")
                .getContentAsString(StandardCharsets.UTF_8);
        EpisodeDefinition codigo = objectMapper.readValue(codigoJson, EpisodeDefinition.class);
        if (repository.findBySlugAndRevision(codigo.slug(), 1).isEmpty()) {
            repository.insert(new EpisodeTemplate(codigo.id(), codigo.slug(), 1,
                    EpisodeTemplate.Status.PUBLISHED, codigo.title(), codigo.subtitle(), true, codigo));
            log.info("[SEED_LOADED] slug={} revision=1", codigo.slug());
        } else {
            log.info("[SEED_SKIPPED] slug={} revision=1 já existe", codigo.slug());
        }
    }
}

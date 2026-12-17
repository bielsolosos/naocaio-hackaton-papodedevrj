package br.dev.bielsolosos.naocaio.domain.episode.service;

import br.dev.bielsolosos.naocaio.domain.episode.model.Episode;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.jdbc.core.JdbcAggregateTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;

@Slf4j
@Component
@RequiredArgsConstructor
public class EpisodeSeedLoader implements ApplicationRunner {

    private final EpisodeRepository episodeRepository;
    private final JdbcAggregateTemplate jdbcAggregateTemplate;
    private final ObjectMapper objectMapper;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        ClassPathResource resource = new ClassPathResource("seed/episode-sexta-feira-no-zap.json");
        String json = resource.getContentAsString(StandardCharsets.UTF_8);
        EpisodeDefinition def = objectMapper.readValue(json, EpisodeDefinition.class);

        if (episodeRepository.findBySlug(def.slug()).isEmpty()) {
            Episode entity = new Episode(
                    def.id(),
                    def.slug(),
                    def.title(),
                    def.subtitle(),
                    true,
                    def,
                    OffsetDateTime.now()
            );
            jdbcAggregateTemplate.insert(entity);
            log.info("[SEED_LOADED] episodeId={} slug={}", def.id(), def.slug());
        } else {
            log.info("[SEED_SKIPPED] slug={} already exists", def.slug());
        }
    }
}

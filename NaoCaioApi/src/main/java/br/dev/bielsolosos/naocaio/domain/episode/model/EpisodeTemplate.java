package br.dev.bielsolosos.naocaio.domain.episode.model;

import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.UUID;

/** Uma versão do grafo. Publicações novas criam outro documento, com outro ID. */
@Getter
@Document("episode_templates")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class EpisodeTemplate {
    public enum Status { DRAFT, PUBLISHED }

    @Id
    private UUID id;
    private String slug;
    private int revision;
    private Status status;
    private String title;
    private String subtitle;
    private boolean official;
    private EpisodeDefinition definition;

    public EpisodeTemplate(UUID id, String slug, int revision, Status status, String title,
                           String subtitle, boolean official, EpisodeDefinition definition) {
        this.id = id;
        this.slug = slug;
        this.revision = revision;
        this.status = status;
        this.title = title;
        this.subtitle = subtitle;
        this.official = official;
        this.definition = definition;
    }
}

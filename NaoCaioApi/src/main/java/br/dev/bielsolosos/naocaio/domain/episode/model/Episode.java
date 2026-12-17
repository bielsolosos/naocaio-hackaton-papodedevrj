package br.dev.bielsolosos.naocaio.domain.episode.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.OffsetDateTime;
import java.util.UUID;

@Table("episodes")
@Getter
@Setter
@NoArgsConstructor
public class Episode {

    @Id
    private UUID id;
    private String slug;
    private String title;
    private String subtitle;
    private boolean isOfficial;

    @Column("definition_json")
    private EpisodeDefinition definition;

    private OffsetDateTime createdAt;

    public Episode(UUID id, String slug, String title, String subtitle, boolean isOfficial, EpisodeDefinition definition, OffsetDateTime createdAt) {
        this.id = id;
        this.slug = slug;
        this.title = title;
        this.subtitle = subtitle;
        this.isOfficial = isOfficial;
        this.definition = definition;
        this.createdAt = createdAt;
    }
}

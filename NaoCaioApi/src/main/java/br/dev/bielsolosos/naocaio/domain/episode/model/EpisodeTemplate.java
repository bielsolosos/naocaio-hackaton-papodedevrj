package br.dev.bielsolosos.naocaio.domain.episode.model;

import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

/** Uma versão do grafo. Publicações novas criam outro documento, com outro ID. */
@Getter
@Document("episode_templates")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class EpisodeTemplate {
    public enum Status { DRAFT, PUBLISHED }
    public enum Visibility { PUBLIC, UNLISTED, PRIVATE }

    @Id
    private UUID id;
    private String slug;
    private int revision;
    private Status status;
    private Visibility visibility;
    private String title;
    private String subtitle;
    private boolean official;
    private UUID authorUserId;
    private String authorDisplayName;
    private Instant createdAt;
    private EpisodeDefinition definition;

    public EpisodeTemplate(UUID id, String slug, int revision, Status status, String title,
                           String subtitle, boolean official, EpisodeDefinition definition) {
        this(id, slug, revision, status, Visibility.PUBLIC, title, subtitle, official, null, null, definition);
    }

    public EpisodeTemplate(UUID id, String slug, int revision, Status status, String title,
                           String subtitle, boolean official, UUID authorUserId, EpisodeDefinition definition) {
        this(id, slug, revision, status, Visibility.PUBLIC, title, subtitle, official, authorUserId, null, definition);
    }

    public EpisodeTemplate(UUID id, String slug, int revision, Status status, String title,
                           String subtitle, boolean official, UUID authorUserId, String authorDisplayName,
                           EpisodeDefinition definition) {
        this(id, slug, revision, status, Visibility.PUBLIC, title, subtitle, official, authorUserId, authorDisplayName, definition);
    }

    public EpisodeTemplate(UUID id, String slug, int revision, Status status, Visibility visibility,
                           String title, String subtitle, boolean official, UUID authorUserId,
                           String authorDisplayName, EpisodeDefinition definition) {
        this.id = id;
        this.slug = slug;
        this.revision = revision;
        this.status = status;
        this.visibility = visibility != null ? visibility : Visibility.PUBLIC;
        this.title = title;
        this.subtitle = subtitle;
        this.official = official;
        this.authorUserId = authorUserId;
        this.authorDisplayName = authorDisplayName;
        this.createdAt = Instant.now();
        this.definition = definition;
    }

    public Visibility getEffectiveVisibility() {
        return visibility != null ? visibility : Visibility.PUBLIC;
    }

    public EpisodeTemplate withDraftDefinition(EpisodeDefinition nextDefinition, Visibility nextVisibility) {
        return new EpisodeTemplate(id, slug, revision, Status.DRAFT,
                nextVisibility != null ? nextVisibility : getEffectiveVisibility(),
                nextDefinition.title(), nextDefinition.subtitle(),
                official, authorUserId, authorDisplayName, nextDefinition);
    }

    public EpisodeTemplate markPublished() {
        return new EpisodeTemplate(id, slug, revision, Status.PUBLISHED, getEffectiveVisibility(),
                title, subtitle, official, authorUserId, authorDisplayName, definition);
    }

    public EpisodeTemplate markOfficial() {
        this.official = true;
        return this;
    }
}

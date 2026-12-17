package br.dev.bielsolosos.naocaio.domain.episode.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.OffsetDateTime;
import java.util.UUID;

@Table("episode_sessions")
@Getter
@Setter
@NoArgsConstructor
public class EpisodeSession {

    @Id
    private UUID id;
    private UUID episodeId;
    private String clientToken;
    private int attemptNumber;
    private boolean bankChecked;
    private boolean completed;
    private Integer scorePct;
    private OffsetDateTime createdAt;
    private OffsetDateTime completedAt;

    public EpisodeSession(UUID episodeId, String clientToken, int attemptNumber, OffsetDateTime createdAt) {
        this.episodeId = episodeId;
        this.clientToken = clientToken;
        this.attemptNumber = attemptNumber;
        this.createdAt = createdAt;
    }
}

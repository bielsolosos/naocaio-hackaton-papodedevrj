package br.dev.bielsolosos.naocaio.domain.analytics.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.OffsetDateTime;
import java.util.UUID;

@Table("case_outcomes")
@Getter
@Setter
@NoArgsConstructor
public class CaseOutcome {

    @Id
    private UUID id;
    private UUID sessionId;
    private UUID episodeId;
    private String threadId;
    private String caseTitle;
    private boolean wasScam;
    private String outcome;
    private boolean playerSucceeded;
    private int attemptNumber;
    private boolean usedInspector;
    private String triggersJson;
    private OffsetDateTime createdAt;

    public CaseOutcome(
            UUID sessionId,
            UUID episodeId,
            String threadId,
            String caseTitle,
            boolean wasScam,
            String outcome,
            boolean playerSucceeded,
            int attemptNumber,
            boolean usedInspector,
            String triggersJson,
            OffsetDateTime createdAt
    ) {
        this.sessionId = sessionId;
        this.episodeId = episodeId;
        this.threadId = threadId;
        this.caseTitle = caseTitle;
        this.wasScam = wasScam;
        this.outcome = outcome;
        this.playerSucceeded = playerSucceeded;
        this.attemptNumber = attemptNumber;
        this.usedInspector = usedInspector;
        this.triggersJson = triggersJson;
        this.createdAt = createdAt;
    }
}

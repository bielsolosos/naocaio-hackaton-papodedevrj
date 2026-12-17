package br.dev.bielsolosos.naocaio.domain.episode.model;

import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeDefinition.ChatBubbleDto;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Table("session_thread_states")
@Getter
@Setter
@NoArgsConstructor
public class SessionThreadState {

    public record ChatHistory(List<ChatBubbleDto> items) {}

    @Id
    private UUID id;
    private UUID sessionId;
    private String threadId;
    private String currentNodeId;
    private String status;
    private String outcome;
    private String resolvedActionLabel;
    private boolean usedInspector;

    @Column("messages_json")
    private ChatHistory messages;

    private boolean smsTriggered;
    private OffsetDateTime updatedAt;

    public SessionThreadState(
            UUID sessionId,
            String threadId,
            String currentNodeId,
            String status,
            String outcome,
            String resolvedActionLabel,
            boolean usedInspector,
            ChatHistory messages,
            boolean smsTriggered,
            OffsetDateTime updatedAt
    ) {
        this.sessionId = sessionId;
        this.threadId = threadId;
        this.currentNodeId = currentNodeId;
        this.status = status;
        this.outcome = outcome;
        this.resolvedActionLabel = resolvedActionLabel;
        this.usedInspector = usedInspector;
        this.messages = messages;
        this.smsTriggered = smsTriggered;
        this.updatedAt = updatedAt;
    }

    public List<ChatBubbleDto> messageItems() {
        return messages != null && messages.items() != null ? messages.items() : List.of();
    }
}

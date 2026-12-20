package br.dev.bielsolosos.naocaio.domain.episode.model;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeStateMachine.ThreadStateSnapshot;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/** Um documento por partida; todas as decisões e seus resultados são salvos juntos. */
@Getter
@Document("game_sessions")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class GameSession {
    private static final int MAX_ACTIONS = 100;

    @Id
    private UUID id;
    private UUID episodeId;
    private String episodeSlug;
    private int episodeRevision;
    private String clientToken;
    private UUID userId;
    private int attemptNumber;
    private boolean practiceDraft;
    private boolean telemetryConsent;
    private boolean bankChecked;
    private boolean completed;
    private Integer scorePct;
    private Instant createdAt;
    private Instant completedAt;
    private List<ThreadStateSnapshot> threads;
    private List<CaseResult> outcomes;
    private List<SessionAction> actions;

    @Version
    private Long version;

    public GameSession(UUID id, EpisodeTemplate episode, String clientToken, int attemptNumber,
                       List<ThreadStateSnapshot> threads) {
        this(id, episode, clientToken, null, attemptNumber, threads);
    }

    public GameSession(UUID id, EpisodeTemplate episode, String clientToken, UUID userId, int attemptNumber,
                       List<ThreadStateSnapshot> threads) {
        this(id, episode, clientToken, userId, attemptNumber, false, threads);
    }

    public GameSession(UUID id, EpisodeTemplate episode, String clientToken, UUID userId, int attemptNumber,
                       boolean practiceDraft, List<ThreadStateSnapshot> threads) {
        this(id, episode, clientToken, userId, attemptNumber, practiceDraft, false, threads);
    }

    public GameSession(UUID id, EpisodeTemplate episode, String clientToken, UUID userId, int attemptNumber,
                       boolean practiceDraft, boolean telemetryConsent, List<ThreadStateSnapshot> threads) {
        this.id = id;
        this.episodeId = episode.getId();
        this.episodeSlug = episode.getSlug();
        this.episodeRevision = episode.getRevision();
        this.clientToken = clientToken;
        this.userId = userId;
        this.attemptNumber = attemptNumber;
        this.practiceDraft = practiceDraft;
        this.telemetryConsent = telemetryConsent;
        this.createdAt = Instant.now();
        this.threads = List.copyOf(threads);
        this.outcomes = List.of();
        this.actions = List.of(new SessionAction("SESSION_STARTED", null, null, createdAt));
    }

    private GameSession(GameSession previous) {
        this.id = previous.id;
        this.episodeId = previous.episodeId;
        this.episodeSlug = previous.episodeSlug;
        this.episodeRevision = previous.episodeRevision;
        this.clientToken = previous.clientToken;
        this.userId = previous.userId;
        this.attemptNumber = previous.attemptNumber;
        this.practiceDraft = previous.practiceDraft;
        this.telemetryConsent = previous.telemetryConsent;
        this.bankChecked = previous.bankChecked;
        this.completed = previous.completed;
        this.scorePct = previous.scorePct;
        this.createdAt = previous.createdAt;
        this.completedAt = previous.completedAt;
        this.threads = previous.threads;
        this.outcomes = previous.outcomes;
        this.actions = previous.actions;
        this.version = previous.version;
    }

    public GameSession withProgress(List<ThreadStateSnapshot> nextThreads, List<CaseResult> nextOutcomes,
                                    SessionAction action) {
        GameSession next = new GameSession(this);
        next.threads = List.copyOf(nextThreads);
        next.outcomes = List.copyOf(nextOutcomes);
        next.actions = append(action);
        return next;
    }

    public GameSession withBankChecked() {
        GameSession next = new GameSession(this);
        next.bankChecked = true;
        next.actions = append(new SessionAction("BANK_CHECKED", null, null, Instant.now()));
        return next;
    }

    public GameSession withCompletion(int score) {
        GameSession next = new GameSession(this);
        next.completed = true;
        next.scorePct = score;
        next.completedAt = Instant.now();
        next.actions = append(new SessionAction("DOSSIER_OPENED", null, null, next.completedAt));
        return next;
    }

    public GameSession withUserId(UUID userId) {
        GameSession next = new GameSession(this);
        next.userId = userId;
        return next;
    }

    private List<SessionAction> append(SessionAction action) {
        if (actions.size() >= MAX_ACTIONS) {
            throw new BusinessRuleException("Limite de ações da partida atingido");
        }
        List<SessionAction> next = new ArrayList<>(actions);
        next.add(action);
        return List.copyOf(next);
    }

    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    public static class CaseResult {
        private String threadId;
        private String caseTitle;
        private boolean wasScam;
        private String outcome;
        private boolean playerSucceeded;
        private boolean usedInspector;
        private List<String> triggers;

        public CaseResult(String threadId, String caseTitle, boolean wasScam, String outcome,
                          boolean playerSucceeded, boolean usedInspector, List<String> triggers) {
            this.threadId = threadId;
            this.caseTitle = caseTitle;
            this.wasScam = wasScam;
            this.outcome = outcome;
            this.playerSucceeded = playerSucceeded;
            this.usedInspector = usedInspector;
            this.triggers = List.copyOf(triggers);
        }
    }

    /** Não inclui chave Pix digitada nem outros dados pessoais. */
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    public static class SessionAction {
        private String type;
        private String threadId;
        private String choiceId;
        private Instant at;

        public SessionAction(String type, String threadId, String choiceId, Instant at) {
            this.type = type;
            this.threadId = threadId;
            this.choiceId = choiceId;
            this.at = at;
        }

        @Override
        public String toString() {
            return "SessionAction[type=" + type + ", threadId=" + threadId + ", choiceId=" + choiceId + "]";
        }
    }
}

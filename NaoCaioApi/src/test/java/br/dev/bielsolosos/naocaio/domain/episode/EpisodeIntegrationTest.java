package br.dev.bielsolosos.naocaio.domain.episode;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.analytics.service.AnalyticsService;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.service.EpisodeService;
import br.dev.bielsolosos.naocaio.infrastructure.bootstrap.EpisodeSeedInitializer;

import org.springframework.boot.DefaultApplicationArguments;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.dao.OptimisticLockingFailureException;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class EpisodeIntegrationTest {

    @Autowired
    private EpisodeService episodeService;

    @Autowired
    private AnalyticsService analyticsService;

    @Autowired
    private GameSessionRepository sessions;

    @Autowired
    private MongoTemplate mongo;

    @Autowired
    private EpisodeTemplateRepository templates;

    @Autowired
    private EpisodeSeedInitializer seedInitializer;

    @BeforeEach
    void clearSessions() {
        sessions.deleteAll();
    }

    @Test
    void shouldSeedAtStartupAndAllowAnotherStartupWithoutChangingPublishedTemplate() throws Exception {
        // Nenhuma chamada ao catálogo/jogo antes desta leitura: o runner já deve ter rodado.
        var published = templates.findBySlugAndRevision("sexta-feira-no-zap", 1).orElseThrow();
        seedInitializer.run(new DefaultApplicationArguments(new String[0]));
        assertEquals(published.getId(), templates.findBySlugAndRevision("sexta-feira-no-zap", 1)
                .orElseThrow().getId());
    }

    @Test
    void shouldRunFullEpisodePersistAnalyticsAndMeasureRetryEvolution() {
        String clientToken = "test-client-123";

        // Tentativa 1: cai em 1 golpe, acerta 2 (67%)
        var s1 = episodeService.startSession("sexta-feira-no-zap", clientToken, null, null, null, true);
        assertEquals(1, s1.attemptNumber());
        assertEquals(3, s1.totalDecisionCount());
        assertEquals(0, s1.resolvedCount());
        assertEquals(1, sessions.count());
        var stored = mongo.findOne(new Query(), org.bson.Document.class, "game_sessions");
        assertNotNull(stored.get("episodeId"));
        assertNull(stored.get("definition"));

        // Anti-spoiler: não pode abrir Dossiê antes de resolver tudo
        assertThrows(BusinessRuleException.class, () -> episodeService.getFinalDossier(s1.sessionId()));

        episodeService.openThread(s1.sessionId(), "zap-foto-clonada");
        episodeService.markInspectorUsed(s1.sessionId(), "zap-foto-clonada");
        episodeService.markBankChecked(s1.sessionId());
        episodeService.reply(s1.sessionId(), "zap-foto-clonada", "l1-confront");
        episodeService.reply(s1.sessionId(), "zap-foto-clonada", "l2e-block");

        episodeService.openThread(s1.sessionId(), "zap-golpe-2fa");
        var smsStep = episodeService.reply(s1.sessionId(), "zap-golpe-2fa", "c1-yes");
        assertNotNull(smsStep.incomingSmsPush());
        episodeService.reply(s1.sessionId(), "zap-golpe-2fa", "c2-give-code"); // caiu no 2FA

        episodeService.openThread(s1.sessionId(), "zap-farmacia-legitima");
        episodeService.reply(s1.sessionId(), "zap-farmacia-legitima", "f1-trust");

        var pixCheck = episodeService.lookupPixKey(s1.sessionId(), "2198841-0092");
        assertTrue(pixCheck.holderName().contains("MARCOS"));

        var dossier1 = episodeService.getFinalDossier(s1.sessionId());
        assertEquals(67, dossier1.scorePct());
        assertEquals(2, dossier1.correctCount());
        assertNull(dossier1.previousScorePct());
        assertEquals(3, sessions.findById(s1.sessionId()).orElseThrow().getOutcomes().size());
        var events = sessions.findById(s1.sessionId()).orElseThrow().getActions();
        assertTrue(events.stream().anyMatch(action -> action.getType().equals("REPLY")
                && action.getChoiceId().equals("f1-trust")));
        for (String type : java.util.List.of("SESSION_STARTED", "THREAD_OPENED", "INSPECTED",
                "BANK_CHECKED", "PIX_LOOKUP", "DOSSIER_OPENED")) {
            assertTrue(events.stream().anyMatch(action -> action.getType().equals(type)), type);
        }
        assertFalse(events.toString().contains("2198841-0092")); // chave digitada não é telemetria
        assertThrows(BusinessRuleException.class, () ->
                episodeService.reply(s1.sessionId(), "zap-farmacia-legitima", "f1-trust"));
        assertEquals(3, sessions.findById(s1.sessionId()).orElseThrow().getOutcomes().size());

        // Tentativa 2: acerta todas (100%) e compara com 67%
        var s2 = episodeService.startSession("sexta-feira-no-zap", clientToken, null, null, null, true);
        assertEquals(2, s2.attemptNumber());

        episodeService.reply(s2.sessionId(), "zap-foto-clonada", "l1-confront");
        episodeService.reply(s2.sessionId(), "zap-foto-clonada", "l2e-block");

        episodeService.reply(s2.sessionId(), "zap-golpe-2fa", "c1-yes");
        episodeService.reply(s2.sessionId(), "zap-golpe-2fa", "c2-block");

        episodeService.reply(s2.sessionId(), "zap-farmacia-legitima", "f1-trust");

        var dossier2 = episodeService.getFinalDossier(s2.sessionId());
        assertEquals(100, dossier2.scorePct());
        assertEquals(67, dossier2.previousScorePct());

        var summary = analyticsService.getSummary();
        assertEquals(6, summary.totalDecisions());
        assertEquals(2, summary.sessionsStarted());
        assertEquals(2, summary.sessionsCompleted());
        assertEquals(100, summary.sessionCompletionRatePercentage());
        assertEquals(1, summary.inspectedDecisions());
        assertEquals(67, summary.firstAttemptSuccessPercentage());
        assertEquals(100, summary.retrySuccessPercentage());
        assertEquals(2, sessions.count());
    }

    @Test
    void shouldKeepSessionsWithoutConsentOutOfCommunityStats() {
        var withoutConsent = episodeService.startSession("sexta-feira-no-zap", "sem-consentimento", null, null, null, false);
        episodeService.reply(withoutConsent.sessionId(), "zap-farmacia-legitima", "f1-trust");

        var withoutConsentSummary = analyticsService.getSummary();
        assertEquals(0, withoutConsentSummary.sessionsStarted());
        assertEquals(0, withoutConsentSummary.totalDecisions());
        assertTrue(withoutConsentSummary.cases().isEmpty());

        var withConsent = episodeService.startSession("sexta-feira-no-zap", "com-consentimento", null, null, null, true);
        episodeService.reply(withConsent.sessionId(), "zap-farmacia-legitima", "f1-trust");

        var withConsentSummary = analyticsService.getSummary();
        assertEquals(1, withConsentSummary.sessionsStarted());
        assertEquals(1, withConsentSummary.totalDecisions());
    }

    @Test
    void shouldRejectStaleSessionWriteWithoutLosingResult() {
        var session = episodeService.startSession("sexta-feira-no-zap", "stale-client");
        var stale = sessions.findById(session.sessionId()).orElseThrow();
        episodeService.reply(session.sessionId(), "zap-farmacia-legitima", "f1-trust");

        assertThrows(OptimisticLockingFailureException.class, () -> sessions.save(stale.withBankChecked()));
        var reloaded = sessions.findById(session.sessionId()).orElseThrow();
        assertEquals(1, reloaded.getOutcomes().size());
        assertEquals("SAFE_TRUSTED", reloaded.getOutcomes().getFirst().getOutcome());
        assertFalse(reloaded.isBankChecked());
    }

    @Test
    void shouldKeepStartedSessionsOnOriginalTemplateRevision() {
        var first = episodeService.startSession("sexta-feira-no-zap", "versioned-client", null, null, null, true);
        var original = templates.findBySlugAndRevision("sexta-feira-no-zap", 1).orElseThrow();
        EpisodeDefinition def = original.getDefinition();
        UUID nextId = UUID.randomUUID();
        EpisodeDefinition updated = new EpisodeDefinition(nextId, def.slug(), "Sexta-Feira no Zap v2",
                def.subtitle(), def.threads(), def.initialSms(), def.live2faSms(),
                def.bankTransactions(), def.pixDirectory());
        templates.insert(new EpisodeTemplate(nextId, def.slug(), 2, EpisodeTemplate.Status.PUBLISHED,
                updated.title(), updated.subtitle(), true, updated));
        try {
            var second = episodeService.startSession("sexta-feira-no-zap", "versioned-client", null, null, null, true);
            assertEquals(1, second.attemptNumber()); // tentativas são por revisão
            assertEquals(nextId, second.episodeId());
            assertEquals(original.getId(), episodeService.getSessionState(first.sessionId()).episodeId());
            assertEquals(original.getTitle(), episodeService.getSessionState(first.sessionId()).episodeTitle());
            assertEquals(2, episodeService.listEpisodes().size());
            assertEquals(nextId, episodeService.listEpisodes().stream()
                    .filter(item -> item.slug().equals(def.slug())).findFirst().orElseThrow().id());

            episodeService.reply(first.sessionId(), "zap-farmacia-legitima", "f1-trust");
            episodeService.reply(second.sessionId(), "zap-farmacia-legitima", "f1-trust");
            var cases = analyticsService.getSummary().cases();
            assertEquals(2, cases.size());
            assertTrue(cases.stream().anyMatch(c -> c.episodeId().equals(original.getId()) && c.episodeRevision() == 1));
            assertTrue(cases.stream().anyMatch(c -> c.episodeId().equals(nextId) && c.episodeRevision() == 2));
        } finally {
            templates.deleteById(nextId);
        }
    }
}

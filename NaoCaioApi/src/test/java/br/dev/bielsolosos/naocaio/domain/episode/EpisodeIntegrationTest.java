package br.dev.bielsolosos.naocaio.domain.episode;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.analytics.service.AnalyticsService;
import br.dev.bielsolosos.naocaio.domain.episode.service.EpisodeService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class EpisodeIntegrationTest {

    @Autowired
    private EpisodeService episodeService;

    @Autowired
    private AnalyticsService analyticsService;

    @Test
    void shouldRunFullEpisodePersistAnalyticsAndMeasureRetryEvolution() {
        String clientToken = "test-client-123";

        // Tentativa 1: cai em 1 golpe, acerta 2 (67%)
        var s1 = episodeService.startSession("sexta-feira-no-zap", clientToken);
        assertEquals(1, s1.attemptNumber());
        assertEquals(3, s1.totalDecisionCount());
        assertEquals(0, s1.resolvedCount());

        // Anti-spoiler: não pode abrir Dossiê antes de resolver tudo
        assertThrows(BusinessRuleException.class, () -> episodeService.getFinalDossier(s1.sessionId()));

        episodeService.openThread(s1.sessionId(), "zap-foto-clonada");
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

        // Tentativa 2: acerta todas (100%) e compara com 67%
        var s2 = episodeService.startSession("sexta-feira-no-zap", clientToken);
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
        assertEquals(67, summary.firstAttemptSuccessPercentage());
        assertEquals(100, summary.retrySuccessPercentage());
    }
}

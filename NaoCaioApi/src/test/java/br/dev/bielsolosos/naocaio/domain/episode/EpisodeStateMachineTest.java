package br.dev.bielsolosos.naocaio.domain.episode;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeStateMachine;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

class EpisodeStateMachineTest {

    private final EpisodeStateMachine machine = new EpisodeStateMachine();
    private final ObjectMapper mapper = new ObjectMapper();

    private EpisodeDefinition loadSeed() throws Exception {
        String json = new ClassPathResource("seed/episode-sexta-feira-no-zap.json")
                .getContentAsString(StandardCharsets.UTF_8);
        return mapper.readValue(json, EpisodeDefinition.class);
    }

    @Test
    void shouldTriggerLive2FaSmsAndResolveScamThread() throws Exception {
        EpisodeDefinition def = loadSeed();
        var thread2fa = def.threads().stream()
                .filter(t -> t.threadId().equals("zap-golpe-2fa"))
                .findFirst()
                .orElseThrow();

        var state = machine.initializeThread(thread2fa);
        assertEquals("UNREAD", state.status());
        assertEquals(2, machine.availableChoices(thread2fa, state).size());

        var step1 = machine.applyReply(thread2fa, state, "c1-yes", def.live2faSms());
        assertNotNull(step1.incomingSmsPush());
        assertEquals("482-910", step1.incomingSmsPush().body().contains("482-910") ? "482-910" : "");
        assertFalse(step1.newlyResolved());
        assertEquals("IN_PROGRESS", step1.updatedState().status());

        var step2 = machine.applyReply(thread2fa, step1.updatedState(), "c2-block", def.live2faSms());
        assertTrue(step2.newlyResolved());
        assertEquals("RESOLVED", step2.updatedState().status());
        assertEquals("SAFE_BLOCKED", step2.updatedState().outcome());
        assertTrue(machine.availableChoices(thread2fa, step2.updatedState()).isEmpty());

        assertThrows(BusinessRuleException.class, () ->
                machine.applyReply(thread2fa, step2.updatedState(), "c2-block", def.live2faSms()));
    }
}

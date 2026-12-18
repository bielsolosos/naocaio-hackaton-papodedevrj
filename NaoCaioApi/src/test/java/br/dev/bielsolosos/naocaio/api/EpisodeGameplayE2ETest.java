package br.dev.bielsolosos.naocaio.api;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EpisodeGameplayE2ETest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private GameSessionRepository sessions;

    @Autowired
    private EpisodeTemplateRepository templates;

    private static final List<String> TEST_SEED_RESOURCES = List.of(
            "seed/episode-encomenda-retida.json",
            "seed/episode-aviso-legitimo.json",
            "seed/episode-central-falsa.json");

    @BeforeEach
    void clearSessions() {
        sessions.deleteAll();
        loadTestSeeds();
    }

    @AfterEach
    void removeTestSeeds() throws Exception {
        sessions.deleteAll();
        for (String resource : TEST_SEED_RESOURCES) {
            EpisodeDefinition definition = readSeed(resource);
            templates.deleteById(definition.id());
        }
    }

    private void loadTestSeeds() {
        for (String resource : TEST_SEED_RESOURCES) {
            try {
                EpisodeDefinition definition = readSeed(resource);
                templates.deleteById(definition.id());
                templates.insert(new EpisodeTemplate(definition.id(), definition.slug(), 1,
                        EpisodeTemplate.Status.PUBLISHED, definition.title(), definition.subtitle(), true, definition));
            } catch (Exception ex) {
                throw new IllegalStateException("Não foi possível carregar fixture de teste: " + resource, ex);
            }
        }
    }

    private EpisodeDefinition readSeed(String resource) throws Exception {
        String json = new ClassPathResource(resource).getContentAsString(StandardCharsets.UTF_8);
        return objectMapper.readValue(json, EpisodeDefinition.class);
    }

    @Test
    void shouldPlayFullGameplayViaHttpEndpoints() throws Exception {
        // 1. Inicia sessão via HTTP
        String sessionJson = mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"episodeSlug":"sexta-feira-no-zap","clientToken":"e2e-player"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.episodeTitle").value("Sexta-Feira no Zap"))
                .andExpect(jsonPath("$.totalDecisionCount").value(3))
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode sessionNode = objectMapper.readTree(sessionJson);
        String sessionId = sessionNode.get("sessionId").asString();

        // 2. Abre conversa do falso primo e confronta usando pista do Grupo da Família
        mockMvc.perform(post("/api/sessions/{id}/threads/zap-foto-clonada/open", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.choices.length()").value(2));

        mockMvc.perform(post("/api/sessions/{id}/threads/zap-foto-clonada/reply", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"choiceId":"l1-confront"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/sessions/{id}/threads/zap-foto-clonada/reply", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"choiceId":"l2e-block"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.thread.isResolved").value(true));

        // 3. Consulta chave Pix suspeita no App do Banco
        mockMvc.perform(get("/api/sessions/{id}/bank/pix", sessionId).param("key", "2198841-0092"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.holderName").value(org.hamcrest.Matchers.containsString("MARCOS")));

        // 4. Conversa do golpe 2FA dispara SMS em tempo real
        mockMvc.perform(post("/api/sessions/{id}/threads/zap-golpe-2fa/reply", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"choiceId":"c1-yes"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.incomingSmsPush.sender").value("ZapChat Oficial"));

        mockMvc.perform(post("/api/sessions/{id}/threads/zap-golpe-2fa/reply", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"choiceId":"c2-block"}
                                """))
                .andExpect(status().isOk());

        // 5. Anti-spoiler: Dossiê ainda bloqueado antes da última decisão
        mockMvc.perform(get("/api/sessions/{id}/dossier", sessionId))
                .andExpect(status().isBadRequest());

        // 6. Confirma mensagem legítima da farmácia e abre Dossiê Final (100%)
        mockMvc.perform(post("/api/sessions/{id}/threads/zap-farmacia-legitima/reply", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"choiceId":"f1-trust"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/sessions/{id}/dossier", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.scorePct").value(100))
                .andExpect(jsonPath("$.cards.length()").value(3));

        // 7. Confere Analytics via HTTP
        mockMvc.perform(get("/api/analytics/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overallSuccessRatePercentage").isNumber());
    }

    @Test
    void shouldCatchFakeDeliveryFeeAndRevealTheRedFlagInDossier() throws Exception {
        String sessionId = start("teste-encomenda-retida", "delivery-scam");

        mockMvc.perform(post("/api/sessions/{id}/threads/sms-encomenda/reply", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"choiceId\":\"pagar-link\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.thread.isResolved").value(true));

        mockMvc.perform(get("/api/sessions/{id}/dossier", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.scorePct").value(0))
                .andExpect(jsonPath("$.cards[0].wasScam").value(true))
                .andExpect(jsonPath("$.cards[0].outcome").value("FELL_FOR_SCAM"))
                .andExpect(jsonPath("$.cards[0].realWorldTip").value(org.hamcrest.Matchers.containsString("app oficial")));
    }

    @Test
    void shouldMeasureFalseAlarmWhenBlockingALegitimateBankNotice() throws Exception {
        String sessionId = start("teste-aviso-legitimo", "legitimate-warning");

        mockMvc.perform(post("/api/sessions/{id}/threads/aviso-fatura/reply", sessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"choiceId\":\"bloquear-aviso\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/sessions/{id}/dossier", sessionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.scorePct").value(0))
                .andExpect(jsonPath("$.cards[0].wasScam").value(false))
                .andExpect(jsonPath("$.cards[0].outcome").value("FALSE_ALARM"));
    }

    @Test
    void shouldTestBothPathsOfFakeBankCallAndOnlyExposeCodeAfterScamAsksForIt() throws Exception {
        String trickedSession = start("teste-central-falsa-2fa", "fake-bank-tricked");
        mockMvc.perform(post("/api/sessions/{id}/threads/ligacao-central/reply", trickedSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"choiceId\":\"continuar-ligacao\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.incomingSmsPush.sender").value("Banco Seguro"));
        mockMvc.perform(post("/api/sessions/{id}/threads/ligacao-central/reply", trickedSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"choiceId\":\"informar-codigo\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/sessions/{id}/dossier", trickedSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cards[0].outcome").value("FELL_FOR_SCAM"));

        String safeSession = start("teste-central-falsa-2fa", "fake-bank-safe");
        mockMvc.perform(post("/api/sessions/{id}/threads/ligacao-central/reply", safeSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"choiceId\":\"desligar-ligar\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.incomingSmsPush").doesNotExist());
        mockMvc.perform(get("/api/sessions/{id}/dossier", safeSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.scorePct").value(100))
                .andExpect(jsonPath("$.cards[0].outcome").value("SAFE_BLOCKED"));
    }

    private String start(String episodeSlug, String clientToken) throws Exception {
        String json = mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"episodeSlug\":\"%s\",\"clientToken\":\"%s\"}".formatted(episodeSlug, clientToken)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(json).get("sessionId").asString();
    }
}

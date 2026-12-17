package br.dev.bielsolosos.naocaio.api;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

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

    @BeforeEach
    void clearSessions() {
        sessions.deleteAll();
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
}

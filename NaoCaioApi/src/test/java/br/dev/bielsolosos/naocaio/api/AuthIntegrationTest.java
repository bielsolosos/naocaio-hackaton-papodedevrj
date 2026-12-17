package br.dev.bielsolosos.naocaio.api;

import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpDeliveryChannel;
import br.dev.bielsolosos.naocaio.domain.auth.delivery.OtpEmailTemplateRenderer;
import br.dev.bielsolosos.naocaio.domain.auth.repository.EmailLoginOtpRepository;
import br.dev.bielsolosos.naocaio.domain.auth.repository.RefreshTokenRepository;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(AuthIntegrationTest.CapturingOtpConfig.class)
class AuthIntegrationTest {

    @TestConfiguration
    static class CapturingOtpConfig {
        @Bean
        @Primary
        CapturingOtpChannel capturingOtpChannel() {
            return new CapturingOtpChannel();
        }
    }

    static class CapturingOtpChannel implements OtpDeliveryChannel {
        final Map<String, String> lastCodes = new ConcurrentHashMap<>();

        @Override
        public String providerName() {
            return "TEST_CAPTURE";
        }

        @Override
        public void sendOtpCode(String recipientEmail, String code, int expirationMinutes) {
            lastCodes.put(recipientEmail, code);
        }
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CapturingOtpChannel capturingOtpChannel;

    @Autowired
    private UserAccountRepository users;

    @Autowired
    private EmailLoginOtpRepository otps;

    @Autowired
    private RefreshTokenRepository refreshTokens;

    @Autowired
    private GameSessionRepository sessions;

    @Autowired
    private OtpEmailTemplateRenderer templateRenderer;

    @BeforeEach
    void cleanDatabase() {
        otps.deleteAll();
        refreshTokens.deleteAll();
        users.deleteAll();
        sessions.deleteAll();
        capturingOtpChannel.lastCodes.clear();
    }

    @Test
    void shouldExposePublicAuthConfigWithoutLeakingDemoEmails() throws Exception {
        mockMvc.perform(get("/api/auth/config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.otpEnabled").value(true))
                .andExpect(jsonPath("$.demoEmails").doesNotExist())
                .andExpect(jsonPath("$.demoModeEnabled").doesNotExist());

        String html = templateRenderer.render("654321", 10);
        assertThat(html).contains("654321").contains("10 minutos");

        mockMvc.perform(get("/api/users/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldAllowDirectLoginForDemoEmailAndClaimAnonymousSessions() throws Exception {
        // Jogador joga de forma anônima primeiro
        mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"episodeSlug":"sexta-feira-no-zap","clientToken":"browser-demo-123"}
                                """))
                .andExpect(status().isOk());

        // Entra com e-mail demo da env
        String loginJson = mockMvc.perform(post("/api/auth/otp/send")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"avaliador@naocaio.demo","clientToken":"browser-demo-123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.directLogin").value(true))
                .andExpect(jsonPath("$.tokens.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.tokens.user.role").value("EVALUATOR"))
                .andExpect(jsonPath("$.tokens.user.totalSessions").value(1))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String accessToken = objectMapper.readTree(loginJson).get("tokens").get("accessToken").asString();

        mockMvc.perform(get("/api/users/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("avaliador@naocaio.demo"))
                .andExpect(jsonPath("$.totalSessions").value(1));
    }

    @Test
    void shouldCompletePasswordlessOtpFlowWithCooldownAndRefreshRotation() throws Exception {
        String email = "cidadao@naocaio.test";

        mockMvc.perform(post("/api/auth/otp/send")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.directLogin").value(false));

        String capturedCode = capturingOtpChannel.lastCodes.get(email);
        assertThat(capturedCode).hasSize(6);

        // Cooldown impede disparo imediato
        mockMvc.perform(post("/api/auth/otp/send")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s"}
                                """.formatted(email)))
                .andExpect(status().isBadRequest());

        // Código errado falha
        mockMvc.perform(post("/api/auth/otp/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","code":"000000"}
                                """.formatted(email)))
                .andExpect(status().isBadRequest());

        // Código correto emite JWT + Refresh Token
        String verifyJson = mockMvc.perform(post("/api/auth/otp/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","code":"%s"}
                                """.formatted(email, capturedCode)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value(email))
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode tokenNode = objectMapper.readTree(verifyJson);
        String oldRefresh = tokenNode.get("refreshToken").asString();

        // Refresh rotaciona token e invalida o anterior
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken":"%s"}
                                """.formatted(oldRefresh)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty());

        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken":"%s"}
                                """.formatted(oldRefresh)))
                .andExpect(status().isBadRequest());
    }
}

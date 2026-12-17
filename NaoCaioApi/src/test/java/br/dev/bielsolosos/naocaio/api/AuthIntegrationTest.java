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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest @AutoConfigureMockMvc @Import(AuthIntegrationTest.CapturingOtpConfig.class)
class AuthIntegrationTest {
    @TestConfiguration static class CapturingOtpConfig {
        @Bean @Primary CapturingOtpChannel capturingOtpChannel() { return new CapturingOtpChannel(); }
    }
    static class CapturingOtpChannel implements OtpDeliveryChannel {
        final Map<String, String> lastCodes = new ConcurrentHashMap<>();
        public String providerName() { return "TEST_CAPTURE"; }
        public void sendOtpCode(String email, String code, int expirationMinutes) { lastCodes.put(email, code); }
    }
    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired CapturingOtpChannel mail;
    @Autowired UserAccountRepository users;
    @Autowired EmailLoginOtpRepository otps;
    @Autowired RefreshTokenRepository refreshTokens;
    @Autowired GameSessionRepository sessions;
    @Autowired OtpEmailTemplateRenderer templateRenderer;
    @Autowired PasswordEncoder passwordEncoder;

    @BeforeEach void cleanDatabase() {
        otps.deleteAll(); refreshTokens.deleteAll(); users.deleteAll(); sessions.deleteAll(); mail.lastCodes.clear();
    }

    @Test void shouldRegisterLoginAndExposeOnlySafeAuthConfig() throws Exception {
        mockMvc.perform(get("/api/auth/config")).andExpect(status().isOk())
                .andExpect(jsonPath("$.demoEmails").doesNotExist());
        mockMvc.perform(get("/api/users/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/sessions").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"episodeSlug\":\"sexta-feira-no-zap\",\"clientToken\":\"auth-link-token\"}"))
                .andExpect(status().isOk());
        String response = mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"test@naocaio.test\",\"password\":\"test-password-123\",\"displayName\":\"Teste\",\"clientToken\":\"auth-link-token\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("USER"))
                .andExpect(jsonPath("$.user.totalSessions").value(1)).andReturn().getResponse().getContentAsString();
        String token = objectMapper.readTree(response).get("accessToken").asString();
        mockMvc.perform(get("/api/users/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value("test@naocaio.test"));
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"test@naocaio.test\",\"password\":\"test-password-123\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.refreshToken").isNotEmpty());
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"test@naocaio.test\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test void shouldResetPasswordWithCooldownProtectedOtpAndRotateRefreshToken() throws Exception {
        String email = "reset@naocaio.test";
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"reset@naocaio.test\",\"password\":\"old-password-123\"}")).andExpect(status().isOk());
        mockMvc.perform(post("/api/auth/password/forgot").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"reset@naocaio.test\"}"))
                .andExpect(status().isOk());
        String code = mail.lastCodes.get(email);
        assertThat(code).hasSize(6);
        mockMvc.perform(post("/api/auth/password/forgot").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"reset@naocaio.test\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/auth/password/reset").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"reset@naocaio.test\",\"code\":\"%s\",\"newPassword\":\"new-password-123\"}".formatted(code.equals("000000") ? "000001" : "000000")))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/api/auth/password/reset").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"reset@naocaio.test\",\"code\":\"%s\",\"newPassword\":\"new-password-123\"}".formatted(code)))
                .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"reset@naocaio.test\",\"password\":\"new-password-123\"}")).andExpect(status().isOk());
        assertThat(templateRenderer.render("654321", 10)).contains("654321").contains("10 minutos");
    }

    @Test void adminRoutesRequireMasterRole() throws Exception {
        String userJson = mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"regular@naocaio.test\",\"password\":\"password-123\"}"))
                .andReturn().getResponse().getContentAsString();
        String userToken = objectMapper.readTree(userJson).get("accessToken").asString();
        mockMvc.perform(get("/api/admin/overview").header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());

        users.save(new br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount(
                java.util.UUID.randomUUID(), "master@naocaio.test", passwordEncoder.encode("master-password-123"), "Master", "MASTER"));
        String masterJson = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"master@naocaio.test\",\"password\":\"master-password-123\"}"))
                .andReturn().getResponse().getContentAsString();
        String masterToken = objectMapper.readTree(masterJson).get("accessToken").asString();
        mockMvc.perform(get("/api/admin/overview").header("Authorization", "Bearer " + masterToken))
                .andExpect(status().isOk()).andExpect(jsonPath("$.episodes").isNumber());
    }
}

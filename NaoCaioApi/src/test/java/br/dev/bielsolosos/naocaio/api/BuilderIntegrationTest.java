package br.dev.bielsolosos.naocaio.api;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.RefreshTokenRepository;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.config.repository.AppConfigRepository;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class BuilderIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EpisodeTemplateRepository templateRepository;

    @Autowired
    private GameSessionRepository sessionRepository;

    @Autowired
    private UserAccountRepository userRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private AppConfigRepository appConfigRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    @AfterEach
    void cleanCommunityTemplates() {
        sessionRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();
        appConfigRepository.deleteAll();
        templateRepository.findAll().stream()
                .filter(t -> !t.isOfficial())
                .map(EpisodeTemplate::getId)
                .forEach(templateRepository::deleteById);
    }

    @Test
    void shouldProtectBuilderPublishCommunityEpisodeAndRequireLoginToPlayIt() throws Exception {
        // 1. Builder exige autenticação
        mockMvc.perform(get("/api/builder/episodes"))
                .andExpect(status().isUnauthorized());

        // 2. Cria uma conta USER comum -> 403 no Builder até MASTER liberar como CREATOR
        String authJson = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"builder@naocaio.test","password":"builder-password-123","displayName":"Builder"}
                                """))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String userId = objectMapper.readTree(authJson).get("user").get("id").asString();
        String token = objectMapper.readTree(authJson).get("accessToken").asString();

        mockMvc.perform(get("/api/builder/episodes")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        // 2b. Seed MASTER autentica, configura app_configs e promove builder para CREATOR
        userRepository.save(new UserAccount(
                UUID.randomUUID(),
                "master@naocaio.test",
                passwordEncoder.encode("master-password-123"),
                "Master",
                UserRole.MASTER
        ));
        String masterJson = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"master@naocaio.test","password":"master-password-123"}
                                """))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String masterToken = objectMapper.readTree(masterJson).get("accessToken").asString();

        mockMvc.perform(put("/api/admin/config")
                        .header("Authorization", "Bearer " + masterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"discordWebhookUrl":"","discordNotificationsEnabled":false,"emailInvitesEnabled":true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.emailInvitesEnabled").value(true));

        mockMvc.perform(patch("/api/admin/users/{id}/role", userId)
                        .header("Authorization", "Bearer " + masterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"role":"CREATOR"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("CREATOR"));

        String draftPayload = """
                {
                  "slug": "golpe-falso-rh",
                  "title": "Falso RH no Zap",
                  "subtitle": "Alguém pede taxa de exame admissional via Pix.",
                  "threads": [
                    {
                      "threadId": "zap-falso-rh",
                      "title": "RH Empresa Fictícia",
                      "subtitle": "+55 21 90000-1111",
                      "avatarId": "suporte",
                      "isGroup": false,
                      "requiresDecision": true,
                      "initialMessages": [],
                      "caseTitle": "Taxa de Exame Admissional",
                      "wasScam": true,
                      "badgeLabel": "FAKE_JOB",
                      "highlightedQuote": "Pague R$ 89 no Pix para liberar sua vaga.",
                      "highlightPhrase": "Pague R$ 89 no Pix",
                      "shortTakeaway": "Nenhuma empresa séria cobra taxa de candidato.",
                      "realWorldTip": "Confirme no site oficial da empresa antes de pagar qualquer valor.",
                      "triggers": ["URGENCIA"],
                      "source": {
                        "code": "B1",
                        "organization": "CERT.br",
                        "title": "Cartilha de Segurança",
                        "url": "https://cartilha.cert.br"
                      },
                      "startNodeId": "n1",
                      "nodes": {
                        "n1": {
                          "nodeId": "n1",
                          "text": "Oi! Você passou na entrevista. Pague R$ 89 no Pix para o exame.",
                          "timestamp": "09:10",
                          "choices": [
                            {
                              "choiceId": "recusar",
                              "label": "Recusar e denunciar vaga",
                              "playerEcho": "Não pago taxa para processo seletivo.",
                              "triggerSms2Fa": false,
                              "outcome": "SAFE_BLOCKED",
                              "resolvedLabel": "Recusado e denunciado"
                            },
                            {
                              "choiceId": "pagar",
                              "label": "Fazer Pix agora",
                              "playerEcho": "Vou pagar agora.",
                              "triggerSms2Fa": false,
                              "outcome": "FELL_FOR_SCAM",
                              "resolvedLabel": "Pix enviado"
                            }
                          ]
                        }
                      }
                    }
                  ],
                  "initialSms": [],
                  "bankTransactions": [],
                  "pixDirectory": []
                }
                """;

        // 3. Salva rascunho e publica
        String draftJson = mockMvc.perform(post("/api/builder/episodes/draft")
                        .param("visibility", "PUBLIC")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(draftPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DRAFT"))
                .andExpect(jsonPath("$.official").value(false))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String templateId = objectMapper.readTree(draftJson).get("id").asString();

        // 3b. Atualiza o rascunho na mesma revisão e testa direto via draftId (sem poluir analytics)
        mockMvc.perform(put("/api/builder/episodes/{id}", templateId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(draftPayload.replace("Falso RH no Zap", "Falso RH no Zap (Editado)")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.revision").value(1))
                .andExpect(jsonPath("$.title").value("Falso RH no Zap (Editado)"));

        String draftSessionJson = mockMvc.perform(post("/api/sessions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"draftId":"%s","clientToken":"draft-tester"}
                                """.formatted(templateId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.episodeTitle").value("Falso RH no Zap (Editado)"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        String draftSessionId = objectMapper.readTree(draftSessionJson).get("sessionId").asString();

        mockMvc.perform(post("/api/sessions/{id}/threads/zap-falso-rh/reply", draftSessionId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"choiceId":"recusar"}
                                """))
                .andExpect(status().isOk());

        // Decisão em rascunho NÃO entra no analytics global
        mockMvc.perform(get("/api/analytics/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalDecisions").value(0))
                .andExpect(jsonPath("$.sessionsStarted").value(0))
                .andExpect(jsonPath("$.sessionsCompleted").value(0));

        // 3c. Publica revisão 1 e cria revisão 2 em DRAFT
        mockMvc.perform(post("/api/builder/episodes/{id}/publish", templateId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PUBLISHED"));

        mockMvc.perform(post("/api/builder/episodes/{id}/new-revision", templateId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.revision").value(2))
                .andExpect(jsonPath("$.status").value("DRAFT"));

        // 4. Anônimo NÃO consegue iniciar episódio da comunidade
        mockMvc.perform(post("/api/sessions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"episodeSlug":"golpe-falso-rh","clientToken":"anon-visitor"}
                                """))
                .andExpect(status().isUnauthorized());

        // 5. Usuário autenticado consegue jogar e a sessão nasce vinculada ao userId
        mockMvc.perform(post("/api/sessions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"episodeSlug":"golpe-falso-rh","clientToken":"auth-player","telemetryConsent":true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.episodeTitle").value("Falso RH no Zap (Editado)"));

        // 6. Feed da comunidade lista o episódio com 1 jogada real (ignorando a de rascunho)
        mockMvc.perform(get("/api/episodes/community"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/episodes/community")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.slug=='golpe-falso-rh')].totalPlays").value(1));

        // 7. Episódio UNLISTED não aparece no feed, mas outro usuário logado joga pelo slug/link
        String unlistedJson = mockMvc.perform(post("/api/builder/episodes/draft")
                        .param("visibility", "UNLISTED")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(draftPayload.replace("golpe-falso-rh", "golpe-so-por-link")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visibility").value("UNLISTED"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        String unlistedId = objectMapper.readTree(unlistedJson).get("id").asString();

        mockMvc.perform(post("/api/builder/episodes/{id}/publish", unlistedId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/episodes/community")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.slug=='golpe-so-por-link')]").isEmpty());

        String visitorAuth = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"visitante@naocaio.test","password":"visitor-password-123","displayName":"Visitante"}
                                """))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String visitorToken = objectMapper.readTree(visitorAuth).get("accessToken").asString();

        mockMvc.perform(post("/api/sessions")
                        .header("Authorization", "Bearer " + visitorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"episodeSlug":"golpe-so-por-link","clientToken":"link-player"}
                                """))
                .andExpect(status().isOk());

        assertThat(sessionRepository.findAll()).hasSize(3);
        assertThat(sessionRepository.findAll()).allMatch(s -> s.getUserId() != null);
    }
}

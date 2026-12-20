package br.dev.bielsolosos.naocaio.domain.episode;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import br.dev.bielsolosos.naocaio.domain.episode.service.EpisodeCatalogService;
import br.dev.bielsolosos.naocaio.domain.episode.service.EpisodeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.CommunityStatsRepository;
import br.dev.bielsolosos.naocaio.domain.campaign.model.Campaign;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignRepository;
import org.springframework.context.ApplicationEventPublisher;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EpisodeServiceAccessTest {
    @Mock GameSessionRepository sessions;
    @Mock EpisodeCatalogService catalog;
    @Mock EpisodeTemplateRepository templates;
    @Mock CommunityStatsRepository stats;
    @Mock CampaignRepository campaigns;
    @Mock ApplicationEventPublisher eventPublisher;
    @InjectMocks EpisodeService service;

    private EpisodeDefinition definition;

    @BeforeEach
    void loadRealScenario() throws Exception {
        String json = new ClassPathResource("seed/episode-sexta-feira-no-zap.json")
                .getContentAsString(StandardCharsets.UTF_8);
        definition = new ObjectMapper().readValue(json, EpisodeDefinition.class);
    }

    @Test
    void anonymousVisitorCanStartOfficialEpisodeButNotCommunityEpisode() {
        EpisodeTemplate official = template(EpisodeTemplate.Visibility.PUBLIC, true, null);
        when(catalog.getEpisodeTemplate("sexta-feira-no-zap")).thenReturn(official);
        when(catalog.getEpisodeTemplate(official.getId())).thenReturn(official);
        when(sessions.findFirstByClientTokenAndEpisodeIdOrderByAttemptNumberDesc(anyString(), any(UUID.class)))
                .thenReturn(Optional.empty());

        var state = service.startSession("sexta-feira-no-zap", "anonymous-client", null, null);
        assertThat(state.totalDecisionCount()).isEqualTo(3);
        assertThat(state.scenarioIntro()).isEqualTo(definition.scenarioIntro());

        EpisodeTemplate community = template(EpisodeTemplate.Visibility.PUBLIC, false, UUID.randomUUID());
        when(catalog.getEpisodeTemplate("community-scenario")).thenReturn(community);
        assertThatThrownBy(() -> service.startSession("community-scenario", "anonymous-client", null, null))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(error -> assertThat(((ResponseStatusException) error).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED));
    }

    @Test
    void anonymousCanPlayCommunityEpisodeOnlyThroughTheLinkOfAPublishedCampaignThatContainsIt() {
        UUID authorId = UUID.randomUUID();
        EpisodeTemplate community = template(EpisodeTemplate.Visibility.PUBLIC, false, authorId);
        when(catalog.getEpisodeTemplate("community-scenario")).thenReturn(community);
        when(catalog.getEpisodeTemplate(community.getId())).thenReturn(community);
        when(sessions.findFirstByClientTokenAndEpisodeIdOrderByAttemptNumberDesc(anyString(), any(UUID.class)))
                .thenReturn(Optional.empty());

        Campaign containing = new Campaign("serra-blindada", "Serra", "Descrição", "Público", "Parceira", true, 10,
                List.of("community-scenario"), List.of(), List.of(), true, false, null);
        when(campaigns.findBySlugAndPublishedTrue("serra-blindada")).thenReturn(Optional.of(containing));
        var started = service.startSession("community-scenario", "anonymous-client", null, null, "serra-blindada");
        assertThat(started.totalDecisionCount()).isEqualTo(3);

        Campaign other = new Campaign("outra", "Outra", "Descrição", "Público", "Parceira", true, 10,
                List.of("outro-episodio"), List.of(), List.of(), true, false, null);
        when(campaigns.findBySlugAndPublishedTrue("outra")).thenReturn(Optional.of(other));
        assertThatThrownBy(() -> service.startSession("community-scenario", "anonymous-client", null, null, "outra"))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(error -> assertThat(((ResponseStatusException) error).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED));
    }

    @Test
    void privateEpisodeCanOnlyBePlayedByItsAuthor() {
        UUID authorId = UUID.randomUUID();
        UUID otherUser = UUID.randomUUID();
        EpisodeTemplate privateTemplate = template(EpisodeTemplate.Visibility.PRIVATE, false, authorId);
        when(catalog.getEpisodeTemplate("private-scenario")).thenReturn(privateTemplate);
        when(catalog.getEpisodeTemplate(privateTemplate.getId())).thenReturn(privateTemplate);

        assertThatThrownBy(() -> service.startSession("private-scenario", "visitor", null, otherUser))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("privado");

        when(sessions.findFirstByClientTokenAndEpisodeIdOrderByAttemptNumberDesc("author-client", privateTemplate.getId()))
                .thenReturn(Optional.empty());
        var started = service.startSession("private-scenario", "author-client", null, authorId);
        assertThat(started.episodeTitle()).isEqualTo("Sexta-Feira no Zap");
        verify(sessions).insert(any(GameSession.class));
    }

    @Test
    void draftsRequireLoginAndBelongToTheirAuthor() {
        UUID draftId = UUID.randomUUID();
        UUID ownerId = UUID.randomUUID();
        EpisodeTemplate draft = template(EpisodeTemplate.Visibility.PRIVATE, false, ownerId);
        when(templates.findById(draftId)).thenReturn(Optional.of(draft));

        assertThatThrownBy(() -> service.startSession("ignored", "visitor", draftId, null))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(error -> assertThat(((ResponseStatusException) error).getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED));
        assertThatThrownBy(() -> service.startSession("ignored", "visitor", draftId, UUID.randomUUID()))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("próprios rascunhos");
        verifyNoInteractions(catalog);
    }

    private EpisodeTemplate template(EpisodeTemplate.Visibility visibility, boolean official, UUID authorId) {
        return new EpisodeTemplate(definition.id(), definition.slug(), 1, EpisodeTemplate.Status.PUBLISHED,
                visibility, definition.title(), definition.subtitle(), official, authorId, "Pessoa", definition);
    }
}

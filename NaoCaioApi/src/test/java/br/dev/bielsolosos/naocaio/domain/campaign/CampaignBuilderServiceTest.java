package br.dev.bielsolosos.naocaio.domain.campaign;

import br.dev.bielsolosos.naocaio.api.model.campaign.CampaignWriteRequest;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.campaign.model.Campaign;
import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignVisibility;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignMembershipRepository;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignRepository;
import br.dev.bielsolosos.naocaio.domain.campaign.service.CampaignBuilderService;
import br.dev.bielsolosos.naocaio.domain.campaign.service.CampaignService;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import org.junit.jupiter.api.Test;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CampaignBuilderServiceTest {
    private final CampaignRepository repository = mock(CampaignRepository.class);
    private final EpisodeTemplateRepository episodes = mock(EpisodeTemplateRepository.class);
    private final CampaignService publicService = new CampaignService(repository, mock(CampaignMembershipRepository.class));
    private final CampaignBuilderService builder = new CampaignBuilderService(repository, episodes, publicService);
    private final UUID owner = UUID.randomUUID();

    @Test
    void draftIsOwnedAndInvisiblePubliclyUntilDemoPublication() {
        publishedOfficialPublicEpisode();
        when(repository.insert(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));
        when(repository.save(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));

        var draft = builder.createDraft(owner, request("  MY-CAMPAIGN  "));
        assertThat(draft.slug()).isEqualTo("my-campaign");
        assertThat(draft.published()).isFalse();
        assertThat(draft.reviewed()).isFalse();
        var saved = org.mockito.ArgumentCaptor.forClass(Campaign.class);
        verify(repository).insert(saved.capture());
        assertThat(saved.getValue().getAuthorUserId()).isEqualTo(owner);
        when(repository.findById("my-campaign")).thenReturn(Optional.of(saved.getValue()));
        when(repository.findByAuthorUserIdOrderByTitleAsc(owner)).thenReturn(List.of(saved.getValue()));
        assertThat(builder.listMine(owner)).containsExactly(draft);
        assertThat(builder.getMine(owner, "MY-CAMPAIGN")).isEqualTo(draft);
        when(repository.findBySlugAndPublishedTrue("my-campaign")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> publicService.getPublished("my-campaign", null))
                .isInstanceOf(ResourceNotFoundException.class);

        var published = builder.publishDemo(owner, "my-campaign");
        assertThat(published.published()).isTrue();
        assertThat(published.reviewed()).isFalse();
        verify(repository).save(saved.capture());
        when(repository.findBySlugAndPublishedTrue("my-campaign")).thenReturn(Optional.of(saved.getValue()));
        when(repository.findByPublishedTrueOrderByTitleAsc()).thenReturn(List.of(saved.getValue()));
        assertThat(publicService.getPublished("my-campaign", null).slug()).isEqualTo(published.slug());
        assertThat(publicService.listPublished()).extracting("slug").containsExactly(published.slug());
        when(repository.findById("my-campaign")).thenReturn(Optional.of(saved.getValue().publishDemo()));
        assertThatThrownBy(() -> builder.updateDraft(owner, "my-campaign", request("my-campaign")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("imutáveis");
    }

    @Test
    void anotherAuthorCannotReadEditOrPublish() {
        Campaign campaign = campaign(owner);
        when(repository.findById("mine")).thenReturn(Optional.of(campaign));
        UUID stranger = UUID.randomUUID();
        assertThatThrownBy(() -> builder.getMine(stranger, "mine")).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> builder.updateDraft(stranger, "mine", request("mine")))
                .isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> builder.publishDemo(stranger, "mine"))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void rejectsReservedSlugAndNonPlayableEpisodes() {
        publishedOfficialPublicEpisode();
        assertThatThrownBy(() -> builder.createDraft(owner, request("CODIGOS-EM-FAMILIA")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("slug");
        when(episodes.findFirstBySlugAndStatusOrderByRevisionDesc("episode", EpisodeTemplate.Status.PUBLISHED))
                .thenReturn(Optional.of(new EpisodeTemplate(UUID.randomUUID(), "episode", 2,
                        EpisodeTemplate.Status.PUBLISHED, EpisodeTemplate.Visibility.PRIVATE,
                        "Episode", "Subtitle", true, null, null, null)));
        assertThatThrownBy(() -> builder.createDraft(owner, request("new-campaign")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("pública e oficial");
        verify(repository, never()).insert(any(Campaign.class));
    }

    @Test
    void publicationRechecksLatestPublishedRevision() {
        when(repository.findById("mine")).thenReturn(Optional.of(campaign(owner)));
        assertThatThrownBy(() -> builder.publishDemo(owner, "mine"))
                .isInstanceOf(BusinessRuleException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void unlistedPublicationGivesOnlyOwnerAnInviteTokenAndDraftCanChangeVisibility() throws Exception {
        publishedOfficialPublicEpisode();
        when(repository.insert(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));
        when(repository.save(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));
        var request = request("secret-campaign");
        var unlistedRequest = new CampaignWriteRequest(request.slug(), request.title(), request.description(),
                request.audience(), request.organizerName(), true, request.estimatedMinutes(), request.episodeSlugs(),
                request.sources(), request.learningGoals(), CampaignVisibility.UNLISTED);
        var draft = builder.createDraft(owner, request);
        assertThat(draft.visibility()).isEqualTo(CampaignVisibility.PUBLIC);
        when(repository.findById("secret-campaign")).thenReturn(Optional.of(new Campaign("secret-campaign",
                "Title", "Description", "Audience", "Organizer", true, 10, List.of("episode"),
                List.of(), List.of(), false, false, owner)));
        var updated = builder.updateDraft(owner, "secret-campaign", unlistedRequest);
        assertThat(updated.visibility()).isEqualTo(CampaignVisibility.UNLISTED);
        var saved = org.mockito.ArgumentCaptor.forClass(Campaign.class);
        verify(repository).save(saved.capture());
        when(repository.findById("secret-campaign")).thenReturn(Optional.of(saved.getValue()));
        var published = builder.publishDemo(owner, "secret-campaign");
        assertThat(published.inviteToken()).matches("[A-Za-z0-9_-]{43}");
        verify(repository, times(2)).save(saved.capture());
        Campaign publishedCampaign = saved.getAllValues().getLast();
        when(repository.findById("secret-campaign")).thenReturn(Optional.of(publishedCampaign));
        when(repository.findByAuthorUserIdOrderByTitleAsc(owner)).thenReturn(List.of(publishedCampaign));
        assertThat(builder.getMine(owner, "secret-campaign").inviteToken()).isEqualTo(published.inviteToken());
        assertThat(builder.listMine(owner)).extracting("inviteToken").containsExactly(published.inviteToken());
        var json = new ObjectMapper().writeValueAsString(publicService.toSummary(publishedCampaign));
        assertThat(json).contains("\"visibility\":\"UNLISTED\"").doesNotContain("inviteToken", "joined");
        assertThatThrownBy(() -> builder.getMine(UUID.randomUUID(), "secret-campaign"))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void rejectsUnsafeSourceUrl() {
        publishedOfficialPublicEpisode();
        CampaignWriteRequest original = request("new-campaign");
        CampaignWriteRequest unsafe = new CampaignWriteRequest(original.slug(), original.title(),
                original.description(), original.audience(), original.organizerName(), true,
                original.estimatedMinutes(), original.episodeSlugs(),
                List.of(new CampaignWriteRequest.Source("Fonte", "Org", "javascript:alert(1)")),
                original.learningGoals());
        assertThatThrownBy(() -> builder.createDraft(owner, unsafe))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("HTTPS");
        verify(repository, never()).insert(any(Campaign.class));
    }

    private void publishedOfficialPublicEpisode() {
        when(episodes.findFirstBySlugAndStatusOrderByRevisionDesc("episode", EpisodeTemplate.Status.PUBLISHED))
                .thenReturn(Optional.of(new EpisodeTemplate(UUID.randomUUID(), "episode", 1,
                        EpisodeTemplate.Status.PUBLISHED, EpisodeTemplate.Visibility.PUBLIC,
                        "Episode", "Subtitle", true, null, null, null)));
    }

    private CampaignWriteRequest request(String slug) {
        return new CampaignWriteRequest(slug, "Title", "Description", "Audience", "Fictional organizer", true,
                10, List.of("episode"), List.of(new CampaignWriteRequest.Source("Source", "Org", "https://example.org")),
                List.of("Learn something"));
    }

    private Campaign campaign(UUID author) {
        return new Campaign("mine", "Title", "Description", "Audience", "Fictional organizer", true, 10,
                List.of("episode"), List.of(new Campaign.Source("Source", "Org", "https://example.org")),
                List.of("Learn something"), false, false, author);
    }
}

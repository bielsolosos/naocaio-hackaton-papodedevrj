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
        publishedEpisode("episode", true, null);
        when(repository.insert(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));
        when(repository.save(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));

        var draft = builder.createDraft(owner, false, request("  MY-CAMPAIGN  "));
        assertThat(draft.slug()).isEqualTo("my-campaign");
        assertThat(draft.published()).isFalse();
        assertThat(draft.official()).isFalse();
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
        assertThat(published.official()).isFalse();
        verify(repository).save(saved.capture());
        when(repository.findBySlugAndPublishedTrue("my-campaign")).thenReturn(Optional.of(saved.getValue()));
        when(repository.findByPublishedTrueOrderByTitleAsc()).thenReturn(List.of(saved.getValue()));
        assertThat(publicService.getPublished("my-campaign", null).slug()).isEqualTo(published.slug());
        assertThat(publicService.listPublished()).extracting("slug").containsExactly(published.slug());
        when(repository.findById("my-campaign")).thenReturn(Optional.of(saved.getValue().publishDemo()));
        assertThatThrownBy(() -> builder.updateDraft(owner, false, "my-campaign", request("my-campaign")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("imutáveis");
    }

    @Test
    void anotherAuthorCannotReadEditOrPublish() {
        Campaign campaign = campaign(owner);
        when(repository.findById("mine")).thenReturn(Optional.of(campaign));
        UUID stranger = UUID.randomUUID();
        assertThatThrownBy(() -> builder.getMine(stranger, "mine")).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> builder.updateDraft(stranger, false, "mine", request("mine")))
                .isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> builder.publishDemo(stranger, "mine"))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void rejectsReservedSlugAndNonPlayableEpisodes() {
        publishedEpisode("episode", true, null);
        assertThatThrownBy(() -> builder.createDraft(owner, false, request("CODIGOS-EM-FAMILIA")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("slug");
        when(episodes.findFirstBySlugAndStatusOrderByRevisionDesc("episode", EpisodeTemplate.Status.PUBLISHED))
                .thenReturn(Optional.of(new EpisodeTemplate(UUID.randomUUID(), "episode", 2,
                        EpisodeTemplate.Status.PUBLISHED, EpisodeTemplate.Visibility.PRIVATE,
                        "Episode", "Subtitle", true, null, null, null)));
        assertThatThrownBy(() -> builder.createDraft(owner, false, request("new-campaign")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("publicado e visível");
        verify(repository, never()).insert(any(Campaign.class));
    }

    @Test
    void ownerCanAddOwnCommunityEpisodeButNotSomeoneElses() {
        UUID stranger = UUID.randomUUID();
        publishedEpisode("own-episode", false, owner);
        when(repository.insert(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));

        var draft = builder.createDraft(owner, false, request("own-campaign", "own-episode"));
        assertThat(draft.slug()).isEqualTo("own-campaign");
        verify(repository).insert(any(Campaign.class));

        publishedEpisode("stranger-episode", false, stranger);
        assertThatThrownBy(() -> builder.createDraft(owner, false, request("other-campaign", "stranger-episode")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("oficial ou de sua autoria");
    }

    @Test
    void onlyMasterCreatesOfficialCampaignAndItAcceptsOnlyOfficialEpisodes() {
        publishedEpisode("episode", true, null);
        publishedEpisode("community-episode", false, owner);
        when(repository.insert(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));

        var officialDraft = builder.createDraft(owner, true, officialRequest("official-campaign", "episode"));
        assertThat(officialDraft.official()).isTrue();
        verify(repository).insert(any(Campaign.class));

        var creatorDraft = builder.createDraft(owner, false, officialRequest("creator-campaign", "episode"));
        assertThat(creatorDraft.official()).isFalse();

        assertThatThrownBy(() -> builder.createDraft(owner, true,
                officialRequest("mixed-campaign", "community-episode")))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("só aceita episódios oficiais");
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
        publishedEpisode("episode", true, null);
        when(repository.insert(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));
        when(repository.save(any(Campaign.class))).thenAnswer(inv -> inv.getArgument(0));
        var request = request("secret-campaign");
        var unlistedRequest = new CampaignWriteRequest(request.slug(), request.title(), request.description(),
                request.audience(), request.organizerName(), true, request.estimatedMinutes(), request.episodeSlugs(),
                request.sources(), request.learningGoals(), CampaignVisibility.UNLISTED);
        var draft = builder.createDraft(owner, false, request);
        assertThat(draft.visibility()).isEqualTo(CampaignVisibility.PUBLIC);
        when(repository.findById("secret-campaign")).thenReturn(Optional.of(new Campaign("secret-campaign",
                "Title", "Description", "Audience", "Organizer", true, 10, List.of("episode"),
                List.of(), List.of(), false, false, owner)));
        var updated = builder.updateDraft(owner, false, "secret-campaign", unlistedRequest);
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
        publishedEpisode("episode", true, null);
        CampaignWriteRequest original = request("new-campaign");
        CampaignWriteRequest unsafe = new CampaignWriteRequest(original.slug(), original.title(),
                original.description(), original.audience(), original.organizerName(), true,
                original.estimatedMinutes(), original.episodeSlugs(),
                List.of(new CampaignWriteRequest.Source("Fonte", "Org", "javascript:alert(1)")),
                original.learningGoals());
        assertThatThrownBy(() -> builder.createDraft(owner, false, unsafe))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("HTTPS");
        verify(repository, never()).insert(any(Campaign.class));
    }

    private void publishedEpisode(String slug, boolean official, UUID authorUserId) {
        when(episodes.findFirstBySlugAndStatusOrderByRevisionDesc(slug, EpisodeTemplate.Status.PUBLISHED))
                .thenReturn(Optional.of(new EpisodeTemplate(UUID.randomUUID(), slug, 1,
                        EpisodeTemplate.Status.PUBLISHED, EpisodeTemplate.Visibility.PUBLIC,
                        "Episode", "Subtitle", official, authorUserId, null, null)));
    }

    private CampaignWriteRequest request(String slug) {
        return request(slug, "episode");
    }

    private CampaignWriteRequest request(String slug, String episodeSlug) {
        return new CampaignWriteRequest(slug, "Title", "Description", "Audience", "Fictional organizer", true,
                10, List.of(episodeSlug), List.of(new CampaignWriteRequest.Source("Source", "Org", "https://example.org")),
                List.of("Learn something"));
    }

    private CampaignWriteRequest officialRequest(String slug, String episodeSlug) {
        return new CampaignWriteRequest(slug, "Title", "Description", "Audience", "Fictional organizer", true,
                10, List.of(episodeSlug), List.of(new CampaignWriteRequest.Source("Source", "Org", "https://example.org")),
                List.of("Learn something"), CampaignVisibility.PUBLIC, true);
    }

    private Campaign campaign(UUID author) {
        return new Campaign("mine", "Title", "Description", "Audience", "Fictional organizer", true, 10,
                List.of("episode"), List.of(new Campaign.Source("Source", "Org", "https://example.org")),
                List.of("Learn something"), false, false, author);
    }
}

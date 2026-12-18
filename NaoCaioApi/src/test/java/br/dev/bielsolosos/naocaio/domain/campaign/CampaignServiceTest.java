package br.dev.bielsolosos.naocaio.domain.campaign;

import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.campaign.model.Campaign;
import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignMembership;
import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignVisibility;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignMembershipRepository;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignRepository;
import br.dev.bielsolosos.naocaio.domain.campaign.service.CampaignService;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.Map;
import java.util.HashMap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.any;

class CampaignServiceTest {
    private final CampaignRepository repository = mock(CampaignRepository.class);
    private final CampaignMembershipRepository memberships = mock(CampaignMembershipRepository.class);
    private final CampaignService service = new CampaignService(repository, memberships);

    @Test
    void listsOnlyPublishedCampaignsWithOrderedEpisodesAndSources() {
        Campaign campaign = campaign(true);
        when(repository.findByPublishedTrueOrderByTitleAsc()).thenReturn(List.of(campaign));

        var result = service.listPublished();

        assertThat(result).hasSize(1);
        assertThat(result.getFirst().episodeSlugs()).containsExactly("codigo-que-nao-pedi", "sexta-feira-no-zap");
        assertThat(result.getFirst().sources()).extracting("url").containsExactly("https://example.org/source");
        assertThat(result.getFirst().published()).isTrue();
        assertThat(result.getFirst().reviewed()).isFalse();
        verify(repository).findByPublishedTrueOrderByTitleAsc();
    }

    @Test
    void doesNotExposeUnpublishedCampaignBySlug() {
        when(repository.findBySlugAndPublishedTrue("hidden")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getPublished("hidden", null))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void unlistedIsAbsentFromFeedAndRequiresMembershipForSlugButInviteAllowsPreview() {
        UUID user = UUID.randomUUID();
        Campaign hidden = unlisted();
        when(repository.findByPublishedTrueOrderByTitleAsc()).thenReturn(List.of(campaign(true), hidden));
        when(repository.findBySlugAndPublishedTrue("hidden")).thenReturn(Optional.of(hidden));
        when(repository.findByInviteTokenAndPublishedTrue("secret")).thenReturn(Optional.of(hidden));

        assertThat(service.listPublished()).extracting("slug").containsExactly("codigos-em-familia");
        assertThatThrownBy(() -> service.getPublished("hidden", null)).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> service.getPublished("hidden", user)).isInstanceOf(ResourceNotFoundException.class);
        assertThat(service.getInvite("secret", null).visibility()).isEqualTo(CampaignVisibility.UNLISTED);
        assertThat(service.getInvite("secret", null).joined()).isNull();
        assertThat(service.getInvite("secret", user).joined()).isFalse();
        assertThatThrownBy(() -> service.getInvite("invalid", user)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void joinPersistsIdempotentlyAndNewServiceInstanceCanReadMembership() {
        UUID user = UUID.randomUUID();
        Campaign hidden = unlisted();
        Map<String, CampaignMembership> stored = new HashMap<>();
        when(repository.findByInviteTokenAndPublishedTrue("secret")).thenReturn(Optional.of(hidden));
        when(repository.findBySlugAndPublishedTrue("hidden")).thenReturn(Optional.of(hidden));
        when(repository.findById("hidden")).thenReturn(Optional.of(hidden));
        when(memberships.existsById(any())).thenAnswer(inv -> stored.containsKey(inv.getArgument(0)));
        when(memberships.insert(any(CampaignMembership.class))).thenAnswer(inv -> {
            CampaignMembership membership = inv.getArgument(0);
            stored.put(membership.id(), membership);
            return membership;
        });
        when(memberships.findByUserId(user)).thenAnswer(inv -> List.copyOf(stored.values()));

        assertThat(service.join("secret", user).joined()).isTrue();
        assertThat(service.join("secret", user).joined()).isTrue();
        verify(memberships).insert(any(CampaignMembership.class));
        CampaignService restarted = new CampaignService(repository, memberships);
        assertThat(restarted.getPublished("hidden", user).joined()).isTrue();
        assertThat(restarted.listMine(user)).extracting("slug").containsExactly("hidden");
    }

    private Campaign unlisted() {
        return new Campaign("hidden", "Hidden", "Description", "Audience", "Organizer", true, 8,
                List.of("episode"), List.of(), List.of(), true, false, UUID.randomUUID(),
                CampaignVisibility.UNLISTED, "secret");
    }

    private Campaign campaign(boolean published) {
        return new Campaign("codigos-em-familia", "Campanha", "Descrição", "Família",
                "ConectaBairro", true, 8, List.of("codigo-que-nao-pedi", "sexta-feira-no-zap"),
                List.of(new Campaign.Source("Fonte", "CERT.br", "https://example.org/source")),
                List.of("Não compartilhe códigos"), published, false, null);
    }
}

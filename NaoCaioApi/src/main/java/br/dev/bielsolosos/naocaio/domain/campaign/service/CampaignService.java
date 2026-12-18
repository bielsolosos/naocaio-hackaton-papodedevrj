package br.dev.bielsolosos.naocaio.domain.campaign.service;

import br.dev.bielsolosos.naocaio.api.model.campaign.CampaignSummary;
import br.dev.bielsolosos.naocaio.domain.campaign.model.Campaign;
import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignMembership;
import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignVisibility;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignMembershipRepository;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignRepository;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CampaignService {
    private final CampaignRepository repository;
    private final CampaignMembershipRepository memberships;

    public List<CampaignSummary> listPublished() {
        return repository.findByPublishedTrueOrderByTitleAsc().stream()
                .filter(c -> c.getVisibility() == CampaignVisibility.PUBLIC).map(this::toSummary).toList();
    }

    public CampaignSummary getPublished(String slug, UUID userId) {
        Campaign campaign = repository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Campanha não encontrada"));
        boolean joined = userId != null && memberships.existsById(new CampaignMembership(userId, slug).id());
        if (campaign.getVisibility() == CampaignVisibility.UNLISTED && !joined
                && (userId == null || !userId.equals(campaign.getAuthorUserId()))) {
            throw new ResourceNotFoundException("Campanha não encontrada");
        }
        return userId == null ? toSummary(campaign) : toSummary(campaign).withJoined(joined);
    }

    public CampaignSummary getInvite(String token, UUID userId) {
        Campaign campaign = invited(token);
        return userId == null ? toSummary(campaign) : toSummary(campaign).withJoined(
                memberships.existsById(new CampaignMembership(userId, campaign.getSlug()).id()));
    }

    public CampaignSummary join(String token, UUID userId) {
        Campaign campaign = invited(token);
        CampaignMembership membership = new CampaignMembership(userId, campaign.getSlug());
        if (!memberships.existsById(membership.id())) {
            try {
                memberships.insert(membership);
            } catch (DuplicateKeyException ignored) {
                // A simultaneous join already persisted this membership.
            }
        }
        return toSummary(campaign).withJoined(true);
    }

    public List<CampaignSummary> listMine(UUID userId) {
        return memberships.findByUserId(userId).stream().map(m -> repository.findById(m.campaignSlug()))
                .flatMap(java.util.Optional::stream).filter(Campaign::isPublished)
                .distinct().map(c -> toSummary(c).withJoined(true)).toList();
    }

    private Campaign invited(String token) {
        if (token == null || token.isBlank()) throw new ResourceNotFoundException("Campanha não encontrada");
        return repository.findByInviteTokenAndPublishedTrue(token)
                .filter(c -> c.getVisibility() == CampaignVisibility.UNLISTED)
                .orElseThrow(() -> new ResourceNotFoundException("Campanha não encontrada"));
    }

    public CampaignSummary toSummary(Campaign campaign) {
        return new CampaignSummary(campaign.getSlug(), campaign.getTitle(), campaign.getDescription(),
                campaign.getAudience(), campaign.getOrganizerName(), campaign.isOrganizerFictional(),
                campaign.getEstimatedMinutes(), campaign.getEpisodeSlugs(),
                campaign.getSources().stream().map(s -> new CampaignSummary.Source(s.title(), s.organization(), s.url())).toList(),
                campaign.getLearningGoals(), campaign.isPublished(), campaign.isReviewed(), campaign.getVisibility(), null);
    }
}

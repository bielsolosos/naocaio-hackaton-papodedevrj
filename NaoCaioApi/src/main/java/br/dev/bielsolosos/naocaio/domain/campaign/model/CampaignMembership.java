package br.dev.bielsolosos.naocaio.domain.campaign.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.UUID;

@Document("campaign_memberships")
public record CampaignMembership(@Id String id, UUID userId, String campaignSlug) {
    public CampaignMembership(UUID userId, String campaignSlug) {
        this(userId + ":" + campaignSlug, userId, campaignSlug);
    }
}

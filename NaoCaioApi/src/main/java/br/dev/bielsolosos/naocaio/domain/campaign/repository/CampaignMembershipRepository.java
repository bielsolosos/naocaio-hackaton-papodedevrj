package br.dev.bielsolosos.naocaio.domain.campaign.repository;

import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignMembership;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.UUID;

public interface CampaignMembershipRepository extends MongoRepository<CampaignMembership, String> {
    List<CampaignMembership> findByUserId(UUID userId);
}

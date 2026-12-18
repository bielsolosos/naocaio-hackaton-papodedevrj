package br.dev.bielsolosos.naocaio.domain.campaign.repository;

import br.dev.bielsolosos.naocaio.domain.campaign.model.Campaign;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CampaignRepository extends MongoRepository<Campaign, String> {
    List<Campaign> findByPublishedTrueOrderByTitleAsc();
    Optional<Campaign> findBySlugAndPublishedTrue(String slug);
    Optional<Campaign> findByInviteTokenAndPublishedTrue(String inviteToken);
    List<Campaign> findByAuthorUserIdOrderByTitleAsc(UUID authorUserId);
}

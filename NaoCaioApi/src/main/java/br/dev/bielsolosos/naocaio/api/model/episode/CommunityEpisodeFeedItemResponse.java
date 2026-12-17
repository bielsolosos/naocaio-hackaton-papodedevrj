package br.dev.bielsolosos.naocaio.api.model.episode;

import java.util.UUID;

public record CommunityEpisodeFeedItemResponse(
        UUID id,
        String slug,
        String title,
        String subtitle,
        boolean official,
        String authorDisplayName,
        long totalPlays,
        long completedPlays,
        int averageScorePercentage
) {}

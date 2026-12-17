package br.dev.bielsolosos.naocaio.api.model.episode;

import java.util.UUID;

public record EpisodeSummaryResponse(
        UUID id,
        String slug,
        String title,
        String subtitle,
        boolean isOfficial
) {}

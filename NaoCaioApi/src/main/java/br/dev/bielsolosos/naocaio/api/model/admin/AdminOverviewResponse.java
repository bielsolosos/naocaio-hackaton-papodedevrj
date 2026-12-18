package br.dev.bielsolosos.naocaio.api.model.admin;

public record AdminOverviewResponse(
        long episodes,
        long communityEpisodes,
        long users
) {
}

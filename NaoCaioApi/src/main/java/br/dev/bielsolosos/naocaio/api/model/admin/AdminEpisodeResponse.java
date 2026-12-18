package br.dev.bielsolosos.naocaio.api.model.admin;

import java.util.UUID;

public record AdminEpisodeResponse(
        UUID id,
        String slug,
        int revision,
        String title,
        String visibility,
        boolean official,
        String authorDisplayName
) {
}

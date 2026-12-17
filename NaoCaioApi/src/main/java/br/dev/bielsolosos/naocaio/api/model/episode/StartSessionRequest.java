package br.dev.bielsolosos.naocaio.api.model.episode;

import java.util.UUID;

public record StartSessionRequest(String episodeSlug, String clientToken, UUID draftId) {
    public StartSessionRequest(String episodeSlug, String clientToken) {
        this(episodeSlug, clientToken, null);
    }
}

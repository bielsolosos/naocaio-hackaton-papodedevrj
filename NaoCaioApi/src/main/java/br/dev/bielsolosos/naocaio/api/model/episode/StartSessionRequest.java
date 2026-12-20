package br.dev.bielsolosos.naocaio.api.model.episode;

import java.util.UUID;

public record StartSessionRequest(String episodeSlug, String clientToken, UUID draftId, String campaignSlug) {
    public StartSessionRequest(String episodeSlug, String clientToken, UUID draftId) {
        this(episodeSlug, clientToken, draftId, null);
    }

    public StartSessionRequest(String episodeSlug, String clientToken) {
        this(episodeSlug, clientToken, null, null);
    }
}

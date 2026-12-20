package br.dev.bielsolosos.naocaio.api.model.episode;

import java.util.UUID;

public record StartSessionRequest(String episodeSlug, String clientToken, UUID draftId, String campaignSlug,
                                  Boolean telemetryConsent) {
    public StartSessionRequest(String episodeSlug, String clientToken, UUID draftId, String campaignSlug) {
        this(episodeSlug, clientToken, draftId, campaignSlug, null);
    }

    public StartSessionRequest(String episodeSlug, String clientToken, UUID draftId) {
        this(episodeSlug, clientToken, draftId, null, null);
    }

    public StartSessionRequest(String episodeSlug, String clientToken) {
        this(episodeSlug, clientToken, null, null, null);
    }

    /** Sem autorização explícita, a partida não entra nas estatísticas da Comunidade. */
    public boolean telemetryConsentGranted() {
        return Boolean.TRUE.equals(telemetryConsent);
    }
}

package br.dev.bielsolosos.naocaio.api.model.episode;

import java.util.List;
import java.util.UUID;

public record FinalDossierResponse(
        UUID sessionId,
        String episodeTitle,
        int attemptNumber,
        Integer previousScorePct,
        int scorePct,
        int correctCount,
        int totalCases,
        String shieldLevel,
        String shieldMessage,
        List<FlashcardAutopsyResponse> cards
) {}

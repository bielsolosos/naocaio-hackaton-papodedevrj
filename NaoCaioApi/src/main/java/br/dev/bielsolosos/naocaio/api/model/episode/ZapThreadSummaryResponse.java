package br.dev.bielsolosos.naocaio.api.model.episode;

public record ZapThreadSummaryResponse(
        String threadId,
        String title,
        String subtitle,
        String avatarId,
        boolean isGroup,
        boolean requiresDecision,
        String previewText,
        String timestamp,
        String status,
        String resolvedActionLabel
) {}

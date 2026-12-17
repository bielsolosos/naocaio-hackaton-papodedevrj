package br.dev.bielsolosos.naocaio.api.model.episode;

import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.ChatBubbleDto;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.ChoiceOptionDto;

import java.util.List;

public record ActiveZapThreadResponse(
        String threadId,
        String title,
        String subtitle,
        String avatarId,
        boolean isGroup,
        boolean requiresDecision,
        List<ChatBubbleDto> messages,
        List<ChoiceOptionDto> choices,
        boolean isResolved,
        String resolvedActionLabel
) {}

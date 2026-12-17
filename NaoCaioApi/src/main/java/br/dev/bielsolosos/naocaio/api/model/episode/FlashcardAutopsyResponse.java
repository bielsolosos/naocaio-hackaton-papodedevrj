package br.dev.bielsolosos.naocaio.api.model.episode;

import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.OfficialSourceRef;

import java.util.List;

public record FlashcardAutopsyResponse(
        String threadId,
        String caseTitle,
        String avatarId,
        boolean wasScam,
        String outcome,
        boolean playerSucceeded,
        String badgeLabel,
        String highlightedQuote,
        String highlightPhrase,
        String shortTakeaway,
        String realWorldTip,
        List<String> triggers,
        OfficialSourceRef source
) {}

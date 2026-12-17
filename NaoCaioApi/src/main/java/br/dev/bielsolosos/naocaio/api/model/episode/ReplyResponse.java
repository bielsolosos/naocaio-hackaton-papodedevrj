package br.dev.bielsolosos.naocaio.api.model.episode;

import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.SmsMessageDto;

public record ReplyResponse(
        ActiveZapThreadResponse thread,
        SmsMessageDto incomingSmsPush
) {}

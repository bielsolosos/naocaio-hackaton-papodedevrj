package br.dev.bielsolosos.naocaio.api.model.episode;

import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeDefinition.SmsMessageDto;

public record ReplyResponse(
        ActiveZapThreadResponse thread,
        SmsMessageDto incomingSmsPush
) {}

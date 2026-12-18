package br.dev.bielsolosos.naocaio.api.model.episode;

import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.BankTransactionDto;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.ScenarioIntro;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.SmsMessageDto;

import java.util.List;
import java.util.UUID;

public record SessionStateResponse(
        UUID sessionId,
        UUID episodeId,
        String episodeTitle,
        String episodeSubtitle,
        int attemptNumber,
        int resolvedCount,
        int totalDecisionCount,
        List<ZapThreadSummaryResponse> threads,
        List<SmsMessageDto> smsMessages,
        int unreadSmsCount,
        List<BankTransactionDto> bankTransactions,
        ScenarioIntro scenarioIntro
) {}

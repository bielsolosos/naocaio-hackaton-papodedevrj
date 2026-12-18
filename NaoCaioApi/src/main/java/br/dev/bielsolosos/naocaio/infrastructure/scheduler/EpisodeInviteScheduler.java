package br.dev.bielsolosos.naocaio.infrastructure.scheduler;

import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeInviteService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Cronjob de infraestrutura executado duas vezes ao dia (10h e 19h BRT por padrão)
 * para convidar usuários ativos que ainda não jogaram novos episódios publicados.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class EpisodeInviteScheduler {

    private final EpisodeInviteService inviteService;

    @Scheduled(cron = "${naocaio.invites.cron:0 0 10,19 * * *}", zone = "America/Sao_Paulo")
    public void runDailyInvites() {
        log.info("[EPISODE_INVITE_SCHEDULER] starting");
        int queued = inviteService.inviteUnplayedUsersForPublishedEpisodes();
        log.info("[EPISODE_INVITE_SCHEDULER] finished queued={}", queued);
    }
}

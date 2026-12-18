package br.dev.bielsolosos.naocaio.domain.notification.listener;

import br.dev.bielsolosos.naocaio.domain.notification.event.EpisodeInviteDispatchEvent;
import br.dev.bielsolosos.naocaio.infrastructure.client.ResendEmailClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

/**
 * Processa o disparo em lote de convites por e-mail em background via {@code @Async},
 * delegando o transporte HTTP ao {@link ResendEmailClient}.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class EpisodeInviteEventListener {

    private final ResendEmailClient resendEmailClient;

    @Async
    @EventListener
    public void onEpisodeInviteDispatch(EpisodeInviteDispatchEvent event) {
        if (!event.sendViaResend()) {
            for (String email : event.recipientEmails()) {
                log.info("[EPISODE_INVITE_LOG] slug={} recipient={}", event.episodeSlug(), email);
            }
            return;
        }

        for (String email : event.recipientEmails()) {
            try {
                resendEmailClient.sendEmail(
                        event.resendApiKey(),
                        event.resendFrom(),
                        email,
                        "Novo desafio no NãoCaio: " + event.episodeTitle(),
                        event.htmlBody()
                );
            } catch (Exception ex) {
                log.warn("[EPISODE_INVITE_FAILED] slug={} recipient={} error={}",
                        event.episodeSlug(), email, ex.getMessage());
            }
        }
        log.info("[EPISODE_INVITE_SENT] slug={} count={}", event.episodeSlug(), event.recipientEmails().size());
    }
}

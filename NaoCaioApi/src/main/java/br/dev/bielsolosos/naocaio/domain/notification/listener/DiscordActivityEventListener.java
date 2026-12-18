package br.dev.bielsolosos.naocaio.domain.notification.listener;

import br.dev.bielsolosos.naocaio.domain.config.model.AppConfig;
import br.dev.bielsolosos.naocaio.domain.config.service.AppConfigService;
import br.dev.bielsolosos.naocaio.domain.notification.event.AppActivityEvent;
import br.dev.bielsolosos.naocaio.infrastructure.client.DiscordWebhookClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

/**
 * Processa eventos de atividade da plataforma de forma assíncrona,
 * disparando para o {@link DiscordWebhookClient} quando habilitado em {@code app_configs}.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DiscordActivityEventListener {

    private final AppConfigService configService;
    private final DiscordWebhookClient discordClient;

    @Async
    @EventListener
    public void onActivity(AppActivityEvent event) {
        AppConfig config;
        try {
            config = configService.getGlobal();
        } catch (Exception ex) {
            log.debug("[DISCORD_EVENT] falha ao ler app_configs: {}", ex.getMessage());
            return;
        }

        if (!config.isDiscordNotificationsEnabled()
                || config.getDiscordWebhookUrl() == null
                || config.getDiscordWebhookUrl().isBlank()) {
            return;
        }

        String content = "**[NãoCaio · " + event.eventName() + "]** " + event.details();
        discordClient.sendMessage(config.getDiscordWebhookUrl(), content);
    }
}

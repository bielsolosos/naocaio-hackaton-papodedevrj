package br.dev.bielsolosos.naocaio.infrastructure.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

/**
 * Client HTTP dedicado ao envio de mensagens para um Webhook do Discord.
 */
@Slf4j
@Component
public class DiscordWebhookClient {

    private final RestClient restClient = RestClient.create();

    public void sendMessage(String webhookUrl, String content) {
        try {
            restClient.post()
                    .uri(webhookUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("content", content))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("[DISCORD_WEBHOOK_CLIENT] falha ao enviar mensagem: {}", ex.getMessage());
        }
    }
}

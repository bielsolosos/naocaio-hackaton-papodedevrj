package br.dev.bielsolosos.naocaio.api.model.admin;

import java.time.Instant;

public record AdminAppConfigResponse(
        String id,
        String discordWebhookUrl,
        boolean discordNotificationsEnabled,
        boolean emailInvitesEnabled,
        Instant updatedAt
) {
}

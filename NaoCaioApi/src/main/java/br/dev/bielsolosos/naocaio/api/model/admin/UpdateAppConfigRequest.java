package br.dev.bielsolosos.naocaio.api.model.admin;

public record UpdateAppConfigRequest(
        String discordWebhookUrl,
        boolean discordNotificationsEnabled,
        boolean emailInvitesEnabled
) {
}

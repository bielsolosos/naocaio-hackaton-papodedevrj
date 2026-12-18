package br.dev.bielsolosos.naocaio.domain.config.model;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/**
 * Documento global de configuração operacional (webhook do Discord e disparo de convites por e-mail).
 */
@Getter
@Document("app_configs")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AppConfig {

    public static final String GLOBAL_ID = "global";

    @Id
    private String id;
    private String discordWebhookUrl;
    private boolean discordNotificationsEnabled;
    private boolean emailInvitesEnabled;
    private Instant updatedAt;

    public static AppConfig defaultConfig() {
        AppConfig config = new AppConfig();
        config.id = GLOBAL_ID;
        config.discordWebhookUrl = "";
        config.discordNotificationsEnabled = false;
        config.emailInvitesEnabled = true;
        config.updatedAt = Instant.now();
        return config;
    }

    public AppConfig update(String webhookUrl, boolean discordEnabled, boolean emailInvitesEnabled) {
        this.discordWebhookUrl = webhookUrl == null ? "" : webhookUrl.trim();
        this.discordNotificationsEnabled = discordEnabled;
        this.emailInvitesEnabled = emailInvitesEnabled;
        this.updatedAt = Instant.now();
        return this;
    }
}

package br.dev.bielsolosos.naocaio.api.mapper;

import br.dev.bielsolosos.naocaio.api.model.admin.AdminAppConfigResponse;
import br.dev.bielsolosos.naocaio.api.model.admin.AdminEpisodeResponse;
import br.dev.bielsolosos.naocaio.api.model.admin.AdminUserResponse;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.config.model.AppConfig;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;

/**
 * Mappers estáticos da camada de API para respostas administrativas.
 */
public final class AdminMapper {

    private AdminMapper() {
    }

    public static AdminUserResponse toUserResponse(UserAccount user) {
        return new AdminUserResponse(
                user.getId(),
                user.getEmail(),
                user.getDisplayName(),
                user.getEffectiveRole(),
                user.isActive(),
                user.getCreatedAt(),
                user.getLastLoginAt()
        );
    }

    public static AdminAppConfigResponse toConfigResponse(AppConfig config) {
        return new AdminAppConfigResponse(
                config.getId(),
                config.getDiscordWebhookUrl(),
                config.isDiscordNotificationsEnabled(),
                config.isEmailInvitesEnabled(),
                config.getUpdatedAt()
        );
    }

    public static AdminEpisodeResponse toEpisodeResponse(EpisodeTemplate template) {
        return new AdminEpisodeResponse(
                template.getId(),
                template.getSlug(),
                template.getRevision(),
                template.getTitle(),
                template.getEffectiveVisibility().name(),
                template.isOfficial(),
                template.getAuthorDisplayName() != null ? template.getAuthorDisplayName() : "Equipe NãoCaio"
        );
    }
}

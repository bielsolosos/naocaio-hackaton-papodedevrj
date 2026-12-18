package br.dev.bielsolosos.naocaio.domain.admin.service;

import br.dev.bielsolosos.naocaio.api.mapper.AdminMapper;
import br.dev.bielsolosos.naocaio.api.model.admin.*;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.config.model.AppConfig;
import br.dev.bielsolosos.naocaio.domain.config.service.AppConfigService;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeInviteService;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.notification.event.AppActivityEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

/**
 * Regras administrativas (IAM de usuários, moderação/promoção de episódios,
 * configuração operacional e disparo manual de convites).
 */
@Service
@RequiredArgsConstructor
public class AdminService {

    private final EpisodeTemplateRepository templates;
    private final UserAccountRepository users;
    private final AppConfigService configService;
    private final EpisodeInviteService inviteService;
    private final ApplicationEventPublisher eventPublisher;

    public AdminOverviewResponse getOverview() {
        long totalEpisodes = templates.count();
        long communityEpisodes = templates.findAll().stream().filter(t -> !t.isOfficial()).count();
        long totalUsers = users.count();
        return new AdminOverviewResponse(totalEpisodes, communityEpisodes, totalUsers);
    }

    public List<AdminUserResponse> listUsers() {
        return users.findAll().stream()
                .map(AdminMapper::toUserResponse)
                .toList();
    }

    public AdminUserResponse updateUserRole(UUID actorId, String actorEmail, UUID targetUserId, UserRole newRole) {
        UserAccount target = users.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        if (actorId.equals(target.getId()) && newRole != UserRole.MASTER) {
            throw new BusinessRuleException("Você não pode remover sua própria permissão MASTER.");
        }

        target.changeRole(newRole);
        users.save(target);

        eventPublisher.publishEvent(new AppActivityEvent("IAM_ROLE_CHANGED",
                target.getEmail() + " -> " + target.getEffectiveRole() + " (por " + actorEmail + ")"));

        return AdminMapper.toUserResponse(target);
    }

    public AdminUserResponse updateUserStatus(UUID actorId, UUID targetUserId, boolean active) {
        UserAccount target = users.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));

        if (actorId.equals(target.getId()) && !active) {
            throw new BusinessRuleException("Você não pode desativar sua própria conta MASTER.");
        }

        target.setActive(active);
        users.save(target);
        
        eventPublisher.publishEvent(new AppActivityEvent("IAM_STATUS_CHANGED",
                target.getEmail() + " active=" + target.isActive()));

        return AdminMapper.toUserResponse(target);
    }

    public AdminAppConfigResponse getConfig() {
        return AdminMapper.toConfigResponse(configService.getGlobal());
    }

    public AdminAppConfigResponse updateConfig(String actorEmail, UpdateAppConfigRequest request) {

        AppConfig saved = configService.updateGlobal(
                request.discordWebhookUrl(),
                request.discordNotificationsEnabled(),
                request.emailInvitesEnabled());

        eventPublisher.publishEvent(new AppActivityEvent("APP_CONFIG_UPDATED",
                "Configuração atualizada por " + actorEmail));

        return AdminMapper.toConfigResponse(saved);
    }

    public List<AdminEpisodeResponse> listPublishedEpisodes() {
        return templates.findAll().stream()
                .filter(t -> t.getStatus() == EpisodeTemplate.Status.PUBLISHED)
                .map(AdminMapper::toEpisodeResponse)
                .toList();
    }

    public AdminEpisodeResponse promoteEpisode(UUID episodeId) {
        EpisodeTemplate template = templates.findById(episodeId)
                .orElseThrow(() -> new ResourceNotFoundException("Episódio não encontrado."));

        if (template.getStatus() != EpisodeTemplate.Status.PUBLISHED
                || template.getEffectiveVisibility() != EpisodeTemplate.Visibility.PUBLIC
                || template.isOfficial()) {

            throw new BusinessRuleException("Somente episódios públicos publicados da comunidade podem ser promovidos.");
        }

        template.markOfficial();

        EpisodeTemplate saved = templates.save(template);

        eventPublisher.publishEvent(new AppActivityEvent("EPISODE_PROMOTED",
                saved.getTitle() + " (" + saved.getSlug() + ")"));

        return AdminMapper.toEpisodeResponse(saved);
    }

    public AdminInviteResultResponse inviteUsersForEpisode(UUID episodeId) {
        EpisodeTemplate template = templates.findById(episodeId)
                .orElseThrow(() -> new ResourceNotFoundException("Episódio não encontrado."));

        if (template.getStatus() != EpisodeTemplate.Status.PUBLISHED) {
            throw new BusinessRuleException("Publique o episódio antes de enviar convites.");
        }

        int queued = inviteService.inviteActiveUsers(template);

        eventPublisher.publishEvent(new AppActivityEvent("EPISODE_INVITE_SENT",
                template.getTitle() + " (" + queued + " usuários elegíveis)"));
                
        return new AdminInviteResultResponse(template.getSlug(), queued);
    }
}

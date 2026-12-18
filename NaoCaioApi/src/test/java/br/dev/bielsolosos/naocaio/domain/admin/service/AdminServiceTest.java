package br.dev.bielsolosos.naocaio.domain.admin.service;

import br.dev.bielsolosos.naocaio.api.model.admin.AdminUserResponse;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.config.service.AppConfigService;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeInviteService;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.notification.event.AppActivityEvent;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock EpisodeTemplateRepository templates;
    @Mock UserAccountRepository users;
    @Mock AppConfigService configService;
    @Mock EpisodeInviteService inviteService;
    @Mock ApplicationEventPublisher eventPublisher;
    @InjectMocks AdminService adminService;

    @Test
    void preventsMasterFromRemovingOwnRoleOrDeactivatingSelf() {
        UUID masterId = UUID.randomUUID();
        UserAccount master = new UserAccount(masterId, "master@example.com", "Master", UserRole.MASTER);
        when(users.findById(masterId)).thenReturn(Optional.of(master));

        assertThatThrownBy(() -> adminService.updateUserRole(masterId, "master@example.com", masterId, UserRole.USER))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("própria permissão MASTER");

        assertThatThrownBy(() -> adminService.updateUserStatus(masterId, masterId, false))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("própria conta MASTER");
    }

    @Test
    void updatesTargetUserRoleAndNotifiesDiscord() {
        UUID actorId = UUID.randomUUID();
        UUID targetId = UUID.randomUUID();
        UserAccount target = new UserAccount(targetId, "creator@example.com", "Creator", UserRole.USER);
        when(users.findById(targetId)).thenReturn(Optional.of(target));
        when(users.save(any())).thenAnswer(inv -> inv.getArgument(0));

        AdminUserResponse updated = adminService.updateUserRole(actorId, "master@example.com", targetId, UserRole.CREATOR);

        assertThat(updated.role()).isEqualTo(UserRole.CREATOR);
        verify(eventPublisher).publishEvent(new AppActivityEvent(
                "IAM_ROLE_CHANGED", "creator@example.com -> CREATOR (por master@example.com)"));
    }

    @Test
    void promotesOnlyPublicPublishedCommunityEpisodes() {
        UUID id = UUID.randomUUID();
        EpisodeDefinition def = new EpisodeDefinition(
                id, "slug", "Titulo", "Sub", List.of(), List.of(), null, List.of(), List.of());
        EpisodeTemplate draft = new EpisodeTemplate(
                id, "slug", 1, EpisodeTemplate.Status.DRAFT, EpisodeTemplate.Visibility.PUBLIC,
                "Titulo", "Sub", false, UUID.randomUUID(), "Autor", def);
        when(templates.findById(id)).thenReturn(Optional.of(draft));

        assertThatThrownBy(() -> adminService.promoteEpisode(id))
                .isInstanceOf(BusinessRuleException.class);
    }
}

package br.dev.bielsolosos.naocaio.domain.episode.builder;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.config.model.AppConfig;
import br.dev.bielsolosos.naocaio.domain.config.service.AppConfigService;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import br.dev.bielsolosos.naocaio.domain.notification.event.EpisodeInviteDispatchEvent;
import br.dev.bielsolosos.naocaio.infrastructure.config.AuthProperties;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EpisodeInviteServiceTest {

    @Mock UserAccountRepository users;
    @Mock EpisodeTemplateRepository templates;
    @Mock GameSessionRepository sessions;
    @Mock AppConfigService configService;
    @Mock ApplicationEventPublisher eventPublisher;

    @Test
    void invitesOnlyActiveUsersWhoHaveNotPlayedOrBeenInvitedYet() {
        when(configService.getGlobal()).thenReturn(AppConfig.defaultConfig());

        EpisodeDefinition def = new EpisodeDefinition(
                UUID.randomUUID(), "golpe-novo", "Novo Golpe", "Subtitulo",
                List.of(), List.of(), null, List.of(), List.of()
        );
        EpisodeTemplate published = new EpisodeTemplate(
                UUID.randomUUID(), "golpe-novo", 1, EpisodeTemplate.Status.PUBLISHED,
                EpisodeTemplate.Visibility.PUBLIC, "Novo Golpe", "Subtitulo",
                false, UUID.randomUUID(), "Criador", def
        );
        when(templates.findAll()).thenReturn(List.of(published));

        UserAccount unplayed = new UserAccount(UUID.randomUUID(), "novo@example.com", "Novo", UserRole.USER);
        UserAccount alreadyPlayed = new UserAccount(UUID.randomUUID(), "jogou@example.com", "Jogou", UserRole.USER);
        UserAccount alreadyInvited = new UserAccount(UUID.randomUUID(), "convidado@example.com", "Convidado", UserRole.USER);
        alreadyInvited.markInvited("golpe-novo");

        when(users.findByActiveTrue()).thenReturn(List.of(unplayed, alreadyPlayed, alreadyInvited));
        when(sessions.existsByUserIdAndEpisodeSlugAndPracticeDraftFalse(unplayed.getId(), "golpe-novo"))
                .thenReturn(false);
        when(sessions.existsByUserIdAndEpisodeSlugAndPracticeDraftFalse(alreadyPlayed.getId(), "golpe-novo"))
                .thenReturn(true);

        AuthProperties authProperties = new AuthProperties();
        authProperties.getOtp().setDeliveryEnabled(false);

        EpisodeInviteService service = new EpisodeInviteService(
                users, templates, sessions, configService, authProperties, eventPublisher, "https://naocaio.bielsolosos.dev.br");

        int queued = service.inviteUnplayedUsersForPublishedEpisodes();

        assertThat(queued).isEqualTo(1);
        assertThat(unplayed.hasBeenInvited("golpe-novo")).isTrue();
        assertThat(alreadyPlayed.hasBeenInvited("golpe-novo")).isFalse();
        verify(users).saveAll(any());
        verify(eventPublisher).publishEvent(any(EpisodeInviteDispatchEvent.class));
    }
}

package br.dev.bielsolosos.naocaio.domain.episode.builder;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.config.model.AppConfig;
import br.dev.bielsolosos.naocaio.domain.config.service.AppConfigService;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import br.dev.bielsolosos.naocaio.domain.notification.event.EpisodeInviteDispatchEvent;
import br.dev.bielsolosos.naocaio.infrastructure.config.AuthProperties;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;

/**
 * Seleciona usuários elegíveis e publica {@link EpisodeInviteDispatchEvent} para envio assíncrono.
 */
@Slf4j
@Service
public class EpisodeInviteService {

    private static final String TEMPLATE_PATH = "templates/email/new-episode-invite.html";

    private final UserAccountRepository userRepository;
    private final EpisodeTemplateRepository templateRepository;
    private final GameSessionRepository sessionRepository;
    private final AppConfigService configService;
    private final AuthProperties authProperties;
    private final ApplicationEventPublisher eventPublisher;
    private final String publicWebBaseUrl;
    private final String cachedTemplate;

    public EpisodeInviteService(
            UserAccountRepository userRepository,
            EpisodeTemplateRepository templateRepository,
            GameSessionRepository sessionRepository,
            AppConfigService configService,
            AuthProperties authProperties,
            ApplicationEventPublisher eventPublisher,
            @Value("${naocaio.web-base-url:https://hacakton-coisadedevrj.bielsolosos.dev.br}") String publicWebBaseUrl) {
        this.userRepository = userRepository;
        this.templateRepository = templateRepository;
        this.sessionRepository = sessionRepository;
        this.configService = configService;
        this.authProperties = authProperties;
        this.eventPublisher = eventPublisher;
        this.publicWebBaseUrl = publicWebBaseUrl;
        try {
            this.cachedTemplate = new ClassPathResource(TEMPLATE_PATH).getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException ex) {
            throw new IllegalStateException("Não foi possível carregar template de convite: " + TEMPLATE_PATH, ex);
        }
    }

    /**
     * Rotina agendada (cron 2x ao dia): para cada episódio público publicado,
     * convida usuários ativos que ainda não jogaram e ainda não receberam convite para ele.
     */
    public int inviteUnplayedUsersForPublishedEpisodes() {
        AppConfig config = configService.getGlobal();
        if (!config.isEmailInvitesEnabled()) {
            log.info("[EPISODE_INVITE_CRON] skipped reason=disabled_in_app_config");
            return 0;
        }

        List<EpisodeTemplate> publicEpisodes = latestPublicEpisodes();
        if (publicEpisodes.isEmpty()) {
            return 0;
        }

        List<UserAccount> activeUsers = eligibleActiveUsers();
        if (activeUsers.isEmpty()) {
            return 0;
        }

        int totalQueued = 0;
        for (EpisodeTemplate episode : publicEpisodes) {
            List<UserAccount> unplayed = activeUsers.stream()
                    .filter(u -> !u.hasBeenInvited(episode.getSlug()))
                    .filter(u -> !sessionRepository.existsByUserIdAndEpisodeSlugAndPracticeDraftFalse(
                            u.getId(), episode.getSlug()))
                    .toList();

            if (unplayed.isEmpty()) {
                continue;
            }

            unplayed.forEach(u -> u.markInvited(episode.getSlug()));
            userRepository.saveAll(unplayed);

            publishInviteEvent(episode, unplayed);
            totalQueued += unplayed.size();
        }

        log.info("[EPISODE_INVITE_CRON] publicEpisodes={} queuedInvites={}", publicEpisodes.size(), totalQueued);
        return totalQueued;
    }

    /**
     * Disparo manual pelo MASTER: convida usuários ativos elegíveis que ainda não jogaram o episódio.
     */
    public int inviteActiveUsers(EpisodeTemplate episode) {
        AppConfig config = configService.getGlobal();
        if (!config.isEmailInvitesEnabled()) {
            log.info("[EPISODE_INVITE_SKIPPED] slug={} reason=disabled_in_app_config", episode.getSlug());
            return 0;
        }

        List<UserAccount> recipients = eligibleActiveUsers().stream()
                .filter(u -> !sessionRepository.existsByUserIdAndEpisodeSlugAndPracticeDraftFalse(
                        u.getId(), episode.getSlug()))
                .toList();

        if (recipients.isEmpty()) {
            return 0;
        }

        recipients.forEach(u -> u.markInvited(episode.getSlug()));
        userRepository.saveAll(recipients);
        publishInviteEvent(episode, recipients);
        return recipients.size();
    }

    private List<EpisodeTemplate> latestPublicEpisodes() {
        List<EpisodeTemplate> all = templateRepository.findAll().stream()
                .filter(t -> t.getStatus() == EpisodeTemplate.Status.PUBLISHED)
                .filter(t -> t.getEffectiveVisibility() == EpisodeTemplate.Visibility.PUBLIC)
                .sorted(Comparator.comparingInt(EpisodeTemplate::getRevision).reversed())
                .toList();

        Map<String, EpisodeTemplate> bySlug = new LinkedHashMap<>();
        for (EpisodeTemplate t : all) {
            bySlug.putIfAbsent(t.getSlug(), t);
        }
        return new ArrayList<>(bySlug.values());
    }

    private List<UserAccount> eligibleActiveUsers() {
        return userRepository.findByActiveTrue().stream()
                .filter(u -> u.getEmail() != null && !u.getEmail().isBlank())
                .filter(u -> !u.getEmail().endsWith(".test"))
                .toList();
    }

    private void publishInviteEvent(EpisodeTemplate episode, List<UserAccount> recipients) {
        String playUrl = publicWebBaseUrl.replaceAll("/+$", "") + "/simulador?episode=" + episode.getSlug();
        String html = cachedTemplate
                .replace("{{EPISODE_TITLE}}", escapeHtml(episode.getTitle()))
                .replace("{{EPISODE_SUBTITLE}}", escapeHtml(episode.getSubtitle()))
                .replace("{{PLAY_URL}}", playUrl);

        String apiKey = authProperties.getOtp().getResendApiKey();
        boolean sendViaResend = authProperties.getOtp().isDeliveryEnabled()
                && apiKey != null
                && !apiKey.isBlank();

        List<String> emails = recipients.stream().map(UserAccount::getEmail).toList();
        eventPublisher.publishEvent(new EpisodeInviteDispatchEvent(
                episode.getSlug(),
                episode.getTitle(),
                emails,
                html,
                sendViaResend,
                sendViaResend ? apiKey.trim() : "",
                authProperties.getOtp().getResendFrom()
        ));
    }

    private String escapeHtml(String value) {
        if (value == null) return "";
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}

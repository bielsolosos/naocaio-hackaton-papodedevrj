package br.dev.bielsolosos.naocaio.domain.notification.event;

import java.util.List;

/**
 * Evento publicado quando um lote de convites por e-mail deve ser despachado assincronamente.
 */
public record EpisodeInviteDispatchEvent(
        String episodeSlug,
        String episodeTitle,
        List<String> recipientEmails,
        String htmlBody,
        boolean sendViaResend,
        String resendApiKey,
        String resendFrom
) {
}

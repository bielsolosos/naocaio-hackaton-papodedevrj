package br.dev.bielsolosos.naocaio.domain.notification.event;

/**
 * Evento de domínio publicado via {@code ApplicationEventPublisher} para auditoria/notificação assíncrona.
 */
public record AppActivityEvent(String eventName, String details) {
}

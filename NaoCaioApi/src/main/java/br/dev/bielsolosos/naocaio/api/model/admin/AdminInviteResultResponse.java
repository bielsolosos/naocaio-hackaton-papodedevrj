package br.dev.bielsolosos.naocaio.api.model.admin;

public record AdminInviteResultResponse(
        String slug,
        int queuedRecipients
) {
}

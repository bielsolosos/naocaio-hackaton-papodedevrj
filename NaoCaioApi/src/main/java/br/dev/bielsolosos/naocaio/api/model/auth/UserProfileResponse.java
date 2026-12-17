package br.dev.bielsolosos.naocaio.api.model.auth;

import java.util.UUID;

public record UserProfileResponse(
        UUID id,
        String email,
        String displayName,
        String role,
        long totalSessions,
        long completedSessions
) {
}

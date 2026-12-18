package br.dev.bielsolosos.naocaio.api.model.admin;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;

import java.time.Instant;
import java.util.UUID;

public record AdminUserResponse(
        UUID id,
        String email,
        String displayName,
        UserRole role,
        boolean active,
        Instant createdAt,
        Instant lastLoginAt
) {
}

package br.dev.bielsolosos.naocaio.api.mapper;

import br.dev.bielsolosos.naocaio.api.model.auth.UserProfileResponse;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;

/**
 * Mapper estático da camada de API para perfil de usuário autenticado.
 */
public final class AuthMapper {

    private AuthMapper() {
    }

    public static UserProfileResponse toProfileResponse(
            UserAccount user, long totalSessions, long completedSessions) {
        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getDisplayName(),
                user.getEffectiveRole().name(),
                totalSessions,
                completedSessions
        );
    }
}

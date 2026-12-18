package br.dev.bielsolosos.naocaio.api.model.admin;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import jakarta.validation.constraints.NotNull;

public record UpdateUserRoleRequest(@NotNull UserRole role) {
}

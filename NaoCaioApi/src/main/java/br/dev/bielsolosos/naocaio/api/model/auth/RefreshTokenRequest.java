package br.dev.bielsolosos.naocaio.api.model.auth;

import jakarta.validation.constraints.NotBlank;

public record RefreshTokenRequest(
        @NotBlank(message = "Refresh token obrigatório.")
        String refreshToken
) {
}

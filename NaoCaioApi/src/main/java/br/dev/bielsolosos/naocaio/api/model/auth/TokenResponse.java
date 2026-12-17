package br.dev.bielsolosos.naocaio.api.model.auth;

public record TokenResponse(
        String accessToken,
        String refreshToken,
        UserProfileResponse user
) {
}

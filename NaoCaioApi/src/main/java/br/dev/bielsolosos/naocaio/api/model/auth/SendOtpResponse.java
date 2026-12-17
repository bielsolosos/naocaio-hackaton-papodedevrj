package br.dev.bielsolosos.naocaio.api.model.auth;

public record SendOtpResponse(
        String message,
        int expiresInSeconds,
        int cooldownSeconds
) {
}

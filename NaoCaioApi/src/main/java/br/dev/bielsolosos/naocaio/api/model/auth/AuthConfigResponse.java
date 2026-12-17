package br.dev.bielsolosos.naocaio.api.model.auth;

/**
 * Configuração pública de autenticação sem vazar lista interna de e-mails demo.
 */
public record AuthConfigResponse(
        boolean otpEnabled,
        boolean deliveryEnabled,
        String deliveryProvider
) {
}

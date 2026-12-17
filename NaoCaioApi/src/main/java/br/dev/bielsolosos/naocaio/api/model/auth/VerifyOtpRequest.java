package br.dev.bielsolosos.naocaio.api.model.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record VerifyOtpRequest(
        @NotBlank(message = "Informe o e-mail.")
        @Email(message = "Formato de e-mail inválido.")
        String email,
        @NotBlank(message = "Informe o código de 6 dígitos.")
        String code,
        String clientToken
) {
}

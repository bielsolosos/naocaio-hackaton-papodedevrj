package br.dev.bielsolosos.naocaio.api.model.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record SendOtpRequest(
        @NotBlank(message = "Informe um e-mail válido.")
        @Email(message = "Formato de e-mail inválido.")
        String email,
        String clientToken
) {
}

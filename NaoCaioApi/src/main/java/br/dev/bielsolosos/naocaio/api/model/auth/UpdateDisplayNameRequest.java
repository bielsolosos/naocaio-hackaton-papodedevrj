package br.dev.bielsolosos.naocaio.api.model.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateDisplayNameRequest(@NotBlank @Size(max = 80) String displayName) {}

package br.dev.bielsolosos.naocaio.domain.auth.model;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

/**
 * Código OTP temporário enviado por e-mail para autenticação sem senha.
 */
@Getter
@Document("email_login_otps")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class EmailLoginOtp {

    @Id
    private UUID id;
    private UUID userId;
    private String codeHash;
    private Instant createdAt;
    private Instant expiresAt;
    private int attempts;
    private boolean used;

    public EmailLoginOtp(UUID id, UUID userId, String codeHash, Instant expiresAt) {
        this.id = id;
        this.userId = userId;
        this.codeHash = codeHash;
        this.createdAt = Instant.now();
        this.expiresAt = expiresAt;
        this.attempts = 0;
        this.used = false;
    }

    public void registerAttempt() {
        this.attempts += 1;
    }

    public void markUsed() {
        this.used = true;
    }
}

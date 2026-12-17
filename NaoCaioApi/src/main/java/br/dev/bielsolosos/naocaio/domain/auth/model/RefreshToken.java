package br.dev.bielsolosos.naocaio.domain.auth.model;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

/**
 * Refresh token persistido no MongoDB para renovação stateless de sessão.
 */
@Getter
@Document("refresh_tokens")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RefreshToken {

    @Id
    private UUID id;
    private UUID userId;
    private String token;
    private Instant createdAt;
    private Instant expiresAt;
    private boolean revoked;

    public RefreshToken(UUID id, UUID userId, String token, Instant expiresAt) {
        this.id = id;
        this.userId = userId;
        this.token = token;
        this.createdAt = Instant.now();
        this.expiresAt = expiresAt;
        this.revoked = false;
    }

    public void revoke() {
        this.revoked = true;
    }
}

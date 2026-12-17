package br.dev.bielsolosos.naocaio.domain.auth.model;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

/**
 * Conta de usuário autenticada via OTP por e-mail (ou acesso demo para avaliadores).
 */
@Getter
@Document("users")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserAccount {

    @Id
    private UUID id;
    private String email;
    private String displayName;
    private String role;
    private boolean active;
    private Instant createdAt;
    private Instant lastLoginAt;

    public UserAccount(UUID id, String email, String displayName, String role) {
        this.id = id;
        this.email = email;
        this.displayName = displayName;
        this.role = role;
        this.active = true;
        this.createdAt = Instant.now();
    }

    public void markLoggedIn() {
        this.lastLoginAt = Instant.now();
    }
}

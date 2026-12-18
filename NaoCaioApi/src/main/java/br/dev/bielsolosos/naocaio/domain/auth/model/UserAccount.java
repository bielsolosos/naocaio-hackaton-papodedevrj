package br.dev.bielsolosos.naocaio.domain.auth.model;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * Conta de usuário autenticada por e-mail e senha.
 */
@Getter
@Document("users")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserAccount {

    @Id
    private UUID id;
    private String email;
    private String passwordHash;
    private String displayName;
    private UserRole role;
    private boolean active;
    private Instant createdAt;
    private Instant lastLoginAt;
    private Set<String> invitedEpisodeSlugs = new HashSet<>();

    public UserAccount(UUID id, String email, String displayName, UserRole role) {
        this(id, email, null, displayName, role);
    }

    public UserAccount(UUID id, String email, String passwordHash, String displayName, UserRole role) {
        this.id = id;
        this.email = email;
        this.passwordHash = passwordHash;
        this.displayName = displayName;
        this.role = role != null ? role : UserRole.USER;
        this.active = true;
        this.createdAt = Instant.now();
    }

    public UserRole getEffectiveRole() {
        return role != null ? role : UserRole.USER;
    }

    public void changeRole(UserRole newRole) {
        this.role = newRole != null ? newRole : UserRole.USER;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public boolean hasBeenInvited(String episodeSlug) {
        return invitedEpisodeSlugs != null && invitedEpisodeSlugs.contains(episodeSlug);
    }

    public void markInvited(String episodeSlug) {
        if (invitedEpisodeSlugs == null) {
            invitedEpisodeSlugs = new HashSet<>();
        }
        invitedEpisodeSlugs.add(episodeSlug);
    }

    public void markLoggedIn() {
        this.lastLoginAt = Instant.now();
    }

    public void changePassword(String newHash) {
        this.passwordHash = newHash;
    }

    public void changeDisplayName(String newDisplayName) {
        this.displayName = newDisplayName;
    }
}

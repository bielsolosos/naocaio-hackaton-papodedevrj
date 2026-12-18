package br.dev.bielsolosos.naocaio.core.security;

import br.dev.bielsolosos.naocaio.core.security.util.SecurityUtils;
import br.dev.bielsolosos.naocaio.infrastructure.config.AuthProperties;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SecurityUtilsTest {
    @Test
    void createsSignedTokenForMatchingUserAndRejectsDifferentSubject() throws Exception {
        AuthProperties properties = new AuthProperties();
        properties.setJwtSecret("unit-test-secret-with-more-than-32-characters");
        properties.setAccessTokenExpirationMs(60_000);
        SecurityUtils security = new SecurityUtils(properties);
        String token = security.generateToken(UUID.randomUUID(), "person@example.test", "USER");

        var matchingUser = User.withUsername("PERSON@example.test").password("")
                .authorities(List.of()).build();
        var otherUser = User.withUsername("other@example.test").password("")
                .authorities(List.of()).build();

        assertThat(security.extractUsername(token)).isEqualTo("person@example.test");
        assertThat(security.validateToken(token, matchingUser)).isTrue();
        assertThat(security.validateToken(token, otherUser)).isFalse();
    }

    @Test
    void rejectsShortSigningSecretAndExpiredToken() throws InterruptedException {
        AuthProperties invalid = new AuthProperties();
        invalid.setJwtSecret("short");
        assertThatThrownBy(() -> new SecurityUtils(invalid))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("32 bytes");

        AuthProperties expiring = new AuthProperties();
        expiring.setJwtSecret("unit-test-secret-with-more-than-32-characters");
        expiring.setAccessTokenExpirationMs(1_000);
        SecurityUtils security = new SecurityUtils(expiring);
        String token = security.generateToken(UUID.randomUUID(), "person@example.test", "USER");
        Thread.sleep(1_100);
        var user = User.withUsername("person@example.test").password("").authorities(List.of()).build();
        assertThatThrownBy(() -> security.validateToken(token, user))
                .isInstanceOf(io.jsonwebtoken.ExpiredJwtException.class);
    }
}

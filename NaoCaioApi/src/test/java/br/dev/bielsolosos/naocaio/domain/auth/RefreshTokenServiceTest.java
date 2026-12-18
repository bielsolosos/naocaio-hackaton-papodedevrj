package br.dev.bielsolosos.naocaio.domain.auth;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.auth.model.RefreshToken;
import br.dev.bielsolosos.naocaio.domain.auth.repository.RefreshTokenRepository;
import br.dev.bielsolosos.naocaio.domain.auth.service.RefreshTokenService;
import br.dev.bielsolosos.naocaio.infrastructure.config.AuthProperties;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceTest {
    @Mock RefreshTokenRepository repository;
    @Mock AuthProperties properties;
    @InjectMocks RefreshTokenService service;

    @Test
    void createsUniquePersistedTokenWithConfiguredExpiration() {
        when(properties.getRefreshTokenExpirationDays()).thenReturn(7);
        UUID userId = UUID.randomUUID();

        String token = service.create(userId);

        assertThat(UUID.fromString(token)).isNotNull();
        ArgumentCaptor<RefreshToken> captor = ArgumentCaptor.forClass(RefreshToken.class);
        verify(repository).save(captor.capture());
        assertThat(captor.getValue().getUserId()).isEqualTo(userId);
        assertThat(captor.getValue().getToken()).isEqualTo(token);
        assertThat(captor.getValue().getExpiresAt()).isAfter(Instant.now().plusSeconds(6 * 24 * 60 * 60));
        assertThat(captor.getValue().isRevoked()).isFalse();
    }

    @Test
    void trimsAndRevokesValidTokenBeforeReturningItForRotation() {
        RefreshToken token = new RefreshToken(UUID.randomUUID(), UUID.randomUUID(), "stored-token", Instant.now().plusSeconds(60));
        when(repository.findByToken("stored-token")).thenReturn(Optional.of(token));

        RefreshToken returned = service.verifyAndRotate("  stored-token  ");

        assertThat(returned).isSameAs(token);
        assertThat(returned.isRevoked()).isTrue();
        verify(repository).save(token);
    }

    @Test
    void rejectsUnknownRevokedAndExpiredTokens() {
        when(repository.findByToken("missing")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.verifyAndRotate("missing"))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("inválido");

        RefreshToken revoked = new RefreshToken(UUID.randomUUID(), UUID.randomUUID(), "revoked", Instant.now().plusSeconds(60));
        revoked.revoke();
        when(repository.findByToken("revoked")).thenReturn(Optional.of(revoked));
        assertThatThrownBy(() -> service.verifyAndRotate("revoked"))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("expirada");

        RefreshToken expired = new RefreshToken(UUID.randomUUID(), UUID.randomUUID(), "expired", Instant.now().minusSeconds(1));
        when(repository.findByToken("expired")).thenReturn(Optional.of(expired));
        assertThatThrownBy(() -> service.verifyAndRotate("expired"))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("expirada");
        verify(repository, never()).save(expired);
    }

    @Test
    void revokeIsIdempotentForBlankUnknownAndExistingTokens() {
        service.revoke(null);
        service.revoke("  ");
        verifyNoInteractions(repository);

        when(repository.findByToken("unknown")).thenReturn(Optional.empty());
        service.revoke(" unknown ");
        verify(repository, never()).save(any());

        RefreshToken existing = new RefreshToken(UUID.randomUUID(), UUID.randomUUID(), "active", Instant.now().plusSeconds(60));
        when(repository.findByToken("active")).thenReturn(Optional.of(existing));
        service.revoke("active");
        assertThat(existing.isRevoked()).isTrue();
        verify(repository).save(existing);
    }

    @Test
    void revokesAllActiveSessionsForPasswordChange() {
        UUID userId = UUID.randomUUID();
        RefreshToken first = new RefreshToken(UUID.randomUUID(), userId, "first", Instant.now().plusSeconds(60));
        RefreshToken second = new RefreshToken(UUID.randomUUID(), userId, "second", Instant.now().plusSeconds(60));
        when(repository.findByUserIdAndRevokedFalse(userId)).thenReturn(List.of(first, second));

        service.revokeAllForUser(userId);

        assertThat(first.isRevoked()).isTrue();
        assertThat(second.isRevoked()).isTrue();
        verify(repository).saveAll(List.of(first, second));
    }
}

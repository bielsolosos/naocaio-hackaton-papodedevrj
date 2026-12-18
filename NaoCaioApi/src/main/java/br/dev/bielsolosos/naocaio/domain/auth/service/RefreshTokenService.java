package br.dev.bielsolosos.naocaio.domain.auth.service;

import br.dev.bielsolosos.naocaio.infrastructure.config.AuthProperties;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.auth.model.RefreshToken;
import br.dev.bielsolosos.naocaio.domain.auth.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final AuthProperties authProperties;

    public String create(UUID userId) {
        String token = UUID.randomUUID().toString();
        Instant expiresAt = Instant.now().plus(authProperties.getRefreshTokenExpirationDays(), ChronoUnit.DAYS);
        refreshTokenRepository.save(new RefreshToken(UUID.randomUUID(), userId, token, expiresAt));
        return token;
    }

    public RefreshToken verifyAndRotate(String rawToken) {
        RefreshToken current = refreshTokenRepository.findByToken(rawToken.trim())
                .orElseThrow(() -> new BusinessRuleException("Refresh token inválido."));

        if (current.isRevoked() || current.getExpiresAt().isBefore(Instant.now())) {
            throw new BusinessRuleException("Sessão expirada. Faça login novamente.");
        }

        current.revoke();
        refreshTokenRepository.save(current);
        return current;
    }

    public void revoke(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        refreshTokenRepository.findByToken(rawToken.trim()).ifPresent(token -> {
            token.revoke();
            refreshTokenRepository.save(token);
        });
    }

    public void revokeAllForUser(UUID userId) {
        List<RefreshToken> activeTokens = refreshTokenRepository.findByUserIdAndRevokedFalse(userId);
        if (activeTokens.isEmpty()) return;
        activeTokens.forEach(RefreshToken::revoke);
        refreshTokenRepository.saveAll(activeTokens);
    }
}

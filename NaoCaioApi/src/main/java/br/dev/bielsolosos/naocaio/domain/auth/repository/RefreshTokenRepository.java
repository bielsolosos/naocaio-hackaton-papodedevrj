package br.dev.bielsolosos.naocaio.domain.auth.repository;

import br.dev.bielsolosos.naocaio.domain.auth.model.RefreshToken;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;
import java.util.List;
import java.util.UUID;

public interface RefreshTokenRepository extends MongoRepository<RefreshToken, UUID> {
    Optional<RefreshToken> findByToken(String token);
    List<RefreshToken> findByUserIdAndRevokedFalse(UUID userId);
}

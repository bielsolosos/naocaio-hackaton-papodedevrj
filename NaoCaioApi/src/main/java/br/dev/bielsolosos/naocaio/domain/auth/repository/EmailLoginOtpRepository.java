package br.dev.bielsolosos.naocaio.domain.auth.repository;

import br.dev.bielsolosos.naocaio.domain.auth.model.EmailLoginOtp;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmailLoginOtpRepository extends MongoRepository<EmailLoginOtp, UUID> {
    Optional<EmailLoginOtp> findTopByUserIdAndUsedFalseOrderByCreatedAtDesc(UUID userId);

    List<EmailLoginOtp> findByUserIdAndUsedFalse(UUID userId);
}

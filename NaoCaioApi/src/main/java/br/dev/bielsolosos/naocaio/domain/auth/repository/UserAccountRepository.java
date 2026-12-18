package br.dev.bielsolosos.naocaio.domain.auth.repository;

import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserAccountRepository extends MongoRepository<UserAccount, UUID> {
    Optional<UserAccount> findByEmail(String email);

    List<UserAccount> findByActiveTrue();
}

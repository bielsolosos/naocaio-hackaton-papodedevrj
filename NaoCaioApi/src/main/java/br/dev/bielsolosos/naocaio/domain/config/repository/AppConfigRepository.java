package br.dev.bielsolosos.naocaio.domain.config.repository;

import br.dev.bielsolosos.naocaio.domain.config.model.AppConfig;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AppConfigRepository extends MongoRepository<AppConfig, String> {
}

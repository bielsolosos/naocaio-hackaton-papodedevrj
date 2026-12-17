package br.dev.bielsolosos.naocaio.domain.episode.repository;

import br.dev.bielsolosos.naocaio.domain.episode.model.Episode;
import org.springframework.data.repository.CrudRepository;

import java.util.Optional;
import java.util.UUID;

public interface EpisodeRepository extends CrudRepository<Episode, UUID> {
    Optional<Episode> findBySlug(String slug);
}

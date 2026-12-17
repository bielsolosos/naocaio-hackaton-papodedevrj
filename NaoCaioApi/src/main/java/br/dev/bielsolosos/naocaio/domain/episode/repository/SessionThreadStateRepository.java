package br.dev.bielsolosos.naocaio.domain.episode.repository;

import br.dev.bielsolosos.naocaio.domain.episode.model.SessionThreadState;
import org.springframework.data.repository.CrudRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SessionThreadStateRepository extends CrudRepository<SessionThreadState, UUID> {
    List<SessionThreadState> findBySessionIdOrderByUpdatedAtAsc(UUID sessionId);
    Optional<SessionThreadState> findBySessionIdAndThreadId(UUID sessionId, String threadId);
}

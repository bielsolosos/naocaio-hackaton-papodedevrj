package br.dev.bielsolosos.naocaio.domain.episode.repository;

import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;
import java.util.UUID;
import java.util.List;

/**
 * Acesso aos grafos versionados. Uma publicação nova ganha outro documento/UUID;
 * partidas antigas continuam olhando a versão que receberam ao nascer.
 *
 * <p>O índice único {@code (slug, revision)} é criado no catálogo. Uma versão
 * publicada não deve ser sobrescrita: trocar o gabarito no meio do jogo é feio.</p>
 */
public interface EpisodeTemplateRepository extends MongoRepository<EpisodeTemplate, UUID> {
    /** Metadados de catálogo: sem carregar o grafo inteiro nem mostrar respostas. */
    interface SummaryView {
        UUID getId();
        String getSlug();
        String getTitle();
        String getSubtitle();
        boolean isOfficial();
        String getAuthorDisplayName();
        EpisodeTemplate.Visibility getVisibility();
    }

    /** Usada pelo seed para não reinserir a revisão inicial a cada restart. */
    Optional<EpisodeTemplate> findBySlugAndRevision(String slug, int revision);

    /** Nova partida usa apenas a revisão publicada mais recente. */
    Optional<EpisodeTemplate> findFirstBySlugAndStatusOrderByRevisionDesc(String slug, EpisodeTemplate.Status status);

    /** Listagem leve, já ordenada para selecionar a primeira revisão de cada slug. */
    List<SummaryView> findByStatusOrderBySlugAscRevisionDesc(EpisodeTemplate.Status status);

    Optional<EpisodeTemplate> findFirstBySlugOrderByRevisionDesc(String slug);

    List<EpisodeTemplate> findBySlugAndIdNot(String slug, UUID id);

    List<EpisodeTemplate> findByAuthorUserIdOrderByRevisionDesc(UUID authorUserId);
}

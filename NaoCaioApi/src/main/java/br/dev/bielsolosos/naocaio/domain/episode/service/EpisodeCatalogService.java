package br.dev.bielsolosos.naocaio.domain.episode.service;

import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Consulta templates versionados. A criação do seed acontece na infra, não
 * escondida atrás de uma consulta ao catálogo.
 */
@Service
@RequiredArgsConstructor
public class EpisodeCatalogService {
    private final EpisodeTemplateRepository repository;

    /** Busca a última revisão publicada para uma partida nova; rascunhos ficam de fora. */
    public EpisodeTemplate getEpisodeTemplate(String slug) {
        return repository.findFirstBySlugAndStatusOrderByRevisionDesc(slug, EpisodeTemplate.Status.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Episódio não encontrado: " + slug));
    }

    /** Busca o template exato de uma sessão, mesmo depois de novas publicações. */
    public EpisodeTemplate getEpisodeTemplate(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Episódio não encontrado: " + id));
    }

    /** Metadados das revisões publicadas e públicas (exclui UNLISTED e PRIVATE do catálogo). */
    public Iterable<EpisodeTemplateRepository.SummaryView> getPublishedEpisodes() {
        return repository.findByStatusOrderBySlugAscRevisionDesc(EpisodeTemplate.Status.PUBLISHED).stream()
                .filter(v -> v.getVisibility() == null || v.getVisibility() == EpisodeTemplate.Visibility.PUBLIC)
                .toList();
    }
}

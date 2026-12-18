package br.dev.bielsolosos.naocaio.domain.episode;

import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.service.EpisodeCatalogService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EpisodeCatalogServiceTest {
    @Mock EpisodeTemplateRepository repository;
    @InjectMocks EpisodeCatalogService service;

    @Test
    void findsOnlyPublishedEpisodeBySlugAndExactVersionById() {
        EpisodeTemplate published = template("fraude-pix", 2, EpisodeTemplate.Status.PUBLISHED);
        when(repository.findFirstBySlugAndStatusOrderByRevisionDesc("fraude-pix", EpisodeTemplate.Status.PUBLISHED))
                .thenReturn(Optional.of(published));
        when(repository.findById(published.getId())).thenReturn(Optional.of(published));

        assertThat(service.getEpisodeTemplate("fraude-pix")).isSameAs(published);
        assertThat(service.getEpisodeTemplate(published.getId())).isSameAs(published);
        verify(repository).findFirstBySlugAndStatusOrderByRevisionDesc("fraude-pix", EpisodeTemplate.Status.PUBLISHED);
    }

    @Test
    void missingSlugOrIdProducesDomainNotFound() {
        UUID missingId = UUID.randomUUID();
        when(repository.findFirstBySlugAndStatusOrderByRevisionDesc("missing", EpisodeTemplate.Status.PUBLISHED))
                .thenReturn(Optional.empty());
        when(repository.findById(missingId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getEpisodeTemplate("missing"))
                .isInstanceOf(ResourceNotFoundException.class).hasMessageContaining("missing");
        assertThatThrownBy(() -> service.getEpisodeTemplate(missingId))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void publicCatalogOmitsPrivateAndUnlistedAndKeepsLegacyPublicRecords() {
        EpisodeTemplateRepository.SummaryView publicItem = summary("public-case", EpisodeTemplate.Visibility.PUBLIC);
        EpisodeTemplateRepository.SummaryView unlisted = summary("link-only-case", EpisodeTemplate.Visibility.UNLISTED);
        EpisodeTemplateRepository.SummaryView privateItem = summary("private-case", EpisodeTemplate.Visibility.PRIVATE);
        EpisodeTemplateRepository.SummaryView legacyPublic = summary("legacy-public", null);
        when(repository.findByStatusOrderBySlugAscRevisionDesc(EpisodeTemplate.Status.PUBLISHED))
                .thenReturn(List.of(publicItem, unlisted, privateItem, legacyPublic));

        var result = service.getPublishedEpisodes();

        assertThat(result).containsExactly(publicItem, legacyPublic);
    }

    private EpisodeTemplate template(String slug, int revision, EpisodeTemplate.Status status) {
        return new EpisodeTemplate(UUID.randomUUID(), slug, revision, status, slug, "subtitle", false, null);
    }

    private EpisodeTemplateRepository.SummaryView summary(String slug, EpisodeTemplate.Visibility visibility) {
        EpisodeTemplateRepository.SummaryView item = mock(EpisodeTemplateRepository.SummaryView.class);
        if (visibility != null) when(item.getVisibility()).thenReturn(visibility);
        return item;
    }
}

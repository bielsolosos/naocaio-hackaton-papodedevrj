package br.dev.bielsolosos.naocaio.domain.episode.builder;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeGraphValidator.ValidationReport;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate.Status;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate.Visibility;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tools.jackson.databind.ObjectMapper;

import java.io.InputStream;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EpisodeBuilderServiceTest {
    @Mock EpisodeTemplateRepository templates;
    @Mock GameSessionRepository sessions;
    @Mock EpisodeGraphValidator validator;
    @Mock ApplicationEventPublisher eventPublisher;
    @InjectMocks EpisodeBuilderService service;

    private UUID userId;
    private EpisodeDefinition validDefinition;

    @BeforeEach
    void setUp() throws Exception {
        userId = UUID.randomUUID();
        try (InputStream input = getClass().getResourceAsStream("/seed/episode-sexta-feira-no-zap.json")) {
            validDefinition = new ObjectMapper().readValue(input, EpisodeDefinition.class);
        }
        lenient().when(validator.validate(any())).thenReturn(new ValidationReport(true, List.of()));
    }

    @Test
    void newDraftDefaultsPrivateAndNormalizesItsSlug() {
        EpisodeDefinition input = withSlug(validDefinition, "  teste-pix  ");
        when(templates.findFirstBySlugOrderByRevisionDesc("teste-pix")).thenReturn(Optional.empty());

        var summary = service.saveDraft(userId, "Pessoa", input, null);

        ArgumentCaptor<EpisodeTemplate> saved = ArgumentCaptor.forClass(EpisodeTemplate.class);
        verify(templates).save(saved.capture());
        assertThat(saved.getValue().getSlug()).isEqualTo("teste-pix");
        assertThat(saved.getValue().getEffectiveVisibility()).isEqualTo(Visibility.PRIVATE);
        assertThat(saved.getValue().getAuthorUserId()).isEqualTo(userId);
        assertThat(summary.status()).isEqualTo("DRAFT");
        assertThat(summary.visibility()).isEqualTo("PRIVATE");
        assertThat(summary.official()).isFalse();
    }

    @Test
    void rejectsSlugOwnedByDifferentAuthorOrOfficialEpisode() {
        EpisodeTemplate someoneElses = template("teste-pix", 1, Status.PUBLISHED, Visibility.PUBLIC,
                UUID.randomUUID(), false);
        when(templates.findFirstBySlugOrderByRevisionDesc("teste-pix")).thenReturn(Optional.of(someoneElses));
        assertThatThrownBy(() -> service.saveDraft(userId, "Pessoa", withSlug(validDefinition, "teste-pix"), Visibility.PUBLIC))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("slug já está em uso");

        EpisodeTemplate official = template("teste-pix", 1, Status.PUBLISHED, Visibility.PUBLIC, userId, true);
        when(templates.findFirstBySlugOrderByRevisionDesc("teste-pix")).thenReturn(Optional.of(official));
        assertThatThrownBy(() -> service.saveDraft(userId, "Pessoa", withSlug(validDefinition, "teste-pix"), Visibility.PUBLIC))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void editingRequiresOwnershipAndDraftStatus() {
        UUID id = UUID.randomUUID();
        EpisodeTemplate draft = template("meu-caso", 1, Status.DRAFT, Visibility.PRIVATE, userId, false, id);
        when(templates.findById(id)).thenReturn(Optional.of(draft));

        var updated = service.updateDraft(userId, id, withSlug(validDefinition, "outro-slug"), Visibility.UNLISTED);
        assertThat(updated.slug()).isEqualTo("meu-caso");
        assertThat(updated.visibility()).isEqualTo("UNLISTED");
        verify(templates).save(argThat(saved -> saved.getId().equals(id)
                && saved.getSlug().equals("meu-caso")
                && saved.getEffectiveVisibility() == Visibility.UNLISTED));

        assertThatThrownBy(() -> service.getMyTemplate(UUID.randomUUID(), id))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("não tem permissão");

        EpisodeTemplate published = template("meu-caso", 1, Status.PUBLISHED, Visibility.PUBLIC, userId, false, id);
        when(templates.findById(id)).thenReturn(Optional.of(published));
        assertThatThrownBy(() -> service.updateDraft(userId, id, validDefinition, Visibility.PUBLIC))
                .isInstanceOf(BusinessRuleException.class).hasMessageContaining("imutáveis");
    }

    @Test
    void missingAndInvalidDraftsAreRejectedBeforePersistence() {
        UUID missing = UUID.randomUUID();
        when(templates.findById(missing)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.getMyTemplate(userId, missing))
                .isInstanceOf(ResourceNotFoundException.class);

        when(validator.validate(any())).thenReturn(new ValidationReport(false, List.of(
                new EpisodeGraphValidator.ValidationIssue(EpisodeGraphValidator.Severity.ERROR, "slug", "Slug inválido."))));
        assertThatThrownBy(() -> service.saveDraft(userId, "Pessoa", validDefinition, Visibility.PRIVATE))
                .isInstanceOf(BusinessRuleException.class).hasMessage("Slug inválido.");
        verify(templates, never()).save(any());
    }

    @Test
    void newRevisionInheritsVisibilityAndPublishPrunesOnlyUnusedVersions() {
        UUID publishedId = UUID.randomUUID();
        EpisodeTemplate source = template("meu-caso", 3, Status.PUBLISHED, Visibility.UNLISTED, userId, false, publishedId);
        when(templates.findById(publishedId)).thenReturn(Optional.of(source));
        when(templates.findFirstBySlugOrderByRevisionDesc("meu-caso")).thenReturn(Optional.of(source));

        var revision = service.createNewRevision(userId, "Pessoa", publishedId, null, null);
        assertThat(revision.revision()).isEqualTo(4);
        assertThat(revision.visibility()).isEqualTo("UNLISTED");
        verify(templates).save(argThat(saved -> saved.getStatus() == Status.DRAFT
                && saved.getEffectiveVisibility() == Visibility.UNLISTED));

        UUID draftId = UUID.randomUUID();
        EpisodeTemplate draft = template("meu-caso", 4, Status.DRAFT, Visibility.PUBLIC, userId, false, draftId);
        EpisodeTemplate unused = template("meu-caso", 2, Status.PUBLISHED, Visibility.PUBLIC, userId, false, UUID.randomUUID());
        EpisodeTemplate referenced = template("meu-caso", 3, Status.PUBLISHED, Visibility.PUBLIC, userId, false, UUID.randomUUID());
        when(templates.findById(draftId)).thenReturn(Optional.of(draft));
        when(templates.findBySlugAndIdNot("meu-caso", draftId)).thenReturn(List.of(unused, referenced));
        when(sessions.existsByEpisodeId(unused.getId())).thenReturn(false);
        when(sessions.existsByEpisodeId(referenced.getId())).thenReturn(true);

        var published = service.publish(userId, draftId);

        assertThat(published.status()).isEqualTo("PUBLISHED");
        verify(templates).deleteById(unused.getId());
        verify(templates, never()).deleteById(referenced.getId());
    }

    private EpisodeDefinition withSlug(EpisodeDefinition source, String slug) {
        return new EpisodeDefinition(source.id(), slug, source.title(), source.subtitle(), source.threads(),
                source.initialSms(), source.live2faSms(), source.bankTransactions(), source.pixDirectory());
    }

    private EpisodeTemplate template(String slug, int revision, Status status, Visibility visibility,
                                     UUID authorId, boolean official) {
        return template(slug, revision, status, visibility, authorId, official, UUID.randomUUID());
    }

    private EpisodeTemplate template(String slug, int revision, Status status, Visibility visibility,
                                     UUID authorId, boolean official, UUID id) {
        return new EpisodeTemplate(id, slug, revision, status, visibility, slug, "subtitle", official,
                authorId, "Pessoa", validDefinition);
    }
}

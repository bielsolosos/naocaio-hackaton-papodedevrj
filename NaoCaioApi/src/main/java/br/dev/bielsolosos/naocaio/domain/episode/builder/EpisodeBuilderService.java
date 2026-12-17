package br.dev.bielsolosos.naocaio.domain.episode.builder;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserAccount;
import br.dev.bielsolosos.naocaio.domain.auth.repository.UserAccountRepository;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeGraphValidator.ValidationReport;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate.Status;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate.Visibility;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Gerencia criação, edição de rascunho, nova revisão, visibilidade, validação estrutural
 * e publicação de episódios criados pelo próprio usuário no Episode Builder.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EpisodeBuilderService {

    private final EpisodeTemplateRepository templateRepository;
    private final GameSessionRepository sessionRepository;
    private final UserAccountRepository userRepository;
    private final EpisodeGraphValidator validator;

    public ValidationReport validate(EpisodeDefinition definition) {
        return validator.validate(definition);
    }

    public List<BuilderTemplateSummary> listMyTemplates(String email) {
        UserAccount author = requireUser(email);
        List<EpisodeTemplate> all = templateRepository.findByAuthorUserIdOrderByRevisionDesc(author.getId());
        Map<String, EpisodeTemplate> latestBySlug = new LinkedHashMap<>();
        for (EpisodeTemplate template : all) {
            latestBySlug.merge(template.getSlug(), template,
                    (existing, candidate) -> candidate.getRevision() > existing.getRevision() ? candidate : existing);
        }
        return latestBySlug.values().stream()
                .map(this::toSummary)
                .toList();
    }

    public EpisodeTemplate getMyTemplate(String email, UUID id) {
        UserAccount author = requireUser(email);
        EpisodeTemplate template = templateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Episódio não encontrado."));
        if (!author.getId().equals(template.getAuthorUserId())) {
            throw new BusinessRuleException("Você não tem permissão para acessar ou editar este episódio.");
        }
        return template;
    }

    public BuilderTemplateSummary saveDraft(String email, EpisodeDefinition definition, Visibility visibility) {
        UserAccount author = requireUser(email);
        ValidationReport report = validator.validate(definition);
        ensureValid(report);

        String slug = definition.slug().trim().toLowerCase();
        EpisodeTemplate latest = templateRepository.findFirstBySlugOrderByRevisionDesc(slug).orElse(null);
        if (latest != null && (latest.isOfficial() || !author.getId().equals(latest.getAuthorUserId()))) {
            throw new BusinessRuleException("Este slug já está em uso por outro episódio. Escolha outro slug.");
        }
        if (latest != null && latest.getStatus() == Status.DRAFT) {
            return updateDraft(email, latest.getId(), definition, visibility);
        }

        int nextRevision = latest != null ? latest.getRevision() + 1 : 1;
        UUID newId = UUID.randomUUID();
        EpisodeDefinition normalized = normalizeDefinition(newId, slug, definition);

        EpisodeTemplate draft = new EpisodeTemplate(
                newId,
                slug,
                nextRevision,
                Status.DRAFT,
                visibility != null ? visibility : Visibility.PUBLIC,
                normalized.title(),
                normalized.subtitle(),
                false,
                author.getId(),
                author.getDisplayName(),
                normalized
        );
        templateRepository.save(draft);
        log.info("[BUILDER_DRAFT_SAVED] slug={} revision={} visibility={} userId={}",
                slug, nextRevision, draft.getEffectiveVisibility(), author.getId());
        return toSummary(draft);
    }

    public BuilderTemplateSummary updateDraft(
            String email, UUID templateId, EpisodeDefinition definition, Visibility visibility) {
        EpisodeTemplate existing = getMyTemplate(email, templateId);
        if (existing.getStatus() != Status.DRAFT) {
            throw new BusinessRuleException("Versões publicadas são imutáveis. Crie uma nova revisão para editar.");
        }
        ValidationReport report = validator.validate(definition);
        ensureValid(report);

        EpisodeDefinition normalized = normalizeDefinition(existing.getId(), existing.getSlug(), definition);
        EpisodeTemplate updated = existing.withDraftDefinition(normalized, visibility);
        templateRepository.save(updated);
        log.info("[BUILDER_DRAFT_UPDATED] id={} slug={} revision={} visibility={}",
                updated.getId(), updated.getSlug(), updated.getRevision(), updated.getEffectiveVisibility());
        return toSummary(updated);
    }

    public BuilderTemplateSummary createNewRevision(
            String email, UUID sourceTemplateId, EpisodeDefinition definition, Visibility visibility) {
        EpisodeTemplate source = getMyTemplate(email, sourceTemplateId);
        UserAccount author = requireUser(email);

        EpisodeTemplate latest = templateRepository.findFirstBySlugOrderByRevisionDesc(source.getSlug())
                .orElse(source);
        if (latest.getStatus() == Status.DRAFT) {
            return updateDraft(email, latest.getId(),
                    definition != null ? definition : latest.getDefinition(),
                    visibility != null ? visibility : latest.getEffectiveVisibility());
        }

        EpisodeDefinition baseDef = definition != null ? definition : source.getDefinition();
        ValidationReport report = validator.validate(baseDef);
        ensureValid(report);

        int nextRevision = latest.getRevision() + 1;
        UUID newId = UUID.randomUUID();
        EpisodeDefinition normalized = normalizeDefinition(newId, source.getSlug(), baseDef);

        EpisodeTemplate nextDraft = new EpisodeTemplate(
                newId,
                source.getSlug(),
                nextRevision,
                Status.DRAFT,
                visibility != null ? visibility : source.getEffectiveVisibility(),
                normalized.title(),
                normalized.subtitle(),
                source.isOfficial(),
                author.getId(),
                author.getDisplayName(),
                normalized
        );
        templateRepository.save(nextDraft);
        log.info("[BUILDER_NEW_REVISION] slug={} revision={} userId={}",
                source.getSlug(), nextRevision, author.getId());
        return toSummary(nextDraft);
    }

    public BuilderTemplateSummary publish(String email, UUID templateId) {
        EpisodeTemplate draft = getMyTemplate(email, templateId);
        if (draft.getStatus() == Status.PUBLISHED) {
            return toSummary(draft);
        }

        ValidationReport report = validator.validate(draft.getDefinition());
        if (!report.valid()) {
            throw new BusinessRuleException("Corrija os erros do grafo antes de publicar.");
        }

        EpisodeTemplate published = draft.markPublished();
        templateRepository.save(published);

        // Remove revisões anteriores do mesmo slug que não tenham mais sessões vinculadas
        List<EpisodeTemplate> previousRevisions = templateRepository.findBySlugAndIdNot(
                published.getSlug(), published.getId());
        for (EpisodeTemplate old : previousRevisions) {
            if (!sessionRepository.existsByEpisodeId(old.getId())) {
                templateRepository.deleteById(old.getId());
                log.info("[BUILDER_PRUNED_OLD_REVISION] slug={} revision={}", old.getSlug(), old.getRevision());
            }
        }

        log.info("[BUILDER_PUBLISHED] slug={} revision={} visibility={} userId={}",
                published.getSlug(), published.getRevision(),
                published.getEffectiveVisibility(), published.getAuthorUserId());
        return toSummary(published);
    }

    private void ensureValid(ValidationReport report) {
        if (!report.valid()) {
            String firstError = report.issues().stream()
                    .filter(i -> i.severity() == EpisodeGraphValidator.Severity.ERROR)
                    .map(EpisodeGraphValidator.ValidationIssue::message)
                    .findFirst()
                    .orElse("Grafo inválido.");
            throw new BusinessRuleException(firstError);
        }
    }

    private EpisodeDefinition normalizeDefinition(UUID id, String slug, EpisodeDefinition definition) {
        return new EpisodeDefinition(
                id,
                slug,
                definition.title().trim(),
                definition.subtitle().trim(),
                definition.threads(),
                definition.initialSms() != null ? definition.initialSms() : List.of(),
                definition.live2faSms(),
                definition.bankTransactions() != null ? definition.bankTransactions() : List.of(),
                definition.pixDirectory() != null ? definition.pixDirectory() : List.of()
        );
    }

    private UserAccount requireUser(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
    }

    private BuilderTemplateSummary toSummary(EpisodeTemplate t) {
        return new BuilderTemplateSummary(
                t.getId(),
                t.getSlug(),
                t.getRevision(),
                t.getStatus().name(),
                t.getEffectiveVisibility().name(),
                t.getTitle(),
                t.getSubtitle(),
                t.isOfficial()
        );
    }

    public record BuilderTemplateSummary(
            UUID id,
            String slug,
            int revision,
            String status,
            String visibility,
            String title,
            String subtitle,
            boolean official
    ) {}
}

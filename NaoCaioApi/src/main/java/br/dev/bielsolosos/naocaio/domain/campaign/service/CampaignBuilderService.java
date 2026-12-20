package br.dev.bielsolosos.naocaio.domain.campaign.service;

import br.dev.bielsolosos.naocaio.api.model.campaign.BuilderCampaignResponse;
import br.dev.bielsolosos.naocaio.api.model.campaign.CampaignWriteRequest;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.campaign.model.Campaign;
import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignVisibility;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignRepository;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * Publicação direta de campanhas pelo dono da campanha. Uma campanha de usuário
 * aceita episódios oficiais ou de sua própria autoria; uma campanha oficial,
 * criada por MASTER, aceita apenas episódios oficiais. Campanhas publicadas
 * permanecem imutáveis.
 */
@Service
@RequiredArgsConstructor
public class CampaignBuilderService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private final CampaignRepository repository;
    private final EpisodeTemplateRepository episodes;
    private final CampaignService campaignService;

    public List<BuilderCampaignResponse> listMine(UUID userId) {
        return repository.findByAuthorUserIdOrderByTitleAsc(userId).stream()
                .map(this::toOwnerResponse).toList();
    }

    public BuilderCampaignResponse getMine(UUID userId, String slug) {
        return toOwnerResponse(owned(userId, slug));
    }

    public BuilderCampaignResponse createDraft(UUID userId, boolean master, CampaignWriteRequest request) {
        boolean campaignOfficial = master && request != null && request.effectiveOfficial();
        String slug = validate(request, userId, campaignOfficial);
        if (slug.equals("codigos-em-familia") || repository.existsById(slug)) {
            throw new BusinessRuleException("Este slug já está em uso. Escolha outro slug.");
        }
        Campaign draft = new Campaign(slug, request.title().trim(), request.description().trim(),
                request.audience().trim(), request.organizerName().trim(), true, request.estimatedMinutes(),
                normalizedEpisodes(request.episodeSlugs()), sources(request), trimmed(request.learningGoals()),
                false, campaignOfficial, userId, request.effectiveVisibility(), null);
        try {
            return toOwnerResponse(repository.insert(draft));
        } catch (DuplicateKeyException ex) {
            throw new BusinessRuleException("Este slug já está em uso. Escolha outro slug.");
        }
    }

    public BuilderCampaignResponse updateDraft(UUID userId, boolean master, String slug, CampaignWriteRequest request) {
        Campaign current = owned(userId, slug);
        if (current.isPublished()) {
            throw new BusinessRuleException("Campanhas publicadas são imutáveis.");
        }
        boolean campaignOfficial = master && request != null && request.effectiveOfficial();
        String requestedSlug = validate(request, current.getAuthorUserId(), campaignOfficial);
        if (!current.getSlug().equals(requestedSlug)) {
            throw new BusinessRuleException("O slug da campanha não pode ser alterado.");
        }
        Campaign updated = current.withContent(request.title().trim(), request.description().trim(),
                request.audience().trim(), request.organizerName().trim(), request.estimatedMinutes(),
                normalizedEpisodes(request.episodeSlugs()), sources(request), trimmed(request.learningGoals()),
                request.effectiveVisibility(), campaignOfficial);
        return toOwnerResponse(repository.save(updated));
    }

    public BuilderCampaignResponse publishDemo(UUID userId, String slug) {
        Campaign current = owned(userId, slug);
        if (current.isPublished()) {
            throw new BusinessRuleException("Campanha já publicada.");
        }
        // Recheck at publication time: episode visibility and official status may have changed.
        validateEpisodes(current.getEpisodeSlugs(), current.getAuthorUserId(), current.isOfficial());
        byte[] random = new byte[32];
        if (current.getVisibility() == CampaignVisibility.UNLISTED) RANDOM.nextBytes(random);
        String token = current.getVisibility() == CampaignVisibility.UNLISTED
                ? Base64.getUrlEncoder().withoutPadding().encodeToString(random) : null;
        return toOwnerResponse(repository.save(current.publishDemo(token)));
    }

    private BuilderCampaignResponse toOwnerResponse(Campaign campaign) {
        return BuilderCampaignResponse.from(campaignService.toSummary(campaign), campaign.getInviteToken());
    }

    private Campaign owned(UUID userId, String slug) {
        Campaign campaign = repository.findById(normalizeSlug(slug))
                .orElseThrow(() -> new ResourceNotFoundException("Campanha não encontrada"));
        if (!userId.equals(campaign.getAuthorUserId())) {
            throw new ResourceNotFoundException("Campanha não encontrada");
        }
        return campaign;
    }

    private String validate(CampaignWriteRequest request, UUID ownerUserId, boolean campaignOfficial) {
        if (request == null) throw new BusinessRuleException("Informe a campanha.");
        String slug = normalizeSlug(request.slug());
        required(request.title(), "título");
        required(request.description(), "descrição");
        required(request.audience(), "público");
        required(request.organizerName(), "organizador");
        if (!request.organizerFictional()) {
            throw new BusinessRuleException("O organizador deve ser fictício nesta demonstração.");
        }
        if (request.estimatedMinutes() <= 0) {
            throw new BusinessRuleException("A duração estimada deve ser positiva.");
        }
        if (request.episodeSlugs() == null || request.episodeSlugs().isEmpty()) {
            throw new BusinessRuleException("Informe ao menos um episódio.");
        }
        for (String episodeSlug : request.episodeSlugs()) normalizeSlug(episodeSlug);
        validateEpisodes(normalizedEpisodes(request.episodeSlugs()), ownerUserId, campaignOfficial);
        if (request.sources() == null || request.sources().isEmpty()) {
            throw new BusinessRuleException("Informe ao menos uma fonte.");
        }
        for (CampaignWriteRequest.Source source : request.sources()) {
            if (source == null) throw new BusinessRuleException("Fonte inválida.");
            required(source.title(), "título da fonte");
            required(source.organization(), "organização da fonte");
            required(source.url(), "URL da fonte");
            validateSourceUrl(source.url());
        }
        if (request.learningGoals() == null || request.learningGoals().isEmpty()) {
            throw new BusinessRuleException("Informe ao menos um objetivo de aprendizagem.");
        }
        request.learningGoals().forEach(goal -> required(goal, "objetivo de aprendizagem"));
        return slug;
    }

    private void validateEpisodes(List<String> slugs, UUID ownerUserId, boolean campaignOfficial) {
        for (String slug : slugs) {
            EpisodeTemplate latest = episodes.findFirstBySlugAndStatusOrderByRevisionDesc(slug,
                    EpisodeTemplate.Status.PUBLISHED).orElse(null);
            boolean visible = latest != null
                    && latest.getEffectiveVisibility() != EpisodeTemplate.Visibility.PRIVATE;
            if (!visible) {
                throw new BusinessRuleException("O episódio " + slug + " precisa estar publicado e visível (público ou por link).");
            }
            if (campaignOfficial) {
                if (!latest.isOfficial()) {
                    throw new BusinessRuleException("A campanha oficial só aceita episódios oficiais; " + slug + " não é oficial.");
                }
            } else if (!latest.isOfficial() && (ownerUserId == null || !ownerUserId.equals(latest.getAuthorUserId()))) {
                throw new BusinessRuleException("O episódio " + slug + " precisa ser oficial ou de sua autoria.");
            }
        }
    }

    private String normalizeSlug(String slug) {
        if (slug == null || !slug.trim().toLowerCase(Locale.ROOT).matches("[a-z0-9]+(?:-[a-z0-9]+)*")) {
            throw new BusinessRuleException("Slug inválido.");
        }
        return slug.trim().toLowerCase(Locale.ROOT);
    }

    private void required(String value, String field) {
        if (value == null || value.isBlank()) throw new BusinessRuleException("Informe " + field + ".");
    }

    private void validateSourceUrl(String rawUrl) {
        try {
            URI url = URI.create(rawUrl.trim());
            if ("https".equalsIgnoreCase(url.getScheme()) && url.getHost() != null) return;
        } catch (IllegalArgumentException ignored) {
            // Report a consistent validation error below.
        }
        throw new BusinessRuleException("A fonte deve ter um endereço HTTPS válido.");
    }

    private List<String> normalizedEpisodes(List<String> slugs) {
        return slugs.stream().map(this::normalizeSlug).toList();
    }

    private List<String> trimmed(List<String> values) {
        return values.stream().map(String::trim).toList();
    }

    private List<Campaign.Source> sources(CampaignWriteRequest request) {
        return request.sources().stream().map(s -> new Campaign.Source(
                s.title().trim(), s.organization().trim(), s.url().trim())).toList();
    }
}

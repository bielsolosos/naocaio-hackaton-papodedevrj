package br.dev.bielsolosos.naocaio.api.controller;

import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final EpisodeTemplateRepository templates;

    @GetMapping("/overview")
    public Map<String, Long> overview() {
        return Map.of("episodes", templates.count(), "communityEpisodes",
                templates.findAll().stream().filter(t -> !t.isOfficial()).count());
    }

    @PostMapping("/episodes/{id}/promote")
    public EpisodeTemplate promote(@PathVariable UUID id) {
        EpisodeTemplate template = templates.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Episódio não encontrado."));
        if (template.getStatus() != EpisodeTemplate.Status.PUBLISHED
                || template.getEffectiveVisibility() != EpisodeTemplate.Visibility.PUBLIC
                || template.isOfficial()) {
            throw new BusinessRuleException("Somente episódios públicos publicados da comunidade podem ser promovidos.");
        }
        template.markOfficial();
        return templates.save(template);
    }
}

package br.dev.bielsolosos.naocaio.api.controller;

import br.dev.bielsolosos.naocaio.core.security.annotation.RequireRoles;
import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeBuilderService;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeBuilderService.BuilderTemplateSummary;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeGraphValidator.ValidationReport;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate.Visibility;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/builder/episodes")
@RequireRoles({UserRole.CREATOR, UserRole.MASTER})
@RequiredArgsConstructor
public class EpisodeBuilderController {

    private final EpisodeBuilderService builderService;

    @PostMapping("/validate")
    public ValidationReport validate(@RequestBody EpisodeDefinition definition) {
        return builderService.validate(definition);
    }

    @GetMapping
    public List<BuilderTemplateSummary> listMine(@AuthenticationPrincipal AuthenticatedUser user) {
        return builderService.listMyTemplates(user.getId());
    }

    @GetMapping("/{id}")
    public EpisodeTemplate getMine(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
        return builderService.getMyTemplate(user.getId(), id);
    }

    @PostMapping("/draft")
    public BuilderTemplateSummary saveDraft(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false, defaultValue = "PRIVATE") Visibility visibility,
            @RequestBody EpisodeDefinition definition
    ) {
        return builderService.saveDraft(user.getId(), user.getDisplayName(), definition, visibility);
    }

    @PutMapping("/{id}")
    public BuilderTemplateSummary updateDraft(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id,
            @RequestParam(required = false) Visibility visibility,
            @RequestBody EpisodeDefinition definition
    ) {
        return builderService.updateDraft(user.getId(), id, definition, visibility);
    }

    @PostMapping("/{id}/new-revision")
    public BuilderTemplateSummary createNewRevision(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id,
            @RequestParam(required = false) Visibility visibility,
            @RequestBody(required = false) EpisodeDefinition definition
    ) {
        return builderService.createNewRevision(user.getId(), user.getDisplayName(), id, definition, visibility);
    }

    @PostMapping("/{id}/publish")
    public BuilderTemplateSummary publish(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID id
    ) {
        return builderService.publish(user.getId(), id);
    }
}

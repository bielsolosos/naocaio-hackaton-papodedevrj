package br.dev.bielsolosos.naocaio.api.controller;

import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeBuilderService;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeBuilderService.BuilderTemplateSummary;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeGraphValidator.ValidationReport;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate.Visibility;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/builder/episodes")
@RequiredArgsConstructor
public class EpisodeBuilderController {

    private final EpisodeBuilderService builderService;

    @PostMapping("/validate")
    public ValidationReport validate(@RequestBody EpisodeDefinition definition) {
        return builderService.validate(definition);
    }

    @GetMapping
    public List<BuilderTemplateSummary> listMine(@AuthenticationPrincipal UserDetails userDetails) {
        return builderService.listMyTemplates(userDetails.getUsername());
    }

    @GetMapping("/{id}")
    public EpisodeTemplate getMine(@AuthenticationPrincipal UserDetails userDetails, @PathVariable UUID id) {
        return builderService.getMyTemplate(userDetails.getUsername(), id);
    }

    @PostMapping("/draft")
    public BuilderTemplateSummary saveDraft(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false, defaultValue = "PUBLIC") Visibility visibility,
            @RequestBody EpisodeDefinition definition
    ) {
        return builderService.saveDraft(userDetails.getUsername(), definition, visibility);
    }

    @PutMapping("/{id}")
    public BuilderTemplateSummary updateDraft(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID id,
            @RequestParam(required = false) Visibility visibility,
            @RequestBody EpisodeDefinition definition
    ) {
        return builderService.updateDraft(userDetails.getUsername(), id, definition, visibility);
    }

    @PostMapping("/{id}/new-revision")
    public BuilderTemplateSummary createNewRevision(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID id,
            @RequestParam(required = false) Visibility visibility,
            @RequestBody(required = false) EpisodeDefinition definition
    ) {
        return builderService.createNewRevision(userDetails.getUsername(), id, definition, visibility);
    }

    @PostMapping("/{id}/publish")
    public BuilderTemplateSummary publish(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID id
    ) {
        return builderService.publish(userDetails.getUsername(), id);
    }
}

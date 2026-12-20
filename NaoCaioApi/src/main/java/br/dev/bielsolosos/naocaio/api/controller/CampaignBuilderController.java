package br.dev.bielsolosos.naocaio.api.controller;

import br.dev.bielsolosos.naocaio.api.model.campaign.BuilderCampaignResponse;
import br.dev.bielsolosos.naocaio.api.model.campaign.CampaignWriteRequest;
import br.dev.bielsolosos.naocaio.core.security.annotation.RequireRoles;
import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.campaign.service.CampaignBuilderService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/builder/campaigns")
@RequireRoles({UserRole.CREATOR, UserRole.MASTER})
@RequiredArgsConstructor
public class CampaignBuilderController {
    private final CampaignBuilderService service;

    @GetMapping
    public List<BuilderCampaignResponse> listMine(@AuthenticationPrincipal AuthenticatedUser user) {
        return service.listMine(user.getId());
    }

    @GetMapping("/{slug}")
    public BuilderCampaignResponse getMine(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable String slug) {
        return service.getMine(user.getId(), slug);
    }

    @PostMapping("/draft")
    public BuilderCampaignResponse createDraft(@AuthenticationPrincipal AuthenticatedUser user,
                                       @RequestBody CampaignWriteRequest request) {
        return service.createDraft(user.getId(), user.getRole() == UserRole.MASTER, request);
    }

    @PutMapping("/{slug}")
    public BuilderCampaignResponse updateDraft(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable String slug,
                                       @RequestBody CampaignWriteRequest request) {
        return service.updateDraft(user.getId(), user.getRole() == UserRole.MASTER, slug, request);
    }

    @PostMapping("/{slug}/publish-demo")
    public BuilderCampaignResponse publishDemo(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable String slug) {
        return service.publishDemo(user.getId(), slug);
    }
}

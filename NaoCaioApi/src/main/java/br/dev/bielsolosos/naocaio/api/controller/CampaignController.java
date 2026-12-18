package br.dev.bielsolosos.naocaio.api.controller;

import br.dev.bielsolosos.naocaio.api.model.campaign.CampaignSummary;
import br.dev.bielsolosos.naocaio.core.security.annotation.RequireRoles;
import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import br.dev.bielsolosos.naocaio.domain.campaign.service.CampaignService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/campaigns")
@RequiredArgsConstructor
public class CampaignController {
    private final CampaignService service;

    @GetMapping
    public List<CampaignSummary> list() {
        return service.listPublished();
    }

    @GetMapping("/mine")
    @RequireRoles({UserRole.USER, UserRole.CREATOR, UserRole.MASTER})
    public List<CampaignSummary> mine(@AuthenticationPrincipal AuthenticatedUser user) {
        return service.listMine(user.getId());
    }

    @GetMapping("/invite/{token}")
    public CampaignSummary invite(@PathVariable String token, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.getInvite(token, id(user));
    }

    @PostMapping("/invite/{token}/join")
    @RequireRoles({UserRole.USER, UserRole.CREATOR, UserRole.MASTER})
    public CampaignSummary join(@PathVariable String token, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.join(token, user.getId());
    }

    @GetMapping("/{slug}")
    public CampaignSummary get(@PathVariable String slug, @AuthenticationPrincipal AuthenticatedUser user) {
        return service.getPublished(slug, id(user));
    }

    private UUID id(AuthenticatedUser user) {
        return user == null ? null : user.getId();
    }
}

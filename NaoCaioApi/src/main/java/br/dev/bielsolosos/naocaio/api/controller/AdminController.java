package br.dev.bielsolosos.naocaio.api.controller;

import br.dev.bielsolosos.naocaio.api.model.admin.*;
import br.dev.bielsolosos.naocaio.core.security.annotation.RequireRoles;
import br.dev.bielsolosos.naocaio.core.security.model.AuthenticatedUser;
import br.dev.bielsolosos.naocaio.domain.admin.service.AdminService;
import br.dev.bielsolosos.naocaio.domain.auth.model.UserRole;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequireRoles(UserRole.MASTER)
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/overview")
    public AdminOverviewResponse overview() {
        return adminService.getOverview();
    }

    @GetMapping("/users")
    public List<AdminUserResponse> listUsers() {
        return adminService.listUsers();
    }

    @PatchMapping("/users/{id}/role")
    public AdminUserResponse updateUserRole(
            @AuthenticationPrincipal AuthenticatedUser actor,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserRoleRequest request
    ) {
        return adminService.updateUserRole(actor.getId(), actor.getEmail(), id, request.role());
    }

    @PatchMapping("/users/{id}/status")
    public AdminUserResponse updateUserStatus(
            @AuthenticationPrincipal AuthenticatedUser actor,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        return adminService.updateUserStatus(actor.getId(), id, request.active());
    }

    @GetMapping("/config")
    public AdminAppConfigResponse getConfig() {
        return adminService.getConfig();
    }

    @PutMapping("/config")
    public AdminAppConfigResponse updateConfig(
            @AuthenticationPrincipal AuthenticatedUser actor,
            @RequestBody UpdateAppConfigRequest request
    ) {
        return adminService.updateConfig(actor.getEmail(), request);
    }

    @GetMapping("/episodes")
    public List<AdminEpisodeResponse> listAllEpisodes() {
        return adminService.listPublishedEpisodes();
    }

    @PostMapping("/episodes/{id}/promote")
    public AdminEpisodeResponse promote(@PathVariable UUID id) {
        return adminService.promoteEpisode(id);
    }

    @PostMapping("/episodes/{id}/invite")
    public AdminInviteResultResponse inviteUsersForEpisode(@PathVariable UUID id) {
        return adminService.inviteUsersForEpisode(id);
    }
}

package br.dev.bielsolosos.naocaio.api.controller;

import br.dev.bielsolosos.naocaio.api.model.episode.*;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.PixDirectoryEntry;
import br.dev.bielsolosos.naocaio.domain.episode.service.EpisodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class EpisodeController {

    private final EpisodeService episodeService;

    @GetMapping("/episodes")
    public List<EpisodeSummaryResponse> listEpisodes() {
        return episodeService.listEpisodes();
    }

    @GetMapping("/episodes/community")
    public List<CommunityEpisodeFeedItemResponse> listCommunityFeed() {
        return episodeService.listCommunityFeed();
    }

    @PostMapping("/sessions")
    public SessionStateResponse startSession(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) StartSessionRequest request
    ) {
        String slug = (request != null && request.episodeSlug() != null && !request.episodeSlug().isBlank())
                ? request.episodeSlug()
                : "sexta-feira-no-zap";
        String token = request != null ? request.clientToken() : null;
        UUID draftId = request != null ? request.draftId() : null;
        String email = userDetails != null ? userDetails.getUsername() : null;
        return episodeService.startSession(slug, token, draftId, email);
    }

    @GetMapping("/sessions/{sessionId}")
    public SessionStateResponse getSessionState(@PathVariable UUID sessionId) {
        return episodeService.getSessionState(sessionId);
    }

    @PostMapping("/sessions/{sessionId}/threads/{threadId}/open")
    public ActiveZapThreadResponse openThread(@PathVariable UUID sessionId, @PathVariable String threadId) {
        return episodeService.openThread(sessionId, threadId);
    }

    @PostMapping("/sessions/{sessionId}/threads/{threadId}/reply")
    public ReplyResponse reply(
            @PathVariable UUID sessionId,
            @PathVariable String threadId,
            @RequestBody ReplyRequest request
    ) {
        return episodeService.reply(sessionId, threadId, request.choiceId());
    }

    @PostMapping("/sessions/{sessionId}/threads/{threadId}/inspect")
    public void markInspectorUsed(@PathVariable UUID sessionId, @PathVariable String threadId) {
        episodeService.markInspectorUsed(sessionId, threadId);
    }

    @PostMapping("/sessions/{sessionId}/bank/check")
    public void markBankChecked(@PathVariable UUID sessionId) {
        episodeService.markBankChecked(sessionId);
    }

    @GetMapping("/sessions/{sessionId}/bank/pix")
    public PixDirectoryEntry lookupPix(@PathVariable UUID sessionId, @RequestParam String key) {
        return episodeService.lookupPixKey(sessionId, key);
    }

    @GetMapping("/sessions/{sessionId}/dossier")
    public FinalDossierResponse getFinalDossier(@PathVariable UUID sessionId) {
        return episodeService.getFinalDossier(sessionId);
    }
}

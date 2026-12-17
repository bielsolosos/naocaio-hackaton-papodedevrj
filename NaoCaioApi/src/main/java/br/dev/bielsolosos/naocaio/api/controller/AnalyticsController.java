package br.dev.bielsolosos.naocaio.api.controller;

import br.dev.bielsolosos.naocaio.api.model.analytics.CommunityAnalyticsResponse;
import br.dev.bielsolosos.naocaio.domain.analytics.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/summary")
    public CommunityAnalyticsResponse getSummary() {
        return analyticsService.getSummary();
    }
}

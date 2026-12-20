package br.dev.bielsolosos.naocaio.api.model.campaign;

import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignVisibility;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record CampaignSummary(String slug, String title, String description, String audience,
                              String organizerName, boolean organizerFictional, int estimatedMinutes,
                              List<String> episodeSlugs, List<Source> sources, List<String> learningGoals,
                              boolean published, boolean official, CampaignVisibility visibility, Boolean joined) {
    public CampaignSummary withJoined(boolean joined) {
        return new CampaignSummary(slug, title, description, audience, organizerName, organizerFictional,
                estimatedMinutes, episodeSlugs, sources, learningGoals, published, official, visibility, joined);
    }
    public record Source(String title, String organization, String url) {}
}

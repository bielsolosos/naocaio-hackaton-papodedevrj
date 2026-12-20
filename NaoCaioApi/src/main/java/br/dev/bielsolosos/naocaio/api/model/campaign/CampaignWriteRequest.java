package br.dev.bielsolosos.naocaio.api.model.campaign;

import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignVisibility;
import java.util.List;

public record CampaignWriteRequest(String slug, String title, String description, String audience,
                                   String organizerName, boolean organizerFictional, int estimatedMinutes,
                                   List<String> episodeSlugs, List<Source> sources, List<String> learningGoals,
                                   CampaignVisibility visibility, Boolean official) {
    public CampaignWriteRequest(String slug, String title, String description, String audience,
                                String organizerName, boolean organizerFictional, int estimatedMinutes,
                                List<String> episodeSlugs, List<Source> sources, List<String> learningGoals,
                                CampaignVisibility visibility) {
        this(slug, title, description, audience, organizerName, organizerFictional, estimatedMinutes,
                episodeSlugs, sources, learningGoals, visibility, null);
    }

    public CampaignWriteRequest(String slug, String title, String description, String audience,
                                String organizerName, boolean organizerFictional, int estimatedMinutes,
                                List<String> episodeSlugs, List<Source> sources, List<String> learningGoals) {
        this(slug, title, description, audience, organizerName, organizerFictional, estimatedMinutes,
                episodeSlugs, sources, learningGoals, CampaignVisibility.PUBLIC, null);
    }

    public CampaignVisibility effectiveVisibility() {
        return visibility == null ? CampaignVisibility.PUBLIC : visibility;
    }

    public boolean effectiveOfficial() {
        return Boolean.TRUE.equals(official);
    }
    public record Source(String title, String organization, String url) {}
}

package br.dev.bielsolosos.naocaio.api.model.campaign;

import br.dev.bielsolosos.naocaio.domain.campaign.model.CampaignVisibility;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record BuilderCampaignResponse(String slug, String title, String description, String audience,
                                      String organizerName, boolean organizerFictional, int estimatedMinutes,
                                      List<String> episodeSlugs, List<CampaignSummary.Source> sources,
                                      List<String> learningGoals, boolean published, boolean official,
                                      CampaignVisibility visibility, String inviteToken) {
    public static BuilderCampaignResponse from(CampaignSummary summary, String inviteToken) {
        return new BuilderCampaignResponse(summary.slug(), summary.title(), summary.description(), summary.audience(),
                summary.organizerName(), summary.organizerFictional(), summary.estimatedMinutes(),
                summary.episodeSlugs(), summary.sources(), summary.learningGoals(), summary.published(),
                summary.official(), summary.visibility(), inviteToken);
    }
}

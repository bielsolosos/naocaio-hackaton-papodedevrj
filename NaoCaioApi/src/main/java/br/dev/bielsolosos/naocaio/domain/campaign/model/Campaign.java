package br.dev.bielsolosos.naocaio.domain.campaign.model;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.UUID;

@Getter
@Document("campaigns")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Campaign {
    @Id private String slug;
    private String title;
    private String description;
    private String audience;
    private String organizerName;
    private boolean organizerFictional;
    private int estimatedMinutes;
    // Prototype stores slugs, not pinned revision IDs; play uses the latest published revision.
    private List<String> episodeSlugs;
    private List<Source> sources;
    private List<String> learningGoals;
    private boolean published;
    private boolean official;
    private UUID authorUserId;
    private CampaignVisibility visibility;
    @Indexed(unique = true, sparse = true)
    private String inviteToken;

    public record Source(String title, String organization, String url) {}

    public Campaign(String slug, String title, String description, String audience, String organizerName,
                    boolean organizerFictional, int estimatedMinutes, List<String> episodeSlugs,
                    List<Source> sources, List<String> learningGoals, boolean published,
                     boolean official, UUID authorUserId, CampaignVisibility visibility, String inviteToken) {
        this.slug = slug;
        this.title = title;
        this.description = description;
        this.audience = audience;
        this.organizerName = organizerName;
        this.organizerFictional = organizerFictional;
        this.estimatedMinutes = estimatedMinutes;
        this.episodeSlugs = episodeSlugs;
        this.sources = sources;
        this.learningGoals = learningGoals;
        this.published = published;
        this.official = official;
        this.authorUserId = authorUserId;
        this.visibility = visibility == null ? CampaignVisibility.PUBLIC : visibility;
        this.inviteToken = inviteToken;
    }

    public Campaign(String slug, String title, String description, String audience, String organizerName,
                    boolean organizerFictional, int estimatedMinutes, List<String> episodeSlugs,
                    List<Source> sources, List<String> learningGoals, boolean published,
                    boolean official, UUID authorUserId) {
        this(slug, title, description, audience, organizerName, organizerFictional, estimatedMinutes,
                episodeSlugs, sources, learningGoals, published, official, authorUserId, CampaignVisibility.PUBLIC, null);
    }

    // Older Mongo documents predate visibility and are public.
    public CampaignVisibility getVisibility() {
        return visibility == null ? CampaignVisibility.PUBLIC : visibility;
    }

    public Campaign withContent(String title, String description, String audience, String organizerName,
                                int estimatedMinutes, List<String> episodeSlugs, List<Source> sources,
                                 List<String> learningGoals, CampaignVisibility visibility, boolean official) {
        return new Campaign(slug, title, description, audience, organizerName, true,
                estimatedMinutes, episodeSlugs, sources, learningGoals, false, official, authorUserId, visibility, null);
    }

    public Campaign publishDemo(String token) {
        return new Campaign(slug, title, description, audience, organizerName, organizerFictional,
                estimatedMinutes, episodeSlugs, sources, learningGoals, true, official, authorUserId,
                getVisibility(), getVisibility() == CampaignVisibility.UNLISTED ? token : null);
    }

    public Campaign publishDemo() {
        return publishDemo(null);
    }
}

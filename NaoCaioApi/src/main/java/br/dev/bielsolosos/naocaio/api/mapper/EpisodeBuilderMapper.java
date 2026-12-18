package br.dev.bielsolosos.naocaio.api.mapper;

import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeBuilderService.BuilderTemplateSummary;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;

/**
 * Mapper estático da camada de API para resumos do Episode Builder.
 */
public final class EpisodeBuilderMapper {

    private EpisodeBuilderMapper() {
    }

    public static BuilderTemplateSummary toSummary(EpisodeTemplate template) {
        return new BuilderTemplateSummary(
                template.getId(),
                template.getSlug(),
                template.getRevision(),
                template.getStatus().name(),
                template.getEffectiveVisibility().name(),
                template.getTitle(),
                template.getSubtitle(),
                template.isOfficial()
        );
    }
}

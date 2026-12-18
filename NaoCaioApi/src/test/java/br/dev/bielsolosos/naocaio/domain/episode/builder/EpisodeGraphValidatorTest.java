package br.dev.bielsolosos.naocaio.domain.episode.builder;

import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeGraphValidator.Severity;
import br.dev.bielsolosos.naocaio.domain.episode.builder.EpisodeGraphValidator.ValidationReport;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.ChoiceDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.NodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.OfficialSourceRef;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.ThreadDefinition;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

import java.io.InputStream;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class EpisodeGraphValidatorTest {

    private final EpisodeGraphValidator validator = new EpisodeGraphValidator();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void shouldValidateSeedEpisodeSuccessfully() throws Exception {
        try (InputStream is = getClass().getResourceAsStream("/seed/episode-sexta-feira-no-zap.json")) {
            EpisodeDefinition seed = objectMapper.readValue(is, EpisodeDefinition.class);
            ValidationReport report = validator.validate(seed);

            assertThat(report.valid()).isTrue();
            assertThat(report.issues()).noneMatch(issue -> issue.severity() == Severity.ERROR);
        }
    }

    @Test
    void shouldValidateAllAdditionalRealisticGameplayFixtures() throws Exception {
        for (String path : List.of(
                "/seed/episode-encomenda-retida.json",
                "/seed/episode-aviso-legitimo.json",
                "/seed/episode-central-falsa.json")) {
            try (InputStream is = getClass().getResourceAsStream(path)) {
                EpisodeDefinition fixture = objectMapper.readValue(is, EpisodeDefinition.class);
                ValidationReport report = validator.validate(fixture);
                assertThat(report.valid()).as(path + " issues=" + report.issues()).isTrue();
            }
        }
    }

    @Test
    void shouldDetectBrokenTargetCycleAndCpfPattern() {
        NodeDefinition start = new NodeDefinition(
                "n1",
                "Me passa seu CPF 123.456.789-00 para liberar o acesso.",
                "10:00",
                null,
                List.of(
                        new ChoiceDefinition("c1", "Continuar", "Msg 1", "n1", false, null, null),
                        new ChoiceDefinition("c2", "Ir para lugar inexistente", "Msg 2", "n999", false, null, null)
                )
        );
        NodeDefinition orphan = new NodeDefinition(
                "orphan",
                "Nó solto",
                "10:01",
                null,
                List.of(new ChoiceDefinition("c3", "Bloquear", "Ok", null, false, "SAFE_BLOCKED", null))
        );

        ThreadDefinition thread = new ThreadDefinition(
                "t1", "Suporte Falso", "(21) 90000-0000", "suporte", false, true,
                List.of(), "Golpe do Suporte", true, "ALERTA", "Me passa seu CPF", "CPF",
                "Resumo", "Dica", List.of("URGENCIA"),
                new OfficialSourceRef("B1", "CERT.br", "Cartilha", "https://cartilha.cert.br"),
                "n1",
                Map.of("n1", start, "orphan", orphan)
        );

        EpisodeDefinition invalid = new EpisodeDefinition(
                UUID.randomUUID(), "golpe-suporte", "Golpe do Suporte", "Subtítulo",
                List.of(thread), List.of(), null, List.of(), List.of()
        );

        ValidationReport report = validator.validate(invalid);

        assertThat(report.valid()).isFalse();
        assertThat(report.issues()).anyMatch(i -> i.message().contains("CPF"));
        assertThat(report.issues()).anyMatch(i -> i.message().contains("Destino inexistente"));
        assertThat(report.issues()).anyMatch(i -> i.message().contains("Grafo preso em ciclo"));
        assertThat(report.issues()).anyMatch(i -> i.severity() == Severity.WARNING && i.message().contains("órfão"));
    }
}

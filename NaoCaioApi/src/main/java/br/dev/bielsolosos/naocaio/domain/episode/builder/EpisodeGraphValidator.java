package br.dev.bielsolosos.naocaio.domain.episode.builder;

import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.ChoiceDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.NodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.ThreadDefinition;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Pattern;

/**
 * Valida a integridade estrutural e de privacidade de um {@link EpisodeDefinition}
 * antes de salvar ou publicar no Episode Builder.
 */
@Component
public class EpisodeGraphValidator {

    private static final Pattern SLUG_PATTERN = Pattern.compile("^[a-z0-9]+(?:-[a-z0-9]+)*$");
    private static final Pattern CPF_PATTERN = Pattern.compile("\\b\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}\\b");
    private static final Set<String> VALID_OUTCOMES = Set.of(
            "SAFE_BLOCKED", "SAFE_TRUSTED", "FELL_FOR_SCAM", "FALSE_ALARM"
    );

    public enum Severity { ERROR, WARNING }

    public record ValidationIssue(Severity severity, String path, String message) {}

    public record ValidationReport(boolean valid, List<ValidationIssue> issues) {}

    public ValidationReport validate(EpisodeDefinition definition) {
        List<ValidationIssue> issues = new ArrayList<>();

        if (definition == null) {
            issues.add(new ValidationIssue(Severity.ERROR, "definition", "Definição do episódio é obrigatória."));
            return new ValidationReport(false, issues);
        }

        if (isBlank(definition.slug()) || !SLUG_PATTERN.matcher(definition.slug().trim()).matches()) {
            issues.add(new ValidationIssue(Severity.ERROR, "slug",
                    "Slug deve conter apenas letras minúsculas, números e hífens (ex: golpe-falso-suporte)."));
        }
        if (isBlank(definition.title())) {
            issues.add(new ValidationIssue(Severity.ERROR, "title", "Título do episódio é obrigatório."));
        }
        if (isBlank(definition.subtitle())) {
            issues.add(new ValidationIssue(Severity.ERROR, "subtitle", "Subtítulo do episódio é obrigatório."));
        }

        List<ThreadDefinition> threads = definition.threads() == null ? List.of() : definition.threads();
        if (threads.isEmpty()) {
            issues.add(new ValidationIssue(Severity.ERROR, "threads", "Inclua pelo menos uma conversa no episódio."));
            return buildReport(issues);
        }

        long decisionThreads = threads.stream().filter(ThreadDefinition::requiresDecision).count();
        if (decisionThreads == 0) {
            issues.add(new ValidationIssue(Severity.ERROR, "threads",
                    "Pelo menos uma conversa precisa exigir decisão do jogador (requiresDecision=true)."));
        }

        Set<String> seenThreadIds = new HashSet<>();
        for (ThreadDefinition thread : threads) {
            String basePath = "threads." + (isBlank(thread.threadId()) ? "?" : thread.threadId());
            if (isBlank(thread.threadId())) {
                issues.add(new ValidationIssue(Severity.ERROR, basePath, "threadId é obrigatório."));
                continue;
            }
            if (!seenThreadIds.add(thread.threadId())) {
                issues.add(new ValidationIssue(Severity.ERROR, basePath, "threadId duplicado: " + thread.threadId()));
            }
            if (isBlank(thread.title())) {
                issues.add(new ValidationIssue(Severity.ERROR, basePath + ".title", "Nome da conversa é obrigatório."));
            }

            checkPersonalData(basePath + ".title", thread.title(), issues);
            checkPersonalData(basePath + ".subtitle", thread.subtitle(), issues);

            if (!thread.requiresDecision()) {
                if (thread.initialMessages() == null || thread.initialMessages().isEmpty()) {
                    issues.add(new ValidationIssue(Severity.WARNING, basePath + ".initialMessages",
                            "Grupo informativo sem mensagens iniciais."));
                }
                continue;
            }

            validateDecisionThread(basePath, thread, issues);
        }

        boolean usesLive2fa = threads.stream()
                .filter(ThreadDefinition::requiresDecision)
                .map(ThreadDefinition::nodes)
                .filter(Objects::nonNull)
                .flatMap(map -> map.values().stream())
                .map(NodeDefinition::choices)
                .filter(Objects::nonNull)
                .flatMap(List::stream)
                .anyMatch(c -> Boolean.TRUE.equals(c.triggerSms2Fa()));

        if (usesLive2fa && (definition.live2faSms() == null || isBlank(definition.live2faSms().body()))) {
            issues.add(new ValidationIssue(Severity.ERROR, "live2faSms",
                    "Uma escolha dispara SMS 2FA em tempo real, mas live2faSms não foi configurado."));
        }

        return buildReport(issues);
    }

    private void validateDecisionThread(String basePath, ThreadDefinition thread, List<ValidationIssue> issues) {
        if (thread.wasScam() == null) {
            issues.add(new ValidationIssue(Severity.ERROR, basePath + ".wasScam",
                    "Informe se a conversa é golpe (wasScam=true) ou legítima (false)."));
        }
        if (isBlank(thread.caseTitle())) {
            issues.add(new ValidationIssue(Severity.ERROR, basePath + ".caseTitle",
                    "caseTitle é obrigatório para o Dossiê e Analytics."));
        }
        if (isBlank(thread.shortTakeaway())) {
            issues.add(new ValidationIssue(Severity.WARNING, basePath + ".shortTakeaway",
                    "Adicione um resumo curto (shortTakeaway) para o flashcard final."));
        }

        Map<String, NodeDefinition> nodes = thread.nodes();
        if (nodes == null || nodes.isEmpty()) {
            issues.add(new ValidationIssue(Severity.ERROR, basePath + ".nodes",
                    "Conversa interativa precisa de pelo menos 1 nó."));
            return;
        }
        if (isBlank(thread.startNodeId()) || !nodes.containsKey(thread.startNodeId())) {
            issues.add(new ValidationIssue(Severity.ERROR, basePath + ".startNodeId",
                    "startNodeId '" + thread.startNodeId() + "' não existe em nodes."));
            return;
        }

        // BFS a partir de startNodeId para verificar destinos, nós órfãos e alcance a um desfecho terminal
        Set<String> visited = new LinkedHashSet<>();
        Queue<String> queue = new ArrayDeque<>();
        queue.add(thread.startNodeId());
        visited.add(thread.startNodeId());
        boolean hasTerminalOutcome = false;

        while (!queue.isEmpty()) {
            String currentId = queue.poll();
            NodeDefinition node = nodes.get(currentId);
            String nodePath = basePath + ".nodes." + currentId;

            if (isBlank(node.text())) {
                issues.add(new ValidationIssue(Severity.ERROR, nodePath + ".text",
                        "Texto da mensagem do nó está vazio."));
            } else {
                checkPersonalData(nodePath + ".text", node.text(), issues);
            }

            List<ChoiceDefinition> choices = node.choices() == null ? List.of() : node.choices();
            if (choices.isEmpty()) {
                issues.add(new ValidationIssue(Severity.ERROR, nodePath + ".choices",
                        "Nó sem opções de resposta (beco sem saída)."));
                continue;
            }

            for (ChoiceDefinition choice : choices) {
                String choicePath = nodePath + ".choices." + choice.choiceId();
                if (isBlank(choice.label())) {
                    issues.add(new ValidationIssue(Severity.ERROR, choicePath + ".label",
                            "Texto do botão de escolha é obrigatório."));
                }
                boolean hasOutcome = !isBlank(choice.outcome());
                boolean hasNext = !isBlank(choice.nextNodeId());

                if (!hasOutcome && !hasNext) {
                    issues.add(new ValidationIssue(Severity.ERROR, choicePath,
                            "Escolha precisa definir outcome ou nextNodeId."));
                    continue;
                }
                if (hasOutcome) {
                    if (!VALID_OUTCOMES.contains(choice.outcome())) {
                        issues.add(new ValidationIssue(Severity.ERROR, choicePath + ".outcome",
                                "Outcome inválido: " + choice.outcome()));
                    } else {
                        hasTerminalOutcome = true;
                    }
                }
                if (hasNext) {
                    if (!nodes.containsKey(choice.nextNodeId())) {
                        issues.add(new ValidationIssue(Severity.ERROR, choicePath + ".nextNodeId",
                                "Destino inexistente: " + choice.nextNodeId()));
                    } else if (visited.add(choice.nextNodeId())) {
                        queue.add(choice.nextNodeId());
                    }
                }
            }
        }

        if (!hasTerminalOutcome) {
            issues.add(new ValidationIssue(Severity.ERROR, basePath + ".nodes",
                    "Grafo preso em ciclo: nenhum caminho leva a um desfecho (outcome)."));
        }

        for (String nodeId : nodes.keySet()) {
            if (!visited.contains(nodeId)) {
                issues.add(new ValidationIssue(Severity.WARNING, basePath + ".nodes." + nodeId,
                        "Nó órfão (não alcançável a partir de startNodeId)."));
            }
        }
    }

    private void checkPersonalData(String path, String text, List<ValidationIssue> issues) {
        if (text == null || text.isBlank()) {
            return;
        }
        if (CPF_PATTERN.matcher(text).find()) {
            issues.add(new ValidationIssue(Severity.ERROR, path,
                    "Padrão de CPF detectado. Use apenas dados fictícios/mascarados (ex: ***.000.000-**)."));
        }
    }

    private ValidationReport buildReport(List<ValidationIssue> issues) {
        boolean valid = issues.stream().noneMatch(issue -> issue.severity() == Severity.ERROR);
        return new ValidationReport(valid, issues);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}

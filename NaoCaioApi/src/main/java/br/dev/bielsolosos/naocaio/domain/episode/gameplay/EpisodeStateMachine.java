package br.dev.bielsolosos.naocaio.domain.episode.gameplay;

import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.*;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * <pre>
 *         _nnnn_
 *        dGGGGMMb     ,""""""""""""""""".
 *       @p~qp~~qMb    |  Código merda! |
 *       M|@||@) M|   _;...............'
 *       @,----.JM| -'
 *      JS^\__/  qKL
 *     dZP        qKRb
 *    dZP          qKKb
 *   fZP            SMMb
 *   HZM            MMMM
 *   FqM            MMMM
 * __| ".        |\dS"qML
 * |    `.       | `' \Zq
 *_)      \.___.,|     .'
 *\____   )MMMMMM|   .'
 *     `-'       `--' hjm
 * </pre>
 *
 * Motor puro de máquina de estados responsável por conduzir as conversas de um episódio.
 *
 * <p>Não depende de Spring nem de banco de dados — recebe a definição imutável do episódio
 * ({@link EpisodeDefinition}) e o snapshot atual da conversa ({@link ThreadStateSnapshot}),
 * valida a transição solicitada e produz o novo estado.</p>
 *
 * <h3>Responsabilidades centrais</h3>
 * <ul>
 *   <li><b>Anti-spoiler:</b> nunca expõe {@code wasScam}, {@code outcome} ou {@code nextNodeId}
 *       nas opções enviadas ao jogador ({@link #availableChoices}).</li>
 *   <li><b>Efeitos cruzados entre apps:</b> dispara o SMS de código 2FA ({@code triggerSms2Fa})
 *       no máximo uma vez por conversa quando a escolha do jogador aciona esse evento.</li>
 *   <li><b>Integridade de fluxo:</b> impede respostas em grupos informativos
 *       ({@code requiresDecision = false}) ou em conversas já encerradas ({@code RESOLVED}).</li>
 * </ul>
 */
public class EpisodeStateMachine {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");
    private static final ZoneId BRT = ZoneId.of("America/Sao_Paulo");

    /**
     * Fotografia mutável do andamento de uma conversa dentro de uma sessão.
     *
     * @param threadId            Identificador da conversa no episódio.
     * @param currentNodeId       Nó atual da conversa no grafo (nulo para grupos informativos).
     * @param status              Estado atual: {@code INFO_ONLY}, {@code UNREAD}, {@code IN_PROGRESS} ou {@code RESOLVED}.
     * @param outcome             Desfecho final quando {@code status = RESOLVED}.
     * @param resolvedActionLabel Rótulo resumido da decisão tomada.
     * @param usedInspector       Indica se o jogador abriu a Lupa de Inspeção nesta conversa.
     * @param messages            Histórico acumulado de balões exibidos no chat.
     * @param smsTriggered        Indica se o push de SMS 2FA já foi disparado nesta conversa.
     */
    public record ThreadStateSnapshot(
            String threadId,
            String currentNodeId,
            String status,
            String outcome,
            String resolvedActionLabel,
            boolean usedInspector,
            List<ChatBubbleDto> messages,
            boolean smsTriggered
    ) {
        /** Novo snapshot com o nó atual trocado; o resto continua igual. */
        public ThreadStateSnapshot withCurrentNodeId(String newCurrentNodeId) {
            return new ThreadStateSnapshot(threadId, newCurrentNodeId, status, outcome, resolvedActionLabel,
                    usedInspector, messages, smsTriggered);
        }

        /** Novo snapshot com o status trocado; o resto continua igual. */
        public ThreadStateSnapshot withStatus(String newStatus) {
            return new ThreadStateSnapshot(threadId, currentNodeId, newStatus, outcome, resolvedActionLabel,
                    usedInspector, messages, smsTriggered);
        }

        /** Novo snapshot com o desfecho trocado; o resto continua igual. */
        public ThreadStateSnapshot withOutcome(String newOutcome) {
            return new ThreadStateSnapshot(threadId, currentNodeId, status, newOutcome, resolvedActionLabel,
                    usedInspector, messages, smsTriggered);
        }

        /** Novo snapshot com o rótulo da decisão trocado; o resto continua igual. */
        public ThreadStateSnapshot withResolvedActionLabel(String newResolvedActionLabel) {
            return new ThreadStateSnapshot(threadId, currentNodeId, status, outcome, newResolvedActionLabel,
                    usedInspector, messages, smsTriggered);
        }

        /** Novo snapshot com a marca da Lupa trocada; o resto continua igual. */
        public ThreadStateSnapshot withUsedInspector(boolean newUsedInspector) {
            return new ThreadStateSnapshot(threadId, currentNodeId, status, outcome, resolvedActionLabel,
                    newUsedInspector, messages, smsTriggered);
        }

        /** Novo snapshot com o histórico de mensagens trocado; o resto continua igual. */
        public ThreadStateSnapshot withMessages(List<ChatBubbleDto> newMessages) {
            return new ThreadStateSnapshot(threadId, currentNodeId, status, outcome, resolvedActionLabel,
                    usedInspector, newMessages, smsTriggered);
        }

        /** Novo snapshot com a marca de SMS 2FA trocada; o resto continua igual. */
        public ThreadStateSnapshot withSmsTriggered(boolean newSmsTriggered) {
            return new ThreadStateSnapshot(threadId, currentNodeId, status, outcome, resolvedActionLabel,
                    usedInspector, messages, newSmsTriggered);
        }
    }

    /**
     * Resultado de uma transição após o jogador escolher uma resposta.
     *
     * @param updatedState    Novo snapshot da conversa já com o balão do jogador e o próximo turno (se houver).
     * @param incomingSmsPush SMS 2FA disparado nesta transição, ou {@code null} se nenhum push foi gerado.
     * @param newlyResolved   {@code true} se esta escolha encerrou a conversa agora (sinaliza gravação no Analytics).
     */
    public record TransitionOutcome(
            ThreadStateSnapshot updatedState,
            SmsMessageDto incomingSmsPush,
            boolean newlyResolved
    ) {}

    /**
     * Cria o estado inicial de uma conversa ao iniciar uma nova sessão do episódio.
     *
     * @param def Definição da conversa dentro do episódio.
     * @return Snapshot inicial ({@code INFO_ONLY} para grupos ou {@code UNREAD} no nó inicial).
     */
    public ThreadStateSnapshot initializeThread(ThreadDefinition def) {
        if (!def.requiresDecision()) {
            List<ChatBubbleDto> initial = def.initialMessages() != null ? def.initialMessages() : List.of();
            return new ThreadStateSnapshot(
                    def.threadId(), null, "INFO_ONLY", null, null, false, new ArrayList<>(initial), false
            );
        }

        NodeDefinition startNode = requireNode(def, def.startNodeId());
        List<ChatBubbleDto> bubbles = new ArrayList<>();
        bubbles.add(new ChatBubbleDto(
                def.threadId() + "-" + startNode.nodeId(),
                "contact",
                null,
                null,
                startNode.text(),
                startNode.timestamp(),
                startNode.inspectable()
        ));

        return new ThreadStateSnapshot(
                def.threadId(), startNode.nodeId(), "UNREAD", null, null, false, bubbles, false
        );
    }

    /**
     * Processa uma escolha do jogador no nó atual, avançando para o próximo nó ou encerrando o caso.
     *
     * @param def        Definição da conversa no episódio.
     * @param state      Estado atual da conversa na sessão.
     * @param choiceId   Identificador da opção escolhida pelo jogador.
     * @param live2faSms Definição do SMS 2FA do episódio (disparado se {@code triggerSms2Fa = true}).
     * @return Novo estado da conversa, eventual SMS disparado e flag indicando se o caso foi resolvido.
     * @throws BusinessRuleException se a conversa for informativa, já estiver resolvida ou a escolha for inválida.
     */
    public TransitionOutcome applyReply(
            ThreadDefinition def,
            ThreadStateSnapshot state,
            String choiceId,
            SmsMessageDto live2faSms
    ) {
        if (!def.requiresDecision()) {
            throw new BusinessRuleException("Conversa informativa não aceita respostas: " + def.threadId());
        }
        if ("RESOLVED".equals(state.status())) {
            throw new BusinessRuleException("Esta conversa já foi resolvida.");
        }

        NodeDefinition currentNode = requireNode(def, state.currentNodeId());
        ChoiceDefinition choice = currentNode.choices().stream()
                .filter(c -> c.choiceId().equals(choiceId))
                .findFirst()
                .orElseThrow(() -> new BusinessRuleException("Opção inválida: " + choiceId));

        List<ChatBubbleDto> updatedMessages = new ArrayList<>(state.messages());
        String now = ZonedDateTime.now(BRT).format(HH_MM);
        String from = choice.playerEcho().startsWith("[") ? "system" : "player";
        updatedMessages.add(new ChatBubbleDto(
                def.threadId() + "-p-" + System.nanoTime(),
                from,
                null,
                null,
                choice.playerEcho(),
                now,
                null
        ));

        SmsMessageDto pushSms = null;
        boolean smsTriggered = state.smsTriggered();
        if (Boolean.TRUE.equals(choice.triggerSms2Fa()) && !smsTriggered && live2faSms != null) {
            pushSms = live2faSms;
            smsTriggered = true;
        }

        if (choice.outcome() != null && !choice.outcome().isBlank()) {
            ThreadStateSnapshot next = state
                    .withStatus("RESOLVED")
                    .withOutcome(choice.outcome())
                    .withResolvedActionLabel(
                            choice.resolvedLabel() != null ? choice.resolvedLabel() : "Decisão registrada")
                    .withMessages(updatedMessages)
                    .withSmsTriggered(smsTriggered);
            return new TransitionOutcome(next, pushSms, true);
        }

        if (choice.nextNodeId() == null || choice.nextNodeId().isBlank()) {
            throw new BusinessRuleException("Nó de transição ausente para a escolha: " + choiceId);
        }

        NodeDefinition nextNode = requireNode(def, choice.nextNodeId());
        updatedMessages.add(new ChatBubbleDto(
                def.threadId() + "-" + nextNode.nodeId(),
                "contact",
                null,
                null,
                nextNode.text(),
                nextNode.timestamp(),
                nextNode.inspectable()
        ));

        ThreadStateSnapshot next = state
                .withCurrentNodeId(nextNode.nodeId())
                .withStatus("IN_PROGRESS")
                .withMessages(updatedMessages)
                .withSmsTriggered(smsTriggered);
        return new TransitionOutcome(next, pushSms, false);
    }

    /**
     * Lista apenas o ID e o rótulo das opções disponíveis no nó atual (sem vazar destino ou veredito).
     *
     * @param def   Definição da conversa.
     * @param state Estado atual da conversa.
     * @return Opções exibíveis no frontend, ou lista vazia se a conversa não aceitar mais escolhas.
     */
    public List<ChoiceOptionDto> availableChoices(ThreadDefinition def, ThreadStateSnapshot state) {
        if (!def.requiresDecision() || "RESOLVED".equals(state.status()) || state.currentNodeId() == null) {
            return List.of();
        }
        NodeDefinition node = requireNode(def, state.currentNodeId());
        return node.choices().stream()
                .map(c -> new ChoiceOptionDto(c.choiceId(), c.label()))
                .toList();
    }

    /**
     * Indica se um desfecho representa decisão correta do jogador (bloqueou golpe ou confiou em aviso legítimo).
     *
     * @param outcome Código do desfecho ({@code SAFE_BLOCKED}, {@code SAFE_TRUSTED}, {@code FELL_FOR_SCAM}, {@code FALSE_ALARM}).
     * @return {@code true} se o jogador acertou.
     */
    public static boolean isSuccessfulOutcome(String outcome) {
        return "SAFE_BLOCKED".equals(outcome) || "SAFE_TRUSTED".equals(outcome);
    }

    private NodeDefinition requireNode(ThreadDefinition def, String nodeId) {
        Map<String, NodeDefinition> nodes = def.nodes();
        if (nodes == null || !nodes.containsKey(nodeId)) {
            throw new BusinessRuleException("Nó não encontrado: " + nodeId);
        }
        return nodes.get(nodeId);
    }
}

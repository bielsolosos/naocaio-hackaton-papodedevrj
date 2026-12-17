package br.dev.bielsolosos.naocaio.domain.episode.service;

import br.dev.bielsolosos.naocaio.api.model.episode.*;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.analytics.service.AnalyticsService;
import br.dev.bielsolosos.naocaio.domain.episode.model.*;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeDefinition.*;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeStateMachine.ThreadStateSnapshot;
import br.dev.bielsolosos.naocaio.domain.episode.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.*;

/**
 * Serviço mais importante da aplicação. O Código é extenso e bem confuso mas tem um sumário e um fluxo desenhado. 
 * A ideia é que cada história da aplicação seja uma árvore de decisão de gráfos. 
 * E quando você monta uma nova história ela vai ser uma nova árvore inteira com vários nós (tanto ascendente quanto decrescente).
 * 
 * O Serviço é responsável por chamar o motor (em model. Pensando onde ireifazer essa classe pq ela é básicamente manipulação de POJOS.)
 * 
 * Orquestrador principal do ciclo de vida de um Episódio jogável no NãoCaio.
 *
 * <p>Conecta a persistência no PostgreSQL ({@link EpisodeRepository}, {@link EpisodeSessionRepository},
 * {@link SessionThreadStateRepository}) à máquina de estados pura ({@link EpisodeStateMachine}) e
 * registra automaticamente cada desfecho anônimo no {@link AnalyticsService}.</p>
 *
 * <h3>Fluxo de uma partida do início ao fim</h3>
 * <ol>
 *   <li>{@link #startSession} cria a sessão anônima, conta a tentativa ({@code attemptNumber}) e
 *       inicializa cada conversa do episódio em {@code session_thread_states}.</li>
 *   <li>{@link #openThread} abre uma conversa do ZapChat (trocando {@code UNREAD} → {@code IN_PROGRESS})
 *       e devolve o histórico de balões + as opções do nó atual (sem vazar destino).</li>
 *   <li>{@link #reply} aplica a escolha na {@link EpisodeStateMachine}, salva o novo nó/mensagens,
 *       dispara push de SMS 2FA quando aplicável e grava no {@link AnalyticsService} ao encerrar o caso.</li>
 *   <li>{@link #markInspectorUsed}, {@link #markBankChecked} e {@link #lookupPixKey} registram e
 *       atendem as ações investigativas dentro do celular (Lupa + App do Banco/Pix).</li>
 *   <li>{@link #getFinalDossier} libera os Flashcards de Autópsia e o comparativo de evolução
 *       somente após todas as conversas com {@code requiresDecision = true} estarem {@code RESOLVED}.</li>
 * </ol>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EpisodeService {

    private final EpisodeRepository episodeRepository;
    private final EpisodeSessionRepository sessionRepository;
    private final SessionThreadStateRepository threadStateRepository;
    private final AnalyticsService analyticsService;

    private final EpisodeStateMachine stateMachine = new EpisodeStateMachine();

    /**
     * Lista os episódios disponíveis no catálogo (oficiais e comunitários).
     *
     * <p>Retorna apenas metadados públicos ({@code id}, {@code slug}, {@code title}, {@code subtitle}),
     * mantendo a árvore de conversas e respostas oculta.</p>
     *
     * @return Lista resumida dos episódios cadastrados.
     */
    public List<EpisodeSummaryResponse> listEpisodes() {
        List<EpisodeSummaryResponse> list = new ArrayList<>();
        episodeRepository.findAll().forEach(ep ->
                list.add(new EpisodeSummaryResponse(ep.getId(), ep.getSlug(), ep.getTitle(), ep.getSubtitle(), ep.isOfficial()))
        );
        return list;
    }

    /**
     * Inicia uma nova sessão anônima para o episódio informado.
     *
     * <p>Usa {@code clientToken} (gerado localmente no navegador, sem dado pessoal) apenas para
     * calcular {@code attemptNumber} e permitir medir evolução entre tentativas. Para cada thread
     * definida no episódio, delega à {@link EpisodeStateMachine#initializeThread} e persiste
     * o estado inicial no banco.</p>
     *
     * @param slug        Slug do episódio (ex.: {@code "sexta-feira-no-zap"}).
     * @param clientToken Identificador anônimo do navegador (gera um aleatório se vier vazio).
     * @return Estado inicial completo do celular (conversas, SMS iniciais e extrato bancário).
     */
    @Transactional
    public SessionStateResponse startSession(String slug, String clientToken) {
        String safeToken = (clientToken == null || clientToken.isBlank())
                ? "anon-" + UUID.randomUUID()
                : clientToken.trim();

        Episode episode = episodeRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Episódio não encontrado: " + slug));
        EpisodeDefinition def = episode.getDefinition();

        int previousCount = sessionRepository.countByClientTokenAndEpisodeId(safeToken, episode.getId());

        EpisodeSession session = sessionRepository.save(new EpisodeSession(
                episode.getId(), safeToken, previousCount + 1, OffsetDateTime.now()
        ));
        UUID sessionId = session.getId();
        log.info("[SESSION_START] sessionId={} episode={} attempt={}", sessionId, slug, session.getAttemptNumber());

        List<SessionThreadState> states = new ArrayList<>();
        for (ThreadDefinition threadDef : def.threads()) {
            ThreadStateSnapshot snapshot = stateMachine.initializeThread(threadDef);
            SessionThreadState entity = new SessionThreadState(
                    sessionId,
                    snapshot.threadId(),
                    snapshot.currentNodeId(),
                    snapshot.status(),
                    snapshot.outcome(),
                    snapshot.resolvedActionLabel(),
                    snapshot.usedInspector(),
                    new SessionThreadState.ChatHistory(snapshot.messages()),
                    snapshot.smsTriggered(),
                    OffsetDateTime.now()
            );
            states.add(threadStateRepository.save(entity));
        }

        return buildSessionStateResponse(session, def, states);
    }

    /**
     * Reconstrói a visão atual do celular para uma sessão em andamento (usado ao voltar para
     * a lista de conversas ou recarregar o estado após uma decisão).
     *
     * @param sessionId UUID da sessão ativa.
     * @return Resumo de todas as conversas, SMS acumulados (incluindo 2FA se já disparado) e extrato.
     */
    public SessionStateResponse getSessionState(UUID sessionId) {
        EpisodeSession session = requireSession(sessionId);
        EpisodeDefinition def = loadDefinition(session.getEpisodeId());
        List<SessionThreadState> states = threadStateRepository.findBySessionIdOrderByUpdatedAtAsc(sessionId);
        return buildSessionStateResponse(session, def, states);
    }

    /**
     * Abre uma conversa do ZapChat para o jogador ler e responder.
     *
     * <p>Na primeira abertura de uma conversa {@code UNREAD}, promove o status para {@code IN_PROGRESS}.
     * Devolve o histórico de balões e apenas os rótulos das escolhas do nó atual.</p>
     *
     * @param sessionId UUID da sessão ativa.
     * @param threadId  ID da conversa dentro do episódio.
     * @return Visão ativa da conversa com mensagens e opções disponíveis.
     */
    @Transactional
    public ActiveZapThreadResponse openThread(UUID sessionId, String threadId) {
        EpisodeSession session = requireSession(sessionId);
        EpisodeDefinition def = loadDefinition(session.getEpisodeId());
        ThreadDefinition threadDef = findThreadDef(def, threadId);
        SessionThreadState entity = requireThreadState(sessionId, threadId);

        if ("UNREAD".equals(entity.getStatus())) {
            entity.setStatus("IN_PROGRESS");
            entity.setUpdatedAt(OffsetDateTime.now());
            entity = threadStateRepository.save(entity);
            log.info("[THREAD_OPEN] sessionId={} threadId={} status=IN_PROGRESS", sessionId, threadId);
        }

        return toActiveThreadResponse(threadDef, toSnapshot(entity));
    }

    /**
     * Processa a escolha do jogador em uma conversa e avança a máquina de estados.
     *
     * <p>Se a escolha acionar {@code triggerSms2Fa}, retorna o SMS 2FA para o frontend exibir
     * a notificação push em tempo real. Se a escolha encerrar o caso ({@code newlyResolved}),
     * grava imediatamente o desfecho anônimo no {@link AnalyticsService}.</p>
     *
     * @param sessionId UUID da sessão ativa.
     * @param threadId  ID da conversa.
     * @param choiceId  ID da opção escolhida pelo jogador.
     * @return Novo estado da conversa + eventual SMS 2FA disparado neste turno.
     */
    @Transactional
    public ReplyResponse reply(UUID sessionId, String threadId, String choiceId) {
        EpisodeSession session = requireSession(sessionId);
        EpisodeDefinition def = loadDefinition(session.getEpisodeId());
        ThreadDefinition threadDef = findThreadDef(def, threadId);
        SessionThreadState entity = requireThreadState(sessionId, threadId);

        ThreadStateSnapshot current = toSnapshot(entity);
        EpisodeStateMachine.TransitionOutcome transition =
                stateMachine.applyReply(threadDef, current, choiceId, def.live2faSms());

        ThreadStateSnapshot next = transition.updatedState();
        entity.setCurrentNodeId(next.currentNodeId());
        entity.setStatus(next.status());
        entity.setOutcome(next.outcome());
        entity.setResolvedActionLabel(next.resolvedActionLabel());
        entity.setMessages(new SessionThreadState.ChatHistory(next.messages()));
        entity.setSmsTriggered(next.smsTriggered());
        entity.setUpdatedAt(OffsetDateTime.now());
        threadStateRepository.save(entity);

        if (transition.incomingSmsPush() != null) {
            log.info("[SMS_2FA_PUSH] sessionId={} threadId={} sender={}",
                    sessionId, threadId, transition.incomingSmsPush().sender());
        }

        if (transition.newlyResolved()) {
            log.info("[THREAD_RESOLVED] sessionId={} threadId={} outcome={} usedInspector={}",
                    sessionId, threadId, next.outcome(), next.usedInspector());
            analyticsService.recordOutcome(
                    session.getId(),
                    session.getEpisodeId(),
                    threadDef,
                    next.outcome(),
                    session.getAttemptNumber(),
                    next.usedInspector()
            );
        }

        return new ReplyResponse(
                toActiveThreadResponse(threadDef, next),
                transition.incomingSmsPush()
        );
    }

    /**
     * Marca que o jogador abriu a Lupa de Inspeção na conversa (usado para medir comportamento investigativo).
     *
     * @param sessionId UUID da sessão ativa.
     * @param threadId  ID da conversa inspecionada.
     */
    @Transactional
    public void markInspectorUsed(UUID sessionId, String threadId) {
        SessionThreadState entity = requireThreadState(sessionId, threadId);
        if (!entity.isUsedInspector()) {
            entity.setUsedInspector(true);
            entity.setUpdatedAt(OffsetDateTime.now());
            threadStateRepository.save(entity);
            log.info("[INSPECTOR_USED] sessionId={} threadId={}", sessionId, threadId);
        }
    }

    /**
     * Marca que o jogador consultou o App do Banco/Pix durante a sessão.
     *
     * @param sessionId UUID da sessão ativa.
     */
    @Transactional
    public void markBankChecked(UUID sessionId) {
        EpisodeSession session = requireSession(sessionId);
        if (!session.isBankChecked()) {
            session.setBankChecked(true);
            sessionRepository.save(session);
        }
    }

    /**
     * Simula a consulta de titularidade de uma chave Pix dentro do App do Banco do episódio,
     * permitindo ao jogador checar se a chave pertence mesmo a quem pediu o dinheiro no ZapChat.
     *
     * @param sessionId UUID da sessão ativa.
     * @param rawKey    Chave Pix digitada ou colada pelo jogador.
     * @return Registro fictício do titular ou mensagem orientativa caso não conste no episódio.
     */
    public PixDirectoryEntry lookupPixKey(UUID sessionId, String rawKey) {
        EpisodeSession session = requireSession(sessionId);
        EpisodeDefinition def = loadDefinition(session.getEpisodeId());
        String cleaned = rawKey == null ? "" : rawKey.trim().toLowerCase();

        if (def.pixDirectory() != null) {
            for (PixDirectoryEntry entry : def.pixDirectory()) {
                if (cleaned.contains(entry.key().toLowerCase()) || entry.key().toLowerCase().contains(cleaned)) {
                    return entry;
                }
            }
        }

        return new PixDirectoryEntry(
                rawKey == null ? "" : rawKey.trim(),
                "Chave não encontrada nos casos ativos",
                "Simulador Banco Seguro",
                "Experimente consultar a chave recebida no ZapChat."
        );
    }

    /**
     * Gera e libera o Dossiê Final (Flashcards de Autópsia + placar + evolução entre tentativas).
     *
     * <p>Regra anti-spoiler: lança {@link BusinessRuleException} se qualquer conversa com
     * {@code requiresDecision = true} ainda não estiver {@code RESOLVED}. Na primeira chamada
     * concluída, marca a sessão como {@code completed = true} com o {@code scorePct} final.</p>
     *
     * @param sessionId UUID da sessão ativa.
     * @return Dossiê completo com 1 flashcard por conversa avaliada e comparativo com tentativa anterior.
     */
    @Transactional
    public FinalDossierResponse getFinalDossier(UUID sessionId) {
        EpisodeSession session = requireSession(sessionId);
        EpisodeDefinition def = loadDefinition(session.getEpisodeId());
        List<SessionThreadState> states = threadStateRepository.findBySessionIdOrderByUpdatedAtAsc(sessionId);

        Map<String, SessionThreadState> stateMap = new HashMap<>();
        for (var s : states) {
            stateMap.put(s.getThreadId(), s);
        }

        List<FlashcardAutopsyResponse> cards = new ArrayList<>();
        for (ThreadDefinition threadDef : def.threads()) {
            if (!threadDef.requiresDecision()) continue;
            SessionThreadState state = stateMap.get(threadDef.threadId());
            if (state == null || !"RESOLVED".equals(state.getStatus())) {
                throw new BusinessRuleException("Resolva todas as conversas antes de abrir o Dossiê Final.");
            }
            boolean succeeded = EpisodeStateMachine.isSuccessfulOutcome(state.getOutcome());
            cards.add(new FlashcardAutopsyResponse(
                    threadDef.threadId(),
                    threadDef.caseTitle(),
                    threadDef.avatarId(),
                    Boolean.TRUE.equals(threadDef.wasScam()),
                    state.getOutcome(),
                    succeeded,
                    threadDef.badgeLabel(),
                    threadDef.highlightedQuote(),
                    threadDef.highlightPhrase(),
                    threadDef.shortTakeaway(),
                    threadDef.realWorldTip(),
                    threadDef.triggers(),
                    threadDef.source()
            ));
        }

        int totalCases = cards.size();
        int correctCount = (int) cards.stream().filter(FlashcardAutopsyResponse::playerSucceeded).count();
        int scorePct = totalCases == 0 ? 0 : (int) Math.round((correctCount * 100.0) / totalCases);

        if (!session.isCompleted()) {
            session.setCompleted(true);
            session.setScorePct(scorePct);
            session.setCompletedAt(OffsetDateTime.now());
            sessionRepository.save(session);
        }

        log.info("[DOSSIER_RELEASED] sessionId={} episode={} attempt={} scorePct={}% ({}/{})",
                session.getId(), def.slug(), session.getAttemptNumber(), scorePct, correctCount, totalCases);

        Integer previousScore = sessionRepository
                .findPreviousCompletedScore(session.getClientToken(), session.getEpisodeId(), session.getId())
                .orElse(null);

        String shieldLevel = scorePct == 100
                ? "Olhar Blindado"
                : scorePct >= 66 ? "Quase lá — Atenção Afiada" : "Sinal de Alerta — Vale Rejogar!";

        String shieldMessage = scorePct == 100
                ? "Você percebeu os sinais de golpe, protegeu seu 2FA e reconheceu a mensagem legítima!"
                : "Passe pelos flashcards para ver exatamente onde o golpista tentou te apressar — e tente de novo para testar outros caminhos.";

        return new FinalDossierResponse(
                session.getId(),
                def.title(),
                session.getAttemptNumber(),
                previousScore,
                scorePct,
                correctCount,
                totalCases,
                shieldLevel,
                shieldMessage,
                cards
        );
    }

    /**
     * Monta o snapshot consolidado do celular (threads com preview do último balão, contagem de
     * decisões pendentes, SMS acumulados caso o 2FA tenha disparado e transações bancárias).
     */
    private SessionStateResponse buildSessionStateResponse(
            EpisodeSession session,
            EpisodeDefinition def,
            List<SessionThreadState> states
    ) {
        Map<String, SessionThreadState> stateMap = new HashMap<>();
        for (var s : states) {
            stateMap.put(s.getThreadId(), s);
        }

        List<ZapThreadSummaryResponse> threadSummaries = new ArrayList<>();
        int resolvedCount = 0;
        int totalDecisionCount = 0;
        boolean sms2faTriggered = false;

        for (ThreadDefinition threadDef : def.threads()) {
            SessionThreadState entity = stateMap.get(threadDef.threadId());
            if (entity == null) continue;
            if (entity.isSmsTriggered()) {
                sms2faTriggered = true;
            }
            if (threadDef.requiresDecision()) {
                totalDecisionCount++;
                if ("RESOLVED".equals(entity.getStatus())) {
                    resolvedCount++;
                }
            }
            List<ChatBubbleDto> msgs = entity.messageItems();
            ChatBubbleDto last = msgs.isEmpty() ? null : msgs.get(msgs.size() - 1);
            threadSummaries.add(new ZapThreadSummaryResponse(
                    threadDef.threadId(),
                    threadDef.title(),
                    threadDef.subtitle(),
                    threadDef.avatarId(),
                    threadDef.isGroup(),
                    threadDef.requiresDecision(),
                    last != null ? last.text() : "",
                    last != null ? last.timestamp() : "14:24",
                    entity.getStatus(),
                    entity.getResolvedActionLabel()
            ));
        }

        List<SmsMessageDto> smsMessages = new ArrayList<>();
        if (sms2faTriggered && def.live2faSms() != null) {
            smsMessages.add(def.live2faSms());
        }
        if (def.initialSms() != null) {
            smsMessages.addAll(def.initialSms());
        }

        int unreadSms = (int) smsMessages.stream().filter(SmsMessageDto::unread).count();

        return new SessionStateResponse(
                session.getId(),
                session.getEpisodeId(),
                def.title(),
                def.subtitle(),
                session.getAttemptNumber(),
                resolvedCount,
                totalDecisionCount,
                threadSummaries,
                smsMessages,
                unreadSms,
                def.bankTransactions() != null ? def.bankTransactions() : List.of()
        );
    }

    /** Converte o snapshot interno de uma thread para o DTO de visualização ativa no ZapChat. */
    private ActiveZapThreadResponse toActiveThreadResponse(ThreadDefinition def, ThreadStateSnapshot state) {
        return new ActiveZapThreadResponse(
                def.threadId(),
                def.title(),
                def.subtitle(),
                def.avatarId(),
                def.isGroup(),
                def.requiresDecision(),
                state.messages(),
                stateMachine.availableChoices(def, state),
                "RESOLVED".equals(state.status()),
                state.resolvedActionLabel()
        );
    }

    private EpisodeSession requireSession(UUID sessionId) {
        return sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada: " + sessionId));
    }

    private SessionThreadState requireThreadState(UUID sessionId, String threadId) {
        return threadStateRepository.findBySessionIdAndThreadId(sessionId, threadId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversa não encontrada na sessão: " + threadId));
    }

    private EpisodeDefinition loadDefinition(UUID episodeId) {
        return episodeRepository.findById(episodeId)
                .orElseThrow(() -> new ResourceNotFoundException("Episódio não encontrado: " + episodeId))
                .getDefinition();
    }

    private ThreadDefinition findThreadDef(EpisodeDefinition def, String threadId) {
        return def.threads().stream()
                .filter(t -> t.threadId().equals(threadId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Thread não encontrada: " + threadId));
    }

    /** Adapta a entidade persistida {@link SessionThreadState} para o snapshot usado pela máquina de estados. */
    private ThreadStateSnapshot toSnapshot(SessionThreadState entity) {
        return new ThreadStateSnapshot(
                entity.getThreadId(),
                entity.getCurrentNodeId(),
                entity.getStatus(),
                entity.getOutcome(),
                entity.getResolvedActionLabel(),
                entity.isUsedInspector(),
                entity.messageItems(),
                entity.isSmsTriggered()
        );
    }
}

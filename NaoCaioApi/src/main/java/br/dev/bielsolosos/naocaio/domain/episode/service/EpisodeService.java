package br.dev.bielsolosos.naocaio.domain.episode.service;

import br.dev.bielsolosos.naocaio.api.model.episode.*;
import br.dev.bielsolosos.naocaio.core.exception.BusinessRuleException;
import br.dev.bielsolosos.naocaio.core.exception.ResourceNotFoundException;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.CommunityStatsRepository;
import br.dev.bielsolosos.naocaio.domain.analytics.repository.CommunityStatsRepository.EpisodePlayStatistics;
import br.dev.bielsolosos.naocaio.domain.campaign.repository.CampaignRepository;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition;
import br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeDefinition.*;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeStateMachine;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeStateMachine.ThreadStateSnapshot;
import br.dev.bielsolosos.naocaio.domain.episode.gameplay.EpisodeStateMachine.TransitionOutcome;
import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession;
import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession.CaseResult;
import br.dev.bielsolosos.naocaio.domain.episode.model.GameSession.SessionAction;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.GameSessionRepository;
import br.dev.bielsolosos.naocaio.domain.episode.repository.EpisodeTemplateRepository.SummaryView;
import br.dev.bielsolosos.naocaio.domain.notification.event.AppActivityEvent;
import org.slf4j.MDC;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

/**
 * Orquestra o episódio jogável sem entregar o gabarito junto com a prova.
 *
 * <p>
 * O template versionado fornece as regras; {@link EpisodeStateMachine} valida
 * cada
 * escolha; {@link GameSessionRepository} guarda o estado, o histórico de ações e os
 * resultados em <strong>um documento por partida</strong>. Assim, uma versão
 * nova do
 * grafo não troca as respostas no meio da partida de ninguém.
 * </p>
 *
 * <h3>Fluxo da partida</h3>
 * <ol>
 * <li>{@link #startSession} escolhe a versão publicada e inicia as
 * conversas.</li>
 * <li>{@link #openThread} e as ações de inspeção registram o que foi
 * investigado.</li>
 * <li>{@link #reply} passa pela máquina de estados e grava resposta, próximo nó
 * e eventual resultado juntos; o SMS 2FA chega como efeito da escolha.</li>
 * <li>{@link #getFinalDossier} só revela o gabarito depois das decisões
 * obrigatórias.</li>
 * </ol>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EpisodeService {
    private final GameSessionRepository sessionRepository;
    private final EpisodeCatalogService catalogService;
    private final EpisodeTemplateRepository templateRepository;
    private final CommunityStatsRepository communityStatsRepository;
    private final CampaignRepository campaignRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final EpisodeStateMachine stateMachine = new EpisodeStateMachine();

    /**
     * Lista apenas a revisão publicada mais recente de cada episódio.
     * A projeção contém metadados, nunca o grafo com as respostas.
     *
     * @return catálogo público, com um item por slug.
     */
    public List<EpisodeSummaryResponse> listEpisodes() {
        List<EpisodeSummaryResponse> episodes = new ArrayList<>();
        Set<String> listedSlugs = new HashSet<>();

        for (SummaryView publishedEpisode : catalogService.getPublishedEpisodes()) {
            if (!listedSlugs.add(publishedEpisode.getSlug()))
                continue;

            episodes.add(new EpisodeSummaryResponse(publishedEpisode.getId(), publishedEpisode.getSlug(),
                    publishedEpisode.getTitle(), publishedEpisode.getSubtitle(), publishedEpisode.isOfficial()));
        }

        return episodes;
    }

    /**
     * Feed / Leaderboard público dos episódios publicados, combinando autoria e métricas reais de jogadas.
     */
    public List<CommunityEpisodeFeedItemResponse> listCommunityFeed() {
        Map<String, EpisodePlayStatistics> statsBySlug = new HashMap<>();
        for (EpisodePlayStatistics stat : communityStatsRepository.aggregateByEpisodeSlug()) {
            statsBySlug.put(stat.getSlug(), stat);
        }

        List<CommunityEpisodeFeedItemResponse> items = new ArrayList<>();
        Set<String> seenSlugs = new HashSet<>();
        for (SummaryView published : catalogService.getPublishedEpisodes()) {
            if (!seenSlugs.add(published.getSlug())) {
                continue;
            }
            EpisodePlayStatistics stat = statsBySlug.get(published.getSlug());
            long totalPlays = stat != null ? stat.getTotalPlays() : 0L;
            long completedPlays = stat != null ? stat.getCompletedPlays() : 0L;
            int avgScore = stat != null && stat.getAverageScorePct() != null
                    ? (int) Math.round(stat.getAverageScorePct())
                    : 0;
            String author = published.isOfficial()
                    ? "Equipe NãoCaio"
                    : (published.getAuthorDisplayName() != null ? published.getAuthorDisplayName() : "Comunidade");

            items.add(new CommunityEpisodeFeedItemResponse(
                    published.getId(),
                    published.getSlug(),
                    published.getTitle(),
                    published.getSubtitle(),
                    published.isOfficial(),
                    author,
                    totalPlays,
                    completedPlays,
                    avgScore
            ));
        }

        items.sort(Comparator.comparingLong(CommunityEpisodeFeedItemResponse::totalPlays).reversed()
                .thenComparing(CommunityEpisodeFeedItemResponse::official).reversed());
        return items;
    }

    public SessionStateResponse startSession(String slug, String clientToken) {
        return startSession(slug, clientToken, null, null, null);
    }

    public SessionStateResponse startSession(String slug, String clientToken, UUID draftId, UUID userId) {
        return startSession(slug, clientToken, draftId, userId, null);
    }

    public SessionStateResponse startSession(String slug, String clientToken, UUID draftId, UUID userId,
                                             String campaignSlug) {
        return startSession(slug, clientToken, draftId, userId, campaignSlug, false);
    }

    public SessionStateResponse startSession(String slug, String clientToken, UUID draftId, UUID userId,
                                             String campaignSlug, boolean telemetryConsent) {
        boolean practiceDraft = draftId != null;

        EpisodeTemplate episodeTemplate;
        if (practiceDraft) {
            if (userId == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Faça login para testar seus rascunhos no simulador.");
            }
            episodeTemplate = templateRepository.findById(draftId)
                    .orElseThrow(() -> new ResourceNotFoundException("Rascunho não encontrado."));
            if (!userId.equals(episodeTemplate.getAuthorUserId())) {
                throw new BusinessRuleException("Você só pode testar seus próprios rascunhos.");
            }
        } else {
            episodeTemplate = catalogService.getEpisodeTemplate(slug);
            if (!episodeTemplate.isOfficial() && userId == null && !playedThroughCampaign(slug, campaignSlug)) {

                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Faça login para jogar episódios criados pela comunidade.");
            }
            
            if (episodeTemplate.getEffectiveVisibility() == EpisodeTemplate.Visibility.PRIVATE && (userId == null || !userId.equals(episodeTemplate.getAuthorUserId()))) {
                throw new BusinessRuleException("Este episódio é privado e só pode ser jogado pelo autor.");
            }
        }

        EpisodeDefinition episodeDefinition = episodeTemplate.getDefinition();

        String normalizedClientToken = clientToken == null || clientToken.isBlank()
                ? "anon-" + UUID.randomUUID()
                : clientToken.trim();

        List<ThreadStateSnapshot> initialThreadStates = episodeDefinition.threads().stream()
                .map(stateMachine::initializeThread)
                .toList();

        // O índice único impede duas tentativas simultâneas de receber o mesmo número.
        for (int retry = 0; retry < 5; retry++) {
            GameSession session = new GameSession(UUID.randomUUID(), episodeTemplate, normalizedClientToken,
                    userId, nextAttemptNumber(normalizedClientToken, episodeTemplate.getId()),
                    practiceDraft, telemetryConsent, initialThreadStates);

            try {
                sessionRepository.insert(session);
                MDC.put("sessionId", session.getId().toString());
                log.info("[SESSION_START] episode={} attempt={} userId={} draft={}",
                        episodeTemplate.getSlug(), session.getAttemptNumber(), userId, practiceDraft);
                MDC.remove("sessionId");
                if (!practiceDraft) {
                    eventPublisher.publishEvent(new AppActivityEvent("SESSION_STARTED",
                            episodeTemplate.getSlug() + " tentativa #" + session.getAttemptNumber()));
                }
                return buildSessionStateResponse(session);
            } catch (DuplicateKeyException ex) {
                log.warn("[SESSION_RETRY] episodeId={} retry={} reason=duplicate_attempt_number",
                        episodeTemplate.getId(), retry + 1);
            }
        }
        throw new BusinessRuleException("Não foi possível iniciar a tentativa. Tente novamente.");
    }

    /**
     * Retoma o celular a partir do documento salvo e do template da revisão
     * original.
     *
     * @param sessionId ID da partida.
     * @return estado atual dos apps, sem expor o grafo inteiro.
     */
    public SessionStateResponse getSessionState(UUID sessionId) {
        return buildSessionStateResponse(requireSession(sessionId));
    }

    /**
     * Abre a conversa e marca {@code UNREAD -> IN_PROGRESS} só na primeira visita.
     * Grupos informativos e conversas já abertas não geram escrita repetida.
     *
     * @param sessionId ID da partida.
     * @param threadId  conversa dentro do template daquela partida.
     * @return balões e escolhas visíveis, sem destino nem veredito.
     */
    public ActiveZapThreadResponse openThread(UUID sessionId, String threadId) {
        GameSession session = requireSession(sessionId);

        ThreadDefinition threadDefinition = findThreadDefinition(session, threadId);
        ThreadStateSnapshot currentThreadState = findThreadState(session, threadId);

        if ("UNREAD".equals(currentThreadState.status())) {
            currentThreadState = currentThreadState.withStatus("IN_PROGRESS");

            saveProgress(session.withProgress(replaceThreadState(session, currentThreadState),
                    session.getOutcomes(), new SessionAction("THREAD_OPENED", threadId, null, Instant.now())));
            log.info("[THREAD_OPEN] threadId={} status=IN_PROGRESS", threadId);
        }
        return buildActiveThreadResponse(threadDefinition, currentThreadState);
    }

    /**
     * Aplica uma escolha e salva estado, evento e resultado na mesma escrita.
     *
     * <p>
     * A máquina recusa escolhas inválidas ou repetidas. Quando a conversa termina,
     * o resultado entra em {@code outcomes}; não existe uma segunda gravação de
     * analytics que possa ficar para trás. {@code @Version} impede que duas
     * respostas
     * simultâneas briguem silenciosamente pelo mesmo documento.
     * </p>
     *
     * @param sessionId ID da partida.
     * @param threadId  conversa que recebe a resposta.
     * @param choiceId  opção disponível no nó atual.
     * @return próximo turno e eventual SMS 2FA disparado nesta transição.
     */
    public ReplyResponse reply(UUID sessionId, String threadId, String choiceId) {
        GameSession session = requireSession(sessionId);

        EpisodeDefinition episodeDefinition = findEpisodeDefinition(session);
        ThreadDefinition threadDefinition = findThreadDefinition(episodeDefinition, threadId);
        ThreadStateSnapshot currentThreadState = findThreadState(session, threadId);

        TransitionOutcome transition = stateMachine.applyReply(threadDefinition, currentThreadState, choiceId,
                episodeDefinition.live2faSms());

        ThreadStateSnapshot updatedThreadState = transition.updatedState();
        List<CaseResult> updatedOutcomes = new ArrayList<>(session.getOutcomes());

        if (transition.newlyResolved()) {
            updatedOutcomes.add(new CaseResult(threadId,
                    threadDefinition.caseTitle() != null ? threadDefinition.caseTitle() : threadDefinition.title(),
                    Boolean.TRUE.equals(threadDefinition.wasScam()), updatedThreadState.outcome(),
                    EpisodeStateMachine.isSuccessfulOutcome(updatedThreadState.outcome()),
                    updatedThreadState.usedInspector(),
                    threadDefinition.triggers() != null ? threadDefinition.triggers() : List.of()));
        }

        saveProgress(session.withProgress(replaceThreadState(session, updatedThreadState), updatedOutcomes,
                new SessionAction("REPLY", threadId, choiceId, Instant.now())));

        if (transition.incomingSmsPush() != null) {
            log.info("[SMS_2FA_PUSH] threadId={} sender={}",
                    threadId, transition.incomingSmsPush().sender());
        }
        if (transition.newlyResolved()) {
            log.info("[THREAD_RESOLVED] threadId={} outcome={} usedInspector={}",
                    threadId, updatedThreadState.outcome(), updatedThreadState.usedInspector());
        }
        return new ReplyResponse(buildActiveThreadResponse(threadDefinition, updatedThreadState),
                transition.incomingSmsPush());
    }

    /**
     * Registra a primeira utilização da lupa na conversa para o diagnóstico final.
     * Chamadas seguintes não multiplicam o mesmo evento como coelhos.
     */
    public void markInspectorUsed(UUID sessionId, String threadId) {
        GameSession session = requireSession(sessionId);
        ThreadStateSnapshot currentThreadState = findThreadState(session, threadId);
        if (currentThreadState.usedInspector())
            return;

        ThreadStateSnapshot updatedThreadState = currentThreadState.withUsedInspector(true);
        saveProgress(session.withProgress(replaceThreadState(session, updatedThreadState),
                session.getOutcomes(), new SessionAction("INSPECTED", threadId, null, Instant.now())));
        log.info("[INSPECTOR_USED] threadId={}", threadId);
    }

    /**
     * Marca a primeira visita ao app bancário; novas visitas não duplicam o
     * registro.
     */
    public void markBankChecked(UUID sessionId) {
        GameSession session = requireSession(sessionId);
        if (!session.isBankChecked()) {
            saveProgress(session.withBankChecked());
            log.info("[BANK_CHECKED]");
        }
    }

    /**
     * Consulta o diretório Pix fictício do template da partida.
     * Registra apenas que houve uma consulta: a chave digitada não vai para a
     * telemetria, porque investigar golpe não é convite para colecionar dados.
     *
     * @return titular fictício ou orientação quando a chave não estiver no
     *         episódio.
     */
    public PixDirectoryEntry lookupPixKey(UUID sessionId, String rawKey) {
        GameSession session = requireSession(sessionId);
        EpisodeDefinition episodeDefinition = findEpisodeDefinition(session);
        saveProgress(session.withProgress(session.getThreads(), session.getOutcomes(),
                new SessionAction("PIX_LOOKUP", null, null, Instant.now())));

        String normalizedKey = rawKey == null ? "" : rawKey.trim().toLowerCase(Locale.ROOT);
        if (!normalizedKey.isEmpty() && episodeDefinition.pixDirectory() != null) {
            for (PixDirectoryEntry directoryEntry : episodeDefinition.pixDirectory()) {
                String directoryKey = directoryEntry.key().toLowerCase(Locale.ROOT);
                if (normalizedKey.contains(directoryKey) || directoryKey.contains(normalizedKey)) {
                    log.info("[PIX_LOOKUP] found=true");
                    return directoryEntry;
                }
            }
        }
        log.info("[PIX_LOOKUP] found=false");
        return new PixDirectoryEntry(rawKey == null ? "" : rawKey.trim(),
                "Chave não encontrada nos casos ativos", "Simulador Banco Seguro",
                "Experimente consultar a chave recebida no ZapChat.");
    }

    /**
     * Libera autópsia, placar e comparação com a última partida concluída na mesma
     * revisão.
     * Não abre enquanto existir conversa obrigatória pendente: spoiler só depois do
     * jogo.
     * A primeira consulta conclui a sessão; as seguintes apenas releem o resultado.
     *
     * @param sessionId ID da partida finalizada.
     * @return flashcards e diagnóstico da versão efetivamente jogada.
     */
    public FinalDossierResponse getFinalDossier(UUID sessionId) {
        GameSession session = requireSession(sessionId);
        EpisodeDefinition episodeDefinition = findEpisodeDefinition(session);
        List<FlashcardAutopsyResponse> flashcards = new ArrayList<>();

        for (ThreadDefinition threadDefinition : episodeDefinition.threads()) {
            if (!threadDefinition.requiresDecision())
                continue;

            ThreadStateSnapshot threadState = findThreadState(session, threadDefinition.threadId());
            if (!"RESOLVED".equals(threadState.status())) {
                throw new BusinessRuleException("Resolva todas as conversas antes de abrir o Dossiê Final.");
            }

            flashcards.add(new FlashcardAutopsyResponse(threadDefinition.threadId(),
                    threadDefinition.caseTitle(), threadDefinition.avatarId(),
                    Boolean.TRUE.equals(threadDefinition.wasScam()), threadState.outcome(),
                    EpisodeStateMachine.isSuccessfulOutcome(threadState.outcome()), threadDefinition.badgeLabel(),
                    threadDefinition.highlightedQuote(), threadDefinition.highlightPhrase(),
                    threadDefinition.shortTakeaway(), threadDefinition.realWorldTip(),
                    threadDefinition.triggers(), threadDefinition.source()));
        }

        int correctAnswers = (int) flashcards.stream().filter(FlashcardAutopsyResponse::playerSucceeded).count();
        int scorePercentage = flashcards.isEmpty() ? 0 : (int) Math.round(correctAnswers * 100.0 / flashcards.size());

        if (!session.isCompleted()) {
            saveProgress(session.withCompletion(scorePercentage));
            if (!session.isPracticeDraft()) {
                eventPublisher.publishEvent(new AppActivityEvent("SESSION_COMPLETED",
                        episodeDefinition.slug() + " tentativa #" + session.getAttemptNumber() + " placar=" + scorePercentage + "%"));
            }
        }

        log.info("[DOSSIER_RELEASED] episode={} attempt={} scorePct={}% ({}/{})",
                episodeDefinition.slug(), session.getAttemptNumber(), scorePercentage,
                correctAnswers, flashcards.size());

        Integer previousScore = findPreviousScore(session);

        String shieldLevel = scorePercentage == 100 ? "Olhar Blindado" : scorePercentage >= 66 ? "Quase lá — Atenção Afiada" : "Sinal de Alerta — Vale Rejogar!";

        String shieldMessage = scorePercentage == 100
                ? "Você percebeu os sinais de golpe, protegeu seu 2FA e reconheceu a mensagem legítima!"
                : "Passe pelos flashcards para ver exatamente onde o golpista tentou te apressar — e tente de novo para testar outros caminhos.";
                
        return new FinalDossierResponse(session.getId(), episodeDefinition.title(), session.getAttemptNumber(),
                previousScore, scorePercentage, correctAnswers, flashcards.size(), shieldLevel, shieldMessage,
                flashcards);
    }

    /**
     * Constrói a visão segura do celular, juntando snapshot e template sem revelar
     * respostas.
     */
    private SessionStateResponse buildSessionStateResponse(GameSession session) {
        EpisodeDefinition episodeDefinition = findEpisodeDefinition(session);
        List<ZapThreadSummaryResponse> threadSummaries = new ArrayList<>();
        int resolvedDecisions = 0;
        int totalDecisions = 0;
        boolean smsTriggered = false;

        for (ThreadDefinition threadDefinition : episodeDefinition.threads()) {
            ThreadStateSnapshot threadState = findThreadState(session, threadDefinition.threadId());
            smsTriggered |= threadState.smsTriggered();
            if (threadDefinition.requiresDecision()) {
                totalDecisions++;
                if ("RESOLVED".equals(threadState.status()))
                    resolvedDecisions++;
            }

            ChatBubbleDto lastMessage = threadState.messages().isEmpty()
                    ? null
                    : threadState.messages().get(threadState.messages().size() - 1);
            threadSummaries.add(new ZapThreadSummaryResponse(threadDefinition.threadId(), threadDefinition.title(),
                    threadDefinition.subtitle(), threadDefinition.avatarId(), threadDefinition.isGroup(),
                    threadDefinition.requiresDecision(), lastMessage != null ? lastMessage.text() : "",
                    lastMessage != null ? lastMessage.timestamp() : "14:24", threadState.status(),
                    threadState.resolvedActionLabel()));
        }

        List<SmsMessageDto> smsMessages = new ArrayList<>();
        if (smsTriggered && episodeDefinition.live2faSms() != null)
            smsMessages.add(episodeDefinition.live2faSms());
        if (episodeDefinition.initialSms() != null)
            smsMessages.addAll(episodeDefinition.initialSms());

        return new SessionStateResponse(session.getId(), episodeDefinition.id(), episodeDefinition.title(),
                episodeDefinition.subtitle(), session.getAttemptNumber(), resolvedDecisions, totalDecisions,
                threadSummaries, smsMessages,
                (int) smsMessages.stream().filter(SmsMessageDto::unread).count(),
                episodeDefinition.bankTransactions() != null ? episodeDefinition.bankTransactions() : List.of(),
                episodeDefinition.scenarioIntro() != null ? episodeDefinition.scenarioIntro()
                        : new EpisodeDefinition.ScenarioIntro(
                                "Você está usando um celular simulado no NãoCaio.",
                                episodeDefinition.subtitle(),
                                "Observe as conversas e as pistas antes de decidir como responder."));
    }

    /** Entrega somente escolhas visíveis; o destino continua no servidor. */
    private ActiveZapThreadResponse buildActiveThreadResponse(ThreadDefinition threadDefinition,
            ThreadStateSnapshot threadState) {
        return new ActiveZapThreadResponse(threadDefinition.threadId(), threadDefinition.title(),
                threadDefinition.subtitle(), threadDefinition.avatarId(), threadDefinition.isGroup(),
                threadDefinition.requiresDecision(), threadState.messages(),
                stateMachine.availableChoices(threadDefinition, threadState),
                "RESOLVED".equals(threadState.status()), threadState.resolvedActionLabel());
    }

    private ThreadDefinition findThreadDefinition(GameSession session, String threadId) {
        return findThreadDefinition(findEpisodeDefinition(session), threadId);
    }

    private ThreadDefinition findThreadDefinition(EpisodeDefinition episodeDefinition, String threadId) {
        return episodeDefinition.threads().stream()
                .filter(threadDefinition -> threadDefinition.threadId().equals(threadId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Thread não encontrada: " + threadId));
    }

    private ThreadStateSnapshot findThreadState(GameSession session, String threadId) {
        return session.getThreads().stream()
                .filter(threadState -> threadState.threadId().equals(threadId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Conversa não encontrada na sessão: " + threadId));
    }

    private List<ThreadStateSnapshot> replaceThreadState(GameSession session, ThreadStateSnapshot updatedThreadState) {
        return session.getThreads().stream()
                .map(threadState -> threadState.threadId().equals(updatedThreadState.threadId())
                        ? updatedThreadState
                        : threadState)
                .toList();
    }

    /**
     * Busca a versão original, não a mais recente publicada enquanto alguém jogava.
     */
    private EpisodeDefinition findEpisodeDefinition(GameSession session) {
        return catalogService.getEpisodeTemplate(session.getEpisodeId()).getDefinition();
    }

    /** Documento completo só é necessário quando alguém está jogando. */
    private GameSession requireSession(UUID sessionId) {
        return sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada: " + sessionId));
    }

    /** Projeção leve; o índice único resolve disputas entre partidas simultâneas. */
    private int nextAttemptNumber(String clientToken, UUID episodeId) {
        return sessionRepository
                .findFirstByClientTokenAndEpisodeIdOrderByAttemptNumberDesc(clientToken, episodeId)
                .map(previousAttempt -> previousAttempt.getAttemptNumber() + 1)
                .orElse(1);
    }

    /** Placar da tentativa concluída anterior nesta mesma revisão. */
    private Integer findPreviousScore(GameSession session) {
        return sessionRepository
                .findFirstByClientTokenAndEpisodeIdAndCompletedTrueAndAttemptNumberLessThanOrderByAttemptNumberDesc(
                        session.getClientToken(), session.getEpisodeId(), session.getAttemptNumber())
                .map(GameSessionRepository.ScoreView::getScorePct)
                .orElse(null);
    }

    /**
     * Episódio de comunidade pode ser aberto sem cadastro quando a pessoa veio
     * pelo link de uma campanha publicada que o inclui.
     */
    private boolean playedThroughCampaign(String episodeSlug, String campaignSlug) {
        if (campaignSlug == null || campaignSlug.isBlank()) {
            return false;
        }
        return campaignRepository.findBySlugAndPublishedTrue(campaignSlug.trim())
                .filter(campaign -> campaign.getEpisodeSlugs() != null
                        && campaign.getEpisodeSlugs().contains(episodeSlug))
                .isPresent();
    }

    /** O @Version recusa quem tenta sobrescrever a decisão de outra aba. */
    private void saveProgress(GameSession updatedSession) {
        try {
            sessionRepository.save(updatedSession);
        } catch (OptimisticLockingFailureException ex) {
            log.warn("[SESSION_CONFLICT] version={}", updatedSession.getVersion());
            throw new BusinessRuleException("A sessão mudou. Atualize a partida e tente novamente.");
        }
    }
}

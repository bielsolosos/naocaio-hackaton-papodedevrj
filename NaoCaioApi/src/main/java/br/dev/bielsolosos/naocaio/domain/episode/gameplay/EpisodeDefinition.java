package br.dev.bielsolosos.naocaio.domain.episode.gameplay;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Representa a definição completa e imutável de um Episódio jogável no NãoCaio,
 * carregada dos arquivos de seed em {@code resources/seed/*.json} e guardada
 * na coleção de templates MongoDB, referenciada pelas sessões.
 *
 * <h3>Por que este POJO/Record é profundamente aninhado?</h3>
 * <ul>
 *   <li><b>Contrato único (Seed = Builder = Radar):</b> tanto os episódios oficiais quanto
 *       os criados pelo Episode Builder ou rascunhados pelo Radar compartilham exatamente
 *       a mesma árvore JSON.</li>
 *   <li><b>Persistência orientada a documento:</b> cada episódio é um grafo
 *       autocontido de conversas, nós, escolhas, SMS e dados bancários fictícios. Guardar
 *       essa árvore em {@code definition_json} evita explodir o banco em dezenas de tabelas
 *       e joins, mantendo o carregamento de sessão em 1 única leitura.</li>
 *   <li><b>Anti-spoiler:</b> o cliente nunca recebe este objeto inteiro — o {@code EpisodeService}
 *       e a {@link EpisodeStateMachine} filtram apenas o nó atual e só revelam vereditos e
 *       flashcards após todas as decisões serem concluídas.</li>
 * </ul>
 *
 * @param id               Identificador único do episódio (ex.: {@code "ep-sexta-feira-no-zap"}).
 * @param slug             Identificador amigável usado na URL/API (ex.: {@code "sexta-feira-no-zap"}).
 * @param title            Título exibido no topo do simulador.
 * @param subtitle         Descrição curta orientando o jogador sobre o desafio.
 * @param threads          Lista de conversas (grupos informativos + chats que exigem decisão).
 * @param initialSms       Mensagens SMS já presentes na caixa de entrada ao iniciar o episódio.
 * @param live2faSms       SMS de código 2FA disparado em tempo real quando uma escolha ativa {@code triggerSms2Fa}.
 * @param bankTransactions Lançamentos fictícios exibidos no extrato do App do Banco/Pix simulado.
 * @param pixDirectory     Diretório de chaves Pix consultáveis no App do Banco para desmascarar laranjas.
 * @param scenarioIntro    Contexto sem spoilers exibido antes de abrir o celular simulado.
 */
public record EpisodeDefinition(
        UUID id,
        String slug,
        String title,
        String subtitle,
        List<ThreadDefinition> threads,
        List<SmsMessageDto> initialSms,
        SmsMessageDto live2faSms,
        List<BankTransactionDto> bankTransactions,
        List<PixDirectoryEntry> pixDirectory,
        ScenarioIntro scenarioIntro
) {

    /** Compatibilidade com definições e testes que ainda não informam a introdução. */
    public EpisodeDefinition(UUID id, String slug, String title, String subtitle,
                             List<ThreadDefinition> threads, List<SmsMessageDto> initialSms,
                             SmsMessageDto live2faSms, List<BankTransactionDto> bankTransactions,
                             List<PixDirectoryEntry> pixDirectory) {
        this(id, slug, title, subtitle, threads, initialSms, live2faSms, bankTransactions, pixDirectory, null);
    }

    /** Contexto narrativo curto, sem revelar o veredito do episódio. */
    public record ScenarioIntro(String persona, String situation, String objective) {}

    /**
     * Define uma conversa dentro do ZapChat simulado.
     *
     * <p>Pode ser um grupo meramente informativo ({@code requiresDecision = false}, onde
     * o jogador coleta pistas como o número real do primo) ou uma conversa interativa
     * ({@code requiresDecision = true}) conduzida pela máquina de estados ({@code nodes})
     * e encerrada em um flashcard de autópsia.</p>
     *
     * @param threadId         ID único da conversa dentro do episódio.
     * @param title            Nome exibido no cabeçalho da conversa.
     * @param subtitle         Subtítulo/número exibido abaixo do nome.
     * @param avatarId         Identificador do avatar sintético ilustrado (zero fotos reais).
     * @param isGroup          Indica se a conversa é um grupo com múltiplos participantes.
     * @param requiresDecision {@code true} se exige decisão do jogador; {@code false} se é só contexto/pista.
     * @param initialMessages  Mensagens estáticas iniciais (usado quando {@code requiresDecision = false}).
     * @param caseTitle        Título do caso exibido no Flashcard final e no Analytics.
     * @param wasScam          {@code true} se a conversa era golpe; {@code false} se era mensagem legítima.
     * @param badgeLabel       Selo visual do Flashcard final (ex.: {@code "🎭 FOTO CLONADA"}).
     * @param highlightedQuote Trecho principal da conversa destacado no Flashcard final.
     * @param highlightPhrase  Frase-chave em destaque dentro do trecho.
     * @param shortTakeaway    Explicação direta (até 2 linhas) do que aconteceu no caso.
     * @param realWorldTip     Orientação prática de segurança para a vida real.
     * @param triggers         Gatilhos psicológicos explorados (ex.: {@code URGENCIA}, {@code ROUBO_2FA}).
     * @param source           Referência oficial (bibliografia) que fundamenta o caso.
     * @param startNodeId      ID do nó inicial na árvore {@code nodes}.
     * @param nodes            Mapa {@code nodeId -> NodeDefinition} formando o grafo de decisão da conversa.
     */
    public record ThreadDefinition(
            String threadId,
            String title,
            String subtitle,
            String avatarId,
            boolean isGroup,
            boolean requiresDecision,
            List<ChatBubbleDto> initialMessages,
            String caseTitle,
            Boolean wasScam,
            String badgeLabel,
            String highlightedQuote,
            String highlightPhrase,
            String shortTakeaway,
            String realWorldTip,
            List<String> triggers,
            OfficialSourceRef source,
            String startNodeId,
            Map<String, NodeDefinition> nodes
    ) {}

    /**
     * Representa um turno (estado) da conversa enviada pelo contato no grafo de decisão.
     *
     * @param nodeId      Identificador do nó dentro da thread.
     * @param text        Texto da mensagem exibida no balão do contato.
     * @param timestamp   Horário fictício exibido no balão (ex.: {@code "14:21"}).
     * @param inspectable Pista opcional revelada quando o jogador clica na Lupa de Inspeção.
     * @param choices     Opções de resposta disponíveis ao jogador neste nó.
     */
    public record NodeDefinition(
            String nodeId,
            String text,
            String timestamp,
            InspectableClueDto inspectable,
            List<ChoiceDefinition> choices
    ) {}

    /**
     * Representa uma escolha possível do jogador em um {@link NodeDefinition}.
     *
     * <p>Uma escolha ou avança para {@code nextNodeId} (conversa continua) ou encerra a
     * conversa definindo {@code outcome} (conversa vai para {@code RESOLVED}).</p>
     *
     * @param choiceId      Identificador único da escolha dentro do nó.
     * @param label         Texto exibido no botão de resposta para o jogador.
     * @param playerEcho    Texto inserido no histórico do chat como fala do jogador (ou ação entre colchetes).
     * @param nextNodeId    Próximo nó da conversa, caso esta escolha não finalize o caso.
     * @param triggerSms2Fa Se {@code true}, dispara a chegada em tempo real do {@code live2faSms}.
     * @param outcome       Desfecho final ({@code SAFE_BLOCKED}, {@code FELL_FOR_SCAM}, {@code SAFE_TRUSTED}, {@code FALSE_ALARM}).
     * @param resolvedLabel Rótulo curto exibido ao jogador após registrar a decisão.
     */
    public record ChoiceDefinition(
            String choiceId,
            String label,
            String playerEcho,
            String nextNodeId,
            Boolean triggerSms2Fa,
            String outcome,
            String resolvedLabel
    ) {}

    /**
     * Balão individual de mensagem renderizado na tela do ZapChat.
     *
     * @param id             Identificador único da mensagem na sessão.
     * @param from           Origem do balão: {@code "contact"}, {@code "player"} ou {@code "system"}.
     * @param senderLabel    Nome do remetente (usado em mensagens de grupo).
     * @param senderAvatarId Avatar do remetente dentro de grupos.
     * @param text           Conteúdo textual da mensagem.
     * @param timestamp      Horário exibido no rodapé do balão.
     * @param inspectable    Pista opcional associada a este balão.
     */
    public record ChatBubbleDto(
            String id,
            String from,
            String senderLabel,
            String senderAvatarId,
            String text,
            String timestamp,
            InspectableClueDto inspectable
    ) {}

    /**
     * Pista investigável pela Lupa de Inspeção antes de o jogador responder.
     *
     * @param id            Identificador da pista.
     * @param label         Texto do botão da lupa (ex.: {@code "Inspecionar foto e número"}).
     * @param highlightText Dado suspeito destacado (ex.: número ou chave Pix).
     * @param clueText      Explicação objetiva revelada ao abrir a lupa.
     */
    public record InspectableClueDto(
            String id,
            String label,
            String highlightText,
            String clueText
    ) {}

    /**
     * Visão sanitizada de uma escolha enviada ao frontend (sem expor {@code outcome} ou {@code nextNodeId}).
     *
     * @param choiceId Identificador da escolha.
     * @param label    Texto exibido ao jogador.
     */
    public record ChoiceOptionDto(String choiceId, String label) {}

    /**
     * Mensagem exibida no App de Mensagens (SMS / 2FA) do celular simulado.
     *
     * @param id         Identificador do SMS.
     * @param sender     Nome do remetente (ex.: {@code "ZapChat Oficial"}).
     * @param senderCode Código curto oficial (ex.: {@code "27300"}).
     * @param body       Conteúdo completo do SMS.
     * @param timestamp  Horário exibido na caixa de entrada.
     * @param category   Categoria do SMS ({@code "2FA"} ou {@code "BANK"}).
     * @param unread     Indica se o SMS deve gerar badge de não lido.
     */
    public record SmsMessageDto(
            String id,
            String sender,
            String senderCode,
            String body,
            String timestamp,
            String category,
            boolean unread
    ) {}

    /**
     * Lançamento fictício exibido no extrato do App do Banco/Pix simulado.
     *
     * @param id     Identificador da transação.
     * @param title  Descrição do estabelecimento ou fatura.
     * @param date   Data/hora legível exibida no extrato.
     * @param amount Valor formatado (ex.: {@code "- R$ 24,50"}).
     * @param type   Tipo visual ({@code "debit"} ou {@code "info"}).
     */
    public record BankTransactionDto(
            String id,
            String title,
            String date,
            String amount,
            String type
    ) {}

    /**
     * Registro fictício de chave Pix consultável no App do Banco para conferir o verdadeiro titular.
     *
     * @param key         Chave Pix consultada (ex.: {@code "2198841-0092"}).
     * @param holderName  Nome fictício do titular retornado na consulta.
     * @param institution Instituição fictícia da conta.
     * @param warning     Alerta exibido ao jogador ao consultar a chave.
     */
    public record PixDirectoryEntry(
            String key,
            String holderName,
            String institution,
            String warning
    ) {}

    /**
     * Referência bibliográfica oficial associada ao caso para fundamentação no Dossiê Final.
     *
     * @param code         Código da referência na bibliografia (ex.: {@code "B1"}, {@code "B3"}).
     * @param title        Título do material ou cartilha oficial.
     * @param organization Órgão ou instituição responsável.
     * @param url          Link público da fonte oficial.
     */
    public record OfficialSourceRef(
            String code,
            String title,
            String organization,
            String url
    ) {}
}

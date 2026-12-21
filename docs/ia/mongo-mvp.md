# MVP MongoDB: templates versionados + uma partida por documento

## Decisão de modelagem

`episode_templates` contém o grafo completo (`definition`), um identificador UUID por versão, `slug`, `revision` e `status`. O seed cria a revisão 1 publicada apenas quando ela ainda não existe. O catálogo de novos jogos seleciona a maior revisão **publicada** do slug; rascunhos não aparecem. Índice único em `(slug, revision)`.

`game_sessions` contém um documento por partida: `episodeId` (UUID da versão exata), `episodeSlug`, `episodeRevision`, `clientToken` anônimo, `attemptNumber`, `telemetryConsent` (a pessoa autorizou o uso anônimo das decisões), estados das conversas (`threads` com mensagens), resultados (`outcomes`), eventos (`actions`), placar e `@Version` para concorrência otimista. Índice único em `(clientToken, episodeId, attemptNumber)`. O template não é copiado para a sessão; só a referência e a revisão ficam nela. Os dois documentos Mongo e os subdocumentos de resultado/evento são classes Java, com construtores de criação e métodos de transição explícitos.

As conversas são validadas pela `EpisodeStateMachine` em Java. Uma resposta salva estado, evento e desfecho na **mesma escrita de documento** via `GameSessionRepository` (`MongoRepository`). Escritas simultâneas na mesma sessão não sobrescrevem decisões: `@Version` detecta conflito e pede para atualizar a partida. O histórico registra início, abertura, inspeção, resposta, consulta Pix (sem guardar a chave digitada), consulta ao banco e abertura do dossiê. O limite experimental é 100 eventos por partida.

`EpisodeService` usa `GameSessionRepository` diretamente para criar, ler e salvar partidas. `EpisodeCatalog` só consulta templates publicados ou uma revisão por ID. Na inicialização, `infrastructure/bootstrap/EpisodeSeedInitializer` (um `ApplicationRunner`) chama `MongoIndexes.create()` e insere a revisão 1 se ainda não existir. Isso é executado na subida da aplicação mesmo com inicialização lazy; não existe um wrapper de CRUD para sessões. Uma futura mudança de estrutura dos documentos precisará de migration versionada, não de mais lógica no catálogo.

O `ApplicationRunner` roda após o contexto Spring iniciar. O servidor HTTP pode já estar escutando por alguns instantes antes de o bootstrap terminar; o Compose atual espera o Mongo, mas não tem readiness check da API. Em um deploy público, o proxy deve encaminhar tráfego somente quando a aplicação estiver pronta.

Para publicar outra revisão futuramente: validar o grafo, criar **outro documento** com novo UUID e `(slug, revision)` maior, e publicar. Não editar o documento de uma revisão publicada. Sessões já iniciadas continuam ligadas ao UUID antigo; novas sessões usam a revisão nova. Não há endpoint de publicação/Builder nesta branch, mas o teste de integração insere a revisão 2 e verifica as duas partidas. Uma revisão antiga não deve ser apagada enquanto houver sessões que a referenciam.

O painel agrega `outcomes` com `$unwind` + `$group` por `(episodeId, threadId)`, sem coleção paralela de analytics. O pipeline é montado com a DSL de agregação do Spring Data em `CommunityStatsRepository`; `AnalyticsService` apenas calcula percentuais a partir da projeção tipada. Buscas de tentativas anteriores e a listagem do catálogo usam projeções dos `MongoRepository`, sem carregar documentos completos. As taxas globais incluem todas as revisões; os casos do painel identificam a revisão para não misturar casos modificados. Comparação de rejogadas e índice de tentativas são **por versão do episódio**.

Todas as consultas do painel filtram `telemetryConsent`: entram só as partidas em que a pessoa autorizou o uso anônimo das decisões. Partidas anteriores à existência do consentimento não têm o campo e seguem contando; a partir da implementação, quem recusa fica de fora das quatro agregações (casos, uso da lupa, contagem de partidas e jogadas por episódio).

Aggregation encadeia etapas sobre `game_sessions`, como uma consulta com CTEs sucessivas; **não** lê várias coleções automaticamente. Para combinar outra coleção seria necessário um `$lookup` (comparável a um `JOIN`).

## Reprodução e verificação

Siga o [README da raiz](../../README.md). `docker compose up -d --build` sobe MongoDB 8.0, API Java 21 e frontend/Nginx; o proxy do site encaminha `/api/` para a API. `docker compose ps` mostra o estado dos serviços. Para encerrar sem apagar a base de avaliação: `docker compose down` (não use `-v` se quiser conservar partidas).

Testes: `MONGODB_URI=mongodb://localhost:27019/naocaio_mongo_test ./mvnw clean test` em `NaoCaioApi/`. Cobrem transições, SMS 2FA, anti-spoiler, consulta Pix, dossiê, analytics, rejeição de escrita obsoleta, ações gravadas e preservação de sessão v1 quando v2 é publicada. `npm run build` em `NaoCaioWeb/` verifica TypeScript e Vite.

Na execução local de validação, os testes passaram contra MongoDB 8.0 e o fluxo HTTP completo pelo proxy retornou dossiê 100% (3/3) e analytics com 3 decisões. Uma partida concluída ocupou cerca de **5,5 KB** no Mongo, e o template cerca de **11,4 KB**. Após esse fluxo, `podman stats --no-stream` mostrou aproximadamente **109 MB Mongo + 166 MB API + 8 MB web**. São amostras locais, não medições de pico nem benchmark comparativo na VPS de 1 vCPU/2 GB; o heap Java está limitado a 192 MB e o processo todo pode consumir mais.

## Limites da avaliação

- `MongoRepository` mapeia objetos para BSON, mas o mapeamento ainda exige cuidados (UUID em representação STANDARD e datas como `Instant`). Não existe o conversor JSON/JDBC anterior.
- A sessão regrava o documento em cada alteração; histórico longo aumenta escrita e tempo de serialização. O MongoDB limita cada documento a 16 MB. O modelo é para partidas curtas; não é um event store sem limites.
- A busca da tentativa mais recente usa o índice composto `(clientToken, episodeId, attemptNumber)`; `explain` local confirmou `IXSCAN` e um documento examinado na amostra. A agregação global do painel fez `COLLSCAN` antes de `$unwind`/`$group`, pois precisa considerar todas as partidas. A refatoração da query melhora leitura/manutenção do código, **não acelera o pipeline no servidor**. Conforme o volume crescer, medir custo de consulta antes de criar resumos materializados.
- Templates publicados são tratados como imutáveis pelo fluxo atual (somente inserção do seed); um futuro Builder deve impor validação e criação de nova revisão. Não há CRUD de autoria nem validação completa de grafos nesta branch.
- O Compose é local/experimental: o Mongo está exposto só em `127.0.0.1` e sem autenticação. Credenciais, backup, HTTPS e medições na VPS ainda precisam ser definidos antes de deploy público.

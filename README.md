# NãoCaio — simulador anti-golpe

**Hackathon de Natal — Papo de Dev RJ · 2026**
**Tema:** Segurança Pública
**Participante:** Gabriel Coutinho (bielsolosos)
**Área de atuação:** Desenvolvedor Full-Stack
**Formato da entrega:** aplicação web
**Pitch:** descritivo com prints em [`docs/perguntas-projeto.md`](docs/perguntas-projeto.md)
**Perfil para divulgação:** Linkedin: https://www.linkedin.com/in/gabriel-coutinho-0763922a1/ Instagram: @bielsolosos

## Sobre o projeto

Golpe digital não começa com um desconhecido pedindo dinheiro. Começa com uma mensagem que parece vir de gente confiável: o advogado com uma taxa para liberar, a Defesa Civil pedindo uma doação, o fiscal que cobra para não interditar a loja. Em Petrópolis, foram **1.224 casos de estelionato entre janeiro e abril de 2026**, 53,8% a mais que no mesmo período de 2025 ([B8](docs/perguntas-projeto.md#bibliografia)). E 28% das vítimas de fraude não recuperam o dinheiro, segundo a CDL de Petrópolis com dados da CNDL/SPC Brasil ([B10](docs/perguntas-projeto.md#bibliografia)).

O **NãoCaio** é um simulador de celular para treinar essa hora. Você recebe a mensagem, investiga com a lupa, confere o titular da chave Pix no banco e decide o que responder. No meio dos golpes chegam mensagens de verdade, porque o treino é de discernimento, não de desconfiar de tudo. Só no fim o **Dossiê** mostra o que era golpe, qual era o sinal, o que te pressionou e o que fazer na vida real, com a fonte oficial.

Começar não pede cadastro e errar não custa nada. O público é quem mais recebe esse tipo de mensagem — famílias, pequenos comércios e quem procura emprego — e o treino é curto e feito para ser enviado por link: depois de praticar, você chama a família pelo WhatsApp.

## Acesso à entrega

- **Aplicação publicada:** https://hacakton-coisadedevrj.bielsolosos.dev.br (página inicial)
  - Atalhos: simulador em `/simulador` · campanhas em `/campanhas` · métricas da Comunidade em `/estatisticas`
- **Hospedagem:** VPS da HostGator, com o mesmo `docker-compose.yml` deste repositório. O acesso público passa por um túnel da Cloudflare; a VPS só expõe a porta de SSH.
- **Código-fonte:** https://github.com/bielsolosos/hackaton-papodedevrj

## Versão entregue

**Identificação da versão:** [`entrega-1.1`](https://github.com/bielsolosos/hackaton-papodedevrj/tree/entrega-1.1) — tag do commit entregue, com o link do Dossiê apontando para o episódio compartilhado.

A versão apresentada, o código e os materiais desta pasta devem permanecer inalterados entre 21 e 25/12/2026.

## Funcionalidades e resultados

**Simulador (celular simulado)**

- Três aplicativos dentro do celular: **ZapChat** (conversas em grupo e individuais), **Mensagens** (SMS, com chegada em tempo real do código 2FA quando o golpe pede) e **Banco/Pix** (extrato fictício e consulta do titular de uma chave Pix).
- **Lupa de Inspeção**: cada detalhe investigável revela uma pista objetiva antes da escolha (mesma foto com número diferente, chave em nome de desconhecido, documento sem número de processo).
- **Grafo de decisão**: 2 a 3 turnos por caso, com pressão real ("é hoje", "só falta uma vaga"), e desfechos diferentes — cair, bloquear, confiar no legítimo e o falso alarme de quem bloqueia mensagem verdadeira.
- **Anti-spoiler**: o veredito e as pistas do Dossiê só ficam disponíveis depois que todas as conversas obrigatórias foram resolvidas.
- **Dossiê em flashcards**: red flag destacado, explicação do gatilho (urgência, falsa autoridade, vínculo emocional, medo, expectativa de ganho, roubo de 2FA, foto clonada, falso alarme), "como agir na vida real" e a fonte oficial com link; cartão final com pontuação, nível de blindagem, comparação com a tentativa anterior e Cartão de Bolso com canais oficiais.

**Conteúdo**

- **2 episódios oficiais do projeto.** `sexta-feira-no-zap` (foto clonada, código 2FA e uma mensagem legítima convivendo no mesmo treino) e `codigo-que-nao-pedi` (o código de verificação que chega sem ninguém pedir). São a demonstração do formato: golpe e mensagem legítima no mesmo catálogo, veredito só no fim e sem culpa.
- **4 episódios de conteúdo de parceiro** — a campanha **Serra Blindada**, publicada pela empresa parceira fictícia **Guarda-Chuva da Serra**: `taxa-para-liberar-processo` (falso advogado), `doacao-em-nome-da-defesa-civil` (coleta falsa depois das chuvas), `vistoria-surpresa-no-comercio` (falso fiscal) e `vaga-que-pede-pagamento` (falsa vaga de emprego). O alvo do treino é duplo: quem recebe esses pedidos — a família, o comércio, quem procura emprego — e a própria instituição, que precisa reconhecer a falsificação quando ela é usada de isca.
- **2 campanhas públicas no ambiente publicado:** **Códigos em Família** (piloto do projeto, percurso curto para treinar em casa) e **Serra Blindada** (campanha da empresa parceira, montada pela própria conta dela no Builder).

**Sobre o conteúdo de parceiro:** os 4 episódios da Serra Blindada **já estão cadastrados no ambiente publicado**, criados pela conta da empresa parceira. Eles não são oficiais: são conteúdo da comunidade, de autoria da parceira, e ficam jogáveis sem cadastro pelo link da campanha Serra Blindada. O seed da aplicação traz apenas os 2 episódios do projeto, então **em uma instalação local os 4 ainda não vêm junto** — para registrá-los a partir dos JSONs do repositório, use o script da seção "Como executar e testar". O passo a passo pela interface está em [docs/campanha-serra-blindada.md](docs/campanha-serra-blindada.md).

**Regras de acesso e publicação**

- **Episódio oficial** (promovido pela curadoria) é jogável sem cadastro. **Episódio da comunidade** exige conta — a exceção é abrir pelo link de uma campanha publicada que o inclui, que libera o episódio para quem ainda não tem conta.
- **Campanha de usuário** (como a Serra Blindada) aparece na lista pública e é jogada pelo próprio percurso, sem cadastro; fora do link da campanha, o episódio da comunidade segue pedindo conta.
- **Campanha oficial** é criada por `MASTER` e fica aberta para todos, contendo apenas episódios oficiais.
- **Conteúdo de uma campanha**: episódios oficiais **ou** de autoria do próprio dono da campanha (publicados, públicos ou por link). É isso que permite à empresa parceira montar a campanha com os episódios dela sem passar pela curadoria.

**Construção e curadoria**

- **Builder de episódios**: grafo montado por formulário, validação no back-end (nó inicial, nós órfãos, ciclos, desfechos válidos) e teste direto no celular antes de publicar.
- **Builder de campanhas**: sequência de episódios oficiais ou do próprio autor, público, fontes, objetivos de aprendizagem, visibilidade (pública ou por convite) e, para `MASTER`, a opção de criar campanha oficial.
- **Curadoria (`MASTER`)**: painel de cenários da comunidade, promoção ao catálogo oficial e criação de campanhas oficiais.

**Comunidade e contas**

- Cadastro por e-mail e senha (BCrypt), access token JWT e refresh token rotativo, recuperação de senha por OTP por e-mail, papéis `USER`, `CREATOR` e `MASTER`.
- Painel com decisões anônimas agregadas: acerto na primeira tentativa, evolução na segunda, desempenho por cenário e por gatilho, taxa de falso alarme.
- **Consentimento antes de registrar:** antes do primeiro treino, o NãoCaio pergunta se as decisões podem entrar nas estatísticas da Comunidade, de forma anônima. Quem recusa joga normalmente e as suas decisões não entram no painel; a escolha fica no navegador e pode ser mudada depois, em **Comunidade**.

**Acessibilidade**

- Interface mobile-first, navegação por teclado, textos alternativos, link "pular para o conteúdo" e controle de tamanho de fonte (A-, A, A+) com preferência persistida no navegador.

## Tecnologias utilizadas

- **Back-end:** Java 21, Spring Boot 4.1, Spring Data MongoDB, Spring Security, JJWT, BCrypt, Lombok, JUnit 5 e JaCoCo.
- **Banco:** MongoDB 8.0.
- **Front-end:** React 19, TypeScript (`strict`), Vite 6, Tailwind CSS 4, React Router 7, React Hook Form + Zod, Axios, lucide-react.
- **Infraestrutura:** Docker Compose, Nginx (front-end estático e proxy de `/api/`), Playwright para os testes de navegador e Cloudflare Tunnel no acesso público.

**Por que MongoDB.** O plano inicial era SQLite, pelo baixo consumo de memória, mas a integração com Java e Spring pedia conversões demais e foi abandonada antes de entrar no repositório. A primeira versão implementada usou PostgreSQL com Spring Data JDBC, por familiaridade. O problema apareceu na modelagem: para guardar um episódio, que é um grafo de conversas, e uma partida, seriam 4 tabelas com JSON em colunas ou cerca de 12 tabelas relacionais com consultas complexas. Como o conteúdo já é um documento, o MongoDB guardou cada episódio e cada partida em um único documento. A validação do grafo continua em Java e a concorrência é resolvida com versionamento otimista. O desenho dos documentos e as medições estão em [docs/ia/mongo-mvp.md](docs/ia/mongo-mvp.md).

## Como executar e testar

Para avaliar, basta usar a [versão publicada](#acesso-à-entrega): não é preciso instalar nada. Os passos abaixo servem para rodar o projeto na sua máquina, de duas formas.

**Opção 1 — sem Docker.** Você precisa de JDK 21, MongoDB 8 na porta padrão (`27017`) e Node.js 22.

API, no primeiro terminal:

```bash
cd NaoCaioApi
./mvnw spring-boot:run
```

Sem nenhum arquivo de configuração, a API sobe em http://localhost:8080 usando `mongodb://localhost:27017/naocaio` e cria sozinha os índices e os episódios oficiais. Se o seu MongoDB estiver em outra porta, crie o `.env` da API a partir do exemplo e ajuste a conexão:

```bash
cd NaoCaioApi
cp .env.example .env   # edite MONGODB_URI; o arquivo é ignorado pelo Git
./mvnw spring-boot:run
```

Front-end, no segundo terminal:

```bash
cd NaoCaioWeb
npm ci
npm run dev
```

Abra http://localhost:5173: o servidor de desenvolvimento encaminha `/api` para a API na porta `8080`.

**Opção 2 — Docker ou Podman Compose.** É o mesmo `docker-compose.yml` usado na publicação e sobe MongoDB, API e o front-end com Nginx, a partir da raiz do repositório:

```bash
cp .env.example .env   # ajuste se necessário
docker compose up -d --build      # com Podman: podman compose up -d --build
```

- Aplicação: http://localhost:3000 (o simulador fica em `/simulador`)
- API: http://localhost:8080/api/episodes
- MongoDB: `mongodb://localhost:27019/naocaio` (exposto apenas em 127.0.0.1)

A suíte de testes da API também pede JDK 21 e Maven; o Maven é baixado pelo próprio `./mvnw`.

**Testes da API (unitários, integração com MongoDB e E2E de API):**

```bash
cd NaoCaioApi
MONGODB_URI=mongodb://localhost:27017/naocaio_mongo_test ./mvnw clean verify
```

Os testes precisam de um MongoDB disponível: troque para a porta `27019` se estiver usando o do Compose. O banco de teste é separado e os testes removem apenas os documentos que criam. O relatório HTML de cobertura fica em `NaoCaioApi/target/site/jacoco/index.html`.

**Front-end:**

```bash
cd NaoCaioWeb
npm ci
npm run build     # verificação de tipos + build
npm run test:e2e  # 25 testes de navegador com API simulada, sem MongoDB
```

**Registrar o conteúdo de parceiro localmente (opcional):**

O seed da aplicação cria apenas os 2 episódios do projeto e a campanha piloto. Para registrar também os 4 episódios da Serra Blindada e a campanha, a partir dos JSONs de [`conteudo-parceiro/`](conteudo-parceiro/):

```bash
MONGODB_URI=mongodb://localhost:27019/naocaio \
PARTNER_EMAIL=guardachuvadaserra@exemplo.com \
./scripts/registrar-conteudo-parceiro.sh
```

Use em `MONGODB_URI` a porta do seu MongoDB (`27017` na instalação local, `27019` no Compose). O script precisa do `mongosh` instalado na máquina ou de um container do MongoDB em execução. Ele é idempotente (o que já existe é preservado) e liga a autoria do conteúdo à conta da empresa parceira quando ela existe no banco. O caminho equivalente pela interface é: a conta da empresa parceira (`CREATOR`) cria os episódios no Builder, monta a campanha com eles e publica — sem passar pela curadoria.

**Publicação no servidor:** `deploy.sh` atualiza o repositório na VPS, derruba os containers e sobe a stack com o build novo. O conteúdo já publicado no banco não é reescrito: o seed só cria o que ainda não existe. Em uma base que já tenha a campanha piloto criada antes desta versão, rode uma vez o update abaixo para deixá-la oficial com o organizador do projeto:

```bash
mongosh "mongodb://127.0.0.1:27019/naocaio" --eval 'db.campaigns.updateOne({_id:"codigos-em-familia"},{$set:{organizerName:"NãoCaio",organizerFictional:false,official:true,reviewed:false}})'
```

## Percurso para avaliação

Este é o caminho principal do produto: alguém recebe o link, treina e repassa adiante. Tudo abaixo acontece na [versão publicada](https://hacakton-coisadedevrj.bielsolosos.dev.br).

1. **Chegar pelo link.** Abra a página inicial e clique em **Campanhas**. Há duas campanhas públicas: **Códigos em Família** e **Serra Blindada**.
2. **Treinar sem conta.** Abra **Serra Blindada** e clique em **Começar primeiro episódio**. Não é preciso criar conta. Na primeira vez, o NãoCaio pergunta se as suas decisões podem entrar nas estatísticas da Comunidade, de forma anônima: respondendo "Prefiro não usar", o treino continua igual e a partida não entra no painel. Leia a introdução (persona, situação, tarefa) e clique em **Abrir celular e começar**.
3. **Investigar e decidir.** No ZapChat, abra a conversa, use a **lupa de inspeção** no detalhe suspeito e responda. Quando a conversa pedir um Pix, consulte o titular da chave no app do banco e veja que ela está em nome de um desconhecido. O código de 2FA que chega em tempo real no aplicativo de mensagens é do episódio oficial *Sexta-Feira no Zap*, jogável pelo catálogo.
4. **Ler o Dossiê.** Resolva as conversas restantes, inclusive a mensagem legítima, que é legítima de verdade. Só então o **Dossiê** abre, com o red flag, o gatilho, a orientação e a fonte. O cartão final mostra a pontuação e a comparação com a tentativa anterior.
5. **Compartilhar.** Na página da campanha, clique em **Convidar alguém da família** ou use **WhatsApp**, **Telegram** e **Copiar link** para enviar a campanha. No Dossiê, esses botões convidam para **o episódio que você acabou de jogar**, preservando a campanha quando houver. Abra o link em uma janela anônima: ele leva diretamente à introdução desse treino, sem cadastro quando aberto por campanha pública.
6. **Criar conta e ver a Comunidade.** Crie uma conta e abra **Comunidade** para ver as métricas agregadas: acerto na primeira tentativa, evolução na segunda, desempenho por cenário e por gatilho, e taxa de falso alarme.
7. **Montar conteúdo.** Com a conta de demonstração `CREATOR`, abra **Criar** para montar um episódio no Builder e testá-lo no celular antes de publicar, e **Criar → campanha** para reunir episódios em uma campanha pública ou por convite. Numa campanha por convite, o criador recebe um link `/convite/…`, e quem o abre precisa entrar em uma conta para participar.
8. **Curadoria.** Com a conta de demonstração `MASTER`, abra **Curadoria** para promover um episódio da comunidade ao catálogo oficial.

As credenciais das contas de demonstração vão no e-mail de submissão, e não neste repositório. Capturas dessas telas ficam em [`docs/imagens/`](docs/imagens/).

Demonstrações com dados fictícios ficam separadas das métricas reais: os cenários, nomes, chaves e valores dos episódios são sintéticos e identificados como tal; os números do painel são decisões agregadas registradas no próprio simulador.

## Configuração e variáveis de ambiente

O `.env.example` da raiz cobre o Compose completo e o `NaoCaioApi/.env.example` cobre a API. Os valores abaixo são fictícios e servem apenas como referência.

| Variável                                     | Finalidade                           | Obrigatória                   |
| -------------------------------------------- | ------------------------------------ | ----------------------------- |
| `MONGODB_URI`                                | Conexão com o MongoDB                | sim                           |
| `PORT`                                       | Porta da API                         | não (8080)                    |
| `CORS_ALLOWED_ORIGINS`                       | Origens permitidas no front          | sim em produção               |
| `AUTH_JWT_SECRET`                            | Segredo HMAC do JWT                  | sim em produção               |
| `AUTH_ACCESS_TOKEN_EXPIRATION_MS`            | Validade do access token             | não                           |
| `AUTH_REFRESH_TOKEN_EXPIRATION_DAYS`         | Validade do refresh token            | não                           |
| `AUTH_OTP_DELIVERY_ENABLED`                  | Ativa o envio do OTP por e-mail      | não                           |
| `AUTH_OTP_EXPIRATION_MINUTES`                | Validade do código de recuperação    | não                           |
| `AUTH_OTP_COOLDOWN_SECONDS`                  | Intervalo mínimo entre códigos       | não                           |
| `AUTH_OTP_MAX_ATTEMPTS`                      | Tentativas de validação do OTP       | não                           |
| `AUTH_MASTER_EMAIL` / `AUTH_MASTER_PASSWORD` | Criação da conta `MASTER` no startup | não                           |
| `RESEND_API_KEY` / `RESEND_FROM`             | Envio de e-mail pelo Resend          | sim para recuperação de senha |
| `MONGO_DB_PORT`, `API_PORT`, `WEB_PORT`      | Portas do Compose                    | não                           |

Nenhum valor real de credencial está versionado neste repositório.

## Organização do projeto

```text
README.md
conteudo-parceiro/
  serra-blindada/              # conteúdo da empresa parceira: 4 episódios + campanha (JSON)
scripts/
  registrar-conteudo-parceiro.sh  # registra esse conteúdo no MongoDB (idempotente)
docs/
  perguntas-projeto.md        # as quatro respostas, o pitch descritivo e a bibliografia
  imagens/                    # prints do pitch (capturados da versão publicada)
  campanha-serra-blindada.md  # a campanha de Petrópolis: pesquisa, episódios e limites
  product-navigation.md       # navegação, papéis, visibilidade e consentimento
  auth.md                     # autenticação, papéis e variáveis
  assets/naocaio-symbol.svg   # símbolo do logo
  ia/                         # material interno gerado com IA (planos, notas e skills)
NaoCaioApi/                   # API Java 21 / Spring Boot
  src/main/java/br/dev/bielsolosos/naocaio/
    api/                      # controllers e modelos de request/response
    core/                     # segurança, erros e exceções
    domain/                   # analytics, auth, campaign, episode, admin
    infrastructure/           # bootstrap, índices e configuração
  src/main/resources/
    application.yml
    seed/                     # episódios oficiais do projeto (JSON versionado)
    templates/email/          # template do OTP
  src/test/                   # unitários, integração e E2E de API
NaoCaioWeb/                   # front-end React + TypeScript
  src/
    domain/                   # tipos do domínio
    infra/http/               # adapters de API
    infra/mock/               # seeds locais usadas nos testes
    features/                 # landing, phone, campaign, builder, community, admin, auth
    shared/                   # componentes base, logo, avatares, hooks, consentimento de telemetria
  e2e/                        # 25 testes de navegador (Playwright)
docker-compose.yml
deploy.sh
.env.example
```

## Documentação complementar

O documento de [entendimento do projeto](docs/perguntas-projeto.md) traz as quatro respostas obrigatórias (motivação, impacto social, funcionamento e pitch) e a bibliografia com as fontes usadas, com data de acesso e o vínculo de cada fonte com o conteúdo do projeto.

## Limitações e próximos passos

- **Métricas do simulador, não da rua.** O painel mostra decisões tomadas dentro do treino. Não mede, e não promete medir, redução de golpes na vida real. Verificação de campo exigiria desenho específico de estudo, fora do escopo desta entrega.
- **Avatares desenhados no front-end (gambiarra assumida).** Os avatares são SVGs inline em `NaoCaioWeb/src/shared/Avatar.tsx` e o back-end guarda apenas o texto do `avatarId` do episódio. Os modelos do Builder usam ids que não tinham desenho e passavam a aparecer sem avatar; hoje caem num avatar neutro, mas continua sendo um acoplamento do front com o conteúdo. **Isso não estava mapeado no desenho original e apareceu de última hora.** O caminho certo é um catálogo no back-end (`GET /api/avatars`) com o Builder escolhendo a partir dele, e depois um armazenamento de objetos (S3/R2) para permitir avatares próprios sem novo deploy do front — fica para a próxima versão, junto com o fluxo editorial.
- **Progresso local.** Concluir episódios fica no `localStorage` do navegador: não é certificado e não é vinculado à conta (exceto a participação em campanha por convite).
- **Cobertura de conteúdo.** Seis episódios e uma cidade. Golpes de marketplace, golpe do amor, golpes de investimento e outros continuam fora do catálogo.
- **Modelo de dados.** A partida regrava o documento a cada alteração, e o MongoDB impõe 16 MB por documento: o modelo é para partidas curtas, não é um event store.
- **Infraestrutura local.** O Compose expõe o Mongo apenas em 127.0.0.1 e sem autenticação; para produção, credenciais, backup, HTTPS e readiness check da API ainda precisam ser definidos fora do repositório.
- **Sem integração com feeds de alertas.** O radar de golpes em alta descrito no desenho original não está implementado: hoje o conteúdo é escrito e revisado à mão.

**Próximos passos**

- **Avatares no back-end:** expor um catálogo (`GET /api/avatars`) para o Builder escolher e, depois, permitir avatares próprios com armazenamento de objetos, sem novo deploy do front-end.
- **Revisão editorial:** exigir parecer humano, referências consultáveis e identificação de conteúdo fictício antes de qualquer publicação pública.
- **Radar de golpes em alta:** ler feeds públicos de alerta para sugerir novos episódios a partir do que está acontecendo.
- **Mais conteúdo:** expandir o catálogo para outros tipos de golpe e para outras cidades, usando o Builder e as campanhas.
- **Progresso na conta:** guardar o progresso dos episódios na conta, e não apenas no navegador.
- **Verificação de impacto:** desenhar um estudo de antes e depois com o mesmo grupo para medir se o treino muda decisões fora do simulador.
- **Infraestrutura de produção:** definir credenciais e backup do MongoDB, HTTPS e verificação de prontidão da API antes de o proxy enviar tráfego.

## Materiais complementares

- [Pitch descritivo com prints](docs/perguntas-projeto.md#4-faça-o-pitch-do-seu-projeto) e a [legenda dos prints](docs/perguntas-projeto.md#legenda-dos-prints).
- [Campanha Serra Blindada — pesquisa, episódios e limites](docs/campanha-serra-blindada.md).
- [Desenho do modelo de dados no MongoDB e medições](docs/ia/mongo-mvp.md) (material interno, em `docs/ia/`).

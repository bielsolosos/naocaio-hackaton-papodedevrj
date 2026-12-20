# NãoCaio — simulador anti-golpe

**Hackathon de Natal — Papo de Dev RJ · 2026**
**Tema:** Segurança Pública

**Participante:** Gabriel Coutinho (bielsolosos)

**Área de atuação:** Desenvolvedor Full-Stack

**Formato da entrega:** aplicação web

**Pitch:** descritivo com prints em [`docs/perguntas-projeto.md`](docs/perguntas-projeto.md)

**Perfil para divulgação:** Linkedin: https://www.linkedin.com/in/gabriel-coutinho-0763922a1/ Instagram: @bielsolosos

## Sobre o projeto

Estelionato digital é um problema de Segurança Pública porque não parece golpe: a vítima entrega o dinheiro achando que está agindo com autorização do banco, do escritório, da clínica ou da prefeitura. No recorte escolhido — Petrópolis e a Região Serrana do Rio de Janeiro — o problema é visível e crescente: foram **1.224 casos de estelionato de janeiro a abril de 2026**, contra 796 no mesmo período de 2025, alta de 53,8% (referência B8). E o golpe local não é genérico: ele usa o nome de instituição da cidade — o advogado, a Defesa Civil, a vigilância sanitária, o shopping (B6, B9, B11, B12).

O **NãoCaio** é um simulador de celular onde a pessoa treina antes de cair. Você conversa no ZapChat, investiga pistas com a lupa de inspeção, olha o titular da chave Pix no app do banco e decide como responder. Golpes e mensagens legítimas convivem no mesmo catálogo, porque o que se treina é discernimento, não desconfiança. Só quando todas as decisões acabam, o **Dossiê** abre: o trecho que denunciava o golpe, o gatilho psicológico explorado, o que a pessoa acertou ou quase fez, a orientação prática e a fonte oficial.

O tom é o de um amigo calmo: cair no treino não é punido, é diagnosticado. Nenhum cadastro é necessário para o primeiro treino.

**O que foi entregue:** aplicação web completa (front-end + API + banco), com 6 episódios jogáveis, Builder de episódios e de campanhas, curadoria com promoção ao catálogo oficial, painel da Comunidade com métricas agregadas, contas com papéis e recuperação de senha por OTP — e 70 testes de API e 21 testes de navegador.

## Acesso à entrega

- **Aplicação publicada:** https://hacakton-coisadedevrj.bielsolosos.dev.br
  - Simulador: `/simulador` · Campanhas: `/campanhas` · Comunidade: `/estatisticas`
- **Código-fonte:** https://github.com/bielsolosos/hackaton-papodedevrj

## Versão entregue

**Identificação da versão:** [preencher com o link do commit enviado — a mesma versão que estiver no ar e neste repositório]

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

**Acessibilidade**

- Interface mobile-first, navegação por teclado, textos alternativos, link "pular para o conteúdo" e controle de tamanho de fonte (A-, A, A+) com preferência persistida no navegador.

## Tecnologias utilizadas

- **Back-end:** Java 21, Spring Boot 4.1, Spring Data MongoDB, Spring Security, JJWT, BCrypt, Lombok, JUnit 5 e JaCoCo.
- **Banco:** MongoDB 8.0 — coleções `episode_templates` (conteúdo versionado), `game_sessions` (uma partida por documento), `campaigns`, `campaign_memberships`, `users`, `refresh_tokens`, `email_login_otps` e `app_configs`.
- **Front-end:** React 19, TypeScript (`strict`), Vite 6, Tailwind CSS 4, React Router 7, React Hook Form + Zod, Axios, lucide-react.
- **Infraestrutura:** Docker Compose, Nginx (front-end estático e proxy de `/api/`), Playwright para os testes de navegador.

## Como executar e testar

**Pré-requisitos:** Docker com Compose (ou Podman com `podman compose`) e, para a suíte de testes da API, JDK 21 e Maven (via `./mvnw`).

**Subir a aplicação completa (na raiz do repositório):**

```bash
cp .env.example .env   # ajuste se necessário
docker compose up -d --build
```

- Simulador: http://localhost:3000/simulador
- Campanhas: http://localhost:3000/campanhas
- API: http://localhost:8080/api/episodes
- MongoDB local: `mongodb://localhost:27019/naocaio` (exposto apenas em 127.0.0.1)

**Testes da API (unitários, integração com MongoDB e E2E de API):**

```bash
cd NaoCaioApi
MONGODB_URI=mongodb://localhost:27019/naocaio_mongo_test ./mvnw clean verify
```

O banco de teste é separado e os testes removem apenas os documentos que criam. O relatório HTML de cobertura fica em `NaoCaioApi/target/site/jacoco/index.html`.

**Front-end:**

```bash
cd NaoCaioWeb
npm ci
npm run build     # verificação de tipos + build
npm run test:e2e  # 21 testes de navegador com API simulada, sem MongoDB
```

**Registrar o conteúdo de parceiro localmente (opcional):**

O seed da aplicação cria apenas os 2 episódios do projeto e a campanha piloto. Para registrar também os 4 episódios da Serra Blindada e a campanha, a partir dos JSONs de [`conteudo-parceiro/`](conteudo-parceiro/):

```bash
MONGODB_URI=mongodb://localhost:27019/naocaio \
PARTNER_EMAIL=guardachuvadaserra@exemplo.com \
./scripts/registrar-conteudo-parceiro.sh
```

O script é idempotente (o que já existe é preservado) e liga a autoria do conteúdo à conta da empresa parceira quando ela existe no banco. O caminho equivalente pela interface é: a conta da empresa parceira (`CREATOR`) cria os episódios no Builder, monta a campanha com eles e publica — sem passar pela curadoria.

**Publicação no servidor:** `deploy.sh` atualiza o repositório na VPS, derruba os containers e sobe a stack com o build novo. O conteúdo já publicado no banco não é reescrito: o seed só cria o que ainda não existe. Em uma base que já tenha a campanha piloto criada antes desta versão, rode uma vez o update abaixo para deixá-la oficial com o organizador do projeto:

```bash
mongosh "mongodb://127.0.0.1:27019/naocaio" --eval 'db.campaigns.updateOne({_id:"codigos-em-familia"},{$set:{organizerName:"NãoCaio",organizerFictional:false,official:true,reviewed:false}})'
```

## Percurso para avaliação

1. Abra https://hacakton-coisadedevrj.bielsolosos.dev.br/campanhas e escolha **Serra Blindada**.
2. Abra a campanha e clique em **Começar primeiro episódio**. Não é preciso criar conta: o primeiro treino é gratuito e liberado.
3. Leia a introdução (persona, situação, tarefa) e clique em **Abrir celular e começar**.
4. No ZapChat, abra a conversa do golpe, use a **lupa de inspeção** no detalhe suspeito e responda. Observe o SMS de 2FA chegando em tempo real na conversa que pede código e a consulta da chave Pix no app do banco.
5. Resolva as conversas restantes (inclusive a mensagem legítima, que é legítima de verdade) e abra o **Dossiê**: ali estão o red flag, o gatilho, a orientação e a fonte.
6. Feche o cartão final e compare a pontuação com a tentativa anterior; depois siga para o próximo episódio da campanha.
7. Para ver as métricas agregadas, entre em uma conta e abra **Comunidade**.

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
  campaign-prototype.md       # a campanha piloto "Códigos em Família"
  product-navigation.md       # navegação, papéis e visibilidade
  auth.md                     # autenticação, papéis e variáveis
  mongo-mvp.md                # desenho dos documentos no MongoDB e medições
  brand-guidelines.md         # identidade visual, tom de voz e tokens
  assets/naocaio-symbol.svg   # símbolo do logo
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
    shared/                   # componentes base, logo, avatares, hooks
  e2e/                        # 21 testes de navegador (Playwright)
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

## Materiais complementares

- [Pitch descritivo com prints](docs/perguntas-projeto.md#4-faça-o-pitch-do-seu-projeto) e a [legenda dos prints](docs/perguntas-projeto.md#legenda-dos-prints).
- [Campanha Serra Blindada — pesquisa, episódios e limites](docs/campanha-serra-blindada.md).
- [Desenho do modelo de dados no MongoDB e medições](docs/mongo-mvp.md).

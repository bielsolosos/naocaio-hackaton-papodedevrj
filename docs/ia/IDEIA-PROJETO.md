# Blueprint do Projeto — **NãoCaio** (Hackathon de Natal Papo de Dev RJ 2026)

> **Status:** Nome, identidade visual e pitch definidos em 17/12/2026. Próximo passo: protótipo vertical validável do celular.  
> **Tema oficial:** Segurança Pública  
> **Prazo final de entrega:** 21/12/2026, às 18h (horário de Brasília) — envio único por e-mail (`papodedevrj@gmail.com`) com freeze total da versão até 25/12/2026.  
> **Nome do projeto:** **NãoCaio** (`naocaio`)  
> **Conceito do Logo:** **Duplo Check sob Suspeita** (duplo check clássico de mensagem onde o segundo traço se transforma em sinal de atenção/verificação — funciona em `16px` e 1 cor).

---

## 1. A Ideia Central (Proposta de Valor)

Estelionato e golpes digitais estão entre os crimes que mais crescem no Brasil, afetando especialmente idosos (60+), famílias e pequenos comerciantes. Portais educativos tradicionais (textos/FAQs) têm baixa retenção porque **texto passivo não prepara ninguém para a pressão psicológica de um golpe real**.

A proposta é um **simulador interativo de engenharia social em formato de celular real (com 3 apps)**, combinado a um **motor de monitoramento de golpes em alta** e um **Scenario Builder** aberto:

1. **Treinamento ativo com dúvida real:** em vez de um quiz óbvio, o usuário interage com conversas ramificadas (3 a 5 turnos) que misturam **golpes reais** e **mensagens legítimas**, precisando investigar pistas antes de decidir.
2. **Autópsia / Raio-X da Conversa:** ao fim de cada conversa, o backend revela o veredito, destaca exatamente os *red flags* nas mensagens, explica o gatilho psicológico explorado (Urgência, Autoridade, Vínculo Emocional, Ganância, Medo) e aponta a ação correta com fontes oficiais.
3. **Loop vivo contra golpes novos (Radar + Builder):** golpes mudam toda semana. O backend monitora feeds públicos de alertas/notícias sobre golpes em alta no Brasil, gera rascunhos estruturados de novos cenários (com validação automática de grafo) e permite que qualquer pessoa, escola, ONG ou secretaria ajuste, teste no celular e publique novas trilhas sem programar.

---

## 2. Alinhamento com os Critérios de Avaliação (`avaliacao.md`)

| Critério | Peso | Estratégia para buscar nota 5/5 |
| --- | --- | --- |
| **Criatividade** | **30%** *(1º desempate)* | Foge totalmente de "mapa de crime" e "FAQ/chatbot de golpes": entrega um celular simulado com 3 apps, conversas ramificadas com dúvida real (golpe vs. legítimo), lupa de inspeção e um Radar que transforma golpes reais em alta em cenários jogáveis. |
| **Impacto social** | **25%** *(2º desempate)* | Público claro (60+, famílias, pequenos comerciantes, cidadãos comuns). Embasamento em dados oficiais (FBSP, Febraban, Banco Central/MED, CERT.br, PCERJ). **Verificação de impacto concreta:** medição anônima da evolução da taxa de acerto entre 1ª tentativa e rejogada + redução de quedas por gatilho. |
| **Escalabilidade** | **20%** *(3º desempate)* | Arquitetura *data-driven* (engine separada dos cenários em JSON) + Scenario Builder com validador de grafo + baixo custo operacional (**< 150 MB de RAM** com SQLite, hospedável por qualquer escola, ONG ou prefeitura pequena). |
| **Parte técnica** | **15%** | Backend como cérebro (máquina de estados anti-spoiler, validador de grafos com testes unitários, resiliência com cache/fallback no Radar, zero dependência frágil de API externa), publicado na VPS da HostGator. |
| **Documentação** | **10%** | Templates oficiais (`README.md`, `docs/perguntas-projeto.md`), bibliografia completa com citações no texto (`B1`, `B2`...), `.env.example`, instruções de reprodução e pitch de até 1min30 mostrando o simulador ao vivo. |

### Regras críticas para não esquecer (risco de desclassificação)
- **Zero dados pessoais reais:** sem cadastro/login, sem CPF, sem nome/telefone real, sem armazenar IP na telemetria.
- **Hospedagem na HostGator:** publicar na VPS da HostGator (1 vCPU, 2 GB RAM, 50 GB disco) com acesso estável de 21 a 25/12.
- **Projeto 100% novo:** criado a partir de 16–17/12/2026 em repositório próprio (projetos anteriores servem apenas como inspiração).
- **Submissão única + freeze:** conferir tudo antes do primeiro e-mail e não alterar código, deploy, vídeo ou docs após o envio até 25/12.

---

## 3. Experiência do Usuário e Telas (MVP)

### A. O Celular Simulado (3 Apps + 5 Cenários Iniciais)
Interface *mobile-first* (no desktop, celular centralizado com painel lateral de progresso/contexto) + **toggle de Acessibilidade 60+ (Fonte Grande + Alto Contraste)**.

| App no Celular | Cenário Inicial | Tipo | Gatilhos Psicológicos |
| --- | --- | --- | --- |
| **ZapChat** (estilo WhatsApp) | *"Oi, troquei de número! Preciso de um Pix urgente..."* | **Golpe** | Vínculo emocional + Urgência |
| **ZapChat** (estilo WhatsApp) | *"Comprador interessado no anúncio + comprovante de Pix agendado/falso"* | **Golpe** | Ganância/Oportunidade + Pressa |
| **Mensagens (SMS)** | *"Correios/Receita: encomenda retida, regularize em link `.xyz`"* | **Golpe** | Urgência + Autoridade + Phishing |
| **Mensagens (SMS)** | *"Aviso oficial de segurança sem link suspeito e sem pedido de código"* | **Legítimo** | **Teste de discernimento** (falso alarme) |
| **Telefone (Central)** | *"Central do Banco: compra suspeita de R$ 2.490, informe o código SMS"* | **Golpe** | Medo + Autoridade + Urgência |

**Mecânica dentro de cada app:**
- Mensagens chegam com efeito *"digitando..."* (ou falas em etapas no Telefone).
- **Lupa de Inspeção:** clicar no remetente, link, perfil ou comprovante revela pistas objetivas antes da escolha.
- **Ramificação real (3 a 5 turnos):** o golpista reage às respostas do usuário tentando contornar objeções.
- **Autópsia / Raio-X (liberada pelo backend ao final):** veredito, *red flags* destacados na conversa, gatilho psicológico explicado e orientação prática com fonte oficial (MED/Banco Central, CERT.br, Febraban, Delegacia Online RJ).

### B. Diagnóstico de Blindagem & Componente Social
- **Radar de Vulnerabilidade:** desempenho por gatilho (Urgência, Autoridade, Vínculo, Phishing) + taxa de falso alarme.
- **Curva de Evolução:** comparação anônima entre 1ª tentativa e rejogada (via token anônimo no `localStorage`).
- **Modo "Treine quem você ama":** link compartilhável pronto para mandar no WhatsApp da família.
- **Cartão de Bolso Anti-Golpe:** resumo imprimível/compartilhável com as 5 regras de ouro e canais oficiais (190, Disque-Denúncia, Celular Seguro, MED).

### C. Radar de Golpes em Alta (`/radar`)
- Lista tópicos/notícias recentes sobre golpes coletados via RSS público (ex.: Agência Brasil, CERT.br, Google News RSS filtrado por golpes/fraudes).
- Cache no SQLite + **snapshot curado embutido** como fallback caso algum feed fique indisponível durante a avaliação.
- Botão **"Transformar em Cenário"**: gera um rascunho no formato do grafo JSON (usando IA opcional via `.env` **ou** gerador determinístico por template caso não haja chave configurada) e abre direto no Builder.

### D. Scenario Builder (`/builder`)
- Editor estruturado por passos (formulário limpo, sem canvas drag-and-drop complexo):
  - Configura App (`ZAPCHAT`, `SMS`, `PHONE`), `Golpe` vs. `Legítimo`, gatilhos e turnos/escolhas.
  - Botão **"Validar Cenário"** → valida grafo no backend (nó inicial, nós órfãos, loops infinitos, desfechos válidos).
  - Botão **"Testar no Celular"** → abre o cenário direto no simulador.
  - Botão **"Publicar"** → salva no SQLite e disponibiliza na comunidade.

### E. Painel da Comunidade (`/comunidade`)
- Estatísticas 100% anônimas e agregadas:
  - Taxa de queda por cenário e por gatilho psicológico;
  - Tempo médio de decisão de quem caiu vs. quem se blindou;
  - Taxa de falso positivo (bloqueio de mensagem legítima);
  - Seed inicial de demonstração claramente identificado + atualização ao vivo a cada partida jogada.

---

## 4. Arquitetura Técnica e Stack

### Stack Fechada
- **Backend:** **Java 21 + Spring Boot + Spring Data JDBC + SQLite (WAL mode)** — tunado para rodar abaixo de ~150 MB de RAM na VPS HostGator (alinhado ao posicionamento de carreira Java e à receita já validada em `spring-128mb-sqlite`).
- **Frontend:** **React + TypeScript (`strict: true`) + Vite + Tailwind CSS**.
- **Infra/Deploy:** VPS HostGator (1 vCPU, 2 GB RAM, 50 GB disco) com proxy reverso (Caddy ou Nginx com HTTPS) servindo o build estático do React + API Java.

### Módulos do Backend
```text
backend/
├── engine/      # Máquina de estados do celular (anti-spoiler), sessões anônimas e Autópsia
├── builder/     # CRUD de cenários + ScenarioGraphValidator (com testes unitários JUnit)
├── radar/       # Coletor RSS de golpes em alta (cache + fallback) + gerador de rascunho
└── analytics/   # Telemetria 100% anônima + métricas do Painel da Comunidade
```

### Modelo de Dados Enxuto (SQLite — 5 tabelas)
1. `tracks` — Trilhas de treinamento.
2. `scenarios` — Metadados (`channel`, `is_scam`, `triggers_json`, `autopsy_json`, `official_sources_json`, `graph_json`, `origin_url`, `is_community`).
3. `sessions` — Sessão anônima (`id` UUID, `client_token` anônimo local, `track_id`, `attempt_number`, `created_at`).
4. `session_steps` — Decisões por turno (`session_id`, `scenario_id`, `node_id`, `choice_id`, `inspected_clue`, `decision_time_ms`).
5. `scenario_outcomes` — Resultado consolidado por conversa (`session_id`, `scenario_id`, `outcome`, `fell_trigger`, `is_demo_seed`).

### Contrato de API Principal
- `GET /api/tracks` — Lista trilhas e cenários disponíveis (sem spoiler de `is_scam`).
- `POST /api/sessions` — Inicia sessão anônima e retorna a caixa de entrada do celular.
- `POST /api/sessions/{id}/scenarios/{scenarioId}/start` — Inicia conversa e devolve o 1º nó.
- `POST /api/sessions/{id}/scenarios/{scenarioId}/reply` — Recebe `{ choiceId, inspectedClue, decisionTimeMs }`, avança a máquina de estados ou devolve a **Autópsia completa**.
- `GET /api/sessions/{id}/summary` — Retorna Diagnóstico de Blindagem, comparativo de rejogada e dados do Cartão de Bolso.
- `GET /api/stats/community` — Métricas agregadas anônimas.
- `GET /api/radar/topics` & `POST /api/radar/topics/{id}/draft` — Tópicos de golpes em alta e geração de rascunho de cenário.
- `POST /api/scenarios/validate` & `POST /api/scenarios` — Validação de grafo e publicação via Builder.

### Padronização do Frontend (código limpo assistido por IA)
```text
frontend/src/
├── api/            # HTTP client único + types.ts espelhando DTOs do backend
├── features/
│   ├── phone/      # Smartphone, ZapChat, SMS, Telefone, Lupa, Autópsia, Diagnóstico
│   ├── radar/      # Lista de golpes em alta + botão "Transformar em Cenário"
│   ├── builder/    # Formulário de passos + validador + preview no celular
│   └── community/  # Painel anônimo + Modo Família / Cartão de Bolso
└── shared/         # Componentes base + toggle 60+ via atributo global (data-a11y="large")
```
- Proibido `fetch()` direto em componentes UI; proibido `any`; gate obrigatório de `tsc --noEmit && vite build` + ESLint em cada entrega parcial.

---

## 5. Guardrails de Escopo (Fora do MVP)

- **Sem login/contas de usuário:** economiza tempo e garante conformidade total com a regra de zero dados pessoais.
- **Sem editor visual drag-and-drop (tipo React Flow):** o Builder por passos estruturados entrega 100% do valor em 20% do tempo.
- **Sem áudio real/TTS na ligação:** usar transcrição animada com ondas sonoras (mais leve, mais acessível e sem falhas).
- **Sem banco externo separado:** SQLite embutido em WAL mode simplifica deploy e reprodução local pelos avaliadores.

---

## 6. Cronograma Macro (17/12 a 21/12)

- **Dia 1 (17/12):** `/grill-me` rápido → criar repo novo → Backend completo (`engine`, `builder`, `radar`, `analytics`, SQLite, 5 cenários iniciais + testes JUnit do grafo e máquina de estados).
- **Dia 2 (18/12):** Frontend do Celular (Home, 3 apps, chat ramificado com "digitando...", Lupa de Inspeção, Autópsia/Raio-X, toggle 60+).
- **Dia 3 (19/12):** Telas de Diagnóstico + Modo Família/Cartão de Bolso + Radar + Builder + Painel da Comunidade + integração ponta a ponta.
- **Dia 4 (20/12):** Deploy na VPS HostGator (HTTPS) + Documentação completa (`README.md`, `docs/perguntas-projeto.md`, bibliografia com citações reais) + Pitch (vídeo <= 1m30 ou descritivo com prints).
- **Dia 5 (21/12, até 14h):** Checklist final de [submissao.md](../../hackaton-natal-papo-de-dev/docs/submissao.md), teste real no link de produção, freeze do commit e envio único por e-mail bem antes das 18h.

---

## 7. Identidade Visual & Pitch Definidos (17/12)

- **Tom de voz:** *"O amigo atento e calmo sentado do seu lado olhando o celular"* — zero culpa ao errar, zero jargão técnico sem explicação.
- **Paleta Editorial Cívica:**
  - Fundo base: `#F8F7F4` | Cards: `#FFFFFF` | Texto principal: `#141824` (contraste AAA)
  - Marca / Proteção: `#0F766E` (verde-petróleo cívico)
  - Alerta / Red Flag (Autópsia): `#D9483B` + `#FEF2F2`
  - Lupa / Investigação: `#D97706` + `#FFFBEB`
  - Modo 60+ (Alto Contraste): `#FFFFFF` / `#000000` / bordas `2px` / fonte base `20px`
- **Tipografia:** `Plus Jakarta Sans` (títulos) + `Inter` (UI/chat) + `JetBrains Mono` (URLs na lupa, Radar e JSON no Builder).
- **Pitch (1min30):** `0:00–0:15` Dor real (estelionato digital) → `0:15–0:45` Demo ao vivo do celular (3 apps, dúvida real com mensagem legítima, Lupa e Autópsia) → `0:45–1:05` Loop vivo (Radar de golpes em alta → Builder sem programar → < 150 MB RAM) → `1:05–1:30` Modo 60+, Cartão de Bolso e Painel Anônimo (evolução 1ª vs. 2ª tentativa).

## 8. Próximos Passos (Protótipo → Backend → Deploy)

1. **Protótipo Validável (Vertical Slice):** criar repo `naocaio/`, gerar o logo SVG **Duplo Check** + tokens CSS e subir o protótipo interativo do celular (3 apps + 2 cenários jogáveis com efeito "digitando...", Lupa e Autópsia) já usando o contrato de API (`src/api/types.ts`) pra jogar, testar e refinar a experiência antes de fechar o backend.
2. **Backend Java 21 (`Spring Boot + Spring Data JDBC + SQLite`):** substituir o mock pelo motor real (máquina de estados anti-spoiler, validador de grafos com JUnit, Radar RSS com cache/fallback, telemetria anônima).
3. **Radar + Scenario Builder + Painel da Comunidade + Cartão de Bolso.**
4. **Deploy na VPS HostGator (HTTPS) + Documentação oficial + Pitch.**

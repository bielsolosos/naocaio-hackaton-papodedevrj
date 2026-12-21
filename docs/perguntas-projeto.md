# Entendimento do projeto — NãoCaio

[← Apresentação do projeto](../README.md)

## 1. O que motivou você a fazer esse projeto?

Escolhi o **estelionato digital** como problema de Segurança Pública por causa de duas histórias da minha família.

A primeira aconteceu no restaurante da minha família, onde eu trabalhava na época. Tivemos um caso pesado de golpe envolvendo o WhatsApp de funcionários clonado, que acabou gerando conflitos com clientes recorrentes. A segunda foi com a minha avó, que caiu em um golpe depois que clonaram o WhatsApp da minha tia. É o tipo de golpe que o episódio `sexta-feira-no-zap` treina: a conta de alguém conhecido, a foto clonada e o pedido do código de verificação.

O que essas histórias me mostraram é que a vítima não é roubada: ela entrega o dinheiro porque confia. A confiança é o que o golpista usa, e é também o ponto em que a maioria das ações de conscientização não chega.

O problema não é só da minha família. Petrópolis registrou **1.224 casos de estelionato entre janeiro e abril de 2026**, contra 796 no mesmo período de 2025 — alta de 53,8% (B8). E 28% das vítimas de fraude não conseguem recuperar o dinheiro, segundo a CDL de Petrópolis com dados da CNDL/SPC Brasil (B10).

Moro em Petrópolis, na Região Serrana, e no noticiário da cidade o golpe raramente é abstrato: ele usa o nome de uma instituição daqui. Quatro desses casos viraram episódios da campanha Serra Blindada: a taxa antecipada para liberar um valor judicial, cobrada por um falso advogado (B6, B7); a doação por Pix em nome da Defesa Civil (B9); a cobrança de um falso fiscal da Vigilância Sanitária, que pedia Pix para não interditar o estabelecimento (B11); e a falsa vaga de emprego, que cobra do candidato (B12).

Material educativo sobre golpe é abundante, e ainda assim as pessoas caem. A razão, na minha leitura, é que **texto passivo não prepara ninguém para a pressão do momento**: o golpe não chega como texto, chega como conversa com prazo, autoridade e um número que "confirma" a identidade. Por isso o NãoCaio treina a decisão dentro de uma conversa: você recebe a mensagem, investiga as pistas e responde. O veredito só aparece no fim, e **sem culpa** — cair no treino é parte do método, porque a única forma de aprender a desconfiar é errar uma vez em ambiente seguro.

## 2. Qual o impacto social do seu projeto?

**Quem é afetado e quem usa.** O NãoCaio tem dois públicos. O primeiro é quem está mais exposto: pessoas mais velhas, quem conhece pouco os golpes digitais, famílias, pequenos comerciantes e quem procura emprego. Em Petrópolis, os registros de estelionato cresceram 53,8% no comparativo com o ano anterior (B8). O segundo público é quem se importa com essas pessoas: filhos, netos e colegas que já conhecem o golpe e querem proteger alguém. O projeto nasceu desse segundo lugar — eu queria ajudar a minha avó.

**O que muda.** A pessoa passa a entender como o golpe funciona, porque vive uma versão segura dele: recebe a mensagem, sente a pressão, investiga e decide. Depois do treino, ela leva quatro hábitos: conferir quem pede pelo canal que já conhecia, olhar o titular da chave Pix antes de transferir, nunca repassar o código de verificação e desconfiar de pressa. O Dossiê mostra ainda o que fazer e qual canal oficial procurar.

**Como o projeto cresce.** De dois jeitos, e nenhum deles exige reprogramar o simulador. Pela **comunidade**: quem tem papel `CREATOR` monta episódios e campanhas no Builder e compartilha o link, em campanha pública ou por convite (`/convite/{token}`), no modelo "um familiar treina e repassa". Por **organizações**: com uma conta `CREATOR`, ONGs, escolas e órgãos públicos podem montar trilhas com vários episódios, regionais — como a Serra Blindada, sobre golpes noticiados em Petrópolis — ou de alcance geral. O papel `MASTER` faz a curadoria e promove conteúdo ao catálogo oficial. Publicar conteúdo novo para outro bairro ou outra cidade é criar o episódio e apontar a campanha para ele.

**Como verificar o benefício.** O projeto já registra, de forma agregada, as decisões tomadas no treino: acerto na primeira tentativa, evolução na segunda, desempenho por cenário e por gatilho psicológico e taxa de falso alarme. A evolução entre tentativas é o sinal mais próximo do benefício esperado. O alcance aparece pelo número de criadores e organizações montando campanhas, pelos episódios publicados pela comunidade e pelo feedback de quem treinou. **Nada disso mede a redução de fraudes na vida real.** Isso exigiria um estudo de antes e depois com o mesmo grupo, que está fora do escopo desta entrega e está declarado como limitação.

**Privacidade.** Jogar não exige conta. Antes do primeiro treino, o NãoCaio pergunta se as decisões podem ser usadas de forma anônima no painel da Comunidade. Quem recusa joga exatamente igual: a partida continua sendo salva para o andamento do treino, mas as decisões não entram em nenhuma estatística pública, e a escolha pode ser mudada depois, em Comunidade. As decisões registradas ficam ligadas a um identificador anônimo, sem nome, e-mail, telefone ou CPF, e a chave Pix digitada na consulta não é guardada. O painel da Comunidade é montado só com partidas em que o uso anônimo foi autorizado. A conta, quando existe, pede apenas apelido, e-mail e senha. O administrador tem à disposição um aviso operacional opcional por webhook do Discord, desligado por padrão, que reporta eventos da plataforma sem identificar pessoas. Todo o conteúdo dos episódios é fictício e identificado como tal.

## 3. Como o seu projeto funciona?

**O que a pessoa faz.** O NãoCaio é usado no celular e o percurso cabe em alguns minutos:

1. **Chega pelo link.** A maioria entra por um link compartilhado: da página de uma campanha, de uma mensagem de família ou de quem está treinando. Não é preciso criar conta para o primeiro treino; episódios da comunidade pedem conta, e uma campanha por convite abre pela prévia do convite.
2. **Autoriza ou recusa.** Antes de começar, o NãoCaio pergunta se as decisões podem entrar nas estatísticas da Comunidade, de forma anônima. Quem recusa joga exatamente igual: apenas a partida não entra no painel.
3. **Entra na situação.** Um contexto curto diz quem é a pessoa, o que está acontecendo e o que precisa ser decidido. Só então o celular simulado abre, com três aplicativos: **ZapChat** (conversas), **Mensagens** (SMS, com a chegada em tempo real do código de 2FA quando o golpe pede) e **Banco/Pix** (extrato fictício e consulta do titular de uma chave Pix).
4. **Investiga e decide.** Nenhuma mensagem vem marcada como golpe. A **Lupa de Inspeção** revela a pista objetiva de um detalhe antes da escolha (mesma foto com número diferente, chave em nome de desconhecido, documento sem número de processo), e o titular da chave Pix pode ser consultado antes de responder. Golpes e mensagens legítimas convivem no mesmo treino, porque o que se treina é discernimento, não desconfiança.
5. **Lê o Dossiê e repassa.** Só quando todas as conversas obrigatórias são resolvidas o **Dossiê** abre em flashcards: red flag destacada, explicação do gatilho psicológico explorado, o que a pessoa acertou ou quase fez, a orientação prática e a **fonte oficial** (com link). Ao final aparecem o placar, o nível de blindagem e a comparação com a tentativa anterior. Dá para rejogar e, em seguida, compartilhar o link direto desse episódio, com a campanha preservada quando houver.

**Como o sistema sustenta isso.** O conteúdo é orientado a documento: um episódio é um grafo versionado (nó inicial, nós órfãos, ciclos e desfechos validados no back-end) e uma partida é um documento com conversas, eventos e resultados. Cada resposta passa por uma máquina de estados no back-end: ou avança o grafo, ou encerra o caso com um desfecho; `@Version` evita que duas respostas simultâneas sobrescrevam uma decisão. O veredito e as pistas ficam bloqueados até o fim (anti-spoiler), para que a decisão seja real. O painel da Comunidade é montado por agregação sobre essas partidas — apenas as que tiveram o uso anônimo autorizado.

**Decisões de produto.** Golpes e mensagens legítimas convivem no mesmo catálogo (o caso "falsa farmácia" é legítimo e vale tanto quanto os golpes), porque o treino é *discernimento*, não *desconfiança*. O veredito fica bloqueado até o fim, para que a decisão seja real. O tom é o de um amigo calmo: cair não é punido, é diagnosticado. Antes de começar, a pessoa decide se autoriza o uso anônimo das suas decisões nas estatísticas da Comunidade; a recusa não muda o treino, apenas retira a partida do painel.

**Tecnologias e por quê.** Back-end em **Java 21 + Spring Boot + Spring Data MongoDB**: o conteúdo é orientado a documento (um episódio = um documento com o grafo inteiro; uma partida = um documento com conversas, eventos e desfechos), o que mantém a partida em uma leitura e versiona revisões sem migração de esquema; `@Version` evita que duas respostas simultâneas sobrescrevam uma decisão. Autenticação por e-mail e senha com **BCrypt**, access token **JWT** e refresh token rotativo, recuperação de senha por **OTP** com entrega por e-mail (Resend em produção). Front-end em **React + TypeScript (`strict`) + Vite + Tailwind**, mobile-first, com ajuste de tamanho de fonte (A-/A/A+) para leitura confortável por pessoas mais velhas. Publicação com **Nginx** servindo o front e encaminhando `/api/` para a API. Testes em **JUnit** e **Playwright**.

**De onde vêm os dados.** Todo o conteúdo das conversas é **sintético**: nomes, números, chaves Pix, valores, fotos de perfil e personas foram inventados para a demonstração e **não representam pessoas reais**. As falas dos golpes reproduzem **padrões** descritos em fontes públicas (CERT.br, OAB-RJ, Banco Central, FEBRABAN, NIC.br, Prefeitura de Petrópolis) e em notícias públicas consultadas e citadas — nenhuma ocorrência real é reconstituída nem apresentada como caso verdadeiro. Os números usados para dimensionar o problema (B8, B10) são públicos e atribuídos à fonte.

**O que já está funcionando.** 6 episódios jogáveis (2 oficiais do projeto e 4 da campanha de parceira fictícia), 2 campanhas públicas no ambiente publicado (a piloto no seed e a Serra Blindada criada pela conta da organização fictícia no Builder), Builder de episódios e de campanhas com validação de grafo e publicação demonstrativa, curadoria com promoção a oficial, feed da Comunidade e painel de métricas agregadas, consentimento de uso anônimo das decisões antes do primeiro treino, recuperação de senha por OTP, e a suíte de testes: **72 testes na API** (unitários, integração com MongoDB e E2E de API) e **25 testes de navegador** (Playwright, com API simulada).

**Limitações atuais.** Os avatares são SVGs desenhados dentro do front-end (gambiarra assumida, detalhada adiante); a campanha de parceiro é conteúdo de um usuário (não oficial), e seus episódios de comunidade exigem conta fora do link da campanha; o progresso de conclusão dos episódios fica no `localStorage` do navegador e não é certificado; as métricas são do simulador; a sessão regrava o documento a cada alteração e o MongoDB impõe 16 MB por documento; o Compose local expõe o Mongo sem autenticação e não é o desenho de produção; não há integração com feeds de alertas nem upload de material.

## 4. Faça o pitch do seu projeto

> Descritivo com prints. As imagens devem ser capturadas da versão publicada e salvas em [`docs/imagens/`](imagens/) antes da submissão.

**O problema.** Imagine receber uma mensagem do seu suposto advogado: há um valor judicial para liberar, mas você precisa pagar uma taxa por Pix agora. O nome parece familiar, a conversa soa urgente e a decisão acontece antes de você conseguir checar. Esse padrão foi noticiado em Petrópolis (B6, B7). Na cidade, foram registrados **1.224 casos de estelionato entre janeiro e abril de 2026**, contra 796 no mesmo período de 2025 — aumento de 53,8% (B8). O golpe usa a confiança em instituições e pessoas conhecidas para transformar uma conversa em prejuízo.

**A solução.** O **NãoCaio** troca o aviso passivo por uma decisão praticada em segurança. É um simulador de celular, aberto sem cadastro no primeiro treino, com conversas fictícias inspiradas em padrões documentados. É para quem mais recebe esse tipo de mensagem: pessoas mais velhas, famílias, pequenos comércios e quem procura emprego. Na campanha **Serra Blindada**, quatro episódios treinam situações noticiadas em Petrópolis: falso advogado, doação por Pix em nome da Defesa Civil, falso fiscal e falsa vaga de emprego (B6, B9, B11, B12). A parceira que assina a campanha, Guarda-Chuva da Serra, é fictícia; não representa os órgãos citados.

**Como usar.** O treino tem cinco passos e leva alguns minutos:

1. **Chegar pelo link.** A maioria das pessoas entra por um link compartilhado: da página da campanha, de uma mensagem de família ou de quem está fazendo o treino. Não é preciso criar conta — o primeiro treino é aberto.
2. **Autorizar ou recusar.** Antes de começar, o NãoCaio pergunta se as decisões podem entrar nas estatísticas da Comunidade, de forma anônima. Quem recusa joga igual e apenas não aparece no painel.
3. **Entrar na situação.** Você lê um contexto curto (quem é a pessoa, o que está acontecendo, o que precisa ser decidido) e abre o celular simulado, com três aplicativos: **ZapChat**, **Mensagens** (SMS) e **Banco/Pix**.
4. **Investigar e decidir.** Nenhuma mensagem vem marcada como golpe. Você usa a **lupa de inspeção** para ver a pista objetiva de um detalhe, consulta o titular da chave Pix no banco simulado e responde. As conversas trazem pressão de verdade ("é hoje", "só falta uma vaga") e **mensagens legítimas convivem com os golpes**, porque o que se treina é discernimento, não desconfiança.
5. **Ler o Dossiê e repassar.** Só depois de resolver todas as conversas o **Dossiê** abre: o trecho que denunciava o golpe, o gatilho psicológico explorado, a orientação prática e a fonte oficial. O cartão final mostra pontuação, nível de blindagem e a comparação com a tentativa anterior. Errou? Pode tentar de novo, sem culpa. Daí vem o compartilhamento: WhatsApp, Telegram ou cópia do link direto daquele episódio, com o contexto da campanha — quem abre entra nesse mesmo treino sem cadastro quando ele faz parte de uma campanha pública.

Para experimentar: entre na campanha **Serra Blindada** e jogue o episódio *A vistoria que virou multa*, o mesmo das telas a seguir.

![Página inicial do NãoCaio com o convite para praticar](imagens/inicio.png)

*Figura 1 — A entrada: o convite para praticar e as três etapas (investigar, decidir, entender).*

![Lista de campanhas públicas, com Códigos em Família e Serra Blindada](imagens/campanhas.png)

*Figura 2 — As campanhas públicas: um percurso para treinar em família e outro com os golpes noticiados em Petrópolis.*

![Página da campanha Serra Blindada com objetivos e fontes](imagens/campanha-serra-blindada.png)

*Figura 3 — A campanha Serra Blindada, com objetivo de aprendizagem, público-alvo, as fontes consultadas e o selo de organização fictícia.*

![Diálogo de consentimento antes do primeiro treino](imagens/consentimento.png)

*Figura 4 — Antes de começar, a pessoa decide se as decisões entram nas estatísticas anônimas. Quem recusa joga igual.*

![Introdução do episódio com persona, situação e tarefa](imagens/simulador-introducao.png)

*Figura 5 — A introdução do episódio "A vistoria que virou multa": quem é a pessoa, o que está acontecendo e o que precisa ser decidido.*

![Lista de conversas do ZapChat dentro do simulador](imagens/zapchat-lista.png)

*Figura 6 — O ZapChat com as conversas do episódio. Nenhuma delas diz se é golpe.*

![Conversa aberta com a pista de inspeção revelada](imagens/zapchat-lupa.png)

*Figura 7 — A Lupa de Inspeção: a pista objetiva antes da decisão (a conta foi criada há dois dias e a intimação chegou como foto de papel, sem número de processo).*

![Aplicativo de mensagens com o SMS da situação](imagens/mensagens-sms.png)

*Figura 8 — O aplicativo de mensagens, com os SMS da situação.*

![Consulta da chave Pix no app do banco mostrando titular desconhecido](imagens/banco-pix.png)

*Figura 9 — O app do Banco/Pix: a chave que o golpe pediu pertence a uma pessoa desconhecida.*

![Flashcard do Dossiê com o red flag destacado](imagens/dossie-flashcard.png)

*Figura 10 — O Dossiê no caso do golpe: o trecho que denunciava a fraude, o que a pressão explorava e a fonte oficial.*

![Flashcard do Dossiê no caso legítimo](imagens/dossie-legitima.png)

*Figura 11 — O mesmo Dossiê no caso legítimo: a cobrança real, reconhecida sem alarme falso. É discernimento, não desconfiança.*

![Cartão final do Dossiê com pontuação e comparação com a tentativa anterior](imagens/dossie-resultado.png)

*Figura 12 — O resultado: pontuação, comparação com a tentativa anterior, o Cartão de Bolso com os canais oficiais e o convite para compartilhar aquele episódio.*

![Painel da Comunidade com as métricas agregadas](imagens/comunidade-estatisticas.png)

*Figura 13 — O painel anônimo: acertos por caso, evolução entre tentativas e o bloco que explica que só entram as partidas com uso autorizado.*

**O que já está rodando.** Seis episódios jogáveis (dois oficiais e quatro da campanha da parceira fictícia), duas campanhas (uma oficial do projeto e uma da parceira), curadoria, Builder para criar cenários e contagem de tentativas. Antes do primeiro treino, a pessoa decide se autoriza o uso anônimo das suas decisões nas estatísticas da Comunidade — quem recusa joga igual e não entra no painel. O próximo passo é abrir o catálogo de avatares no back-end e um fluxo de revisão editorial com parecer humano.

**Por que pode alcançar outras pessoas.** O Builder permite montar novos episódios e percursos sem alterar o código do simulador, e a curadoria promove cenários ao catálogo oficial. Assim, o mesmo formato pode abordar golpes de outro bairro ou outra cidade, com conteúdo e fontes adaptados ao contexto local. O painel agrega acertos, rejogadas e falsos alarmes para ajudar a avaliar o aprendizado **dentro do treino**.

**O limite honesto.** Esses números ainda não demonstram redução de fraudes fora da plataforma. O que a entrega permite verificar hoje é se as pessoas investigam melhor e decidem de forma diferente ao repetir o treino. **Treine seu olhar antes do golpe acontecer.**

### Legenda dos prints

| Arquivo | O que capturar |
| --- | --- |
| `imagens/inicio.png` | Página inicial, com o convite principal e as três etapas |
| `imagens/campanhas.png` | Lista de campanhas públicas (as duas visíveis) |
| `imagens/campanha-serra-blindada.png` | Página da campanha Serra Blindada |
| `imagens/consentimento.png` | Diálogo de consentimento anônimo antes do primeiro treino |
| `imagens/simulador-introducao.png` | Tela de introdução do episódio (persona, situação, tarefa) |
| `imagens/zapchat-lista.png` | Lista de conversas dentro do simulador |
| `imagens/zapchat-lupa.png` | Conversa aberta com a pista da lupa visível |
| `imagens/mensagens-sms.png` | Aplicativo de mensagens com o SMS da situação |
| `imagens/banco-pix.png` | App do Banco/Pix com o titular da chave consultada |
| `imagens/dossie-flashcard.png` | Flashcard do Dossiê com o red flag e a fonte |
| `imagens/dossie-legitima.png` | Flashcard do Dossiê no caso legítimo ("Você acertou!") |
| `imagens/dossie-resultado.png` | Cartão final com pontuação, Cartão de Bolso e compartilhamento |
| `imagens/comunidade-estatisticas.png` | Painel da Comunidade (exige conta) |

## Bibliografia

### B1 — Cartilha de Segurança para Internet — Fascículo Golpes: Não se Deixe Enganar

- **Autor ou instituição:** CERT.br / NIC.br
- **Publicação:** Cartilha de Segurança para Internet, Fascículo "Golpes: Não se Deixe Enganar"
- **Link ou identificação da fonte:** https://cartilha.cert.br/fasciculos/#golpes (PDF do fascículo: https://cartilha.cert.br/fasciculos/golpes/fasciculo-golpes.pdf)
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** padrão de clonagem de mensageiro por pedido de código de 2FA, usado no episódio `sexta-feira-no-zap`
- **Onde foi utilizada:** Pergunta 3; episódio `sexta-feira-no-zap`; dossiê do caso de 2FA

### B2 — Campanha Pare e Pense — Sinais de segurança em canais digitais

- **Autor ou instituição:** FEBRABAN
- **Publicação:** material de campanha antifraude
- **Link ou identificação da fonte:** https://antifraudes.febraban.org.br/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** mensagens legítimas de serviço (sem link, sem código, sem Pix antecipado) e o valor de treinar discernimento sem gerar alarme falso
- **Onde foi utilizada:** Pergunta 3; episódio `sexta-feira-no-zap` (caso legítimo da farmácia)

### B3 — Pix e Mecanismo Especial de Devolução (MED)

- **Autor ou instituição:** Banco Central do Brasil
- **Publicação:** página institucional do Pix e do MED
- **Link ou identificação da fonte:** https://www.bcb.gov.br/estabilidadefinanceira/pix
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** MED como caminho para contestar devolução de Pix e a necessidade de checar o titular da chave antes de transferir
- **Onde foi utilizada:** Pergunta 2; dossiê do episódio `sexta-feira-no-zap`; Cartão de Bolso do Dossiê

### B4 — Não informe códigos de verificação para outras pessoas

- **Autor ou instância:** NIC.br — Cidadão na Rede
- **Publicação:** vídeo do programa Cidadão na Rede
- **Link ou identificação da fonte:** https://cidadaonarede.nic.br/pt/videos/nao-informe-codigos-de-verificacao-para-outras-pessoas
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** nenhum serviço legítimo pede o código de verificação recebido por SMS
- **Onde foi utilizada:** episódio `codigo-que-nao-pedi`; campanha Códigos em Família

### B5 — Cartilha de Segurança para Internet — Fascículo Autenticação

- **Autor ou instituição:** CERT.br / NIC.br
- **Publicação:** Cartilha de Segurança para Internet, Fascículo "Autenticação"
- **Link ou identificação da fonte:** https://cartilha.cert.br/fasciculos/#autenticacao
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** uso de verificação em duas etapas (PIN) em mensageiros e proteção da conta após suspeita de clonagem
- **Onde foi utilizada:** episódio `codigo-que-nao-pedi`; campanha Códigos em Família

### B6 — Petropolitanos são vítimas do golpe do falso advogado, que cresce em todo o país

- **Autor ou instituição:** Tribuna de Petrópolis (reportagem de Wellington Daniel)
- **Publicação:** 12/09/2025
- **Link ou identificação da fonte:** https://tribunadepetropolis.com.br/noticias/petropolitanos-sao-vitimas-do-golpe-do-falso-advogado-que-cresce-em-todo-o-pais/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** golpe do falso advogado em Petrópolis — uso de dados públicos de processos, pedido de pagamento antecipado ("taxa de desbloqueio", emolumentos) por Pix e recomendação de contatar o advogado por canais já conhecidos
- **Onde foi utilizada:** Pergunta 1; campanha Serra Blindada; episódio `taxa-para-liberar-processo`

### B7 — Cartilha de combate ao golpe do falso advogado

- **Autor ou instituição:** Ordem dos Advogados do Brasil — Seção do Rio de Janeiro (OAB-RJ)
- **Publicação:** cartilha de orientação à população e à advocacia
- **Link ou identificação da fonte:** https://www.oabrj.org.br/sites/default/files/cartilha_de_combate_ao_golpe_do_falso_advogado.pdf
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** orientação oficial contra o golpe do falso advogado e o alerta de que o Tribunal de Justiça não liga para cobrar taxas
- **Onde foi utilizada:** Pergunta 1; dossiê do episódio `taxa-para-liberar-processo`; fontes da campanha Serra Blindada

### B8 — Petrópolis já registra mais de 1,2 mil casos de estelionato neste ano

- **Autor ou instituição:** Tribuna de Petrópolis (reportagem de Emanuelle Loli), com dados do Instituto de Segurança Pública do Rio de Janeiro (ISP-RJ)
- **Publicação:** 31/05/2026
- **Link ou identificação da fonte:** https://tribunadepetropolis.com.br/noticias/petropolis-ja-registra-mais-de-mil-casos-de-estelionato-neste-ano/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** 1.224 casos de estelionato em Petrópolis de janeiro a abril de 2026, contra 796 no mesmo período de 2025 (+53,8%)
- **Onde foi utilizada:** Perguntas 1 e 2; pitch; campanha Serra Blindada

### B9 — Suspeita de aplicar golpe pedindo dinheiro em nome da Defesa Civil é encaminhada para a delegacia

- **Autor ou instituição:** Tribuna de Petrópolis (reportagem de Redação/Tribuna de Petrópolis)
- **Publicação:** 26/03/2024
- **Link ou identificação da fonte:** https://tribunadepetropolis.com.br/noticias/suspeita-de-aplicar-golpe-pedindo-dinheiro-em-nome-da-defesa-civil-e-encaminhada-para-a-delegacia/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** padrão do golpe por WhatsApp em nome da Defesa Civil, com pedido de doação por Pix vinculado a pessoa física e uso de foto de perfil oficial
- **Onde foi utilizada:** Pergunta 1; campanha Serra Blindada; episódio `doacao-em-nome-da-defesa-civil`

### B10 — Golpes financeiros crescem e acendem alerta para consumidores em Petrópolis, aponta CDL

- **Autor ou instituição:** Tribuna de Petrópolis (reportagem de Redação/Tribuna de Petrópolis), com dados da CNDL e do SPC Brasil
- **Publicação:** 12/04/2026
- **Link ou identificação da fonte:** https://tribunadepetropolis.com.br/noticias/golpes-financeiros-crescem-e-acendem-alerta-para-consumidores-em-petropolis-aponta-cdl/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** 28% das vítimas de fraude não recuperam o dinheiro; falha de pagamento antecipado, anúncios falsos e transferências para contatos falsos entre os golpes mais frequentes; recomendação de não agir por impulso diante de mensagens com urgência
- **Onde foi utilizada:** Perguntas 1 e 2; pitch; campanha Serra Blindada

### B11 — Falso chefe da Vigilância Sanitária tenta dar golpe em clínica da cidade

- **Autor ou instituição:** Tribuna de Petrópolis (reportagem de Maria Julia Souza)
- **Publicação:** 15/08/2024
- **Link ou identificação da fonte:** https://tribunadepetropolis.com.br/noticias/falso-chefe-da-vigilancia-sanitaria-tenta-dar-golpe-em-clinica-da-cidade/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** pessoa se passando por chefe da Vigilância Sanitária de Petrópolis para cobrar R$ 1.500 por Pix e "facilitar" a visita; posição da Secretaria de Saúde de que o órgão não agenda inspeções por telefone nem cobra pagamento para evitar visitas, com orientação de acionar o setor e registrar ocorrência
- **Onde foi utilizada:** Pergunta 1; campanha Serra Blindada; episódio `vistoria-surpresa-no-comercio`

### B12 — Pátio Petrópolis alerta para divulgação de falsas vagas de emprego em nome do empreendimento

- **Autor ou instância:** Tribuna de Petrópolis (reportagem de Enzo Gabriel)
- **Publicação:** 29/01/2023
- **Link ou identificação da fonte:** https://tribunadepetropolis.com.br/noticias/patio-petropolis-alerta-para-divulgacao-de-falsas-vagas-de-emprego-em-nome-do-empreendimento/
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** falsas vagas divulgadas em nome de empreendimento local, com pedido de taxa para supostos "exames" paga por Pix e desaparecimento do golpe após o pagamento; orientações de verificar os canais oficiais da empresa
- **Onde foi utilizada:** Pergunta 1; campanha Serra Blindada; episódio `vaga-que-pede-pagamento`

### B13 — Defesa Civil — canais oficiais

- **Autor ou instituição:** Prefeitura Municipal de Petrópolis
- **Publicação:** página institucional do setor
- **Link ou identificação da fonte:** https://www.petropolis.rj.gov.br/index.php/defesa-civil
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** canal oficial para conferir alertas, planos de contingência e pontos de apoio antes de doar ou repassar qualquer pedido
- **Onde foi utilizada:** episódio `doacao-em-nome-da-defesa-civil`; fontes da campanha Serra Blindada

### B14 — Cartilha de Segurança para Internet — Fascículo Golpes: Evite Fraudes

- **Autor ou instituição:** CERT.br / NIC.br
- **Publicação:** Cartilha de Segurança para Internet, Fascículo "Golpes: Evite Fraudes"
- **Link ou identificação da fonte:** https://cartilha.cert.br/fasciculos/#golpes-evite-fraudes
- **Data de acesso:** 20/12/2026
- **Informação utilizada:** critérios de desconfia (o app/contato é oficial? tem certeza de quem é a pessoa? os dados foram conferidos antes de pagar?) e a regra de na dúvida dizer não e denunciar
- **Onde foi utilizada:** Pergunta 2; dossiê do episódio `vistoria-surpresa-no-comercio`

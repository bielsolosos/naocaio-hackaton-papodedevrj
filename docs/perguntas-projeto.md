# Entendimento do projeto — NãoCaio

[← Apresentação do projeto](../README.md)

## 1. O que motivou você a fazer esse projeto?

Escolhi o **estelionato digital** como problema de Segurança Pública porque ele combina três coisas: crime, prejuízo financeiro e a sensação de legitimidade. A vítima não é roubada — ela entrega o dinheiro achando que está agendo com autorização do banco, do escritório, do hospital ou da prefeitura. Esse é o ponto exato em que a maioria das ações de conscientização falha, e é exatamente onde o material educativo mais comum não chega.

A escala na minha região é alta e está crescendo. Petrópolis registrou **1.224 casos de estelionato entre janeiro e abril de 2026**, contra 796 no mesmo período de 2025 — alta de 53,8% no comparativo publicado pelo ISP-RJ e pela Tribuna de Petrópolis (B8). A Câmara de Dirigentes Lojistas de Petrópolis, usando dados da CNDL/SPC Brasil, alerta que **28% das vítimas não conseguem recuperar o dinheiro** (B10).

O que me fez escolher este recorte — e não um golpe genérico de internet — foi o noticiário local. Moro em Petrópolis, na Região Serrana, e o que mais aparece no jornal da cidade não é golpe abstrato: é golpe com **nome de instituição daqui**. Os quatro casos que viraram episódios do NãoCaio:

- **Taxa para liberar valor judicial.** Criminosos usam dados públicos de processos para se passar por advogado e pedir pagamento antecipado ("taxa de desbloqueio") por Pix, para liberar um suposto valor de indenização. A OAB-RJ recebeu mais de mil denúncias em 2025 e lançou cartilha de combate ao golpe (B6, B7).
- **Doação por Pix em nome da Defesa Civil.** Depois das chuvas, um número desconhecido pedia doações em nome da Secretaria de Defesa Civil, com Pix para pessoa física e foto de perfil copiada de publicação oficial (B9).
- **Falso fiscal da Vigilância Sanitária.** Alguém se dizendo chefe da Vigilância Sanitária abordou estabelecimentos para cobrar R$ 1.500 por Pix e “facilitar” a visita; o órgão municipal afirmou que não agenda inspeções por telefone nem cobra pagamento para evitar visitas (B11).
- **Falsa vaga de emprego.** O nome de um empreendimento local foi usado para divulgar vagas falsas; o candidato pagava uma taxa para supostos "exames" e o golpe sumia depois do Pix (B12).

Material educativo sobre golpe é abundante, e ainda assim as pessoas caem. A razão, na minha leitura, é que **texto passivo não prepara ninguém para a pressão do momento**: o golpe não chega como texto, chega como conversa com prazo, autoridade e um número que "confirma" a identidade. Por isso o NãoCaio treina a decisão dentro de uma conversa: você recebe a mensagem, investiga as pistas e responde. O veredito só aparece no fim, e **sem culpa** — cair no treino é parte do método, porque a única forma de aprender a desconfiar é errar uma vez em ambiente seguro.

## 2. Qual o impacto social do seu projeto?

**Quem é afetado.** Estelionato digital atinge desproporcionalmente pessoas idosas e famílias, pequenos comerciantes, trabalhadores informais e quem procura o primeiro emprego. É o público que a campanha local toca: moradores de Petrópolis e da Região Serrana, pessoas com processos na Justiça (que têm dados públicos expostos), lojistas e vendedores que recebem "cobrança de urgência" de suposto fiscal, e jovens em busca de vaga.

**O que muda na vida dessas pessoas.** O NãoCaio não pede cadastro para o primeiro treino e não cobra nada. A pessoa aprende a fazer quatro coisas que reduzem exposição: conferir quem está do outro lado pelo canal que **já** conhecia (fixo, e-mail, app), olhar o titular da chave Pix antes de transferir, lembrar que **ninguém** legítimo precisa de código de SMS e pressa para decidir, e reconhecer quando uma cobrança é real (boleto, guia, presencial) e quando é chantagem. O Dossiê final entrega a ação concreta e o canal oficial (MED do Pix, delegacia online, 190, órgão competentente), com link para a fonte.

**Como o projeto cresce.** O conteúdo é **data-driven**: um episódio é um grafo JSON versionado, validado no back-end (nó inicial, nós órfãos, ciclos, desfechos) e servido por API. Qualquer pessoa com papel `CREATOR` monta cenários e campanhas no Builder; `MASTER` faz a curadoria e promove conteúdo ao catálogo oficial. Campanhas podem ser públicas ou compartilhadas por convite (link `/convite/{token}`) — o modelo "um familiar treina e repassa" já funciona. Publicar conteúdo novo para outro bairro ou outra cidade **não exige reprogramar**: publica-se nova revisão do episódio e a campanha passa a apontar para ela. É por isso que a escalabilidade aqui é de alcance, não de infraestrutura: a mesma stack roda em uma VPS pequena e o conteúdo é o que cresce.

**Como verificar o benefício.** O painel da Comunidade registra, de forma agregada e anônima, decisões tomadas dentro do simulador: taxa de acerto na primeira tentativa, evolução na segunda tentativa, desempenho por cenário, por gatilho psicológico e a taxa de falso alarme (quando a pessoa bloqueia uma mensagem legítima). **Isso mede o treino, não a rua.** O projeto não mede, e não afirma medir, redução de fraude na vida real. Uma verificação de campo exigiria desenho específico (pré/pós com o mesmo grupo, amostra local, acompanhamento de Denúncias), que está fora do escopo desta entrega e está declarado como limitação.

**Privacidade.** Não há cadastro obrigatório, não se pedem CPF, nome completo ou telefone real, não se guarda IP e a telemetria é anônima e agregada. Todos os dados de contexto dos episódios são fictícios e identificados como tal.

## 3. Como o seu projeto funciona?

**Percurso principal.** A pessoa abre a página inicial e escolhe um episódio ou uma campanha. Ao iniciar, recebe um contexto curto (persona, situação e tarefa) e só depois abre o celular simulado. Dentro dele há três aplicativos: **ZapChat** (conversas), **Mensagens** (SMS, incluindo a chegada em tempo real de um código 2FA quando o golpe pede) e **Banco/Pix** (extrato fictício e consulta do titular de uma chave Pix). A pessoa pode abrir a **Lupa de Inspeção** para ver a pista objetiva de um detalhe antes de responder. Cada resposta é validada por uma máquina de estados no back-end: ou avança o grafo, ou encerra o caso com um desfecho. Quando todas as conversas obrigatórias são resolvidas, o **Dossiê** abre em flashcards: red flag destacada, explicação do gatilho psicológico explorado, o que a pessoa acertou ou quase caiu, a orientação prática e a **fonte oficial** (com link). Ao final aparece o placar, o nível de blindagem e a comparação com a tentativa anterior. Pode-se rejogar.

**Decisões de produto.** Golpes e mensagens legítimas convivem no mesmo catálogo (o caso "falsa farmácia" é legítimo e vale tanto quanto os golpes), porque o treino é *discernimento*, não *desconfiança*. O veredito fica bloqueado até o fim, para que a decisão seja real. O tom é o de um amigo calmo: cair não é punido, é diagnosticado.

**Tecnologias e por quê.** Back-end em **Java 21 + Spring Boot + Spring Data MongoDB**: o conteúdo é orientado a documento (um episódio = um documento com o grafo inteiro; uma partida = um documento com conversas, eventos e desfechos), o que mantém a partida em uma leitura e versiona revisões sem migração de esquema; `@Version` evita que duas respostas simultâneas sobrescrevam uma decisão. Autenticação por e-mail e senha com **BCrypt**, access token **JWT** e refresh token rotativo, recuperação de senha por **OTP** com entrega por e-mail (Resend em produção). Front-end em **React + TypeScript (`strict`) + Vite + Tailwind**, mobile-first, com ajuste de tamanho de fonte (A-/A/A+) para leitura confortável por pessoas mais velhas. Publicação com **Nginx** servindo o front e encaminhando `/api/` para a API. Testes em **JUnit** e **Playwright**.

**De onde vêm os dados.** Todo o conteúdo das conversas é **sintético**: nomes, números, chaves Pix, valores, fotos de perfil e personas foram inventados para a demonstração e **não representam pessoas reais**. As falas dos golpes reproduzem **padrões** descritos em fontes públicas (CERT.br, OAB-RJ, Banco Central, FEBRABAN, NIC.br, Prefeitura de Petrópolis) e em notícias públicas consultadas e citadas — nenhuma ocorrência real é reconstituída nem apresentada como caso verdadeiro. Os números usados para dimensionar o problema (B8, B10) são públicos e atribuídos à fonte.

**O que já está funcionando.** 6 episódios jogáveis (2 oficiais do projeto e 4 da campanha de parceira fictícia), 2 campanhas públicas no ambiente publicado (a piloto no seed e a Serra Blindada criada pela conta da organização fictícia no Builder), Builder de episódios e de campanhas com validação de grafo e publicação demonstrativa, curadoria com promoção a oficial, feed da Comunidade e painel de métricas agregadas, recuperação de senha por OTP, e a suíte de testes: **70 testes na API** (unitários, integração com MongoDB e E2E de API) e **21 testes de navegador** (Playwright, com API simulada).

**Limitações atuais.** Os avatares são SVGs desenhados dentro do front-end (gambiarra assumida, detalhada adiante); a campanha de parceiro é conteúdo de um usuário (não oficial), e seus episódios de comunidade exigem conta fora do link da campanha; o progresso de conclusão dos episódios fica no `localStorage` do navegador e não é certificado; as métricas são do simulador; a sessão regrava o documento a cada alteração e o MongoDB impõe 16 MB por documento; o Compose local expõe o Mongo sem autenticação e não é o desenho de produção; não há integração com feeds de alertas nem upload de material.

## 4. Faça o pitch do seu projeto

> Descritivo com prints. As imagens devem ser capturadas da versão publicada e salvas em [`docs/imagens/`](imagens/) antes da submissão.

**O problema.** Imagine receber uma mensagem do seu suposto advogado: há um valor judicial para liberar, mas você precisa pagar uma taxa por Pix agora. O nome parece familiar, a conversa soa urgente e a decisão acontece antes de você conseguir checar. Esse padrão foi noticiado em Petrópolis (B6, B7). Na cidade, foram registrados **1.224 casos de estelionato entre janeiro e abril de 2026**, contra 796 no mesmo período de 2025 — aumento de 53,8% (B8). O golpe usa a confiança em instituições e pessoas conhecidas para transformar uma conversa em prejuízo.

**A solução.** O **NãoCaio** troca o aviso passivo por uma decisão praticada em segurança. É um simulador de celular, aberto sem cadastro no primeiro treino, com conversas fictícias inspiradas em padrões documentados. Na campanha **Serra Blindada**, quatro episódios treinam situações noticiadas em Petrópolis: falso advogado, doação por Pix em nome da Defesa Civil, falso fiscal e falsa vaga de emprego (B6, B9, B11, B12). A parceira que assina a campanha, Guarda-Chuva da Serra, é fictícia; não representa os órgãos citados.

**A experiência.** No ZapChat, a mensagem não vem marcada como golpe. Você pode usar a lupa para investigar quem enviou, consultar o titular da chave Pix no banco simulado e então responder. **Mensagens legítimas também aparecem**: o objetivo é aprender a distinguir, não passar a desconfiar de tudo. Só após resolver as conversas o **Dossiê** mostra o sinal que importava, o gatilho de pressão, a orientação prática e sua fonte oficial. Errou? Pode tentar de novo, sem culpa, e comparar as decisões.

![Página inicial do NãoCaio com o convite para praticar](imagens/inicio.png)

*Figura 1 — A entrada: o convite para praticar e as três etapas (investigar, decidir, entender).*

![Lista de campanhas públicas, com Códigos em Família e Serra Blindada](imagens/campanhas.png)

*Figura 2 — As campanhas públicas: um percurso para treinar em família e outro com os golpes noticiados em Petrópolis.*

![Página da campanha Serra Blindada com objetivos e fontes](imagens/campanha-serra-blindada.png)

*Figura 3 — A campanha Serra Blindada, com objetivo de aprendizagem e as fontes consultadas.*

![Introdução do episódio com persona, situação e tarefa](imagens/simulador-introducao.png)

*Figura 4 — Antes do celular: quem é a pessoa, o que está acontecendo e o que precisa ser decidido.*

![Lista de conversas do ZapChat dentro do simulador](imagens/zapchat-lista.png)

*Figura 5 — O ZapChat com as conversas do episódio. Nenhuma delas diz se é golpe.*

![Conversa aberta com a pista de inspeção revelada](imagens/zapchat-lupa.png)

*Figura 6 — A Lupa de Inspeção: a pista objetiva (mesma foto, número diferente) antes da decisão.*

![Consulta da chave Pix no app do banco mostrando titular desconhecido](imagens/banco-pix.png)

*Figura 7 — O app do Banco/Pix: a chave que o golpe pediu pertence a uma pessoa desconhecida.*

![Flashcard do Dossiê com o red flag destacado](imagens/dossie-flashcard.png)

*Figura 8 — O Dossiê: o trecho que denuncia o golpe, o que a pessoa quase fez e a fonte oficial.*

![Cartão final do Dossiê com pontuação e comparação com a tentativa anterior](imagens/dossie-resultado.png)

*Figura 9 — O resultado: pontuação, nível de blindagem e comparação com a tentativa anterior.*

![Painel da Comunidade com as métricas agregadas](imagens/comunidade-estatisticas.png)

*Figura 10 — O painel anônimo: acertos por cenário, evolução entre tentativas e taxa de falso alarme.*

**Por que pode alcançar outras pessoas.** Já estão publicados seis episódios jogáveis (dois oficiais e quatro da campanha da parceira fictícia) e duas campanhas. O Builder permite montar novos episódios e percursos sem alterar o código do simulador; a curadoria pode promover cenários ao catálogo oficial. Assim, o mesmo formato pode abordar golpes de outro bairro ou cidade, com conteúdo e fontes adaptados ao contexto local. O painel agrega acertos, rejogadas e falsos alarmes para ajudar a avaliar o aprendizado **dentro do treino**.

**O limite honesto.** Esses números ainda não demonstram redução de fraudes fora da plataforma. O que a entrega permite verificar hoje é se as pessoas investigam melhor e decidem de forma diferente ao repetir o treino. **Treine seu olhar antes do golpe acontecer.**

### Legenda dos prints

| Arquivo | O que capturar |
| --- | --- |
| `imagens/inicio.png` | Página inicial, com o convite principal e as três etapas |
| `imagens/campanhas.png` | Lista de campanhas públicas (as duas visíveis) |
| `imagens/campanha-serra-blindada.png` | Página da campanha Serra Blindada |
| `imagens/simulador-introducao.png` | Tela de introdução do episódio (persona, situação, tarefa) |
| `imagens/zapchat-lista.png` | Lista de conversas dentro do simulador |
| `imagens/zapchat-lupa.png` | Conversa aberta com a pista da lupa visível |
| `imagens/banco-pix.png` | App do Banco/Pix com o titular da chave consultada |
| `imagens/dossie-flashcard.png` | Flashcard do Dossiê com o red flag e a fonte |
| `imagens/dossie-resultado.png` | Cartão final com pontuação e evolução |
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

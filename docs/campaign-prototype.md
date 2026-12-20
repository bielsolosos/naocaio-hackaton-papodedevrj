# Protótipo de campanhas — NãoCaio

> Esta página descreve a campanha piloto "Códigos em Família". A segunda campanha pública, com golpes noticiados em Petrópolis, está em [campanha-serra-blindada.md](campanha-serra-blindada.md).

## Objetivo

O protótipo testa uma nova porta de entrada para o NãoCaio: uma pessoa da família compartilha um treino curto com alguém próximo, e essa pessoa pratica como reconhecer pedidos de códigos de verificação e agir com segurança.

- **Campanha piloto:** “Um código chegou. Você sabe por quê?”
- **Organização apresentada:** ConectaBairro — personagem fictício criado para a demonstração, sem vínculo ou endosso de uma organização real.
- **Público:** familiares que compartilham o treino com pais e avós.
- **Fontes de orientação:** materiais públicos do CERT.br e NIC.br, ligados na página da campanha.

## Campanha e episódio

- **Campanha** organiza uma ação educativa: apresenta o objetivo e o público, associa uma sequência de episódios, oferece um link compartilhável e conduz a pessoa entre os treinos.
- **Episódio** é uma situação interativa individual, com mensagens fictícias, escolhas, pistas e um Dossiê educativo.
- **Rascunho** é conteúdo ainda em preparação; não deve ser confundido com conteúdo revisado ou publicado.

Um episódio pode continuar independente, ser testado no Builder ou aparecer no feed da Comunidade sem estar associado a uma campanha. A campanha piloto reutiliza o episódio existente `sexta-feira-no-zap` e acrescenta `codigo-que-nao-pedi` como primeiro treino curto.

## Percurso implementado

1. A landing apresenta o convite para praticar em família.
2. `/campanhas` lista campanhas públicas; `/campanhas/codigos-em-familia` apresenta público, organizador fictício, objetivos, fontes e sequência.
3. O primeiro episódio abre no simulador sem exigir conta. Uma introdução apresenta a persona, a situação e a tarefa antes de liberar o celular; durante o jogo fica só uma indicação discreta da etapa da campanha.
4. O Dossiê explica o caso e permite compartilhar a campanha ou continuar para o episódio seguinte.
5. O progresso de episódios concluídos fica no `localStorage` deste navegador, apenas para orientar a jornada demonstrativa.
6. A página de Comunidade destaca campanhas antes de manter o feed de episódios independentes.
7. Contas `CREATOR` e `MASTER` podem acessar `/builder/campanhas`, montar e editar seus próprios rascunhos com episódios oficiais publicados, fontes e objetivos, e publicar diretamente **apenas nesta demonstração**.
8. Uma campanha pode ser **pública** ou **por convite**. Campanhas por convite não aparecem na lista pública: o criador recebe uma URL `/convite/{token}`. A pessoa pode abrir a prévia pelo link, entrar na conta e escolher **Participar desta campanha**. A participação é salva no MongoDB; nas próximas visitas ela encontra a campanha em **Minhas campanhas** sem precisar do convite.

`GET /api/campaigns` lista apenas campanhas públicas. `GET /api/campaigns/{slug}` devolve uma campanha pública ou uma campanha por convite para seu autor/participante; outras pessoas recebem 404. `GET /api/campaigns/invite/{token}` mostra a prévia pelo convite. `POST /api/campaigns/invite/{token}/join` exige login e vincula a conta à campanha de forma idempotente. `GET /api/campaigns/mine` lista as campanhas vinculadas. O Builder usa `/api/builder/campaigns` para listar campanhas do autor, `POST /draft` para criar, `PUT /{slug}` para editar e `POST /{slug}/publish-demo` para publicar sem aprovação. Somente o autor recebe o token de convite. Rascunhos não aparecem publicamente; campanhas publicadas não podem ser editadas. O seed inicial cria a campanha piloto e o episódio adicional idempotentemente. A organização, as mensagens, códigos e personagens do cenário são fictícios; nenhum exemplo representa uma ocorrência real.

## Aprendizado e limites

O episódio `codigo-que-nao-pedi` trabalha a decisão de não repassar um código de verificação recebido inesperadamente, mesmo quando outra pessoa cria urgência. As fontes apoiam a orientação geral; a narrativa e os personagens são sintéticos. A campanha não configura a conta da pessoa nem prova que ela reconhecerá golpes fora do simulador.

As métricas atuais de jogo indicam ações dentro dos episódios, não redução de fraudes ou impacto causal. O progresso de conclusão de cada episódio ainda é local ao navegador e não é um certificado verificável; a **participação** na campanha por convite é vinculada à conta e persiste no MongoDB. O protótipo não oferece cadastro de empresas, painel de organizações, ingestão de alertas, geração por IA nem fluxo de aprovação editorial. A publicação demonstrativa é marcada como **sem revisão editorial** tanto no Builder quanto na página pública; o campo `reviewed` não declara aprovação que não ocorreu. Só episódios oficiais públicos entram nas campanhas nesta versão: a **campanha** por convite não aparece no catálogo, mas os episódios reutilizados continuam disponíveis no catálogo geral. O link pode ser encaminhado, então o convite não limita o acesso a uma lista fechada de pessoas. As campanhas associam slugs, não revisões exatas dos episódios.

## Curadoria e possíveis próximos passos

Uma evolução para organizações poderia permitir criar propostas com autoria institucional verificada e enviar o conteúdo para revisão. IA poderia sugerir problemas estruturais, falta de referências ou trechos pouco claros; não deve ser apresentada como verificação factual nem como aprovadora de publicação. Antes de usar campanhas fora desta demonstração, a publicação pública precisa exigir revisão humana, referências consultáveis e identificação de conteúdo fictício. O serviço de apoio da Equipe NãoCaio poderia ser uma opção de colaboração, sem condicionar a educação pública à contratação.

Antes de ampliar esse fluxo, vale testar com famílias se o convite é acolhedor, se a primeira atividade é curta o bastante e se o Dossiê facilita uma conversa — sem transformar o resultado em prova ou constranger quem errou.

## Referências do piloto

- [CERT.br — Fascículo Autenticação](https://cartilha.cert.br/fasciculos/#autenticacao)
- [CERT.br — Fascículo Golpes: Evite Fraudes](https://cartilha.cert.br/fasciculos/#golpes-evite-fraudes)
- [NIC.br / Cidadão na Rede — Não informe códigos de verificação para outras pessoas](https://cidadaonarede.nic.br/pt/videos/nao-informe-codigos-de-verificacao-para-outras-pessoas)

Referências consultadas em 18/12/2026. Os links sustentam orientações gerais, não a veracidade de uma mensagem concreta nem a existência de um golpe atual específico. A proposta do hackathon permite consultar fontes públicas além das referências opcionais listadas pela organização; ver [desafio e regras](../hackaton-natal-papo-de-dev/docs/desafio.md).

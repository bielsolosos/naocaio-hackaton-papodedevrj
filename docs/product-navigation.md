# Produto, navegação e acesso — NãoCaio

## Promessa para quem chega

**Treine a reconhecer golpes digitais em uma conversa curta, sem precisar criar conta.** A jornada principal é:

1. A pessoa abre **Campanhas**, escolhe um percurso e começa um episódio oficial sem cadastro.
2. Ela investiga pistas em ZapChat, SMS e Banco/Pix e decide como responder.
3. O Dossiê explica os sinais, sem culpar quem errou, e sugere uma ação segura.
4. Depois do treino, pode rejogar ou criar uma conta para participar da Comunidade; criadores autorizados também podem montar cenários e campanhas.

## Navegação

- **Campanhas:** percursos públicos ou por convite; episódios oficiais podem ser jogados sem cadastro.
- **Comunidade:** feed comunitário e resultados agregados, acessíveis a qualquer pessoa logada (`USER`, `CREATOR` ou `MASTER`). O item permanece visível para visitantes, com convite para entrar.
- **Criar:** Builder de episódios e campanhas, visível apenas para `CREATOR` e `MASTER`.
- **Conta:** editar apelido e senha; trocar senha encerra as outras sessões.
- **Curadoria:** área exclusiva para `MASTER`, para revisar cenários públicos, promovê-los ao catálogo oficial e criar campanhas oficiais.

## Papéis e visibilidade

| Quem | Pode fazer |
| --- | --- |
| Pessoa sem conta | Jogar episódios oficiais e campanhas oficiais, ler o Dossiê e consultar campanhas públicas. Abrir o link de uma campanha publicada também libera os episódios dela sem conta. Para abrir Comunidade, precisa entrar. |
| `USER` | Tudo do acesso público, além de participar da Comunidade e guardar campanhas recebidas por convite. |
| `CREATOR` | Tudo de `USER`, além de criar episódios e campanhas; uma campanha pode usar episódios oficiais ou de sua própria autoria. |
| `MASTER` | Tudo de `CREATOR`, além de acessar Curadoria, promover cenários públicos da Comunidade a oficiais e criar campanhas oficiais. |

Os cenários começam como **rascunhos privados**. Ao publicar, a pessoa escolhe explicitamente:

- **Privado:** só o autor encontra e joga.
- **Por link:** não aparece no catálogo; exige login para jogar.
- **Comunidade:** aparece publicamente na Comunidade; exige login para jogar.

Somente cenários com visibilidade Comunidade aparecem no feed para contas logadas. Promoção a oficial é uma ação separada, reservada ao papel MASTER. As métricas anônimas resumidas da landing continuam públicas; o feed de episódios comunitários requer login.

Episódios oficiais são jogáveis sem cadastro; episódios da comunidade exigem conta, exceto quando abertos pelo link de uma campanha publicada que os contenha. Uma campanha de usuário aceita episódios oficiais ou do próprio autor e aparece na lista pública; uma campanha oficial, criada por `MASTER`, aceita apenas episódios oficiais e fica aberta a todos.

## Testes do fluxo no navegador

Os testes Playwright do frontend usam respostas de API simuladas e previsíveis. Eles iniciam o Vite em `127.0.0.1:4173`, não precisam conectar ao MongoDB e não alteram dados locais:

```bash
cd NaoCaioWeb
npm ci
npm run test:e2e
```

Os cenários cobrem que a sessão só começa após a confirmação, que a seleção fica indisponível durante o treino, que sair exige confirmação, que episódios comunitários pedem login e que o perfil MASTER pode editar a conta e abrir Curadoria. Em máquinas sem Chrome instalado, instale o Chromium gerenciado pelo Playwright com `npx playwright install chromium`.

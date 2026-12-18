# Produto, navegação e acesso — NãoCaio

## Promessa para quem chega

**Treine a reconhecer golpes digitais em uma conversa curta, sem precisar criar conta.** A jornada principal é:

1. A pessoa escolhe **Treinar** e começa imediatamente um episódio oficial.
2. Ela investiga pistas em ZapChat, SMS e Banco/Pix e decide como responder.
3. O Dossiê explica os sinais, sem culpar quem errou, e sugere uma ação segura.
4. Depois do treino, pode rejogar, explorar a Comunidade ou criar uma conta para guardar progresso e criar cenários.

## Navegação

- **Treinar:** simulador e episódios disponíveis.
- **Comunidade:** cenários públicos e resultados agregados.
- **Criar:** Builder de episódios, disponível para contas `USER` e `MASTER`.
- **Conta:** editar apelido e senha; trocar senha encerra as outras sessões.
- **Curadoria:** área exclusiva para `MASTER`, para revisar cenários públicos e promover os que entram no catálogo oficial.

## Papéis e visibilidade

| Quem | Pode fazer |
| --- | --- |
| Pessoa sem conta | Jogar episódios oficiais, ler o Dossiê e consultar conteúdo público. |
| `USER` | Tudo do acesso público, além de salvar evolução e criar cenários. |
| `MASTER` | Tudo de `USER`, além de acessar Curadoria e promover cenários públicos da Comunidade a oficiais. |

Os cenários começam como **rascunhos privados**. Ao publicar, a pessoa escolhe explicitamente:

- **Privado:** só o autor encontra e joga.
- **Por link:** não aparece no catálogo; exige login para jogar.
- **Comunidade:** aparece publicamente na Comunidade; exige login para jogar.

Somente cenários com visibilidade Comunidade são listados para todos. Promoção a oficial é uma ação separada, reservada ao papel MASTER.

## Testes do fluxo no navegador

Os testes Playwright do frontend usam respostas de API simuladas e previsíveis. Eles iniciam o Vite em `127.0.0.1:4173`, não precisam conectar ao MongoDB e não alteram dados locais:

```bash
cd NaoCaioWeb
npm ci
npm run test:e2e
```

Os cenários cobrem que a sessão só começa após a confirmação, que a seleção fica indisponível durante o treino, que sair exige confirmação, que episódios comunitários pedem login e que o perfil MASTER pode editar a conta e abrir Curadoria. Em máquinas sem Chrome instalado, instale o Chromium gerenciado pelo Playwright com `npx playwright install chromium`.

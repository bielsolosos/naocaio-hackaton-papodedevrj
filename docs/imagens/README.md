# Prints do pitch

As imagens usadas no pitch descritivo de [`docs/perguntas-projeto.md`](../perguntas-projeto.md) ficam nesta pasta.

Todos os prints devem ser capturados **da versão publicada** (o mesmo commit entregue no e-mail de submissão), com janela de navegador em 1280 px de largura.

## Percorso do pitch (obrigatórios)

Siga o mesmo percurso do pitch descritivo. As telas do simulador saem do **primeiro episódio da campanha Serra Blindada** (`taxa-para-liberar-processo`), para combinar com a página da campanha mostrada na Figura 3.

| Arquivo | O que capturar |
| --- | --- |
| `inicio.png` | Página inicial (`/`), com o convite principal e as três etapas |
| `campanhas.png` | Lista de campanhas públicas (`/campanhas`): Códigos em Família e Serra Blindada |
| `campanha-serra-blindada.png` | Página da campanha Serra Blindada (`/campanhas/serra-blindada`), com objetivo de aprendizagem, fontes e o selo de organização fictícia |
| `consentimento.png` | Diálogo de consentimento anônimo, antes do primeiro treino (precisa de um perfil limpo) |
| `simulador-introducao.png` | Tela de introdução do episódio (persona, situação, tarefa), com o botão "Abrir celular e começar" |
| `zapchat-lista.png` | Lista de conversas dentro do simulador, no ZapChat |
| `zapchat-lupa.png` | Conversa do golpe aberta com a pista da lupa visível ("Conferir número e documento") |
| `banco-pix.png` | App do Banco/Pix depois de consultar a chave `2498100-7745`, mostrando que a chave está em nome de um desconhecido |
| `dossie-flashcard.png` | Flashcard do Dossiê com o red flag destacado e a fonte oficial |
| `dossie-resultado.png` | Cartão final com pontuação, nível de blindagem e comparação com a tentativa anterior |
| `comunidade-estatisticas.png` | Painel da Comunidade (`/estatisticas`), com números reais |

## Telas complementares (recomendado)

O README manda o avaliador até o Builder, a montagem de campanha e a Curadoria. Sem prints dessas telas, essa parte do tour fica sem prova.

| Arquivo | O que capturar |
| --- | --- |
| `builder-episodio.png` | Builder de episódios (`/builder`) com o grafo montado, usando a conta `CREATOR` |
| `builder-campanha.png` | Montagem de campanha (`/builder/campanhas`) com a lista de episódios do percurso e o link de convite |
| `curadoria.png` | Curadoria (`/admin`) com a lista de cenários da comunidade e a ação de promover ao catálogo oficial |
| `mensagens-sms.png` | Aplicativo de mensagens com o SMS do banco, no episódio Serra Blindada |
| `sexta-feira-2fa.png` | Episódio oficial *Sexta-Feira no Zap*: o SMS de 2FA chegando em tempo real na conversa que pede o código |

## Observações

- Nenhum print pode exibir dado pessoal real, e-mail de conta pessoal ou número de telefone verdadeiro. As conversas dos episódios são fictícias e aparecem como tal.
- O diálogo de consentimento só aparece na primeira vez, em um navegador sem a preferência salva. Use uma janela anônima ou limpe os dados do site antes de capturar.
- O painel da Comunidade exige conta e, com o consentimento novo, só entra no cálculo a partida em que a pessoa autorizou o uso anônimo. Para a tela mostrar resultado real em vez de estado inicial, jogue um episódio inteiro com a conta de demonstração e autorize o uso anônimo.
- Na captura do simulador, deixe o celular centralizado com a janela em 1280 px: o conteúdo é mobile-first e some nas bordas.

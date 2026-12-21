# Campanha Serra Blindada — golpes noticiados em Petrópolis

> Página da segunda campanha pública do NãoCaio. A campanha piloto está em [ia/campaign-prototype.md](ia/campaign-prototype.md).

## Objetivo

Treinar, em conversa curta e sem culpa, quatro golpes que foram **noticiados em Petrópolis** e que fazem sentido para o dia a dia da cidade: taxa antecipada para liberar valor judicial, doação por Pix em nome da Defesa Civil, falso fiscal que promete não interditar o comércio e vaga de emprego que cobra do candidato.

O recorte é local de propósito. Golpe genérico parece distante; golpe que aconteceu a poucos quilômetros, com o nome de um órgão que a pessoa conhece, treina atenção de verdade.

## Por que Petrópolis

A notícia mais recente do recorte: em Petrópolis foram registrados **1.224 casos de estelionato de janeiro a abril de 2026**, contra 796 no mesmo período de 2025 — alta de 53,8% (B8). A Câmara de Dirigentes Lojistas de Petrópolis utiliza dados da CNDL/SPC Brasil para alertar consumidores e comerciantes da região: 28% das vítimas de fraude não conseguem recuperar o dinheiro perdido (B10).

Nenhum dado pessoal foi usado: apenas números públicos de notícias e de entidades, sempre citados.

## Os quatro episódios

| Episódio | Golpe reproduzido | Notícia de origem | O que treina |
| --- | --- | --- | --- |
| `taxa-para-liberar-processo` | Falso advogado cobra taxa para liberar valor judicial | B6, B7 | Conferir cobrança pelo canal que já existia, antes de pagar |
| `doacao-em-nome-da-defesa-civil` | Doação por Pix em nome da Defesa Civil | B9 | Desconfiar de órgão público em mensagem, com prazo apertado |
| `vistoria-surpresa-no-comercio` | Falso fiscal pede Pix para não interditar | B11 | Separar cobrança legítima de chantagem com autoridade |
| `vaga-que-pede-pagamento` | Falsa vaga com taxa de "kit uniforme" | B12 | Vaga de verdade não cobra do candidato |

Cada episódio tem **três conversas**: o golpe, uma conversa legítima parecida (para treinar discernimento e evitar alarme falso) e, no caso da coleta de doações, um grupo de vizinhos que dá a pista de verificação. Todas as decisões terminam em Dossiê com red flag, gatilho psicológico, dica prática e a fonte oficial.

## Organização: Guarda-Chuva da Serra

A campanha é apresentada pelo **Guarda-Chuva da Serra**, uma **empresa parceira fictícia** criada para a demonstração. Ela não tem vínculo com a Prefeitura de Petrópolis, com a Defesa Civil ou com qualquer outra instituição real, e não representa nenhuma delas. A plataforma exibe esse selo no próprio card da campanha.

## O que é real e o que é fictício

| Elemento | Status |
| --- | --- |
| Nome, número, foto de perfil, chave Pix, valores e papéis | **Fictícios.** Nenhuma pessoa real é representada; números e chaves não existem. |
| Conversas, personas e encenação da pressão | **Fictícias.** São recriações educationais a partir de fatos públicos, não reconstituições de ocorrências. |
| Veredito, gatilho psicológico e orientação | **Reais**, fundamentados nas fontes da bibliografia. |
| Canais citados (site da Prefeitura, OAB-RJ, cartilhas do CERT.br) | **Reais.** |

O episódio `doacao-em-nome-da-defesa-civil` reproduz o padrão descrito na notícia: o dinheiro ia para um Pix em nome de uma pessoa física e o perfil usava imagem publicada pela Secretaria de Defesa Civil (B9). O episódio `vistoria-surpresa-no-comercio` adapta para mensagem o golpe de abordagem falsa registrado contra um estabelecimento de saúde da cidade, em que o organismo municipal afirmou não solicitar pagamento para evitar visitas (B11). O episódio `vaga-que-pede-pagamento` segue o padrão de falsas vagas divulgadas em nome de um empreendimento local, em que o candidato pagava uma taxa para "exames" (B12).

## Como o conteúdo entra no produto

Esta campanha é **conteúdo de parceiro**: ela não faz parte do seed da aplicação e não é uma campanha oficial. O caminho normal é a própria interface:

1. A empresa parceira fictícia **Guarda-Chuva da Serra** tem uma conta com papel `CREATOR`.
2. Os 4 episódios são criados no **Builder** por essa conta (os arquivos JSON em `conteudo-parceiro/serra-blindada/` são a fonte do conteúdo, para não digitar o grafo à mão) e publicados como conteúdo da comunidade.
3. A mesma conta cria a **campanha** no Builder com os 4 episódios na ordem e publica. A regra do produto aceita episódios **oficiais ou de autoria do próprio dono da campanha**, então não é preciso passar pela curadoria.

Como os episódios são da comunidade, a pessoa sem conta joga pelo **link da campanha** — o percurso aberto a partir da campanha libera os episódios anônimos. Fora da campanha, o episódio da comunidade continua exigindo login.

Para registrar tudo de uma vez, existe o script `scripts/registrar-conteudo-parceiro.sh`, que insere os 4 episódios e a campanha direto no MongoDB a partir dos JSONs, de forma idempotente e ligando a autoria à conta da empresa parceira:

```bash
MONGODB_URI=mongodb://localhost:27019/naocaio \
PARTNER_EMAIL=guardachuvadaserra@exemplo.com \
./scripts/registrar-conteudo-parceiro.sh
```

O seed da aplicação continua responsável apenas pelo conteúdo do projeto (os episódios `sexta-feira-no-zap` e `codigo-que-nao-pedi` e a campanha piloto "Códigos em Família").

### Recriar a campanha pela interface

Caso o banco seja perdido, a campanha é recriada em poucos minutos. Antes, os 4 episódios precisam existir e estar publicados — pelo Builder ou pelo script acima:

1. Cadastre a conta da organização em `/entrar` → **Criar conta**, com apelido "Guarda-Chuva da Serra".
2. Entre com a conta `MASTER`, abra **Curadoria** (`/admin`), seção **IAM**, e mude o papel da conta para `CREATOR`.
3. Entre com a conta da organização e abra **Criar → campanha** (`/builder/campanhas`) → **Nova campanha**. Preencha:

| Campo | Valor |
| --- | --- |
| Visibilidade | Pública · aparece na lista |
| Identificador (slug) | `serra-blindada` |
| Título | Serra Blindada: golpes noticiados em Petrópolis |
| Descrição | Quatro episódios inspirados em golpes noticiados em Petrópolis: taxa para liberar valor de processo, doação por Pix em nome da Defesa Civil, falso fiscal e vaga de emprego que cobra o candidato. As conversas são fictícias; as orientações vêm de fontes públicas. |
| Público-alvo | Moradores de Petrópolis e da Região Serrana: famílias, pessoas com processo na Justiça, pequenos comerciantes e quem procura emprego |
| Tempo estimado (minutos) | 16 |
| Nome da organização | Guarda-Chuva da Serra |

4. **Episódios do percurso**, nesta ordem: `taxa-para-liberar-processo`, `doacao-em-nome-da-defesa-civil`, `vistoria-surpresa-no-comercio`, `vaga-que-pede-pagamento`.
5. **Objetivos de aprendizagem:**

   - Confirmar pedidos de dinheiro por um canal que você já conhecia antes da mensagem chegar.
   - Reconhecer quando alguém usa o nome de um órgão público ou de um profissional para pedir Pix.
   - Desconfiar de pagamento antecipado em troca de dinheiro, vaga ou benefício prometido.

6. **Fontes** (as seis referências abaixo, uma por vez):
   - "Petropolitanos são vítimas do golpe do falso advogado, que cresce em todo o país" — Tribuna de Petrópolis (B6)
   - "Cartilha de combate ao golpe do falso advogado" — OAB-RJ (B7)
   - "Suspeita de aplicar golpe pedindo dinheiro em nome da Defesa Civil é encaminhada para a delegacia" — Tribuna de Petrópolis (B9)
   - "Falso chefe da Vigilância Sanitária tenta dar golpe em clínica da cidade" — Tribuna de Petrópolis (B11)
   - "Pátio Petrópolis alerta para divulgação de falsas vagas de emprego em nome do empreendimento" — Tribuna de Petrópolis (B12)
   - "Defesa Civil — canais oficiais" — Prefeitura de Petrópolis (B13)
7. Salve o rascunho e clique em **Publicar campanha**. A campanha aparece na lista pública e em **Minhas campanhas** da conta.

## Limites desta campanha

- **Campanha de usuário, não oficial.** A campanha é da empresa parceira fictícia, publicada pelo Builder; não é campanha oficial do projeto, e fora do link da campanha os episódios da comunidade exigem conta. As fontes são conferidas e citadas, mas não houve parecer de um órgão real sobre o conteúdo.
- **Não mede impacto real.** O painel mostra decisões tomadas dentro do simulador (acerto por cenário, por tentativa, por gatilho). Isso não é redução de fraude na vida real.
- **Progresso local.** Concluir episódios fica no `localStorage` do navegador; não é certificado e não é registrado na conta, exceto a participação em campanha por convite.
- **Cobertura restrita.** Quatro situações de uma cidade. Golpes de outros tipos (golpe do amor, fraude em marketplace, golpe do investimento) continuam fora do catálogo.

## Referências desta campanha

Todas consultadas em 20/12/2026.

- **B6** — Tribuna de Petrópolis, "Petropolitanos são vítimas do golpe do falso advogado, que cresce em todo o país", 12/09/2025. https://tribunadepetropolis.com.br/noticias/petropolitanos-sao-vitimas-do-golpe-do-falso-advogado-que-cresce-em-todo-o-pais/
- **B7** — OAB-RJ, "Cartilha de combate ao golpe do falso advogado". https://www.oabrj.org.br/sites/default/files/cartilha_de_combate_ao_golpe_do_falso_advogado.pdf
- **B8** — Tribuna de Petrópolis, "Petrópolis já registra mais de 1,2 mil casos de estelionato neste ano", 31/05/2026. https://tribunadepetropolis.com.br/noticias/petropolis-ja-registra-mais-de-mil-casos-de-estelionato-neste-ano/
- **B9** — Tribuna de Petrópolis, "Suspeita de aplicar golpe pedindo dinheiro em nome da Defesa Civil é encaminhada para a delegacia", 26/03/2024. https://tribunadepetropolis.com.br/noticias/suspeita-de-aplicar-golpe-pedindo-dinheiro-em-nome-da-defesa-civil-e-encaminhada-para-a-delegacia/
- **B10** — Tribuna de Petrópolis, "Golpes financeiros crescem e acendem alerta para consumidores em Petrópolis, aponta CDL", 12/04/2026. https://tribunadepetropolis.com.br/noticias/golpes-financeiros-crescem-e-acendem-alerta-para-consumidores-em-petropolis-aponta-cdl/
- **B11** — Tribuna de Petrópolis, "Falso chefe da Vigilância Sanitária tenta dar golpe em clínica da cidade", 15/08/2024. https://tribunadepetropolis.com.br/noticias/falso-chefe-da-vigilancia-sanitaria-tenta-dar-golpe-em-clinica-da-cidade/
- **B12** — Tribuna de Petrópolis, "Pátio Petrópolis alerta para divulgação de falsas vagas de emprego em nome do empreendimento", 29/01/2023. https://tribunadepetropolis.com.br/noticias/patio-petropolis-alerta-para-divulgacao-de-falsas-vagas-de-emprego-em-nome-do-empreendimento/
- **B13** — Prefeitura de Petrópolis, "Defesa Civil — canais oficiais". https://www.petropolis.rj.gov.br/index.php/defesa-civil

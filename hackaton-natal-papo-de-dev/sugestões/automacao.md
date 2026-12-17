# Sugestões para Automação

[← Todas as áreas](README.md)

> Estas ideias são inspirações opcionais. Você não precisa escolher, reproduzir ou se basear em nenhuma delas. Pode propor outro projeto relacionado à Segurança Pública, respeitando as regras do evento.

## 1. Atualização de indicadores

**Problema proposto:** Atualizar uma base manualmente pode introduzir diferenças entre execuções. Quando uma fonte é atualizada, repetir as etapas de leitura e padronização manualmente pode gerar resultados diferentes. Uma rotina pode tornar esse processo verificável.

**Ideia de projeto:** Automatizar o processamento de uma fonte pública. Crie um processamento que parte de uma fonte identificada e produz um arquivo pronto para consulta. Informe o que foi transformado e como reconhecer uma execução incompleta.

**Possíveis funcionalidades — opcionais:**

- **Leitura da fonte escolhida:** Obter o arquivo da referência selecionada e registrar a origem utilizada.
- **Padronização dos campos:** Converter os formatos necessários ao projeto e explicar cada transformação.
- **Registro de falhas:** Informar etapas concluídas e problemas que impediram gerar a saída.

**Sugestão de escopo inicial:** Buscar e padronizar uma base sem dados pessoais. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Execute a rotina duas vezes e compare os resultados esperados. Mostre também como uma fonte indisponível ou coluna ausente é informada, sem gerar um arquivo aparentemente correto.

**Atenção às regras do evento:** Utilize fontes públicas sem dados pessoais e registre a origem dos arquivos. Documente a forma de acesso à fonte e não coloque credenciais na rotina. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 2. Verificação de links oficiais

**Problema proposto:** Links de um guia podem mudar ou deixar de funcionar. Um link pode mudar de endereço ou retornar erro sem que o guia seja atualizado. A rotina pode ajudar a priorizar a revisão dessas referências.

**Ideia de projeto:** Conferir links de um guia de serviços do projeto. Leia uma lista pequena de links relacionados ao tema e produza um relatório de respostas. A ferramenta pode sinalizar itens para conferência, sem remover automaticamente um serviço do catálogo.

**Possíveis funcionalidades — opcionais:**

- **Leitura de uma lista pequena:** Carregar os endereços selecionados sem ampliar a consulta para sites inteiros.
- **Registro do resultado das consultas:** Guardar endereço, horário e resposta obtida em cada verificação.
- **Relatório para revisão manual:** Reunir falhas e redirecionamentos para que uma pessoa confira a necessidade de atualização.

**Sugestão de escopo inicial:** Verificar uma lista pequena e registrar indisponibilidades para revisão. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Mostre um link acessível, um redirecionamento e um endereço inexistente do próprio projeto. Explique por que uma resposta de sucesso não garante que o conteúdo ainda seja o esperado.

**Atenção às regras do evento:** Trabalhe com endereços públicos institucionais e uma lista pequena. Não colete dados pessoais nem apresente o resultado como confirmação de funcionamento do atendimento oferecido pelo serviço. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 3. Geração de relatórios

**Problema proposto:** Gerar o mesmo relatório a cada atualização pode exigir trabalho repetitivo. Relatórios recorrentes podem depender de copiar valores e recriar gráficos a cada execução. A automação pode padronizar a transformação de uma base em um documento consultável.

**Ideia de projeto:** Transformar indicadores agregados em um relatório. Crie um fluxo que leia indicadores públicos, calcule os resumos escolhidos e gere um relatório com fonte e período. Explique como a pessoa executora pode alterar o recorte.

**Possíveis funcionalidades — opcionais:**

- **Processamento dos indicadores:** Aplicar os cálculos escolhidos aos campos e períodos documentados.
- **Geração de tabelas e gráficos:** Produzir as visualizações automaticamente a partir do resultado do processamento.
- **Identificação da fonte e da data:** Registrar no relatório qual versão dos dados foi usada e quando a saída foi produzida.

**Sugestão de escopo inicial:** Processar uma base e gerar tabelas e gráficos. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Gere o relatório, confira um cálculo na base e execute novamente com outro período disponível. Mostre como identificar a versão dos dados usada em cada documento.

**Atenção às regras do evento:** Use dados agregados sem registros pessoais e documente as fórmulas. A geração automática não valida interpretações: diferencie o que foi calculado de explicações sobre suas possíveis causas. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## Fontes para explorar

Consulte as [fontes de dados e APIs](../docs/desafio.md#fontes-de-dados-e-apis-para-pesquisa) para avaliar entradas possíveis para as sugestões 1 e 3. A lista inclui um repositório de API, um catálogo de dados e documentações de APIs: confira o modo de acesso de cada referência antes de automatizar. O uso dessas fontes é opcional e não altera as três sugestões deste guia.

## Orientações gerais

Escolha um recorte que consiga concluir. Diferencie o que foi entregue do que ficou como próximo passo. Use dados públicos sem dados pessoais ou dados fictícios claramente identificados, sem representar pessoas reais. Aplicações devem ser hospedadas na HostGator. Consulte o [desafio](../docs/desafio.md), as [regras](../docs/regras.md) e os [templates](../templates/README-projeto.md) para os requisitos oficiais.

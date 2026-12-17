# Sugestões para Front End

[← Todas as áreas](README.md)

> Estas ideias são inspirações opcionais. Você não precisa escolher, reproduzir ou se basear em nenhuma delas. Pode propor outro projeto relacionado à Segurança Pública, respeitando as regras do evento.

## 1. Consulta de indicadores

**Problema proposto:** Tabelas extensas podem dificultar a consulta de indicadores por período ou região. O público pode precisar comparar valores sem conhecer o formato da base original. A dificuldade escolhida pode ser localizar um período, entender uma unidade ou encontrar a fonte de um número.

**Ideia de projeto:** Criar uma interface para explorar indicadores públicos agregados. A interface pode conduzir a pessoa da escolha do filtro até a leitura do resultado, preservando a identificação da fonte. Não é necessário criar um serviço de dados próprio se o recorte puder ser atendido por um arquivo público tratado.

**Possíveis funcionalidades — opcionais:**

- **Filtros com indicação da seleção ativa:** Permitir escolher período ou região e manter a seleção visível ao consultar os valores.
- **Tabela com fonte e período:** Exibir os valores com unidade, intervalo de referência e link para a publicação de origem.
- **Mensagem quando não houver resultados:** Explicar que a seleção não encontrou registros e permitir limpar os filtros.

**Sugestão de escopo inicial:** Escolher um indicador e oferecer filtros por período ou região. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Faça uma consulta com resultado e outra sem registros. Mostre como a pessoa identifica o período selecionado e retorna ao estado inicial, incluindo a consulta em uma tela menor.

**Atenção às regras do evento:** Use indicadores agregados, sem nomes, endereços pessoais ou registros individuais. Explique os limites geográficos e temporais dos dados, evitando apresentar um indicador como garantia de segurança de uma região. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 2. Guia de serviços oficiais

**Problema proposto:** Informações sobre canais de atendimento podem estar distribuídas em várias páginas. O público pode saber que precisa de orientação, mas desconhecer os nomes usados pelos órgãos ou a página correta. Um guia pode reduzir as etapas entre a dúvida e a fonte oficial.

**Ideia de projeto:** Facilitar a localização de informações públicas de atendimento. Organize os serviços por necessidades descritas em linguagem simples. Cada item pode conter finalidade, localidade atendida e referência para consultar as instruções completas na origem.

**Possíveis funcionalidades — opcionais:**

- **Busca por assunto:** Localizar serviços por termos usados pelo público, mostrando o assunto de cada resultado.
- **Categorias de atendimento:** Agrupar itens por necessidade para apoiar quem não sabe o nome do serviço.
- **Links para páginas oficiais:** Encaminhar para a publicação original, onde as instruções podem ser conferidas.

**Sugestão de escopo inicial:** Organizar alguns serviços por assunto, com busca e links oficiais. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Escolha uma necessidade, percorra a busca e abra a referência oficial. Mostre como a interface informa que um serviço não está no catálogo, em vez de sugerir um atendimento inexistente.

**Atenção às regras do evento:** Utilize informações públicas dos serviços, sem cadastrar relatos ou dados pessoais de quem procura ajuda. Identifique o guia como projeto do hackathon e mantenha os canais oficiais reconhecíveis. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 3. Visualização acessível

**Problema proposto:** Gráficos sem alternativas textuais podem dificultar a compreensão dos indicadores. Pessoas que usam teclado, ampliam o texto ou não distinguem determinadas cores podem encontrar barreiras em painéis. Escolha uma dessas dificuldades e descreva como ela afeta uma tarefa de consulta.

**Ideia de projeto:** Apresentar uma informação pública de formas diferentes. Construa uma visualização com formas equivalentes de ler os mesmos valores. A proposta pode demonstrar que gráfico, tabela e descrição textual apresentam informações consistentes.

**Possíveis funcionalidades — opcionais:**

- **Tabela equivalente ao gráfico:** Oferecer os mesmos valores do gráfico em linhas e colunas identificadas.
- **Descrição textual dos resultados:** Explicar em texto o indicador, o período e os valores mostrados visualmente.
- **Navegação por teclado com campos identificados:** Permitir percorrer filtros e resultados sem mouse, com foco visível e rótulos claros.

**Sugestão de escopo inicial:** Criar gráfico e tabela de um indicador, com descrição textual e navegação por teclado. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Execute uma tarefa usando apenas o teclado, amplie o texto e compare um valor no gráfico com sua versão na tabela. Registre o que foi verificado e quais aspectos de acessibilidade ainda não foram avaliados.

**Atenção às regras do evento:** Trabalhe com indicadores públicos agregados. Não declare acessibilidade completa com base apenas em algumas verificações; documente os testes e as limitações efetivamente encontradas. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## Orientações gerais

Escolha um recorte que consiga concluir. Diferencie o que foi entregue do que ficou como próximo passo. Use dados públicos sem dados pessoais ou dados fictícios claramente identificados, sem representar pessoas reais. Aplicações devem ser hospedadas na HostGator. Consulte o [desafio](../docs/desafio.md), as [regras](../docs/regras.md) e os [templates](../templates/README-projeto.md) para os requisitos oficiais.

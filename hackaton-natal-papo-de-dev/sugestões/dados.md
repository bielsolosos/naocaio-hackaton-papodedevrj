# Sugestões para Dados

[← Todas as áreas](README.md)

> Estas ideias são inspirações opcionais. Você não precisa escolher, reproduzir ou se basear em nenhuma delas. Pode propor outro projeto relacionado à Segurança Pública, respeitando as regras do evento.

## 1. Dashboard de indicadores

**Problema proposto:** Indicadores dispersos podem dificultar comparações entre períodos e regiões. Leitores podem comparar números que usam unidades, períodos ou coberturas diferentes. O dashboard pode ajudar a compreender os valores antes de tirar conclusões.

**Ideia de projeto:** Explorar indicadores agregados de Segurança Pública. Prepare a base e apresente visualizações com filtros e definições claras. Registre as transformações realizadas para que outra pessoa consiga conferir os resultados.

**Possíveis funcionalidades — opcionais:**

- **Tratamento documentado:** Registrar as transformações da base para permitir conferir o resultado.
- **Filtros com unidades visíveis:** Exibir período, recorte geográfico e unidade junto dos números filtrados.
- **Fonte e cobertura temporal:** Indicar a publicação original e os intervalos efetivamente disponíveis na base.

**Sugestão de escopo inicial:** Selecionar uma base e comparar períodos ou regiões. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Escolha uma pergunta de análise e responda usando o painel. Mostre o valor na fonte ou na tabela tratada e explique por que a comparação escolhida é válida dentro do recorte.

**Atenção às regras do evento:** Use dados agregados sem registros pessoais. Não conclua que uma região é mais segura apenas pelo total observado; descreva as limitações da comparação e das informações disponíveis. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 2. Qualidade de dados

**Problema proposto:** Lacunas e duplicidades podem comprometer a interpretação de uma base. Antes de construir um painel, pode ser necessário entender se os campos estão completos e se as linhas representam observações comparáveis. A qualidade da base faz parte do resultado.

**Ideia de projeto:** Estudar a consistência de uma base pública. Crie uma análise reproduzível com métricas simples de consistência. Preserve a versão de entrada e descreva cada correção ou exclusão realizada.

**Possíveis funcionalidades — opcionais:**

- **Medição de campos ausentes:** Calcular a quantidade e proporção de campos vazios nas colunas selecionadas.
- **Análise de duplicidades:** Identificar linhas repetidas e explicar o critério utilizado para reconhecê-las.
- **Registro das decisões de tratamento:** Explicar o que foi corrigido, mantido ou excluído e o efeito sobre as contagens.

**Sugestão de escopo inicial:** Medir campos ausentes, duplicidades e diferenças de formato. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Mostre o diagnóstico inicial e o resultado após o tratamento, incluindo contagens. Explique um caso em que a ferramenta apenas sinaliza um problema porque não há informação suficiente para corrigi-lo.

**Atenção às regras do evento:** Selecione uma base pública sem dados pessoais. Não preencha lacunas com valores presumidos sem explicação, nem apresente uma versão tratada como se fosse a publicação original. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 3. Evolução temporal

**Problema proposto:** Um valor isolado pode esconder variações relevantes ao longo do tempo. Comparações entre dois momentos podem esconder oscilações, lacunas ou mudanças na coleta. Uma série temporal pode contextualizar a leitura de um indicador.

**Ideia de projeto:** Analisar a variação de um indicador ao longo do tempo. Organize uma sequência de períodos e descreva a variação observada. Inclua definições e anotações sobre interrupções ou diferenças de cobertura encontradas na fonte.

**Possíveis funcionalidades — opcionais:**

- **Gráfico da série temporal:** Exibir os valores em ordem temporal sem ocultar intervalos sem observações.
- **Tabela de apoio:** Permitir conferir os números exatos usados no gráfico.
- **Notas sobre lacunas e mudanças no indicador:** Sinalizar períodos ausentes ou diferenças na definição que prejudiquem comparações.

**Sugestão de escopo inicial:** Escolher um indicador e o período disponível em uma fonte. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Mostre a evolução completa do intervalo escolhido, destaque uma variação e confira os valores na tabela de apoio. Explique o que os dados permitem observar e o que permanece sem explicação.

**Atenção às regras do evento:** Trabalhe com dados públicos agregados. Uma variação não prova sua causa: separe observação, hipótese e conclusão, sem atribuir causalidade a uma política ou evento sem evidência. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## Orientações gerais

Escolha um recorte que consiga concluir. Diferencie o que foi entregue do que ficou como próximo passo. Use dados públicos sem dados pessoais ou dados fictícios claramente identificados, sem representar pessoas reais. Aplicações devem ser hospedadas na HostGator. Consulte o [desafio](../docs/desafio.md), as [regras](../docs/regras.md) e os [templates](../templates/README-projeto.md) para os requisitos oficiais.

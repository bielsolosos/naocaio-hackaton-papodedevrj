# Sugestões para Back End

[← Todas as áreas](README.md)

> Estas ideias são inspirações opcionais. Você não precisa escolher, reproduzir ou se basear em nenhuma delas. Pode propor outro projeto relacionado à Segurança Pública, respeitando as regras do evento.

## 1. API de indicadores

**Problema proposto:** Arquivos públicos separados podem exigir tratamento repetido para cada consulta. Uma interface ou análise pode precisar repetir as mesmas etapas para localizar e filtrar valores. Um serviço de consulta pode centralizar esse trabalho e devolver resultados consistentes.

**Ideia de projeto:** Disponibilizar consultas a dados públicos agregados. A API pode ler uma base pública tratada e oferecer respostas estruturadas. Explique os campos, as unidades, a origem e a diferença entre ausência de registros e erro na consulta.

**Possíveis funcionalidades — opcionais:**

- **Rotas de consulta documentadas:** Descrever endereço, parâmetros e estrutura de resposta de cada consulta.
- **Validação de filtros:** Rejeitar filtros com formatos inválidos e explicar o que precisa ser corrigido.
- **Respostas de erro explicativas:** Diferenciar erro de entrada, falha de processamento e consulta sem registros.

**Sugestão de escopo inicial:** Criar filtros por período e região para uma fonte selecionada. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Mostre uma requisição válida, uma sem resultados e outra com filtro inválido. Inclua exemplos de resposta e instruções para repetir as consultas sem depender de uma interface gráfica.

**Atenção às regras do evento:** Não exponha registros pessoais nas respostas ou nos registros técnicos. Documente as variáveis de configuração sem valores reais e publique a aplicação na HostGator conforme as regras. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 2. Catálogo de serviços

**Problema proposto:** Serviços descritos em formatos diferentes podem dificultar a busca por assunto. Quem desenvolve uma interface pode precisar de um cadastro padronizado de canais e serviços. Sem uma estrutura comum, a busca pode misturar categorias ou deixar de indicar a origem da informação.

**Ideia de projeto:** Organizar informações oficiais em um serviço de consulta. Crie um serviço que retorne nome, assunto, abrangência e referência oficial de cada item. Documente como revisar ou atualizar os dados do catálogo quando a fonte mudar.

**Possíveis funcionalidades — opcionais:**

- **Estrutura comum para serviços:** Definir campos como nome, categoria, abrangência e referência de cada serviço.
- **Consulta por categoria:** Retornar somente os itens correspondentes ao assunto solicitado.
- **Referência oficial em cada resultado:** Incluir o endereço da publicação original para conferir os detalhes do serviço.

**Sugestão de escopo inicial:** Oferecer busca por categoria e localidade, indicando as fontes. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Demonstre consultas por duas categorias e um caso sem correspondência. Explique como outra pessoa adicionaria um serviço e verificaria a referência antes de disponibilizá-lo.

**Atenção às regras do evento:** Use somente descrições e canais públicos institucionais, sem contatos pessoais. Não apresente o catálogo como um sistema oficial de atendimento nem prometa cobertura de todos os serviços. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 3. Validação de bases

**Problema proposto:** Colunas ausentes e formatos inconsistentes podem prejudicar análises. Uma análise pode falhar ou produzir números incorretos quando recebe um arquivo com estrutura inesperada. O projeto pode tornar esses problemas visíveis antes de os dados serem utilizados.

**Ideia de projeto:** Conferir a estrutura de arquivos públicos sem dados pessoais. A ferramenta pode receber um arquivo e produzir um relatório de verificações, preservando o original. Distinga um problema de formato de uma decisão de negócio que exige análise humana.

**Possíveis funcionalidades — opcionais:**

- **Verificação de colunas:** Comparar as colunas recebidas com a estrutura esperada pelo processamento.
- **Detecção de campos vazios:** Contar campos ausentes e indicar onde a informação necessária não foi encontrada.
- **Relatório de inconsistências:** Apresentar os problemas detectados sem modificar silenciosamente o arquivo original.

**Sugestão de escopo inicial:** Verificar colunas, campos vazios e duplicidades. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Compare uma base pública com sua versão de teste contendo uma coluna removida ou um campo numérico alterado. Mostre a mensagem produzida e como localizar a inconsistência.

**Atenção às regras do evento:** Não use bases pessoais nem inclua seu conteúdo nos registros de erro. Alterações de estrutura para demonstração devem ser documentadas, sem apresentar o arquivo modificado como fonte oficial. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## Orientações gerais

Escolha um recorte que consiga concluir. Diferencie o que foi entregue do que ficou como próximo passo. Use dados públicos sem dados pessoais ou dados fictícios claramente identificados, sem representar pessoas reais. Aplicações devem ser hospedadas na HostGator. Consulte o [desafio](../docs/desafio.md), as [regras](../docs/regras.md) e os [templates](../templates/README-projeto.md) para os requisitos oficiais.

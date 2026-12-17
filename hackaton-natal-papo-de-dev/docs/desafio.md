# Desafio: Segurança Pública

[← Voltar ao início](../README.md)

Desenvolva um projeto que apresente uma solução ou um novo olhar sobre **Segurança Pública**.

Todas as áreas da tecnologia são bem-vindas, e o formato é livre: você escolhe o que construir, independentemente da sua área de atuação. Explique qual problema você escolheu, para quem ele importa e como sua entrega contribui para enfrentá-lo.

## O que entregar

O tema é Segurança Pública, mas o formato é você quem decide. Uma pessoa de Cybersecurity pode fazer um site de conscientização, alguém de Dados pode criar uma aplicação, alguém de Front End pode montar um dashboard. Vale o que fizer mais sentido para o problema escolhido.

Alguns exemplos de formato, sem limitar a eles: aplicação web, site, dashboard, automação, API, estudo de caso, solução de segurança, rebranding ou campanha.

O projeto deve estar completo dentro da proposta escolhida. Toda entrega precisa:

- explicar qual problema você escolheu, para quem ele importa e como sua entrega contribui para enfrentá-lo;
- estar documentada com o [template de README](../templates/README-projeto.md) e com as quatro perguntas respondidas, incluindo o pitch;
- incluir a bibliografia com as fontes usadas.

Nas seções do README sobre funcionalidades, execução e testes, descreva o equivalente para o seu formato: por exemplo, como abrir o dashboard ou como consultar e reproduzir a análise.

Slides e outros materiais podem complementar a entrega e justificar por que você escolheu o projeto.

## Sugestões de projetos

Se precisar de inspiração, explore as [sugestões de projetos](../sugestões/README.md), com ideias organizadas por área: Front End, Back End, Full Stack, Dados, DevOps, Cloud, Cybersecurity, Automação, IA e UX/UI e rebranding.

**São apenas sugestões: você não precisa escolher nem se basear em nenhuma delas.** Pode usar ideias de qualquer área, não só da sua, ou propor outro projeto relacionado à Segurança Pública. Os exemplos não acrescentam requisitos nem critérios de avaliação às regras do evento.

## Tecnologias e hospedagem

Você tem liberdade para escolher as tecnologias. É permitido usar bibliotecas, templates e IA.

Quando a entrega for uma **aplicação ou um site**, ele deve ser publicado na **HostGator**, utilizando a hospedagem que o participante já possui. Outros formatos, como dashboard, estudo de caso ou rebranding, não precisam de hospedagem, mas devem estar acessíveis para consulta.

## Dados

**Não é permitido utilizar dados pessoais reais. Você pode utilizar dados públicos sem dados pessoais ou dados fictícios/sintéticos.** Dados fictícios devem estar claramente identificados, não representar pessoas reais e não ser apresentados como estatísticas ou ocorrências reais. Explique como foram criados e por que foram usados. O fato de uma informação estar disponível publicamente não autoriza o uso de dados pessoais no projeto.

## Fontes de dados e APIs para pesquisa

Estas referências foram indicadas pela organização como pontos de partida para pesquisa. **O uso é opcional**: você pode buscar outras fontes públicas relacionadas ao tema.

**A disponibilidade pública de uma fonte não autoriza usar dados pessoais no evento.** Confira os campos e selecione apenas conteúdos sem dados pessoais antes de integrar uma fonte ao projeto. A inclusão nesta lista não significa que todos os dados de cada serviço são adequados à competição.

### Referências

| Fonte | Tipo | Como começar |
| --- | --- | --- |
| [API Segurança Pública — rayonnunes](https://github.com/rayonnunes/api_seguranca_publica) | Repositório de um projeto independente de API | O autor descreve uma API baseada em dados abertos de ocorrências criminais do SINESP. Leia o README, confira dependências, licença e origem dos dados; não presuma que existe uma instância online disponível ou atualizada. |
| [Dados Abertos RJ — organização ISP](https://www.dadosabertos.rj.gov.br/dataset/?_organization_limit=0&organization=isp) | Catálogo de conjuntos de dados | Abra um conjunto e confira descrição, formatos de download, cobertura, atualização e dicionário de campos. O link é de um catálogo, não de uma rota de API pronta para consulta. |
| [API Pública do DataJud — CNJ](https://datajud-wiki.cnj.jus.br/api-publica/acesso/) | Documentação de acesso a uma API | Disponibiliza metadados de processos públicos. Consulte a documentação para autenticação com a chave pública vigente e escolha do tribunal. Verifique se os campos e o recorte atendem ao projeto e às regras do evento. |
| [API do Portal da Transparência](https://portaldatransparencia.gov.br/api-de-dados) | API de dados do Governo Federal | A documentação orienta cadastrar um e-mail para receber o token de consulta. Escolha uma consulta pertinente ao tema e confira os campos: o portal também oferece consultas com dados pessoais, que não devem ser usados no evento. |

### Antes de escolher uma fonte

1. Defina qual pergunta do seu projeto a fonte ajuda a responder. Uma API não precisa ser usada apenas porque está disponível.
2. Leia a documentação e confira os campos, a cobertura temporal e geográfica, a licença e as condições de uso.
3. Verifique se o recorte pode ser obtido sem dados pessoais. Não use consultas de pessoas, documentos individuais ou bases vazadas.
4. Confira se é necessário cadastro, token ou outra configuração e se há limites de consulta ou paginação.
5. Faça uma consulta pequena ou leia um arquivo de exemplo adequado às regras antes de construir toda a integração.
6. Documente a fonte, a data de consulta, os filtros, os campos usados e as transformações realizadas.

### Integração e reprodução

Se houver autenticação, documente como obter e configurar o acesso. Forneça os nomes das variáveis em documentação ou em um `.env.example`, sem valores reais de credenciais. Consulte sempre a documentação da fonte para obter as instruções vigentes.

Explique como a solução trata indisponibilidade, respostas vazias e mudanças de formato. Não apresente uma falha de consulta como se fosse ausência de ocorrências ou valor zero.

### Limites desta lista

Esta lista reúne referências para exploração; não representa teste completo das APIs ou garantia de disponibilidade. Os conjuntos de dados e as condições de acesso de cada fonte devem ser conferidos diretamente no portal correspondente. As instruções das fontes podem mudar.

## Documentação do projeto

Use o [template de README](../templates/README-projeto.md) como apresentação do projeto e copie o [template de perguntas](../templates/perguntas-projeto.md) para `docs/perguntas-projeto.md` no seu projeto. Responda nesse documento às quatro perguntas obrigatórias (motivação, impacto social, funcionamento e pitch) e mantenha o link para ele no README. As respostas devem permitir que a organização compreenda o projeto pela leitura da documentação, antes de explorar os demais materiais.

O pitch pode ser um **vídeo de até 1 minuto e meio** ou um **descritivo completo com prints**.

A entrega também deve incluir uma **bibliografia** com as fontes dos tópicos, dados e informações apresentados. Utilize a seção de [bibliografia do template](../templates/perguntas-projeto.md#bibliografia) e associe as afirmações às respectivas referências ao longo do texto.

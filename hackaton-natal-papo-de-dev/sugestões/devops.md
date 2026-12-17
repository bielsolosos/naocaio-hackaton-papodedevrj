# Sugestões para DevOps

[← Todas as áreas](README.md)

> Estas ideias são inspirações opcionais. Você não precisa escolher, reproduzir ou se basear em nenhuma delas. Pode propor outro projeto relacionado à Segurança Pública, respeitando as regras do evento.

## 1. Publicação automatizada

**Problema proposto:** Publicações manuais podem gerar etapas esquecidas e dificultar a repetição da entrega. Uma aplicação ligada ao tema pode depender de várias tarefas manuais para chegar à hospedagem. O projeto pode reduzir esquecimentos e permitir que outra pessoa repita a publicação.

**Ideia de projeto:** Automatizar a entrega de uma aplicação relacionada ao tema. Descreva e automatize uma sequência pequena de verificações e envio de arquivos. A solução deve considerar os recursos efetivamente disponíveis no plano de hospedagem utilizado.

**Possíveis funcionalidades — opcionais:**

- **Verificações antes da publicação:** Executar as verificações escolhidas antes de liberar os arquivos para publicação.
- **Credenciais fora do código:** Ler os valores necessários de configuração sem incorporá-los ao repositório.
- **Registros de execução e recuperação:** Registrar etapas sem expor segredos e descrever como retomar a versão anterior.

**Sugestão de escopo inicial:** Executar verificações e publicação na HostGator conforme os recursos do plano. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Execute o fluxo com uma alteração controlada no próprio projeto, mostre os registros de sucesso e explique o comportamento quando uma verificação falha. Demonstre como recuperar a versão anterior.

**Atenção às regras do evento:** Publique aplicações na HostGator e não presuma que todos os planos oferecem os mesmos recursos. Mantenha tokens e senhas fora do código e dos registros; documente os nomes das variáveis. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 2. Monitoramento de disponibilidade

**Problema proposto:** Uma aplicação pode ficar indisponível sem que a falha seja percebida. Uma aplicação informativa pode deixar de responder e só ter a falha percebida quando alguém tenta consultá-la. O monitoramento pode tornar esse estado visível para manutenção.

**Ideia de projeto:** Acompanhar a disponibilidade da aplicação do próprio projeto. Crie uma rotina simples que consulte uma rota do próprio projeto e registre horário e resultado. Explique a frequência escolhida e o que conta como falha.

**Possíveis funcionalidades — opcionais:**

- **Consulta de uma rota do próprio projeto:** Verificar resposta e estado de uma página ou rota da própria aplicação.
- **Histórico das verificações:** Guardar horário, resultado e duração observada das verificações.
- **Sinalização das falhas:** Destacar falhas para consulta e diagnóstico, distinguindo os tipos detectados.

**Sugestão de escopo inicial:** Verificar uma página ou rota e registrar falhas. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Apresente verificações bem-sucedidas e uma indisponibilidade controlada na própria aplicação. Mostre como diferenciar falta de resposta de uma página que respondeu com erro.

**Atenção às regras do evento:** Use a aplicação do próprio projeto para demonstrar falhas, sem interferir em serviços oficiais. Não registre dados pessoais ou credenciais nas respostas armazenadas. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## 3. Backup e recuperação

**Problema proposto:** Uma cópia não testada pode ser insuficiente para recuperar um projeto. Arquivos podem ser copiados sem que se saiba como restaurá-los ou verificar se a cópia está íntegra. A proposta demonstra um processo completo de recuperação.

**Ideia de projeto:** Criar um processo de recuperação de arquivos públicos do projeto. Escolha os arquivos públicos necessários à entrega, crie uma cópia e documente a restauração em local separado. Explique o que não está coberto pelo procedimento.

**Possíveis funcionalidades — opcionais:**

- **Cópia de arquivos sem dados pessoais:** Selecionar e copiar somente os arquivos definidos no recorte do projeto.
- **Verificação de integridade:** Comparar o conteúdo restaurado com a versão de referência.
- **Procedimento de restauração:** Descrever a ordem das etapas para recuperar e conferir os arquivos copiados.

**Sugestão de escopo inicial:** Copiar, verificar e restaurar um conjunto pequeno sem dados pessoais. Conclua esse percurso antes de ampliar a proposta. Documente a entrada utilizada, o resultado produzido e o que ficou fora da primeira versão.

**Como apresentar:** Apresente os arquivos originais, a cópia e a restauração, verificando a integridade ao final. Registre o tempo observado no teste sem tratá-lo como garantia para qualquer ambiente.

**Atenção às regras do evento:** Não inclua bases pessoais, credenciais ou arquivos de configuração com segredos nos backups de demonstração. Documente dependências e respeite a hospedagem definida para aplicações. As funcionalidades acima são sugestões e não acrescentam requisitos à avaliação.

## Orientações gerais

Escolha um recorte que consiga concluir. Diferencie o que foi entregue do que ficou como próximo passo. Use dados públicos sem dados pessoais ou dados fictícios claramente identificados, sem representar pessoas reais. Aplicações devem ser hospedadas na HostGator. Consulte o [desafio](../docs/desafio.md), as [regras](../docs/regras.md) e os [templates](../templates/README-projeto.md) para os requisitos oficiais.

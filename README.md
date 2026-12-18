# NãoCaio — experimento MongoDB

Esta branch (`experiment/mongo-single-document`) testa a persistência do simulador anti-golpe em MongoDB. Cada partida é um documento em `game_sessions`; os grafos são documentos versionados em `episode_templates`. O frontend usa os mesmos endpoints de jogo.

## Rodar localmente

Requisitos: Docker com Compose (ou Podman com `podman compose`). Na raiz:

```bash
docker compose up -d --build
```

- Simulador: http://localhost:3000/simulador
- API: http://localhost:8080/api/episodes
- MongoDB local/Compass: `mongodb://localhost:27019/naocaio` (acesso apenas local). As coleções são `episode_templates` e `game_sessions`.

Para executar testes unitários, integração e E2E com o Mongo de teste do Compose e gerar o relatório JaCoCo:

```bash
cd NaoCaioApi
MONGODB_URI=mongodb://localhost:27019/naocaio_mongo_test ./mvnw clean verify
```

O comando usa um banco separado e os testes removem apenas os documentos de teste que criam. O relatório HTML de cobertura fica em `NaoCaioApi/target/site/jacoco/index.html`; o JaCoCo também salva dados brutos em `target/jacoco.exec`.

Os cenários de `src/test/resources/seed/` são fixtures de teste: encomenda falsa, aviso bancário legítimo e falsa central com roubo de código. Eles são carregados e removidos pelos testes E2E; não são publicados no catálogo de produção.

A build do frontend é `cd NaoCaioWeb && npm ci && npm run build`. Os testes de navegador isolados, com API simulada e sem MongoDB, rodam com `cd NaoCaioWeb && npm ci && npm run test:e2e`.

O desenho, os limites e as medições preliminares estão em [docs/mongo-mvp.md](docs/mongo-mvp.md). A proposta original está em [IDEIA-PROJETO.md](IDEIA-PROJETO.md); ela ainda descreve uma stack anterior e não é a especificação desta branch.

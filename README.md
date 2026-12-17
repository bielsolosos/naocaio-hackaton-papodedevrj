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

Para executar os testes de integração com o Mongo do Compose:

```bash
cd NaoCaioApi
MONGODB_URI=mongodb://localhost:27019/naocaio_mongo_test ./mvnw clean test
```

O teste usa outro banco e apaga **somente as sessões desse banco de teste**. A build do frontend é `cd NaoCaioWeb && npm ci && npm run build`.

O desenho, os limites e as medições preliminares estão em [docs/mongo-mvp.md](docs/mongo-mvp.md). A proposta original está em [IDEIA-PROJETO.md](IDEIA-PROJETO.md); ela ainda descreve uma stack anterior e não é a especificação desta branch.

#!/usr/bin/env bash
# Registra no MongoDB o conteúdo da empresa parceira (Guarda-Chuva da Serra):
# os 4 episódios da campanha Serra Blindada e a campanha em si.
#
# O caminho normal é registrar pela interface (conta da parceira com papel
# CREATOR). Este script existe como alternativa para registrar tudo de uma
# vez, com os arquivos JSON do repositório como fonte da verdade.
#
# Uso:
#   MONGODB_URI=mongodb://localhost:27019/naocaio \
#   PARTNER_EMAIL=guardachuvadaserra@exemplo.com \
#   ./scripts/registrar-conteudo-parceiro.sh
#
# Variáveis:
#   MONGODB_URI    conexão com o banco (obrigatória)
#   PARTNER_EMAIL  e-mail da conta da empresa parceira; se existir no banco,
#                  a autoria dos episódios e da campanha fica ligada a ela
#
# O script é idempotente: conteúdo já existente é preservado e apenas ignorado.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONTENT_DIR="$ROOT_DIR/conteudo-parceiro/serra-blindada"
AUTHOR_FALLBACK="Guarda-Chuva da Serra"
TEMPLATE_CLASS="br.dev.bielsolosos.naocaio.domain.episode.model.EpisodeTemplate"

if [ -z "${MONGODB_URI:-}" ]; then
  echo "Erro: defina MONGODB_URI com a conexão do MongoDB." >&2
  exit 1
fi
if ! command -v mongosh >/dev/null 2>&1 && ! command -v podman >/dev/null 2>&1 && ! command -v docker >/dev/null 2>&1; then
  echo "Erro: é preciso mongosh no PATH, ou podman/docker para usá-lo dentro do container do MongoDB." >&2
  exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  echo "Erro: node não encontrado no PATH." >&2
  exit 1
fi

TMP_JS="$(mktemp)"
trap 'rm -f "$TMP_JS"' EXIT

CONTENT_DIR="$CONTENT_DIR" TEMPLATE_CLASS="$TEMPLATE_CLASS" AUTHOR_FALLBACK="$AUTHOR_FALLBACK" \
node <<'NODE' > "$TMP_JS"
const fs = require('node:fs');
const path = require('node:path');

const dir = process.env.CONTENT_DIR;
const templateClass = process.env.TEMPLATE_CLASS;
const authorFallback = process.env.AUTHOR_FALLBACK;

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
}

// O Spring Data grava toda propriedade chamada "id" como "_id" e descarta nulls.
function toMongoShape(value) {
  if (Array.isArray(value)) return value.map(toMongoShape);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, item] of Object.entries(value)) {
      if (item === null || item === undefined) continue;
      out[key === 'id' ? '_id' : key] = toMongoShape(item);
    }
    return out;
  }
  return value;
}

// Converte o JSON do episódio no formato gravado pelo Spring Data MongoDB.
function toTemplate(definition) {
  return {
    _id: definition.id,
    slug: definition.slug,
    revision: 1,
    status: 'PUBLISHED',
    visibility: 'PUBLIC',
    title: definition.title,
    subtitle: definition.subtitle,
    official: false,
    createdAt: new Date().toISOString(),
    definition: toMongoShape(definition),
    _class: templateClass,
  };
}

const episodeFiles = fs
  .readdirSync(dir)
  .filter((file) => file.startsWith('episode-') && file.endsWith('.json'))
  .sort();

const episodes = episodeFiles.map((file) => toTemplate(readJson(file)));
const campaign = readJson('campanha.json');

console.log('const episodes = ' + JSON.stringify(episodes, null, 2) + ';');
console.log('const campaign = ' + JSON.stringify(campaign, null, 2) + ';');
console.log(`const authorFallback = ${JSON.stringify(authorFallback)};`);
NODE

cat >> "$TMP_JS" <<'MONGOSH'

const email = (process.env.PARTNER_EMAIL || '').trim().toLowerCase();
const partner = email ? db.users.findOne({ email: email }) : null;
const authorUserId = partner ? partner._id : null;
const authorDisplayName = partner ? (partner.displayName || authorFallback) : authorFallback;

if (email && !partner) {
  print(`[aviso] nenhuma conta encontrada com o e-mail ${email}; a autoria ficará apenas com o nome "${authorDisplayName}".`);
}
if (!email) {
  print(`[aviso] PARTNER_EMAIL não informado; a autoria ficará apenas com o nome "${authorDisplayName}".`);
}

function asUuid(value) {
  return typeof value === 'string' ? UUID(value) : value;
}

let inserted = 0;
for (const episode of episodes) {
  const existing = db.episode_templates.findOne({ slug: episode.slug });
  if (existing) {
    print(`[ok] ${episode.slug}: já existe (revisão ${existing.revision}); mantido como está.`);
    continue;
  }
  episode._id = asUuid(episode._id);
  episode.definition._id = asUuid(episode.definition._id);
  episode.authorUserId = authorUserId;
  episode.authorDisplayName = authorDisplayName;
  db.episode_templates.insertOne(episode);
  inserted += 1;
  print(`[ok] ${episode.slug}: episódio registrado.`);
}

const existingCampaign = db.campaigns.findOne({ _id: campaign.slug });
if (existingCampaign) {
  print(`[ok] campanha ${campaign.slug}: já existe; mantida como está.`);
} else {
  db.campaigns.insertOne({
    _id: campaign.slug,
    title: campaign.title,
    description: campaign.description,
    audience: campaign.audience,
    organizerName: campaign.organizerName,
    organizerFictional: campaign.organizerFictional,
    estimatedMinutes: campaign.estimatedMinutes,
    episodeSlugs: campaign.episodeSlugs,
    sources: campaign.sources,
    learningGoals: campaign.learningGoals,
    published: true,
    official: false,
    authorUserId: authorUserId,
    authorDisplayName: authorDisplayName,
    visibility: 'PUBLIC',
  });
  inserted += 1;
  print(`[ok] campanha ${campaign.slug}: registrada.`);
}

print(`\nPronto. ${inserted} documento(s) novo(s). Autoria: ${authorDisplayName}.`);
MONGOSH

echo "Registrando conteúdo da empresa parceira em $MONGODB_URI"
DB_NAME="$(printf '%s' "$MONGODB_URI" | sed -E 's#^[^:]+://[^/]+/?##; s#\?.*$##; s#/$##')"
DB_NAME="${DB_NAME:-naocaio}"

if command -v mongosh >/dev/null 2>&1; then
  mongosh "$MONGODB_URI" --quiet --eval "$(cat "$TMP_JS")"
else
  RUNTIME="$(command -v podman >/dev/null 2>&1 && echo podman || echo docker)"
  CONTAINER="$("$RUNTIME" ps --format '{{.Names}}' | grep -m1 -i mongo || true)"
  if [ -z "$CONTAINER" ]; then
    echo "Erro: nenhum container de MongoDB em execução." >&2
    exit 1
  fi
  echo "(usando mongosh dentro do container $CONTAINER)"
  "$RUNTIME" exec "$CONTAINER" mongosh "mongodb://127.0.0.1:27017/$DB_NAME" --quiet --eval "$(cat "$TMP_JS")"
fi

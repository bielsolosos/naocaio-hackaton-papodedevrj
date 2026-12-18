#!/usr/bin/env bash
set -euo pipefail

# Variáveis configuráveis (sobrescreva via ambiente ou .env)
GIT_REPO_URL="${GIT_REPO_URL:-https://github.com/bielsolosos/hackaton-papodedevrj.git}"
GIT_TOKEN="${GIT_TOKEN:-}"
APP_DIR="${APP_DIR:-$HOME/hackaton-papodedevrj}"
BRANCH="${BRANCH:-master}"

if [ -z "$GIT_TOKEN" ] && [ -f "$APP_DIR/.env" ]; then
  ENV_TOKEN="$(grep -E '^GIT_TOKEN=' "$APP_DIR/.env" | tail -n 1 | cut -d '=' -f 2- || true)"
  GIT_TOKEN="${ENV_TOKEN%\"}"
  GIT_TOKEN="${GIT_TOKEN#\"}"
fi

ASKPASS_SCRIPT=""
cleanup() {
  if [ -n "$ASKPASS_SCRIPT" ] && [ -f "$ASKPASS_SCRIPT" ]; then
    rm -f "$ASKPASS_SCRIPT"
  fi
}
trap cleanup EXIT

if [ -n "$GIT_TOKEN" ]; then
  ASKPASS_SCRIPT="$(mktemp)"
  chmod 700 "$ASKPASS_SCRIPT"
  printf '%s\n' \
    '#!/usr/bin/env bash' \
    'case "$1" in' \
    '  *Username*) echo "x-access-token" ;;' \
    "  *Password*) echo \"$GIT_TOKEN\" ;;" \
    'esac' > "$ASKPASS_SCRIPT"
  export GIT_ASKPASS="$ASKPASS_SCRIPT"
  export GIT_TERMINAL_PROMPT=0
fi

if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  COMPOSE_CMD=(docker compose)
elif command -v podman >/dev/null 2>&1 && podman compose version >/dev/null 2>&1; then
  COMPOSE_CMD=(podman compose)
elif command -v podman-compose >/dev/null 2>&1; then
  COMPOSE_CMD=(podman-compose)
else
  echo "Erro: nem docker compose nem podman compose encontrados." >&2
  exit 1
fi

echo "==> Diretório: $APP_DIR | Branch: $BRANCH | Engine: ${COMPOSE_CMD[*]}"

if [ ! -d "$APP_DIR/.git" ]; then
  echo "==> Clonando repositório pela primeira vez..."
  git clone --branch "$BRANCH" "$GIT_REPO_URL" "$APP_DIR"
fi

cd "$APP_DIR"

echo "==> Atualizando remote e baixando alterações..."
git remote set-url origin "$GIT_REPO_URL"
git fetch origin --prune
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

if [ ! -f ".env" ]; then
  echo "AVISO: .env não encontrado em $APP_DIR! Copiando .env.example (ajuste antes de ir pra produção)."
  cp .env.example .env
fi

mkdir -p logs/api logs/nginx

echo "==> Derrubando containers e removendo órfãos..."
"${COMPOSE_CMD[@]}" down --remove-orphans

echo "==> Subindo stack com build atualizado..."
"${COMPOSE_CMD[@]}" up -d --build

echo "==> Status atual:"
"${COMPOSE_CMD[@]}" ps

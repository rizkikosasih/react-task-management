#!/usr/bin/env sh
set -eu

REPO_ROOT=$(git rev-parse --show-toplevel)
cd "$REPO_ROOT"

PREV_COMMIT="${1:-}"
if [ -z "$PREV_COMMIT" ]; then
  PREV_COMMIT="HEAD@{1}"
fi

if ! git rev-parse --verify "$PREV_COMMIT" >/dev/null 2>&1; then
  exit 0
fi

CHANGED_FILES=$(git diff --name-only "$PREV_COMMIT" HEAD)

if echo "$CHANGED_FILES" | grep -qE '^package(-lock)?\.json$'; then
  if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
    echo "Peringatan: node atau npm tidak ditemukan pada PATH; jalankan npm install secara manual." >&2
    exit 0
  fi
  npm install
fi

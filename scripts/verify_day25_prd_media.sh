#!/usr/bin/env bash
# Read-only PRD R2 verification. NO D1 reads/writes. NO public object URL.
set -euo pipefail
cd "$(dirname "$0")/.."
export NODE_USE_SYSTEM_CA="${NODE_USE_SYSTEM_CA:-1}"
BUCKET='mistera-prd-private-media'
OBJECT='day25/personal-finale.mp4'
EXPECTED='9217e8cccf3084232e16a12ef14f2cf6293994e926891c0aca45d3d876691790'
CF=(npx --yes wrangler@4.168.0)
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT
printf 'Verificando video privado en R2 PRD (solo lectura)...\n'
"${CF[@]}" r2 object get "$BUCKET/$OBJECT" --file "$TMP" --remote
ACTUAL="$(sha256sum "$TMP" | awk '{print $1}')"
if [[ "$ACTUAL" != "$EXPECTED" ]]; then
  echo 'STOP: el MP4 R2 PRD no coincide con el video aprobado. NO PUBLICAR.' >&2
  exit 2
fi
printf 'PASS: R2 PRD contiene el MP4 H.264 exacto (SHA-256 verificado).\n'

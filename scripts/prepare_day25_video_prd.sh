#!/usr/bin/env bash
# One-time upload of the approved MP4 to NEW private PRD R2.
# No PRD Worker deployment; never writes D1, TEST, Git or public/.
set -euo pipefail
cd "$(dirname "$0")/.."
export NODE_USE_SYSTEM_CA="${NODE_USE_SYSTEM_CA:-1}"
ROOT="$(pwd)"
FILE="$ROOT/../MISTERA_Media_Privada/video-reproduccion-h264.mp4"
EXPECTED='9217e8cccf3084232e16a12ef14f2cf6293994e926891c0aca45d3d876691790'
BUCKET='mistera-prd-private-media'
OBJECT='day25/personal-finale.mp4'
CF=(npx --yes wrangler@4.168.0)
if [[ "${MISTERA_MEDIA_PRD_VERIFIED:-}" != 'MEDIA_PRD_APROBADA' ]]; then
  echo 'STOP: falta confirmacion de flujo privado; use el comando publicado por MISTERA.' >&2
  exit 2
fi
if [[ ! -f "$FILE" ]]; then
  printf 'STOP: no se encuentra el MP4 privado en OneDrive: %s\n' "$FILE" >&2; exit 2
fi
if [[ "$(sha256sum "$FILE" | awk '{print $1}')" != "$EXPECTED" ]]; then
  echo 'STOP: el MP4 no coincide byte por byte con el video aprobado.' >&2; exit 2
fi
node scripts/qa_v87_sync.mjs
node scripts/qa_v87_day25.mjs
node --input-type=module <<'JS'
import fs from 'node:fs';
const prd=JSON.parse(fs.readFileSync('wrangler.prd.jsonc','utf8'));
const test=JSON.parse(fs.readFileSync('wrangler.test.jsonc','utf8'));
const cat=JSON.parse(fs.readFileSync('public/content/sorpresas-2026.json','utf8'));
function must(ok,reason){if(!ok)throw new Error(reason);}
must(prd.name==='mistera-prd'&&prd.vars?.MISTERA_AUTH_REQUIRED==='1'&&prd.assets?.run_worker_first===true,'PRD Worker/PIN incorrectos');
must(prd.d1_databases?.[0]?.database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','PRD D1 no identificada');
must(prd.r2_buckets?.length===1&&prd.r2_buckets[0].binding==='MISTERA_PRIVATE_MEDIA'&&prd.r2_buckets[0].bucket_name==='mistera-prd-private-media','R2 PRD distinto al esperado');
must(!('MISTERA_TEST_VIDEO_PREVIEW' in prd.vars),'PRD no puede simular video');
must(test.r2_buckets?.[0]?.bucket_name==='mistera-test-private-media' &&test.d1_databases?.[0]?.database_name==='mistera-test-progress','TEST no debe modificarse');
must(cat.days.length===25&&cat.days.every(d=>d.publicationStatus==='PUBLICADO')&&cat.days[24].unlockAt==='2026-12-24T23:30:00-05:00','Publicacion u horario no aprobados');
console.log('PASS: PRD protegido, D1 intacta, R2 PRD/TEST separados y 25 dias aprobados.');
JS
node scripts/qa_prd_private_gate_v38.mjs
printf '\nSe creara (si hace falta) SOLO un bucket privado PRD y se subira el MP4.\n'
printf 'NO se modifica el Worker ni la D1 ni GitHub ni TEST.\n'
read -r -p 'Escribe VIDEO-PRD para continuar: ' ACK
[[ "$ACK" == 'VIDEO-PRD' ]] || { echo 'Cancelado';exit 2; }
if ! "${CF[@]}" r2 bucket list | grep -Fq "$BUCKET"; then
  echo 'Creando bucket nuevo de PRD; SIN URL publica...'
  "${CF[@]}" r2 bucket create "$BUCKET" --update-config=false
fi
# Give the owner the actual Cloudflare public access status before uploading.
"${CF[@]}" r2 bucket dev-url get "$BUCKET"
"${CF[@]}" r2 bucket domain list "$BUCKET"
read -r -p 'Confirma que r2.dev esta desactivado y no hay dominios publicos: escribe R2-PRIVADO: ' ACK
[[ "$ACK" == 'R2-PRIVADO' ]] || { echo 'STOP: no se sube el video a un bucket potencialmente publico';exit 2; }
"${CF[@]}" r2 object put "$BUCKET/$OBJECT" --file "$FILE" --content-type video/mp4 --remote
bash scripts/verify_day25_prd_media.sh
printf 'Video V91 en bucket PRD privado, bytes verificados. EL WORKER PRD TODAVIA NO SE HA DESPLEGADO.\n'

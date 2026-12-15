#!/usr/bin/env bash
# MISTERA V79 -- GitHub recovery of Day17 after a verified PRD release.
# This script NEVER deploys a Worker, edits D1, merges main, or resets files.
set -euo pipefail
cd "$(dirname "$0")/.."
export NODE_USE_SYSTEM_CA="${NODE_USE_SYSTEM_CA:-1}"

stop(){ echo "STOP GITHUB V79: $*" >&2; exit 1; }
[[ "$(git branch --show-current)" == "test" ]] || stop 'Debes usar la rama test.'
remote_url="$(git remote get-url origin)" || stop 'Falta origin.'
case "$remote_url" in
  'https://github.com/Be10/mistera-app'|'https://github.com/Be10/mistera-app.git'|'git@github.com:Be10/mistera-app'|'git@github.com:Be10/mistera-app.git') ;;
  *) stop "Origin inesperado: $remote_url";;
esac
if ! git diff --cached --quiet; then
  git diff --cached --name-only
  stop 'Existen archivos ya preparados. Revisa el indice antes de continuar.'
fi

# PRD V79 is already deployed. Compare source to the exact signed-off bytes.
node scripts/qa_v79_sync.mjs
node scripts/qa_v79_prd_day17.mjs

# Never overwrite, merge or rebase another user's Git work.
git fetch origin main test
[[ "$(git rev-parse HEAD)" == "$(git rev-parse origin/test)" ]] || stop 'test local diverge de origin/test. No se modifico nada.'
if ! git diff --quiet origin/main origin/test; then
  stop 'main y test remotos no tienen el mismo contenido. Revisa sus diferencias antes de continuar.'
fi

# Verify the previous 16 surprises and all future drafts are byte-for-byte
# equivalent at the editorial data level. ONLY Day17 may differ from main.
node --input-type=module <<'JS'
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const fromMain = path => execFileSync('git',['show',`origin/main:${path}`],{encoding:'utf8'});
const current = path => fs.readFileSync(path,'utf8');
const readSeed = s => JSON.parse(s.split(' = ')[1].replace(/;\s*$/,''));
const prior=JSON.parse(fromMain('public/content/sorpresas-2026.json'));
const now=JSON.parse(current('public/content/sorpresas-2026.json'));
const priorSeed=readSeed(fromMain('public/data/sorpresas-2026.js'));
const nowSeed=readSeed(current('public/data/sorpresas-2026.js'));
for(const [label,a,b] of [['catalogo',prior,now],['semilla',priorSeed,nowSeed]]){
  assert.equal(a.days.length,25,`${label}: main debe tener 25 dias`);
  assert.equal(b.days.length,25,`${label}: fuente debe tener 25 dias`);
  for(let i=0;i<25;i++) if(i!==16){
    assert.deepEqual(b.days[i],a.days[i],`${label}: modificacion no autorizada en el dia ${i+1}`);
  }
  assert.equal(a.days[16].publicationStatus,'BORRADOR',`${label}: main debe partir de V77`);
  assert.equal(b.days[16].publicationStatus,'PUBLICADO',`${label}: Dia17 debe estar publicado`);
  assert.equal(b.days[16].unlockAt,'2026-12-17T00:00:00-05:00',`${label}: fecha no autorizada`);
  assert(b.days.slice(17).every(d=>d.publicationStatus==='BORRADOR'),`${label}: dias 18-25 deben ser privados`);
}
const previous=JSON.parse(fromMain('scripts/published-history.json')).days;
const nowHistory=JSON.parse(current('scripts/published-history.json')).days;
assert.deepEqual(previous,Array.from({length:16},(_,i)=>i+1),'main: historial anterior debe ser 01-16');
assert.deepEqual(nowHistory,Array.from({length:17},(_,i)=>i+1),'OneDrive: historial nuevo debe ser 01-17');
console.log('PASS: dias 01-16 y 18-25 identicos a GitHub main, Dia17 unico cambio editorial.');
JS

# All of these paths have already been approved or are test/traceability
# dependencies needed to close V79. No media, credentials or generated output.
files=(
  public/content/sorpresas-2026.json
  public/data/sorpresas-2026.js
  public/index.html
  public/app.js
  public/surprises-experience.js
  public/surprises-store.js
  public/mistera-day17.js
  scripts/build_worker_release.mjs
  scripts/ci_build_prd.sh
  scripts/ci_build_test.sh
  scripts/qa_v66_day13_baseline.json
  scripts/qa_v67_prd_day13.mjs
  scripts/qa_v77_prd_day16.mjs
  scripts/qa_v77_day16_live_path.mjs
  scripts/qa_v78_day17.mjs
  scripts/qa_v78_sync.mjs
  scripts/qa_v79_prd_day17.mjs
  scripts/qa_v79_sync.mjs
  scripts/published-history.json
  scripts/github_sync_v79.sh
  CAMBIOS_MISTERA_V78.md
  CAMBIOS_MISTERA_V79.md
)
for file in "${files[@]}"; do [[ -f "$file" ]] || stop "Falta archivo aprobado: $file"; done

# Validate built PRD assets as they will be built by GitHub main.
bash scripts/ci_build_prd.sh

git add -- "${files[@]}"
declare -A approved=()
for file in "${files[@]}"; do approved["$file"]=1; done
changed=0
while IFS= read -r file; do
  [[ -n "${approved[$file]:-}" ]] || stop "Archivo no autorizado en el indice: $file"
  changed=$((changed+1))
done < <(git diff --cached --name-only)
(( changed > 0 )) || stop 'No hay cambios para publicar en la rama test.'

git diff --cached --check
node scripts/qa_git_release_dependencies.mjs --staged

echo
echo '=== CAMBIOS EXCLUSIVOS DE V79 QUE SERAN ENVIADOS A GITHUB test ==='
git diff --cached --stat
echo
echo '=== ARCHIVOS ==='
git diff --cached --name-only
echo
echo 'No se modificara Cloudflare, PRD ni D1. main NO se fusionara automaticamente.'
read -r -p 'Escribe GUARDAR-V79 para registrar y subir estos cambios a GitHub test: ' ACK
[[ "$ACK" == 'GUARDAR-V79' ]] || stop 'Cancelado: no se creo commit ni se publico a GitHub.'

git commit -m 'MISTERA V79: Dia 17 en PRD, preservar Dias 01-16'
git push origin test
remote_head="$(git ls-remote origin refs/heads/test | awk '{print $1}')"
[[ "$remote_head" == "$(git rev-parse HEAD)" ]] || stop 'El commit no coincide con origin/test. Revisa el estado remoto.'
echo 'PASS: V79 guardada en GitHub test. main aun requiere revision y merge.'
echo 'PR directo: https://github.com/Be10/mistera-app/compare/main...test'
echo 'Luego confirma GitHub main y el build automatico Cloudflare PRD.'

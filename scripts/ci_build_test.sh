#!/usr/bin/env bash
# Cloudflare Workers Builds: rama test -> mistera-staging (solo Node.js).
set -euo pipefail
cd "$(dirname "$0")/.."
# Every deployment must preserve the server-side PIN barrier.
node scripts/qa_v91_sync.mjs
node scripts/qa_v87_sync.mjs
node scripts/qa_v87_day25.mjs
node scripts/qa_test_auth_v41.mjs
node scripts/qa_v39_pin.mjs
node scripts/qa_v44_regression.mjs
node scripts/qa_v45_day03.mjs
# V74 checks original Days01-14, published Day15 V72, progress, assets and isolation.
node scripts/qa_v49_interactions.mjs
node scripts/qa_v50_day05_layout.mjs
node scripts/qa_v77_prd_day16.mjs
node scripts/qa_v77_day16_live_path.mjs
node scripts/qa_v79_prd_day17.mjs
node scripts/qa_v81_prd_day18.mjs
node scripts/qa_v83_prd_days19_23.mjs
node scripts/qa_v85_prd_day24.mjs
if [[ "${MISTERA_TEST_DRAFTS:-0}" == "1" ]]; then
  if [[ "${MISTERA_TEST_PIN_VERIFIED:-}" != 'PIN_TEST_VERIFICADO' ]]; then
    echo 'STOP: TEST drafts require verified PIN protection, not Cloudflare Access.' >&2
    exit 2
  fi
  # This probe must run against the *live* Worker after Access is removed.
  # No PIN is sent; every anonymous personal resource must be denied.
  node scripts/qa_test_private_gate_v41.mjs
  node scripts/build_worker_release.mjs test --drafts
  node scripts/qa_v77_prd_day16.mjs --verify-private-test-build
  node scripts/qa_v77_day16_live_path.mjs --verify-private-test-build
  node scripts/qa_v79_prd_day17.mjs --verify-private-test-build
  node scripts/qa_v81_prd_day18.mjs --verify-private-test-build
  node scripts/qa_v83_prd_days19_23.mjs --verify-private-test-build
  node scripts/qa_v85_prd_day24.mjs --verify-private-test-build
  node scripts/qa_v87_day25.mjs --verify-private-test-build
else
  node scripts/build_worker_release.mjs test
  node scripts/qa_v77_prd_day16.mjs --verify-public-test-build
  node scripts/qa_v77_day16_live_path.mjs --verify-public-test-build
  node scripts/qa_v79_prd_day17.mjs --verify-public-test-build
  node scripts/qa_v81_prd_day18.mjs --verify-public-test-build
  node scripts/qa_v83_prd_days19_23.mjs --verify-public-test-build
  node scripts/qa_v85_prd_day24.mjs --verify-public-test-build
  node scripts/qa_v87_day25.mjs --verify-public-test-build
fi
node --input-type=module <<'JS'
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('wrangler.test.jsonc', 'utf8'));
const db = c.d1_databases?.[0];
if (c.assets?.run_worker_first !== true || c.vars?.MISTERA_AUTH_REQUIRED !== '1' || c.preview_urls !== false) throw new Error('TEST: falta PIN obligatorio, Worker-first o proteccion de previews.');
for (const k of ['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY']) if(!c.secrets?.required?.includes(k)) throw new Error('TEST: Secret obligatorio ausente: '+k);
if (c.d1_databases?.some((b) => b.database_id === 'ec5b19c8-4b50-4c5a-b9ed-e878d9338473') || c.d1_databases?.length !== 1) throw new Error('TEST: D1 de PRD detectada.');
if (c.name !== 'mistera-staging' || c.assets?.directory !== './.deploy/test' || db?.binding !== 'MISTERA_DB' || db?.database_name !== 'mistera-test-progress' || db?.database_id !== '4dc0b767-144a-4499-ad12-a79ec3d7c468') throw new Error('TEST: destino o base D1 inesperados.');
const p = '.deploy/test';
const content = JSON.parse(fs.readFileSync(p+'/content/sorpresas-2026.json','utf8'));
if (content.days?.length !== 25 || fs.existsSync(p+'/functions') || fs.existsSync(p+'/db')) throw new Error('TEST: release invalido.');
console.log('TEST: validado, sin modificar PRD ni D1.');
JS

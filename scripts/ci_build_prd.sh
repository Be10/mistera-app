#!/usr/bin/env bash
# Cloudflare Workers Builds: rama main -> mistera-prd (solo Node.js).
set -euo pipefail
cd "$(dirname "$0")/.."
node --input-type=module <<'JS'
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('wrangler.prd.jsonc','utf8'));
const db = c.d1_databases?.[0];
if (c.name !== 'mistera-prd' || c.assets?.directory !== './.deploy/prd') throw new Error('PRD: Worker inesperado.');
if (c.vars?.MISTERA_AUTH_REQUIRED !== '1' || c.assets?.run_worker_first !== true) throw new Error('PRD: proteccion de todos los assets no activada.');
const required = c.secrets?.required || [];
if (!['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(k=>required.includes(k))) throw new Error('PRD: falta declarar secretos obligatorios.');
if (db?.binding !== 'MISTERA_DB' || db?.database_name !== 'mistera-prd') throw new Error('PRD: D1 incorrecta.');
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(db.database_id || '') || db.database_id !== 'ec5b19c8-4b50-4c5a-b9ed-e878d9338473' || db.database_id === '4dc0b767-144a-4499-ad12-a79ec3d7c468') throw new Error('PRD: falta configurar UUID real de D1 exclusiva.');
JS
node scripts/build_worker_release.mjs prd
node scripts/qa_v47_day04.mjs
node scripts/qa_v48_prd_day04.mjs
node scripts/qa_v49_day05.mjs
node scripts/qa_v49_interactions.mjs
node scripts/qa_v50_day05_layout.mjs
node scripts/qa_v51_prd_day05.mjs
node scripts/qa_v52_day06.mjs --release
node scripts/qa_v53_prd_day06.mjs
node scripts/qa_v54_day07.mjs --release
node scripts/qa_v55_prd_day07.mjs
node scripts/qa_v56_day08.mjs --release
node scripts/qa_v57_prd_day08.mjs
node scripts/qa_v58_day09.mjs --release
node scripts/qa_v59_prd_day09.mjs
node scripts/qa_v60_day10.mjs --release
node scripts/qa_v61_prd_day10.mjs
node scripts/qa_v62_day11.mjs --release
node scripts/qa_v63_prd_day11.mjs
node scripts/qa_v64_day12.mjs --release --verify-prd-build
node scripts/qa_v65_prd_day12.mjs
node --input-type=module <<'JS'
import fs from 'node:fs';
const p = '.deploy/prd';
const exists = (f) => fs.existsSync(p + '/' + f);
if (!exists('index.html') || exists('editor') || exists('surprise-drafts.js') || exists('functions') || exists('db')) throw new Error('PRD: artefactos privados incluidos.');
const content = JSON.parse(fs.readFileSync(p+'/content/sorpresas-2026.json','utf8'));
if (content.days.length !== 25 || !fs.readFileSync(p+'/app.js','utf8').includes('const MISTERA_TEST_MODE = false;')) throw new Error('PRD: release invalido.');
console.log('PRD: release validado. D1 permanece intacta.');
JS

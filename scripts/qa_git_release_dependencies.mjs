/**
 * MISTERA: verifica que los archivos requeridos por los CI esten realmente
 * incluidos en el commit que se va a publicar, no solo presentes en OneDrive.
 * --staged permite revisar el indice antes de hacer commit.
 * No modifica archivos, datos, Git ni Cloudflare.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(ROOT);
const staged=process.argv.includes('--staged');
const gitArgs=staged?['ls-files','--cached','-z']:['ls-tree','-r','--name-only','-z','HEAD'];
const committed=new Set(execFileSync('git',gitArgs,{encoding:'utf8'}).split('\0').filter(Boolean));
const required=new Set([
  'scripts/ci_build_test.sh',
  'scripts/ci_build_prd.sh',
  'scripts/qa_v66_day13_baseline.json',
  'scripts/qa_v67_prd_day13.mjs',
  'public/mistera-day13.js',
  'public/mistera-day13.css',
  'public/content/sorpresas-2026.json',
  'public/data/sorpresas-2026.js',
]);
for (const ci of ['scripts/ci_build_test.sh','scripts/ci_build_prd.sh']) {
  if (!fs.existsSync(ci)) continue;
  const source=fs.readFileSync(ci,'utf8');
  for (const match of source.matchAll(/\bnode\s+(scripts\/[a-zA-Z0-9_./-]+\.mjs)\b/g)) required.add(match[1]);
}
// V91 source integrity relies on a manifest. Require it in Git itself, not
// merely in the local OneDrive worktree, and require all files it enumerates.
// This prevents GitHub Actions / Cloudflare from failing on an absent manifest
// even when the older dependency scanner reports PASS.
if (required.has('scripts/qa_v91_sync.mjs')) {
  const manifestFile='scripts/qa_v91_manifest.json';
  required.add(manifestFile);
  if (fs.existsSync(manifestFile)) {
    const manifest=JSON.parse(fs.readFileSync(manifestFile,'utf8'));
    if (!manifest.files || typeof manifest.files !== 'object' || Array.isArray(manifest.files)) {
      throw new Error('STOP: V91 manifest does not define source file hashes.');
    }
    for (const name of Object.keys(manifest.files)) required.add(name);
  }
}
// Los QA suelen cargar datos con read('scripts/...') o read('public/...').
// Esos ficheros son dependencias reales y deben estar en el commit.
for (const file of Array.from(required)) {
  if (!file.endsWith('.mjs') || !fs.existsSync(file)) continue;
  const source=fs.readFileSync(file,'utf8');
  for (const match of source.matchAll(/\bread\s*\(\s*['"]((?:scripts|public)\/[a-zA-Z0-9_./-]+)['"]\s*\)/g)) {
    required.add(match[1]);
  }
}
const missing=[...required].filter(file=>!committed.has(file)||!fs.existsSync(file));
if (missing.length) {
  console.error('STOP: hay archivos necesarios para CI ausentes del '+(staged?'indice Git':'commit Git')+':');
  for (const file of missing) console.error('  - '+file);
  console.error('Solucion: git add -- <archivo>; git commit; luego volver a validar.');
  process.exit(1);
}
console.log(`PASS Git CI: ${required.size} dependencias presentes en ${staged?'el indice':'HEAD'}; no faltan archivos.`);

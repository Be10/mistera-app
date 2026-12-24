#!/usr/bin/env node
/**
 * MISTERA: verifica la version REAL de Git (HEAD o indice) que recibiran
 * GitHub Actions y Cloudflare, nunca solo los ficheros extras de OneDrive.
 *
 *   node scripts/qa_git_release_dependencies.mjs
 *   node scripts/qa_git_release_dependencies.mjs --staged
 *   node scripts/qa_git_release_dependencies.mjs --staged --full
 *   node scripts/qa_git_release_dependencies.mjs --full
 *
 * --full extrae temporalmente ese arbol Git y ejecuta ambas compilaciones.
 * No publica Workers, no toca D1/R2, ni modifica archivos de la web.
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(ROOT);
const staged=process.argv.includes('--staged');
const full=process.argv.includes('--full');
const label=staged?'indice Git':'HEAD';
const git=(args,options={})=>execFileSync('git',args,{cwd:ROOT,...options});
const indexed=new Set(git(staged?['ls-files','--cached','-z']:['ls-tree','-r','--name-only','-z','HEAD'],
  {encoding:'utf8'}).split('\0').filter(Boolean));
const required=new Set([
  '.github/workflows/verify-release.yml',
  'scripts/qa_git_release_dependencies.mjs',
  'scripts/ci_build_test.sh',
  'scripts/ci_build_prd.sh',
  'scripts/build_worker_release.mjs',
  'scripts/qa_v66_day13_baseline.json',
  'scripts/qa_v67_prd_day13.mjs',
  'public/mistera-day13.js',
  'public/mistera-day13.css',
  'public/content/sorpresas-2026.json',
  'public/data/sorpresas-2026.js',
  'wrangler.test.jsonc',
  'wrangler.prd.jsonc',
  'worker/index.js',
]);
// Estas dos referencias son parte de la proteccion inmutable del Dia24.
// No contienen multimedia privada; deben estar versionadas, igual que las
// referencias V86 del Dia25. Se verifican contra los SHA-256 aprobados.
const frozenQA={
  'scripts/qa_v84_approved_day24.json':'3c3e282062fe194493cd98cb1817f0a38f05e1177c8915e8df4cafc285c5a6be',
  'scripts/qa_v84_baseline.json':'d0cdce83d4d65359c22f115bfde878a578a22b0940070581f543ea7442b52e14',
};
for(const p of Object.keys(frozenQA))required.add(p);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const canonical=b=>Buffer.from(b.toString('utf8').replace(/\r\n/g,'\n'),'utf8');
const sourceCache=new Map();
function fromGit(file){
  if(!indexed.has(file))return null;
  if(!sourceCache.has(file)) sourceCache.set(file,git(['show',(staged?':':'HEAD:')+file],{maxBuffer:32*1024*1024}));
  return sourceCache.get(file);
}
function addDependency(file){
  if(file.startsWith('/')||file.includes('..')||file.includes('\\'))throw new Error('Ruta CI insegura: '+file);
  required.add(file);
}
// Se analiza el contenido de Git y no el de la carpeta OneDrive. Esto detecta
// dependencias presentes localmente pero ausentes del PR, como sucedio con V84.
for(const ci of ['scripts/ci_build_test.sh','scripts/ci_build_prd.sh']){
  const content=fromGit(ci)?.toString('utf8')||'';
  for(const m of content.matchAll(/\bnode\s+(scripts\/[\w./-]+\.mjs)\b/g)) addDependency(m[1]);
}
// The validated release advances from V91 to V96 without rewriting historical
// V91 baselines. Prefer the exact V96 manifest when versioned in Git. This
// verifies ONLY the Git HEAD/index being published; local OneDrive extras do
// not count as release artifacts.
const manifestFile=indexed.has('scripts/qa_v96_manifest.json')
  ? 'scripts/qa_v96_manifest.json' : 'scripts/qa_v91_manifest.json';
addDependency(manifestFile);
const manifestBytes=fromGit(manifestFile);
let manifest=null;
if(manifestBytes){
  manifest=JSON.parse(manifestBytes.toString('utf8'));
  assert.ok(manifest.files&&typeof manifest.files==='object'&&!Array.isArray(manifest.files),
    `Manifiesto ${manifestFile} Git invalido: no contiene archivos`);
  for(const name of Object.keys(manifest.files))addDependency(name);
}
// Detecta referencias estaticas a fixtures de QA en todas las pruebas CI,
// no solo en una funcion `read()` (los tests usan data/text/json/str/obj/raw).
// Se itera hasta cerrar las dependencias de scripts importados.
const scanned=new Set();
let pending=true;
while(pending){
  pending=false;
  for(const file of [...required]){
    if(!/\.(?:mjs|js)$/.test(file)||scanned.has(file))continue;
    scanned.add(file);
    const bytes=fromGit(file);
    if(!bytes)continue;
    const content=bytes.toString('utf8');
    for(const m of content.matchAll(/\b(?:read|text|data|json|str|obj|raw)\s*\(\s*['"]((?:scripts|public|worker|functions)\/[\w./-]+)['"]\s*\)/g)){
      if(!required.has(m[1])){addDependency(m[1]);pending=true;}
    }
    for(const m of content.matchAll(/['"](scripts\/qa_v\d+_[\w.-]+\.json)['"]/g)){
      if(!required.has(m[1])){addDependency(m[1]);pending=true;}
    }
    // Imports relativos estaticos dentro de scripts; sin dependencias NPM.
    for(const m of content.matchAll(/\b(?:import|export)\s*(?:[^'"\n]*?\sfrom\s*)?['"](\.{1,2}\/[-\w./]+\.(?:mjs|js|json))['"]/g)){
      const relative=path.posix.normalize(path.posix.join(path.posix.dirname(file),m[1]));
      if(!required.has(relative)){addDependency(relative);pending=true;}
    }
  }
}
const missing=[...required].filter(file=>!indexed.has(file)).sort();
if(missing.length){
  console.error(`STOP Git CI (${label}): faltan ${missing.length} archivos que las compilaciones requieren:`);
  for(const file of missing)console.error('  - '+file);
  console.error('No publiques ni hagas merge. Agrega SOLO estas dependencias aprobadas y vuelve a validar.');
  process.exit(1);
}
// Los hashes se comprueban contra los blobs realmente versionados en Git,
// no contra su copia local, para detectar cambios no incluidos en el PR.
for(const [file,expected] of Object.entries(frozenQA)){
  assert.equal(sha(canonical(fromGit(file))),expected,`Referencia aprobada modificada: ${file}`);
}
if(manifest){
  for(const [file,expected] of Object.entries(manifest.files)){
    assert.equal(sha(canonical(fromGit(file))),expected,`Manifiesto ${manifestFile}: SHA diferente en ${label}: ${file}`);
  }
}
console.log(`PASS Git CI: ${required.size} dependencias y hashes verificados desde ${label}; no se uso contenido extra de OneDrive.`);

if(full){
  // La unica comprobacion equivalente a Actions: construir desde `git archive`
  // sin los archivos ?? o las modificaciones del arbol de trabajo compartido.
  // --staged empaqueta el indice (git write-tree); por defecto usa HEAD.
  const tree=staged?git(['write-tree'],{encoding:'utf8'}).trim():'HEAD';
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mistera-git-ci-'));
  try{
    const tarBytes=git(['archive','--format=tar',tree],{maxBuffer:128*1024*1024});
    // Node sets the child working directory using the native OS path.  Do not
    // pass Windows C:\... paths to POSIX tar via -C (Git Bash treats those as
    // invalid paths).  Archive paths remain relative to this temporary dir.
    execFileSync('tar',['-xf','-'],{cwd:temp,input:tarBytes,maxBuffer:4*1024*1024});
    for(const command of ['ci_build_test.sh','ci_build_prd.sh']){
      console.log(`\nCI aislada (${label}): bash scripts/${command}`);
      const env={...process.env,MISTERA_TEST_DRAFTS:'0',MISTERA_TEST_PIN_VERIFIED:''};
      const result=spawnSync('bash',['scripts/'+command],{cwd:temp,env,stdio:'inherit'});
      if(result.error)throw result.error;
      if(result.status!==0)throw new Error(`STOP CI aislada: ${command} devolvio ${result.status??'sin estado'}`);
    }
    console.log(`PASS CI aislada ${label}: TEST + PRD desde Git limpio. Sin Wrangler ni despliegues.`);
  }finally{
    fs.rmSync(temp,{recursive:true,force:true});
  }
}

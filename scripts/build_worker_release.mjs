#!/usr/bin/env node
/*
 * MISTERA: reproducible Node.js-only deployment builder for Cloudflare Workers.
 * No Python, external NPM dependencies, database migrations, or network calls.
 * The public build excludes unpublished editorial drafts and private editor.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'public');
const OUT = path.join(ROOT, '.deploy');
const environment = process.argv[2];
const drafts = process.argv.includes('--drafts');
const auditOnly = process.argv.includes('--audit-only');
const fail = (message) => { throw new Error(message); };
const read = (file) => fs.readFileSync(file, 'utf8');
const write = (file, content) => fs.writeFileSync(file, content, 'utf8');
const json = (file) => JSON.parse(read(file));
const exists = (file) => fs.existsSync(file);
const matches = (text, pattern) => pattern.test(text);

if (!['test', 'prd'].includes(environment)) fail('Uso: node scripts/build_worker_release.mjs test [--drafts] | prd');
if (drafts && environment !== 'test') fail('--drafts solo esta permitido en TEST');
const BANNED_TOP = new Set([
  'editor', 'qa', 'surprise-drafts.js', 'calibrar-chimeneas.js',
  'README_V34.md', 'README_V35.md', 'QA_V34.json', 'QA_V35.json',
  'MANIFEST_V34.json', 'MANIFEST_V35.json',
]);
const BANNED_FIELDS = new Set(['editorNotes', 'mediaPending', 'description', 'updatedBy', 'planningStatus', 'mediaLabel']);
const EDITORIAL = /\b(?:pendiente(?:s)?|por elegir|por seleccionar|aún no|no se ha|sin comprar|idea (?:tentativa|provisional)|tentativ[oa]|propuesta|por configurar|referencia pendiente|no confirmad[oa]|falta(?:n)? por|preferencia:)\b/i;
const PUBLICATION = path.join(SOURCE, 'content', 'sorpresas-2026.json');

function publishedDay(day) {
  const value = structuredClone(day);
  for (const key of BANNED_FIELDS) delete value[key];
  value.title = '';
  for (const block of value.blocks || []) {
    for (const key of BANNED_FIELDS) delete block[key];
    if (block.displayTitle !== true) delete block.title;
    if (typeof block.body === 'string' && (!block.body.trim() || EDITORIAL.test(block.body))) delete block.body;
    for (const key of ['mediaLabel', 'editorNotes', 'planningStatus']) delete block[key];
    if (Array.isArray(block.scenes)) for (const scene of block.scenes) {
      for (const key of ['description', 'title', 'editorNotes']) delete scene[key];
    }
  }
  return value;
}
function hiddenDay(day) {
  return {
    day: day.day, date: day.date || '',
    unlockAt: day.day===25 ? '2026-12-25T00:00:00-05:00' : (day.unlockAt || ''),
    publicationStatus: 'BORRADOR', blocks: [], title: '', description: '',
    specialExperience: null, mediaPending: [],
  };
}
function checkMedia(value, dayNumber) {
  if (Array.isArray(value)) return value.forEach((v) => checkMedia(v, dayNumber));
  if (value && typeof value === 'object') return Object.values(value).forEach((v) => checkMedia(v, dayNumber));
  if (typeof value !== 'string') return;
  if (/^(asset:|blob:|file:)/.test(value)) fail(`Dia ${dayNumber}: recurso local no publicable: ${value.slice(0, 90)}`);
  if (value.startsWith('assets/')) {
    const full = path.resolve(SOURCE, value);
    if (!full.startsWith(SOURCE + path.sep) || !fs.statSync(full, { throwIfNoEntry: false })?.isFile())
      fail(`Dia ${dayNumber}: falta el archivo public/${value}`);
  }
}
function copyTo(dest, privateTest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(SOURCE, dest, {
    recursive: true,
    filter: (name) => {
      const rel = path.relative(SOURCE, name);
      if (!rel) return true;
      const parts = rel.split(path.sep);
      if (parts[0] === 'qa') return false;
      if (privateTest) return true;
      if (BANNED_TOP.has(parts[0])) return false;
      // This is an editorial planning file, never a recipient asset.
      if (rel === path.join('content', 'plan-sorpresas-2026.json')) return false;
      return true;
    },
  });
}
function assertNoBackendFiles(directory) {
  for (const name of ['db', 'functions']) if (exists(path.join(directory, name))) fail(`ERROR: ${name} encontrado en los recursos estaticos`);
}

const config = json(PUBLICATION);
const days = config.days || [];
if (days.length !== 25 || days.some((d, i) => d.day !== i + 1))
  fail('Calendario incorrecto: deben existir exactamente los dias 01-25 en orden.');
const approved = new Set(days.filter((d) => d.publicationStatus === 'PUBLICADO').map((d) => d.day));
// V83: the five cards are an indivisible, explicitly approved PRD release.
// Never expose only a subset or partially promote a group.
const APPROVED_CARDS=[19,20,21,22,23];
const promotedCards=APPROVED_CARDS.every(d=>approved.has(d));
if(!promotedCards && APPROVED_CARDS.some(d=>approved.has(d)))
  fail('V83: partial publication of Days19-23 is forbidden.');
if (!approved.has(1) || !approved.has(2)) fail('Los dias 01 y 02 aprobados deben permanecer PUBLICADO.');
const historyFile = path.join(ROOT, 'scripts', 'published-history.json');
const history = exists(historyFile) ? json(historyFile) : { days: [1, 2] };
const unpublished = (history.days || []).filter((day) => !approved.has(day));
if (unpublished.length) fail(`No se pueden retirar dias previamente publicados: ${unpublished.join(', ')}`);
for (const day of days) if (approved.has(day.day)) checkMedia(day, day.day);
console.log(`Dias publicados: ${[...approved].sort((a,b) => a-b).join(', ')}`);
console.log(`Borradores no publicos: ${25 - approved.size}`);
if (auditOnly) process.exit(0);

let privateTest = false;
if (environment === 'test' && drafts) {
  const cfg = json(path.join(ROOT, 'wrangler.test.jsonc'));
  const required = ['MISTERA_ACCESS_CODE', 'MISTERA_SESSION_KEY', 'MISTERA_PROGRESS_KEY'];
  const protectedWorker = cfg.name === 'mistera-staging' &&
    cfg.vars?.MISTERA_AUTH_REQUIRED === '1' && cfg.assets?.run_worker_first === true &&
    cfg.d1_databases?.length === 1 && cfg.d1_databases[0]?.database_name === 'mistera-test-progress' &&
    cfg.d1_databases[0]?.database_id === '4dc0b767-144a-4499-ad12-a79ec3d7c468' &&
    required.every((key) => cfg.secrets?.required?.includes(key));
  privateTest = protectedWorker && process.env.MISTERA_TEST_PIN_VERIFIED === 'PIN_TEST_VERIFICADO';
  if (!privateTest) fail('TEST: antes de incluir borradores, configurar tres Secret, activar el PIN, y verificar que las rutas privadas devuelven 401 sin sesion.');
}

fs.mkdirSync(OUT, { recursive: true });
const target = path.join(OUT, environment);
copyTo(target, privateTest);

if (!privateTest) {
  const clean = structuredClone(config);
  delete clean.privacy;
  delete clean.updatedBy;
  delete clean.editorNotes;
  clean.revision = 'V35-publico';
  clean.environment = 'PRODUCCION';
  clean.days = days.map((day) => approved.has(day.day) ? publishedDay(day) : hiddenDay(day));
  write(path.join(target, 'content', 'sorpresas-2026.json'), JSON.stringify(clean, null, 2) + '\n');
  write(path.join(target, 'data', 'sorpresas-2026.js'),
    '/* MISTERA: calendario publico sin borradores privados. */\nwindow.MISTERA_SURPRISES_SEED = ' + JSON.stringify(clean, null, 2) + ';\n');
  // Remove assets for unpublished gifts, which could otherwise be discovered by URL.
  const assets = path.join(target, 'assets', 'sorpresas');
  if (exists(assets)) for (const item of fs.readdirSync(assets, { withFileTypes: true })) {
    const match = /^dia-(\d{2})$/.exec(item.name);
    if (item.isDirectory() && match && !approved.has(Number(match[1])))
      fs.rmSync(path.join(assets, item.name), { recursive: true, force: true });
  }
}
const page = path.join(target, 'index.html');
let html = read(page);
// An unpublished game cannot be enumerated through authenticated PRD assets.
if (!privateTest && !approved.has(3)) {
  for (const filename of ['mistera-day03.js','mistera-day03.css']) {
    fs.rmSync(path.join(target, filename), { force:true });
  }
  html = html.replace(/^\s*<script src="mistera-day03\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day03\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// Keep Day04 entirely out of PRD and standard TEST until it is approved.
if (!privateTest && !approved.has(4)) {
  for (const filename of ['mistera-day04.js','mistera-day04.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day04\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day04\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// Day05 anniversary is invisible outside explicitly protected TEST drafts until approved.
if (!privateTest && !approved.has(5)) {
  for (const filename of ['mistera-day05.js','mistera-day05.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day05\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day05\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// Never place the Day06 draft implementation in PRD or unprivileged TEST.
if (!privateTest && !approved.has(6)) {
  for (const filename of ['mistera-day06.js','mistera-day06.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day06\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day06\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// The Day07 search remains protected in TEST and absent from PRD until separately approved.
if (!privateTest && !approved.has(7)) {
  for (const filename of ['mistera-day07.js','mistera-day07.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day07\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day07\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// Day08 is available only in PIN-protected TEST until separate PRD approval.
if (!privateTest && !approved.has(8)) {
  for (const filename of ['mistera-day08.js','mistera-day08.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day08\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day08\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// Day09 stays entirely out of PRD and standard TEST until its own approval.
if (!privateTest && !approved.has(9)) {
  for (const filename of ['mistera-day09.js','mistera-day09.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day09\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day09\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// Day10 remains exclusively in PIN-protected TEST until separate PRD approval.
if (!privateTest && !approved.has(10)) {
  for (const filename of ['mistera-day10.js','mistera-day10.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day10\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day10\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// Day11 remains private in protected TEST until its own PRD approval.
if (!privateTest && !approved.has(11)) {
  for (const filename of ['mistera-day11.js','mistera-day11.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day11\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day11\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// Day12 is included only in private PIN-protected TEST while unapproved.
if (!privateTest && !approved.has(12)) {
  for (const filename of ['mistera-day12.js','mistera-day12.css']) {
    fs.rmSync(path.join(target, filename), {force:true});
  }
  html = html.replace(/^\s*<script src="mistera-day12\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm, '\n');
  html = html.replace(/^\s*<link rel="stylesheet" href="mistera-day12\.css(?:\?v=\d+)?" \/>\s*\n/gm, '\n');
}
// V66: keep Day13 exclusive to authenticated, protected TEST drafts.
if (!privateTest && !approved.has(13)) {
  for (const filename of ['mistera-day13.js','mistera-day13.css']) fs.rmSync(path.join(target,filename),{force:true});
  html=html.replace(/^\s*<script src="mistera-day13\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm,'');
  html=html.replace(/^\s*<link rel="stylesheet" href="mistera-day13\.css(?:\?v=\d+)?" \/>\s*\n/gm,'\n');
}
// V69: Day14's private experience is absent from all standard TEST and PRD assets.
if (!privateTest && !approved.has(14)) {
  for (const filename of ['mistera-day14.js','mistera-day14.css']) fs.rmSync(path.join(target,filename),{force:true});
  html=html.replace(/^\s*<script src="mistera-day14\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm,'\n');
  html=html.replace(/^\s*<link rel="stylesheet" href="mistera-day14\.css(?:\?v=\d+)?" \/>\s*\n/gm,'\n');
}
// V71: Day15 story, letter and nine illustrations must never enter PRD or public TEST.
if (!privateTest && !approved.has(15)) {
  for (const filename of ['mistera-day15.js','mistera-day15.css'])
    fs.rmSync(path.join(target,filename),{force:true});
  html=html.replace(/^\s*<script src="mistera-day15\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm,'\n');
  html=html.replace(/^\s*<link rel="stylesheet" href="mistera-day15\.css(?:\?v=\d+)?" \/>\s*\n/gm,'\n');
  // Also remove Day15-only integration markers from recipient-facing JS.
  // Keep the original source completely untouched for protected TEST.
  const remove = (filename,clean) => {
    const file=path.join(target,filename),original=read(file),result=clean(original);
    if(result===original || result.includes('nessa-birthday-day15-v71'))
      fail(`V71: no se pudo sanear el codigo ${filename}`);
    write(file,result);
  };
  remove('app.js',source=>source
    .replace("  const privateDay15=privateDrafts && day===15 && record?.specialExperience==='nessa-birthday-day15-v71';\n",'')
    .replace(' && !privateDay15 && !(privateDrafts && MISTERA_TEST_MODE)',
             ' && !(privateDrafts && MISTERA_TEST_MODE)'));
  remove('surprises-experience.js',source=>{
    const privateRule="    const privateDay15Test = day===15 && d.specialExperience==='nessa-birthday-day15-v71' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n";
    if(!source.includes(privateRule))fail('V71: falta guardia privada Day15');
    source=source.replace(privateRule,'').replace(' && !privateDay15Test){','){');
    const start=source.indexOf("    if(day===15 && d.specialExperience==='nessa-birthday-day15-v71'");
    const end=source.indexOf("    if(!d.blocks.length&&current.preview)",start);
    if(start<0||end<0)fail('V71: no se encontro el montaje Day15');
    return (source.slice(0,start)+source.slice(end))
      .replace('window.MisteraDay15?.stop?.();','');
  });
  remove('surprises-store.js',source=>{
    const start=source.indexOf('  // V71: install the approved nine-scene Day15 story');
    const end=source.indexOf('  let progress=getJSON(PROGRESS_KEY)||{};',start);
    if(start<0||end<0)fail('V71: no se encontro migracion Day15');
    return source.slice(0,start)+source.slice(end);
  });
}
// V74: unpublished Day16 is available only in PIN-protected TEST.
// Public TEST and PRD must contain neither the module nor any riddle text.
if (!privateTest && !approved.has(16)) {
  for (const filename of ['mistera-day16.js','mistera-day16.css'])
    fs.rmSync(path.join(target,filename),{force:true});
  html=html.replace(/^\s*<script src="mistera-day16\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm,'\n');
  html=html.replace(/^\s*<link rel="stylesheet" href="mistera-day16\.css(?:\?v=\d+)?" \/>\s*\n/gm,'\n');
  const routeFile=path.join(target,'surprises-experience.js');
  let router=read(routeFile);
  const privateRule="    // V76: Day16's private approved copy must not depend on stale browser drafts or async cloud refreshes.\n    const privateDay16Test=day===16 &&\n      document.documentElement.classList.contains('mistera-test-drafts') &&\n      typeof window.MisteraDay16?.mount==='function' &&\n      S.getSeed?.(16)?.specialExperience==='secret-day16-v74';\n    const d=privateDay16Test ? S.getSeed(16) : S.get(day);if(!d)return;\n";
  const branch="    if(day===16 && d.specialExperience==='secret-day16-v74' && window.MisteraDay16 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay16Test)){\n      host.append(wrap);\n      window.MisteraDay16.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n";
  if (!router.includes(privateRule) || !router.includes(branch))
    fail('V74: falta integración Day16 en el router para sanearla con seguridad');
  router=router.replace(privateRule,'    const d=S.get(day);if(!d)return;\n').replace(branch,'')
               .replace(' && !privateDay16Test){','){')
               .replace('window.MisteraDay16?.stop?.();','');
  if (router.includes('MisteraDay16') || router.includes('secret-day16-v74') || router.includes('privateDay16Test'))
    fail('V74: router público aún contiene Day16');
  write(routeFile,router);
  // V76: remove private-only Day16 gate from PUBLIC/PRD app.js.
  const appPath=path.join(target,'app.js');
  let app=read(appPath);
  const appRule="  // V76: rely on the compiled private TEST seed, never stale local/editor/cloud drafts.\n  const privateDay16=privateDrafts && day===16 &&\n    typeof window.MisteraDay16?.mount==='function' &&\n    window.MisteraSurprises?.getSeed?.(16)?.specialExperience==='secret-day16-v74';\n";
  if(!app.includes(appRule)||!app.includes(' && !privateDay15 && !privateDay16 && !(privateDrafts && MISTERA_TEST_MODE)'))
    fail('V75: no se pudo limpiar guardia Day16 en el paquete publico');
  app=app.replace(appRule,'').replace(' && !privateDay15 && !privateDay16 && !(privateDrafts && MISTERA_TEST_MODE)',
                                   ' && !privateDay15 && !(privateDrafts && MISTERA_TEST_MODE)');
  if(app.includes('privateDay16')||app.includes('secret-day16-v74'))fail('V75: app publico incluye Day16');
  write(appPath,app);
  const storeFile=path.join(target,'surprises-store.js');
  let store=read(storeFile);
  const begin=store.indexOf('  // V74: install the approved Day16 riddle only in PIN-protected TEST.');
  const end=store.indexOf('  let progress=getJSON(PROGRESS_KEY)||{};',begin);
  if(begin<0||end<0)fail('V74: no se encontró migración Day16 para retirar');
  store=store.slice(0,begin)+store.slice(end);
  if(store.includes('secret-day16-v74')||store.includes('DAY16_V74'))
    fail('V74: catálogo público aún contiene migración Day16');
  write(storeFile,store);
}
// V79: Day17 is included when approved. For an unapproved copy, remove the
// module, private route, gate, migration and cache keys from public packages.
// These modifications are applied only to the COPIED build, never to source files.
if (!privateTest && !approved.has(17)) {
  const component='mistera-day17.js';
  fs.rmSync(path.join(target,component),{force:true});
  html=html.replace(/^\s*<script src="mistera-day17\.js(?:\?v=\d+)?" defer><\/script>\s*\n/gm,'')
           .replaceAll('&amp;day17=79','');
  const appPath=path.join(target,'app.js');
  let app=read(appPath);
  const gate="  // V78/V79: the shipped, approved Day17 is authoritative even with an old browser/cloud draft.\n  const privateDay17=privateDrafts && day===17 &&\n    typeof window.MisteraDay17?.mount==='function' &&\n    window.MisteraSurprises?.getSeed?.(17)?.specialExperience==='secret-day17-v78';\n  const publishedDay17=day===17 &&\n    window.MisteraSurprises?.getSeed?.(17)?.publicationStatus==='PUBLICADO' &&\n    window.MisteraSurprises?.getSeed?.(17)?.specialExperience==='secret-day17-v78' &&\n    typeof window.MisteraDay17?.mount==='function';\n";
  if(!app.includes(gate)||!app.includes(' && !publishedDay16 && !privateDay17 && !publishedDay17 && !(privateDrafts && MISTERA_TEST_MODE)'))
    fail('V78: no se puede sanear la autorización Day17 en app.js');
  app=app.replace(gate,'').replace(' && !publishedDay16 && !privateDay17 && !publishedDay17 && !(privateDrafts && MISTERA_TEST_MODE)',
                                   ' && !publishedDay16 && !(privateDrafts && MISTERA_TEST_MODE)');
  if(app.includes('MisteraDay17')||app.includes('secret-day17-v78')||app.includes('privateDay17')||app.includes('publishedDay17'))
    fail('V78: Day17 se filtró en app.js público');
  write(appPath,app);
  const routerPath=path.join(target,'surprises-experience.js');
  let router=read(routerPath);
  const routeGate="    // V78/V79: use the shipped Day17 seed in protected TEST and recipient PRD, never a stale cloud record.\n    const privateDay17Test=day===17 &&\n      document.documentElement.classList.contains('mistera-test-drafts') &&\n      typeof window.MisteraDay17?.mount==='function' &&\n      S.getSeed?.(17)?.specialExperience==='secret-day17-v78';\n    const publishedDay17=day===17 &&\n      S.getSeed?.(17)?.publicationStatus==='PUBLICADO' &&\n      S.getSeed?.(17)?.specialExperience==='secret-day17-v78' &&\n      typeof window.MisteraDay17?.mount==='function';\n";
  const branch="    if(day===17 && d.specialExperience==='secret-day17-v78' && window.MisteraDay17 &&\n        (current.preview || privateDay17Test)){\n      host.append(wrap);\n      window.MisteraDay17.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n";
  if(!router.includes(routeGate)||!router.includes(branch)||!router.includes(' && !privateDay16Test && !privateDay17Test){'))
    fail('V78: no se pudo sanear el router del Dia17');
  router=router.replace(routeGate,'')
    .replace('    const d=privateDay17Test ? S.getSeed(17) : (privateDay16Test || publishedDay16) ? S.getSeed(16) : S.get(day);if(!d)return;',
             '    const d=(privateDay16Test || publishedDay16) ? S.getSeed(16) : S.get(day);if(!d)return;')
    .replace(' && !privateDay16Test && !privateDay17Test){',' && !privateDay16Test){')
    .replace(branch,'').replace('window.MisteraDay17?.stop?.();','');
  if(router.includes('MisteraDay17')||router.includes('secret-day17-v78')||router.includes('privateDay17Test'))
    fail('V78: Day17 se filtró en el router público');
  write(routerPath,router);
  const storePath=path.join(target,'surprises-store.js');
  let store=read(storePath);
  const begin=store.indexOf('  // V78: replace only a stale Day17 editorial record');
  const end=store.indexOf('  let progress=getJSON(PROGRESS_KEY)||{};',begin);
  if(begin<0||end<0)fail('V78: falta migración editorial Day17 para excluirla');
  store=store.slice(0,begin)+store.slice(end);
  if(store.includes('secret-day17-v78')||store.includes('day17?.hints'))fail('V78: migración privada en paquete público');
  write(storePath,store);
}
// V81: Day18 is released only after the explicit PUBLICADO flag; if an editor
// turns it back into a draft, fail closed by stripping its executable routing.
if(!privateTest && !approved.has(18)){
  const scriptPath=path.join(target,'mistera-day18.js');
  if(!exists(scriptPath))fail('V81: source Day18 module absent');
  fs.rmSync(scriptPath,{force:true});
  const htmlTag='  <script src="mistera-day18.js?v=81" defer></script>\n';
  if(!html.includes(htmlTag))fail('V81: Day18 HTML import not found');
  html=html.replace(htmlTag,'').replaceAll('&amp;day18=81','');
  const appPath=path.join(target,'app.js');
  let app=read(appPath);
  const gateA=app.indexOf('  // V80: Day18 is accessible only');
  const gateB=app.indexOf('  if(record?.publicationStatus',gateA);
  if(gateA<0||gateB<gateA)fail('V81: house gate not found');
  app=app.slice(0,gateA)+app.slice(gateB);
  const guard=' && !privateDay18 && !publishedDay18 && !(privateDrafts && MISTERA_TEST_MODE)';
  if(!app.includes(guard))fail('V81: house guard changed');
  app=app.replace(guard,' && !(privateDrafts && MISTERA_TEST_MODE)');
  if(/MisteraDay18|privateDay18|publishedDay18|secret-day18-v80/.test(app))fail('V81: Day18 leaked from public app');
  write(appPath,app);
  const routerPath=path.join(target,'surprises-experience.js');
  let router=read(routerPath);
  const start=router.indexOf('    // V80: the Day18 approved copy');
  const finish=router.indexOf('    const d=(privateDay18Test || publishedDay18)',start);
  if(start<0||finish<start)fail('V81: router gate not found');
  router=router.slice(0,start)+router.slice(finish);
  const local='    const d=(privateDay18Test || publishedDay18) ? S.getSeed(18) : ';
  if(!router.includes(local))fail('V81: router seed path changed');
  router=router.replace(local,'    const d=');
  const rg=' && !privateDay18Test && !publishedDay18){';
  if(!router.includes(rg))fail('V81: router access check changed');
  router=router.replace(rg,'){');
  const routeA=router.indexOf("    if(day===18 && d.specialExperience==='secret-day18-v80'");
  const routeB=router.indexOf('    if(!d.blocks.length',routeA);
  if(routeA<0||routeB<routeA)fail('V81: router mount branch not found');
  router=router.slice(0,routeA)+router.slice(routeB);
  router=router.replace('window.MisteraDay18?.stop?.();','');
  if(/MisteraDay18|privateDay18Test|publishedDay18|secret-day18-v80/.test(router))fail('V81: Day18 leaked from public router');
  write(routerPath,router);
  const storePath=path.join(target,'surprises-store.js');
  let store=read(storePath);
  const ms=store.indexOf('  // V81: on the approved PRD');
  const me=store.indexOf('  let progress=getJSON(PROGRESS_KEY)||{};',ms);
  if(ms<0||me<ms)fail('V81: store migration not found');
  store=store.slice(0,ms)+store.slice(me);
  if(store.includes('secret-day18-v80'))fail('V81: Day18 leaked from public store');
  write(storePath,store);
}
// V82: unpublished Days19–23 must never appear in either public build.
// Restore the precise V81 production-facing code; fail closed on unexpected changes.
if(!privateTest && !promotedCards){
  const moduleName='mistera-simple-gifts-v82.js';
  if(!exists(path.join(target,moduleName)))fail('V82: missing source module');
  fs.rmSync(path.join(target,moduleName),{force:true});
  const tag='  <script src="mistera-simple-gifts-v82.js?v=82" defer></script>\n';
  if(!html.includes(tag)||!html.includes('&amp;days19to23=82'))fail('V82: expected HTML markers absent');
  html=html.replace(tag,'').replaceAll('&amp;days19to23=82','');
  const appPath=path.join(target,'app.js');
  let app=read(appPath);
  const houseGate="  // V82: only PIN-protected TEST drafts may open the five approved one-card drafts.\n  // Never use a stale local/editor record to authorize or show these gifts.\n  const privateDay19to23=privateDrafts && day>=19 && day<=23 &&\n    typeof window.MisteraSimpleGiftsV82?.mount==='function' &&\n    window.MisteraSurprises?.getSeed?.(day)?.publicationStatus==='BORRADOR' &&\n    window.MisteraSurprises?.getSeed?.(day)?.specialExperience==='simple-gift-days19-23-v82';\n";
  if(!app.includes(houseGate)||!app.includes(' && !privateDay19to23 && !(privateDrafts && MISTERA_TEST_MODE)'))
    fail('V82: house gate not safe to remove');
  app=app.replace(houseGate,'').replace(' && !privateDay19to23 && !(privateDrafts && MISTERA_TEST_MODE)',
                                    ' && !(privateDrafts && MISTERA_TEST_MODE)');
  if(/privateDay19to23|MisteraSimpleGiftsV82|simple-gift-days19-23-v82/.test(app))fail('V82: app leak');
  write(appPath,app);
  const routerPath=path.join(target,'surprises-experience.js');
  let router=read(routerPath);
  if(!router.includes("    // V82: five simple experiences are available only in the verified private TEST build.\n    const privateDay19to23=day>=19 && day<=23 &&\n      document.documentElement.classList.contains('mistera-test-drafts') &&\n      S.getSeed?.(day)?.publicationStatus==='BORRADOR' &&\n      S.getSeed?.(day)?.specialExperience==='simple-gift-days19-23-v82' &&\n      typeof window.MisteraSimpleGiftsV82?.mount==='function';\n")||!router.includes("    if(day>=19 && day<=23 && d.specialExperience==='simple-gift-days19-23-v82' &&\n        window.MisteraSimpleGiftsV82 && (current.preview || privateDay19to23)){\n      host.append(wrap);\n      window.MisteraSimpleGiftsV82.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n"))fail('V82: router changed');
  router=router.replace("    // V82: five simple experiences are available only in the verified private TEST build.\n    const privateDay19to23=day>=19 && day<=23 &&\n      document.documentElement.classList.contains('mistera-test-drafts') &&\n      S.getSeed?.(day)?.publicationStatus==='BORRADOR' &&\n      S.getSeed?.(day)?.specialExperience==='simple-gift-days19-23-v82' &&\n      typeof window.MisteraSimpleGiftsV82?.mount==='function';\n",'')
    .replace('    const d=privateDay19to23 ? S.getSeed(day) : (privateDay18Test || publishedDay18)',
             '    const d=(privateDay18Test || publishedDay18)')
    .replace(' && !privateDay19to23){','){')
    .replace("    if(day>=19 && day<=23 && d.specialExperience==='simple-gift-days19-23-v82' &&\n        window.MisteraSimpleGiftsV82 && (current.preview || privateDay19to23)){\n      host.append(wrap);\n      window.MisteraSimpleGiftsV82.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n",'')
    .replace('window.MisteraSimpleGiftsV82?.stop?.();','');
  if(/privateDay19to23|MisteraSimpleGiftsV82|simple-gift-days19-23-v82/.test(router))fail('V82: router leak');
  write(routerPath,router);
  const storePath=path.join(target,'surprises-store.js');
  let store=read(storePath);
  if(!store.includes("  // V82: update only five approved card drafts on PIN-protected TEST.\n  // This runs on a per-record diff and never resets progress, D1 or Day01–18.\n  if(document.documentElement.classList.contains('mistera-test-drafts')){\n    let updatedV82=false;\n    for(let i=18;i<=22;i++){\n      const reference=seed.days[i];\n      if(reference?.publicationStatus!=='BORRADOR' ||\n         reference?.specialExperience!=='simple-gift-days19-23-v82') continue;\n      if(content.days[i]?.specialExperience!==reference.specialExperience ||\n         content.days[i]?.publicationStatus!==reference.publicationStatus ||\n         JSON.stringify(content.days[i]?.simpleGift)!==JSON.stringify(reference.simpleGift)){\n        content.days[i]=clone(reference);\n        updatedV82=true;\n      }\n    }\n    if(updatedV82)putJSON(CONFIG_KEY,content);\n  }\n"))fail('V82: store changed');
  store=store.replace("  // V82: update only five approved card drafts on PIN-protected TEST.\n  // This runs on a per-record diff and never resets progress, D1 or Day01–18.\n  if(document.documentElement.classList.contains('mistera-test-drafts')){\n    let updatedV82=false;\n    for(let i=18;i<=22;i++){\n      const reference=seed.days[i];\n      if(reference?.publicationStatus!=='BORRADOR' ||\n         reference?.specialExperience!=='simple-gift-days19-23-v82') continue;\n      if(content.days[i]?.specialExperience!==reference.specialExperience ||\n         content.days[i]?.publicationStatus!==reference.publicationStatus ||\n         JSON.stringify(content.days[i]?.simpleGift)!==JSON.stringify(reference.simpleGift)){\n        content.days[i]=clone(reference);\n        updatedV82=true;\n      }\n    }\n    if(updatedV82)putJSON(CONFIG_KEY,content);\n  }\n",'');
  if(/simple-gift-days19-23-v82|updatedV82/.test(store))fail('V82: store leak');
  write(storePath,store);
}
// V84: Day24 remains private until a separate, explicit production approval.
// Shipping this draft in either PRD or non-PIN TEST is a privacy violation.
if(!privateTest && !approved.has(24)){
  for(const f of ['mistera-day24.js','mistera-day24.css']){
    if(!exists(path.join(target,f)))fail('V84: missing private module or stylesheet');
    fs.rmSync(path.join(target,f),{force:true});
  }
  const jsTag='  <script src="mistera-day24.js?v=85" defer></script>\n';
  const cssTag='  <link rel="stylesheet" href="mistera-day24.css?v=85" />\n';
  if(!html.includes(jsTag)||!html.includes(cssTag)||(html.match(/&amp;day24=85/g)||[]).length!==4)
    fail('V84: source HTML markers changed, cannot sanitize Day24');
  html=html.replace(jsTag,'').replace(cssTag,'').replaceAll('&amp;day24=85','');
  const appPath=path.join(target,'app.js');
  let app=read(appPath);
  const houseRule=`  // V84: Day24 is ONLY a PIN-protected TEST draft, never a published day.
  // Route exclusively to the bundled seed, bypassing stale cloud/editor copies.
  const privateDay24=privateDrafts && day===24 &&
    window.MisteraSurprises?.getSeed?.(24)?.publicationStatus==='BORRADOR' &&
    window.MisteraSurprises?.getSeed?.(24)?.specialExperience==='night-before-christmas-day24-v84' &&
    typeof window.MisteraDay24?.mount==='function';
`;
  const publishedRule=`  const publishedDay24=day===24 &&
    window.MisteraSurprises?.getSeed?.(24)?.publicationStatus==='PUBLICADO' &&
    window.MisteraSurprises?.getSeed?.(24)?.specialExperience==='night-before-christmas-day24-v84' &&
    typeof window.MisteraDay24?.mount==='function';
`;
  if(!app.includes(houseRule)||!app.includes(publishedRule)||
     !app.includes(' && !publishedDay19to23 && !privateDay24 && !publishedDay24 && !(privateDrafts && MISTERA_TEST_MODE)'))
    fail('V85: cannot safely remove Day24 from public house gate');
  app=app.replace(houseRule,'').replace(publishedRule,'')
    .replace(' && !publishedDay19to23 && !privateDay24 && !publishedDay24 && !(privateDrafts && MISTERA_TEST_MODE)',
             ' && !publishedDay19to23 && !(privateDrafts && MISTERA_TEST_MODE)');
  if(/MisteraDay24|night-before-christmas-day24-v84|privateDay24|publishedDay24/.test(app))fail('V85: public app leaks Day24');
  write(appPath,app);
  const routePath=path.join(target,'surprises-experience.js');
  let router=read(routePath);
  const routeRule=`    // V84: Day24 only in PIN-protected TEST; immutable seed defeats stale drafts.
    const privateDay24Test=day===24 &&
      document.documentElement.classList.contains('mistera-test-drafts') &&
      S.getSeed?.(24)?.publicationStatus==='BORRADOR' &&
      S.getSeed?.(24)?.specialExperience==='night-before-christmas-day24-v84' &&
      typeof window.MisteraDay24?.mount==='function';
`;
  const mountRule=`    // V84: one isolated eight-state experience, no older-day modifications.
    if(day===24 && d.specialExperience==='night-before-christmas-day24-v84' &&
        window.MisteraDay24 && (current.preview || privateDay24Test || publishedDay24)){
      host.append(wrap);
      window.MisteraDay24.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});
      return;
    }
`;
  const publishedRoute=`    const publishedDay24=day===24 &&
      S.getSeed?.(24)?.publicationStatus==='PUBLICADO' &&
      S.getSeed?.(24)?.specialExperience==='night-before-christmas-day24-v84' &&
      typeof window.MisteraDay24?.mount==='function';
`;
  const dRule='    const d=(privateDay24Test || publishedDay24) ? S.getSeed(24) : ';
  const guardRule=' && !publishedDay19to23 && !privateDay24Test && !publishedDay24){';
  if(!router.includes(routeRule)||!router.includes(publishedRoute)||!router.includes(mountRule)||!router.includes(dRule)||!router.includes(guardRule)||
     !router.includes('window.MisteraDay24?.stop?.();'))
    fail('V84: cannot safely sanitize public router');
  router=router.replace(routeRule,'').replace(publishedRoute,'').replace(mountRule,'').replace(dRule,'    const d=')
    .replace(guardRule,' && !publishedDay19to23){')
    .replace('window.MisteraDay24?.stop?.();','');
  if(/MisteraDay24|night-before-christmas-day24-v84|privateDay24Test|publishedDay24/.test(router))
    fail('V84: public router leaks Day24');
  write(routePath,router);
  const storePath=path.join(target,'surprises-store.js');
  let store=read(storePath);
  const ms=store.indexOf('  // V85: migrate only Day24');
  const me=store.indexOf('  let progress=getJSON(PROGRESS_KEY)||{};',ms);
  if(ms<0||me<ms)fail('V84: cannot safely sanitize Day24 store');
  store=store.slice(0,ms)+store.slice(me);
  if(/night-before-christmas-day24-v84|day24/.test(store))fail('V84: public store leaks Day24');
  write(storePath,store);
}
// V86: unpublished Day25 can ONLY be served from a PIN-protected TEST draft.
// Remove all Day25 source, cache markers and editor gates from public/PRD.
if(!privateTest && !approved.has(25)){
  for(const f of ['mistera-day25.js','mistera-day25.css']){
    if(!exists(path.join(target,f)))fail('V86: missing private Day25 module or stylesheet');
    fs.rmSync(path.join(target,f),{force:true});
  }
  const cssTag='  <link rel="stylesheet" href="mistera-day25.css?v=88" />\n';
  const jsTag='  <script src="mistera-day25.js?v=91" defer></script>\n';
  if(!html.includes(cssTag)||!html.includes(jsTag)||(html.match(/&amp;day25=91/g)||[]).length!==4)
    fail('V86: missing private Day25 HTML markers');
  html=html.replace(cssTag,'').replace(jsTag,'').replaceAll('&amp;day25=91','');
  // A protected TEST-only date simulator must not change the already approved
  // PRD/public markup until Day25 is explicitly published.
  const earlyPreview='          <option value="2026-12-24T23:29:00-05:00">Simular 24 diciembre 23:29 (antes del desbloqueo)</option>\n'+
    '          <option value="2026-12-24T23:30:00-05:00">Simular 24 diciembre 23:30 (desbloqueo Día 25)</option>\n';
  if(!html.includes(earlyPreview))fail('V90: cannot redact private time simulator');
  html=html.replace(earlyPreview,'');
  const earlyHelp='El árbol se desbloquea desde el 24/12 a las 23:30 (hora de Perú)';
  if(!html.includes(earlyHelp))fail('V90: cannot redact private time hint');
  html=html.replace(earlyHelp,'El árbol solo desde el 25');
  const appPath=path.join(target,'app.js');
  let app=read(appPath);
  const start=app.indexOf('  // V86: only PIN-protected TEST may preview unpublished Day25;');
  const end=app.indexOf("  if(!MISTERA_TEST_MODE&&!privateDay25&&!publishedDay25&&!finalOpened&&finale?.publicationStatus!=='PUBLICADO'){",start);
  if(start<0||end<0)fail('V86: cannot remove Day25 preview gate in public app');
  app=app.slice(0,start)+app.slice(end).replace("  if(!MISTERA_TEST_MODE&&!privateDay25&&!publishedDay25&&!finalOpened&&finale?.publicationStatus!=='PUBLICADO'){",
                                               "  if(!MISTERA_TEST_MODE&&!finalOpened&&finale?.publicationStatus!=='PUBLICADO'){");
  if(/privateDay25|publishedDay25|true-finale-day25-v86|MisteraDay25/.test(app))fail('V86: Day25 leaked into public app');
  // V90: reverse *only* unpublished Day25 behavior in public builds. PRD
  // remains byte-for-byte V85/V89 until the owner's explicit publication.
  const oldClose = "function closeSurpriseDialog(){\n  const dialog=$('surprise-dialog');if(!dialog.open||dialog.dataset.closing==='yes')return;\n  dialog.dataset.closing='yes';\n  // Play in the same user gesture, before the fast close transition.\n  window.__misteraAudio?.playInteractionSound?.(dialogKind==='final'?'tree':'close');\n  const finish=()=>{if(dialog.open)dialog.close();dialog.dataset.closing='no';};\n  if(getMotionEnabled()&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&dialog.animate){\n    dialog.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(16px) scale(.97)'}],\n      {duration:145,easing:'cubic-bezier(.4,0,1,1)'}).finished.then(finish,finish);\n  }else finish();\n}\n";
  const newClose = "function closeSurpriseDialog(){\n  const dialog=$('surprise-dialog');if(!dialog.open||dialog.dataset.closing==='yes')return;\n  dialog.dataset.closing='yes';\n  // V90: only a completed Day25 *final-card* close may launch the celebration.\n  // Closing the welcome, video or search (including accidental Escape/backdrop)\n  // must never launch fireworks or mark the finale as celebrated.\n  const finaleCompleted=dialogKind==='final' && !!dialog.querySelector('.m25-root .m25-final') &&\n    !!window.MisteraSurprises?.getProgress?.(25)?.['d25-found'];\n  // Unlock audio inside the actual closing gesture; show fireworks AFTER close.\n  if(finaleCompleted){\n    window.__misteraAudio?.ensureEffectsActive?.();\n    window.__misteraFireworks?.unlockAudio();\n  }\n  window.__misteraAudio?.playInteractionSound?.(dialogKind==='final'?'tree':'close');\n  const finish=()=>{\n    if(dialog.open)dialog.close();\n    dialog.dataset.closing='no';\n    if(finaleCompleted)startFinalCelebration();\n  };\n  if(getMotionEnabled()&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&dialog.animate){\n    dialog.animate([{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(16px) scale(.97)'}],\n      {duration:145,easing:'cubic-bezier(.4,0,1,1)'}).finished.then(finish,finish);\n  }else finish();\n}\n";
  const oldCelebration = "// The finale belongs to the FIRST actual reveal of day 25, not to midnight.\n// Wait for the lit tree artwork to finish loading and its fade-in to complete.\nfunction startFinalCelebration() {\n  if(finalCelebrationQueued || safeGet(keys.celebration)==='yes')return;\n  finalCelebrationQueued=true;\n  const lit=$('tree-on');\n  const launch=()=>{\n    if(!finalCelebrationQueued)return;\n    finalCelebrationQueued=false;\n    if(!finalOpened || !getMotionEnabled())return;\n    const ok=window.__misteraFireworks?.play({duration:60000});\n    if(ok)store(keys.celebration,'yes');\n  };\n  const begin=()=>setTimeout(launch,1150); // match the shorter tree crossfade\n  if(lit.complete && lit.naturalWidth)begin();\n  else lit.addEventListener('load',begin,{once:true});\n}\n";
  const newCelebration = "// V90: the final celebration starts ONLY after the completed Day25 dialog\n// has closed, not when the tree is opened. One successful show per finale.\nfunction startFinalCelebration() {\n  if(finalCelebrationQueued || safeGet(keys.celebration)==='yes')return;\n  finalCelebrationQueued=true;\n  setTimeout(()=>{\n    if(!finalCelebrationQueued)return;\n    finalCelebrationQueued=false;\n    if(!finalOpened || !getMotionEnabled())return;\n    const ok=window.__misteraFireworks?.play({duration:60000});\n    if(ok)store(keys.celebration,'yes');\n  },180); // modal is gone before the first rocket\n}\n";
  const reverse = (from,to,label)=>{
    if(!app.includes(from) || app.split(from).length!==2)fail('V90: cannot safely redact '+label);
    app=app.replace(from,to);
  };
  reverse("  // V90: the 23:30 gate also applies to returns from earlier TEST sessions.\n  if(!treeIsAvailable()){openDockBecauseLocked();return;}",
          "  if(!treeIsAvailable()&&!finalOpened){openDockBecauseLocked();return;}",
          'private date gate');
  reverse(newClose,oldClose,'private close hook');
  reverse("  showSurpriseDialog();\n}\n// V90: the final celebration",
          "  showSurpriseDialog();\n  if(firstVisit){window.__misteraAudio?.ensureEffectsActive?.();window.__misteraFireworks?.unlockAudio();startFinalCelebration();}\n}\n// V90: the final celebration",
          'private open event');
  reverse(newCelebration,oldCelebration,'private fireworks timing');
  reverse("  celebration: 'mistera-escena-v90-finale-closed'+(MISTERA_TEST_MODE?'-test':''),",
          "  celebration: 'mistera-escena-v11-celebrated',",'private one-time receipt');
  reverse("  // V90: Day25 uses the shipped canonical unlock time even with stale local drafts.\n  const configured=day===25?window.MisteraSurprises?.getSeed?.(25)?.unlockAt:window.MisteraSurprises?.get(day)?.unlockAt;",
          "  const configured=window.MisteraSurprises?.get(day)?.unlockAt;",'private date');
  reverse("'Las 24 casas fueron descubiertas. El árbol se desbloqueará el 24 de diciembre a las 11:30 p. m. (hora de Perú).'",
          "'Las 24 casas fueron descubiertas. El árbol ya anuncia el regalo del 25 de diciembre, pero aún está bloqueado.'",'private countdown');
  reverse("window.__misteraDemoNow=value==='real'?null:Date.parse(value.includes('T')?value:value+'T00:15:00-05:00');",
          "window.__misteraDemoNow=value==='real'?null:Date.parse(value+'T00:15:00-05:00');",'private QA time simulation');
  if(/V90|mistera-escena-v90-finale-closed/.test(app))fail('V90: private Day25 hooks leaked into public app');
  write(appPath,app);
  const routePath=path.join(target,'surprises-experience.js');
  let router=read(routePath);
  const begin=router.indexOf('    // V86: Day25 is private TEST only');
  const after=router.indexOf('    const d=(privateDay25Test || publishedDay25) ? S.getSeed(25) : ',begin);
  if(begin<0||after<0)fail('V86: cannot strip private Day25 router gate');
  router=router.slice(0,begin)+router.slice(after)
    .replace('    const d=(privateDay25Test || publishedDay25) ? S.getSeed(25) : ','    const d=')
    .replace(' && !publishedDay24 && !privateDay25Test && !publishedDay25){',' && !publishedDay24){');
  const mount=`    if(day===25 && d.specialExperience==='true-finale-day25-v86' &&\n        window.MisteraDay25 && (current.preview || privateDay25Test || publishedDay25)){\n      host.append(wrap);\n      window.MisteraDay25.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n`;
  if(!router.includes(mount)||!router.includes('window.MisteraDay25?.stop?.();'))
    fail('V86: private mount or stop changed');
  router=router.replace(mount,'').replace('window.MisteraDay25?.stop?.();','');
  if(/privateDay25|publishedDay25|true-finale-day25-v86|MisteraDay25/.test(router))fail('V86: Day25 leaked into public router');
  write(routePath,router);
}
if (privateTest) {
  // Unsanitized TEST allowed only after the PIN gate is explicitly verified.
  html = html.replace('<html lang="es">', '<html lang="es" class="mistera-test mistera-test-drafts">');
} else {
  html = html.replace('<html lang="es">', '<html lang="es" class="mistera-public">');
  html = html.replace(/^\s*<script\s+src="surprise-drafts\.js"\s+defer><\/script>\s*\n/gm, '\n');
  const css = path.join(target, 'mistera-v35.css');
  write(css, read(css) + '\n/* Recipient-only release. */\nhtml.mistera-public .dock-advanced-options, html.mistera-public #settings { display:none!important; }\n');
}
if (environment === 'prd') {
  const appPath = path.join(target, 'app.js');
  const originalApp = read(appPath);
  const modeNeedle = "const MISTERA_TEST_MODE = new URLSearchParams(location.search).get('mistera-pruebas')==='1';";
  if (!originalApp.includes(modeNeedle)) fail('PRD: falta guardia de MISTERA_TEST_MODE, abortado.');
  write(appPath, originalApp.replace(modeNeedle, 'const MISTERA_TEST_MODE = false;'));
  const simExpr = "new URLSearchParams(location.search).get('mistera-pruebas')==='1'";
  for (const moduleName of ['surprises-store.js', 'mistera-cloud-sync.js']) {
    const modulePath = path.join(target, moduleName);
    const src = read(modulePath);
    if (!src.includes(simExpr)) fail(`PRD: falta guardia de pruebas en ${moduleName}`);
    write(modulePath, src.replaceAll(simExpr, 'false')); 
  }
  const pattern = /<details class="dock-advanced-options">\s*<summary>Opciones avanzadas<\/summary>[\s\S]*?<\/details>/;
  if (!pattern.test(html)) fail('PRD: no se encontro el bloque de Pruebas en Ajustes.');
  html = html.replace(pattern, '<span id="settings-button" hidden aria-hidden="true"></span>');
  html = html.replace('class="mistera-public"', 'class="mistera-public mistera-prd"');
}
if (environment === 'test') {
  html = html.replace('class="mistera-public"', 'class="mistera-test"');
  if (!html.includes('mistera-test')) html = html.replace('<html lang="es">', '<html lang="es" class="mistera-test">');
}
write(page, html);
if (!privateTest) {
  write(path.join(target, '_headers'), `/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Cache-Control: no-cache, must-revalidate\n\n/content/*\n  Cache-Control: no-store, max-age=0\n\n/assets/*\n  Cache-Control: public, max-age=3600\n`);
}
assertNoBackendFiles(target);
if (!privateTest) {
  if (exists(path.join(target, 'editor')) || exists(path.join(target, 'surprise-drafts.js'))) fail('EDITOR PRIVADO EN PUBLICACION');
  const safe = json(path.join(target, 'content', 'sorpresas-2026.json'));
  if (safe.days.length !== 25 || safe.days.some((d) => !approved.has(d.day) && ((d.blocks || []).length || d.specialExperience)))
    fail('Se detectaron datos de borradores en la version publica.');
  for (let i = 1; i <= 25; i++) if (!approved.has(i) && exists(path.join(target, 'assets', 'sorpresas', `dia-${String(i).padStart(2, '0')}`)))
    fail(`Se ha incluido un recurso privado del dia ${i}.`);
}
console.log(`OK ${environment.toUpperCase()}: ${fs.readdirSync(target, { recursive: true, withFileTypes: true }).filter(e=>e.isFile()).length} archivos; borradores privados=${privateTest}`);
console.log(`Ruta: ${target}`);

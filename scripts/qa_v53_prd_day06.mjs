#!/usr/bin/env node
/* V53: Day06 PRD promotion gate. Read-only checks; no external services or D1 writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = rel => path.join(ROOT, rel);
const read = rel => fs.readFileSync(file(rel), 'utf8');
const json = rel => JSON.parse(read(rel));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const hashJSON = value => hash(JSON.stringify(value));
const pub = [1,2,3,4,5,6,7,8,9,10,11,12];
const source = json('public/content/sorpresas-2026.json');
const seed = JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const history = json('scripts/published-history.json');
const cfg = json('wrangler.prd.jsonc');
const approved = obj => obj.days.filter(d => d.publicationStatus === 'PUBLICADO').map(d=>d.day);
const day = source.days[5];
let checks = 0;
const verify = (condition, message) => { assert(condition, message); checks++; };
const equal = (actual, expected, message) => { assert.deepEqual(actual,expected,message); checks++; };

verify(source.days.length === 25, 'The source calendar must have 25 days');
equal(seed.days, source.days, 'The JSON and JS calendar must match');
equal(approved(source), pub, 'Only Days 01-10 are approved');
verify((history.days||[]).every(n=>pub.includes(n)), 'Never remove any previously published Day');
verify([1,2,3,4,5].every(n=>(history.days||[]).includes(n)), 'Previously published Days 01-05 must remain recorded');
verify(hashJSON(source.days.filter(d=>d.day!==6 && d.day!==7 && d.day!==8 && d.day!==9)) === 'ea8c9d64a932326098959becac1b3f522a29dcca958d7410e6bc07693ee38ddc', 'Other 23 days must remain exactly unchanged; Day07 independently audited in V54');
verify(day.day === 6 && day.publicationStatus === 'PUBLICADO', 'Only Day 06 receives publication approval');
verify(day.date==='2026-12-06' && day.unlockAt==='2026-12-06T00:00:00-05:00', 'Preserve Peru unlock date');
verify(day.specialExperience==='three-hearts-day06-v52', 'Day06 implementation unchanged');
const priorDay=structuredClone(day);
priorDay.publicationStatus='BORRADOR';
priorDay.editorNotes='Dia 06 aprobado solo para TEST. No habilitar en PRD sin nueva autorizacion.';
verify(hashJSON(priorDay)==='7f3faa5c37b9d1989465eae33c8f97d36e149bf0275625dfe40b0212301e5981', 'No content changed beyond Day06 publication metadata');
verify(day.editorNotes==='Dia 06 aprobado expresamente para PRD el 06/12/2026. V52 validada en TEST.', 'V53 metadata records explicit approval');
for (const [filename, sha] of [
 ['public/mistera-day06.js','38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d'],
 ['public/mistera-day06.css','a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123'],
 ['public/assets/sorpresas/dia-06/corazon-navideno.webp','c97dfb41cd11f2c5f8e69abc3b97c65998e354cb24d0025d03074eb6d35cf058']
]) verify(hash(fs.readFileSync(file(filename)))===sha, 'Original V52 media/module changed: '+filename);
verify(cfg.name==='mistera-prd' && cfg.assets?.directory==='./.deploy/prd', 'PRD Worker target unchanged');
verify(cfg.vars?.MISTERA_AUTH_REQUIRED==='1' && cfg.assets?.run_worker_first===true && cfg.preview_urls===false,'PRD PIN and access gate must remain active');
verify(cfg.d1_databases?.length===1 && cfg.d1_databases[0].binding==='MISTERA_DB' && cfg.d1_databases[0].database_name==='mistera-prd' && cfg.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','No PRD D1 changes');
verify(['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(k=>cfg.secrets?.required?.includes(k)),'Protected PRD secrets still required');
for(const n of source.days.slice(12)) verify(n.publicationStatus==='BORRADOR', 'Day '+n.day+' must remain unpublished');
verify(read('scripts/ci_build_prd.sh').includes('node scripts/qa_v53_prd_day06.mjs'),'PRD build must require the V53 gate');

if (!process.argv.includes('--preflight')) {
 const prd = '.deploy/prd';
 const release = json(prd+'/content/sorpresas-2026.json');
 const prdSeed = JSON.parse(read(prd+'/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
 equal(approved(release), pub, 'Compiled PRD must have exactly approved Days 01-10');
 equal(prdSeed, release,'Compiled PRD must have matching JS/JSON days');
 verify(release.days.length===25,'The release must preserve all days');
 const r6=release.days[5];
 verify(r6.publicationStatus==='PUBLICADO' && r6.specialExperience==='three-hearts-day06-v52','Day06 exposed only as approved');
 equal(r6.day06, day.day06, 'The 3 messages and exact assets must remain unchanged');
 equal(r6.blocks, day.blocks, 'Day06 blocks must be kept exactly');
 verify(r6.title==='', 'The release must not expose the editorial Day06 title');
 for(const k of ['description','editorNotes','mediaPending','planningStatus','updatedBy']) verify(!Object.hasOwn(r6,k), 'Private metadata exposed: '+k);
 const html=read(prd+'/index.html');
 for(const suffix of ['mistera-day06.js?v=52','mistera-day06.css?v=52']) verify(html.includes(suffix),'PRD must load '+suffix);
 for(const name of ['mistera-day06.js','mistera-day06.css']) {
   verify(fs.existsSync(file(prd+'/'+name)), 'Missing PRD module '+name);
   verify(fs.readFileSync(file('public/'+name)).equals(fs.readFileSync(file(prd+'/'+name))), 'PRD changed module '+name);
 }
 const imageRel=day.day06.heart;
 verify(fs.existsSync(file(prd+'/'+imageRel)), 'Original Day06 heart is absent from PRD');
 verify(fs.readFileSync(file('public/'+imageRel)).equals(fs.readFileSync(file(prd+'/'+imageRel))), 'Original Day06 heart was changed');
 for(let i=12;i<25;i++){
   const d=release.days[i];
   verify(d.publicationStatus==='BORRADOR' && !d.specialExperience && !(d.blocks||[]).length, 'Future day '+d.day+' was exposed');
   verify(!fs.existsSync(file(prd+'/assets/sorpresas/dia-'+String(d.day).padStart(2,'0'))),'Future day '+d.day+' media leaked');
 }
 for(const name of ['editor','surprise-drafts.js','db','functions']) verify(!fs.existsSync(file(prd+'/'+name)),'Private or server-only file exposed: '+name);
 verify(html.includes('class="mistera-public mistera-prd"') && !html.includes('mistera-test-drafts') && !html.includes('surprise-drafts.js'),'No TEST editor in PRD');
 verify(read(prd+'/app.js').includes('const MISTERA_TEST_MODE = false;'),'The app must not support PRD date simulation');
 const stored=structuredClone(source);stored.days[5].publicationStatus='BORRADOR';
 const oldProgress={'1':{'old-progress':true},'2':{'d02-hints':2},'4':{'d04-found':true},'5':{'d05-revealed':true}};
 const store=new Map([['mistera-surprises-v23-config',JSON.stringify(stored)],['mistera-surprises-v23-progress',JSON.stringify(oldProgress)],['mistera-special-days-v33-migrated','{"version":33}']]);
 const win={MISTERA_SURPRISES_SEED:release,dispatchEvent:()=>{}};
 const ctx={window:win,document:{documentElement:{classList:{contains:()=>false}}},location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},Event:class{},CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts?.detail}}};
 vm.runInNewContext(read('public/surprises-store.js'),ctx);
 verify(win.MisteraSurprises.get(6).publicationStatus==='BORRADOR','The stale browser fixture must be stale');
 verify(win.MisteraSurprises.applyPublished(release)===true,'PRD must refresh stale local calendar');
 verify(win.MisteraSurprises.get(6).publicationStatus==='PUBLICADO','Published Day06 must appear on existing device');
 for(const [n,progress] of Object.entries(oldProgress)) equal(win.MisteraSurprises.getProgress(Number(n)),progress,'Earlier progress must remain intact: '+n);
}
console.log('PASS PRD V53: '+checks+' assertions, '+(process.argv.includes('--preflight')?'source preflight':'compiled PRD release')+', no D1 or external writes.');

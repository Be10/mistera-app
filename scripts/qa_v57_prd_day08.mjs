#!/usr/bin/env node
/* V57: Day08 PRD approval gate. Read-only; no Cloudflare, GitHub or D1 writes. */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=n=>path.join(ROOT,n);
const read=n=>fs.readFileSync(p(n),'utf8');
const json=n=>JSON.parse(read(n));
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const hashJSON=v=>sha(JSON.stringify(v));
const published=v=>v.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day);
let checks=0;
const check=(value,message)=>{assert(value,message);checks++;};
const same=(actual,expected,message)=>{assert.deepEqual(actual,expected,message);checks++;};
const approved=[1,2,3,4,5,6,7,8,9,10,11,12];
const before=[1,2,3,4,5,6,7];
const source=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const history=json('scripts/published-history.json');
const cfg=json('wrangler.prd.jsonc');
check(source.days.length===25 && source.days.every((d,i)=>d.day===i+1),'All 25 calendar days retained in order');
same(seed.days,source.days,'JS seed matches canonical editorial calendar');
same(published(source),approved,'Exactly Days 01-10 approved');
check(before.every(d=>history.days.includes(d)),'Existing deployed Days 01-07 retained in history');
check(history.days.every(d=>approved.includes(d)),'No unapproved or removed day in history');
check(hashJSON(source.days.filter(d=>d.day!==8 && d.day!==9))==='6ad1f9431531672de9cf9fd5ae510e4f835b161dd6bf864c33f5e3e043f3cea4','Other 24 calendar days byte-for-byte logically unchanged from V56');
const day=source.days[7];
check(day.day===8 && day.publicationStatus==='PUBLICADO' && day.planningStatus==='DEFINIDO','Only Day08 receives new publication approval');
check(day.date==='2026-12-08' && day.unlockAt==='2026-12-08T00:00:00-05:00','Original December 8 unlock time unchanged');
check(day.specialExperience==='secret-day08-v56' && day.audioBehavior==='inherit' && day.mediaPending.length===0,'No new audio, spoilers or media');
const previous=structuredClone(day);
previous.publicationStatus='BORRADOR';
previous.editorNotes='D\u00eda 08 preparado exclusivamente para TEST. PRD no autorizada.';
check(hashJSON(previous)==='4b7663e3296686575408ae05f80c81398ad0634241fbe5b685d69abe2e6b0b5d','Day08 changed ONLY publication status and internal editorial note');
for (const future of source.days.slice(12)) check(future.publicationStatus==='BORRADOR','Future day remains private: '+future.day);
const signatures={
 'public/app.js':'7c83887fc0e1d0cf48446c8f816b324b6b0ca448caf44bee48fa2e7646a46fa2',
 'public/index.html':'45549b8de623bbef3fa3ca37217299e3dd81b60b08678f720faadee0126cf466',
 'public/surprises-experience.js':'587e66b2f06ad7d56df218dd202c2132e3e17892d84b4c0516a011fbe61476ca',
 'public/surprises-store.js':'160d1fb6c7c59bf1f2eea29fec77a09f1befbf23f74dbd0e815da76aeac7302f',
 'public/mistera-day08.js':'1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066',
 'public/mistera-day08.css':'7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31',
 'public/mistera-day07.js':'ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9',
 'public/mistera-day07.css':'e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e',
 'scripts/build_worker_release.mjs':'f46e60a8735030e13e6a32196effdb310aea6e26e831777b2d5aaa7416d96915',
 'scripts/ci_build_test.sh':'df867068b3b15632c2f703cfc6f3fef09662e08abc41ff39b6a58cbfc85eca16',
 'scripts/record_publication.mjs':'a68659edcb3a77c7052a85a86646d325c6ace443c4a0b3e6b6ea2c396fbc9e4d',
 'wrangler.prd.jsonc':'35b9bfc10b7728cc9737ad3d82b3e40416b41f2c2c3e3fcab34c4f5cc08a5d62',
};
for (const [file,digest] of Object.entries(signatures))
  check(sha(fs.readFileSync(p(file)))===digest,'Protected source file changed outside scope: '+file);
check(cfg.name==='mistera-prd' && cfg.assets?.directory==='./.deploy/prd','Worker destination remains PRD only');
check(cfg.vars?.MISTERA_AUTH_REQUIRED==='1' && cfg.assets?.run_worker_first===true && cfg.preview_urls===false,'PIN protection and private previews retained');
check(cfg.d1_databases?.length===1 && cfg.d1_databases[0].binding==='MISTERA_DB' && cfg.d1_databases[0].database_name==='mistera-prd' && cfg.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','Original PRD D1 untouched');
check(['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(x=>cfg.secrets?.required?.includes(x)),'All original secrets required');
check(read('scripts/ci_build_prd.sh').includes('node scripts/qa_v56_day08.mjs --release') && read('scripts/ci_build_prd.sh').includes('node scripts/qa_v57_prd_day08.mjs'),'PRD build enforces V56 behavior and V57 promotion tests');
if(!process.argv.includes('--preflight')) {
 const rel=json('.deploy/prd/content/sorpresas-2026.json');
 const relSeed=JSON.parse(read('.deploy/prd/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
 same(published(rel),approved,'PRD contains only Days 01-10');
 same(relSeed,rel,'PRD JSON and JS match');
 same(rel.days[7].day08,day.day08,'All four welcome paragraphs, hints, buttons and final letter preserved');
 check(rel.days[7].specialExperience==='secret-day08-v56' && rel.days[7].publicationStatus==='PUBLICADO','Day08 special renderer included');
 check(rel.days[7].title==='' && !Object.hasOwn(rel.days[7],'description') && !Object.hasOwn(rel.days[7],'editorNotes'),'No editorial details or spoilers leaked in published Day08');
 const html=read('.deploy/prd/index.html');
 for(const name of ['mistera-day08.js','mistera-day08.css']) {
  check(fs.existsSync(p('.deploy/prd/'+name)),'Day08 module present: '+name);
  check(fs.readFileSync(p('.deploy/prd/'+name)).equals(fs.readFileSync(p('public/'+name))),'Day08 module unchanged: '+name);
  check(html.includes(name+'?v=56'),'Day08 module referenced: '+name);
 }
 check(!fs.existsSync(p('.deploy/prd/assets/sorpresas/dia-08')),'No gift photo or spoiler asset');
 for(const future of rel.days.slice(12)) {
  check(future.publicationStatus==='BORRADOR' && future.specialExperience===null && future.blocks.length===0,'Future story hidden: '+future.day);
  check(!fs.existsSync(p('.deploy/prd/assets/sorpresas/dia-'+String(future.day).padStart(2,'0'))),'Future media hidden: '+future.day);
 }
 for(const file of ['editor','surprise-drafts.js','db','functions']) check(!fs.existsSync(p('.deploy/prd/'+file)),'Private resource excluded: '+file);
 check(html.includes('mistera-public mistera-prd') && !html.includes('surprise-drafts.js') && !html.includes('mistera-test-drafts'),'No TEST editor, hidden content or draft controls');
 check(read('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'Date simulation disabled in PRD');
 check(!html.includes('settings-button" aria-expanded='),'TEST settings buttons not exposed');
 // Existing device already contains an unpublished Day08 and valuable progress.
 const stale=structuredClone(source);stale.days[7].publicationStatus='BORRADOR';
 const priorProgress={'1':{'opened':true},'2':{'d02-hints':2},'4':{'d04-found':true},'6':{'d06-gift-opened':true},'7':{'d07-found':true},'8':{'d08-hint-1':true,'d08-search-started':true}};
 const kv=new Map([['mistera-surprises-v23-config',JSON.stringify(stale)],['mistera-surprises-v23-progress',JSON.stringify(priorProgress)],['mistera-special-days-v33-migrated','{"version":33}']]);
 const win={MISTERA_SURPRISES_SEED:rel,dispatchEvent:()=>{}};
 const ctx={window:win,document:{documentElement:{classList:{contains:()=>false}}},location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,
  localStorage:{getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,String(v)),removeItem:k=>kv.delete(k)},Event:class{},CustomEvent:class{constructor(t,opts){this.type=t;this.detail=opts?.detail}}};
 vm.runInNewContext(read('public/surprises-store.js'),ctx,{timeout:2000});
 check(win.MisteraSurprises.get(8).publicationStatus==='BORRADOR','Stale device has old unpublished Day08');
 check(win.MisteraSurprises.applyPublished(rel)===true,'Existing device loads new PRD calendar');
 check(win.MisteraSurprises.get(8).publicationStatus==='PUBLICADO','Device now presents approved Day08');
 for(const [key,progress] of Object.entries(priorProgress)) same(win.MisteraSurprises.getProgress(Number(key)),progress,'Progress preserved for Day '+key);
 }
console.log('PASS PRD V57: '+checks+' verifications, '+(process.argv.includes('--preflight')?'preflight':'compiled production package')+'; no D1 or external writes.');

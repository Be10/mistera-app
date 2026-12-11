#!/usr/bin/env node
/* V55: explicit Day07 PRD promotion. Read-only local QA. No network or D1 writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file = name => path.join(ROOT,name);
const read = name => fs.readFileSync(file(name),'utf8');
const json = name => JSON.parse(read(name));
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const hashJSON = value => sha(JSON.stringify(value));
const approved = value => value.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day);
const exp = [1,2,3,4,5,6,7,8,9,10,11,12];
const prev = [1,2,3,4,5,6];
const source=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const history=json('scripts/published-history.json');
const cfg=json('wrangler.prd.jsonc');
let checks=0;
const check=(v,msg)=>{assert(v,msg);checks++;};
const equal=(v,expected,msg)=>{assert.deepEqual(v,expected,msg);checks++;};
check(source.days.length===25,'Calendar has 25 original days');
equal(seed.days,source.days,'JS and JSON seeds exactly match');
equal(approved(source),exp,'Only 01-09 approved');
check(prev.every(d=>history.days.includes(d)),'Previously deployed Days 01-06 preserved in history');
check(history.days.every(d=>exp.includes(d)),'No prior published day removed');
check(hashJSON(source.days.filter(d=>d.day!==7 && d.day!==8 && d.day!==9))==='19fa02e09d49931b6fa90233ec7835555dec538e39b3ec01d34bb7304437d4a2','All other 24 days exactly unchanged from V54');
const d=source.days[6];
check(d.day===7 && d.publicationStatus==='PUBLICADO' && d.planningStatus==='DEFINIDO','Day07 approved');
check(d.date==='2026-12-07' && d.unlockAt==='2026-12-07T00:00:00-05:00','Unlock date in Peru unchanged');
check(d.specialExperience==='secret-day07-v54' && d.mediaPending.length===0 && d.audioBehavior==='inherit','Original Day07 experience unchanged');
const old=structuredClone(d);
old.publicationStatus='BORRADOR';
old.editorNotes='Día 07 implementado únicamente en TEST. No publicar en PRD hasta autorización expresa.';
check(hashJSON(old)==='99c38eccaf9807a8c079e5991b96537c9f9a5b482981caae80837cca15182e98','Day07 changes limited strictly to publication status and editor note');
check(!/monet|perfume|colonia|vela|fragancia|olor|aroma/i.test([d.title,d.description,JSON.stringify(d.blocks)].join(' ')),'No Day07 pre-discovery spoilers');
for(const n of source.days.slice(12)) check(n.publicationStatus==='BORRADOR','Future day remains private: '+n.day);
const signatures={"public/app.js": "7c83887fc0e1d0cf48446c8f816b324b6b0ca448caf44bee48fa2e7646a46fa2", "public/index.html": "45549b8de623bbef3fa3ca37217299e3dd81b60b08678f720faadee0126cf466", "public/mistera-day06.css": "a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123", "public/mistera-day06.js": "38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d", "public/mistera-day07.css": "e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e", "public/mistera-day07.js": "ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9", "public/surprises-experience.js": "587e66b2f06ad7d56df218dd202c2132e3e17892d84b4c0516a011fbe61476ca", "public/surprises-store.js": "160d1fb6c7c59bf1f2eea29fec77a09f1befbf23f74dbd0e815da76aeac7302f", "scripts/build_worker_release.mjs": "f46e60a8735030e13e6a32196effdb310aea6e26e831777b2d5aaa7416d96915"};
for(const [name,signature] of Object.entries(signatures))
  check(sha(fs.readFileSync(file(name)))===signature,'Unapproved code or media modification: '+name);
check(cfg.name==='mistera-prd' && cfg.assets?.directory==='./.deploy/prd','Correct PRD Worker');
check(cfg.vars?.MISTERA_AUTH_REQUIRED==='1' && cfg.assets?.run_worker_first===true && cfg.preview_urls===false,'PIN gate protected');
check(cfg.d1_databases?.length===1 && cfg.d1_databases[0].binding==='MISTERA_DB' && cfg.d1_databases[0].database_name==='mistera-prd' && cfg.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','D1 remains unchanged');
check(['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(k=>cfg.secrets?.required?.includes(k)),'Original secrets retained');
check(read('scripts/ci_build_prd.sh').includes('node scripts/qa_v55_prd_day07.mjs'),'CI requires V55 release gate');
if (!process.argv.includes('--preflight')) {
  const release=json('.deploy/prd/content/sorpresas-2026.json');
  const prdSeed=JSON.parse(read('.deploy/prd/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
  equal(approved(release),exp,'PRD contains exactly Days 01-10');
  equal(prdSeed,release,'PRD JS and JSON exact match');
  equal(release.days[6].day07,d.day07,'Day07 precise texts unchanged by builder');
  check(release.days[6].specialExperience==='secret-day07-v54','Day07 special renderer available');
  check(!Object.hasOwn(release.days[6],'editorNotes') && release.days[6].title==='' && !Object.hasOwn(release.days[6],'description'),'No private metadata in release');
  const html=read('.deploy/prd/index.html');
  for(const name of ['mistera-day07.js','mistera-day07.css']) {
    check(fs.existsSync(file('.deploy/prd/'+name)),'Day07 module available: '+name);
    check(fs.readFileSync(file('public/'+name)).equals(fs.readFileSync(file('.deploy/prd/'+name))),'Unmodified Day07 module: '+name);
    check(html.includes(name+'?v=54'),'Day07 referenced in PRD index: '+name);
  }
  check(!fs.existsSync(file('.deploy/prd/assets/sorpresas/dia-07')),'No spoiler media included');
  for(const future of release.days.slice(12)) {
    check(future.publicationStatus==='BORRADOR' && future.specialExperience===null && future.blocks.length===0,'Future content not exposed: '+future.day);
    check(!fs.existsSync(file('.deploy/prd/assets/sorpresas/dia-'+String(future.day).padStart(2,'0'))),'Future media not exposed: '+future.day);
  }
  for(const resource of ['editor','surprise-drafts.js','db','functions']) check(!fs.existsSync(file('.deploy/prd/'+resource)),'Private files missing: '+resource);
  check(!html.includes('surprise-drafts.js') && html.includes('mistera-public mistera-prd'),'No draft editor or test flag');
  check(read('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD date simulation disabled');
  const stale=structuredClone(source);stale.days[6].publicationStatus='BORRADOR';
  const progress={'2':{'d02-hints':2},'4':{'d04-found':true},'6':{'d06-gift-opened':true},'7':{'d07-search-started':true}};
  const kv=new Map([['mistera-surprises-v23-config',JSON.stringify(stale)],['mistera-surprises-v23-progress',JSON.stringify(progress)],['mistera-special-days-v33-migrated','{"version":33}']]);
  const win={MISTERA_SURPRISES_SEED:release,dispatchEvent:()=>{}};
  const ctx={window:win,document:{documentElement:{classList:{contains:()=>false}}},location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,localStorage:{getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,v),removeItem:k=>kv.delete(k)},Event:class{},CustomEvent:class{constructor(t,opts){this.type=t;this.detail=opts?.detail}}};
  vm.runInNewContext(read('public/surprises-store.js'),ctx);
  check(win.MisteraSurprises.get(7).publicationStatus==='BORRADOR','Stale browser fixture confirmed');
  check(win.MisteraSurprises.applyPublished(release)===true,'Publication upgrades stale local calendar');
  check(win.MisteraSurprises.get(7).publicationStatus==='PUBLICADO','Published Day07 accessible on existing device');
  for(const [day,p] of Object.entries(progress)) equal(win.MisteraSurprises.getProgress(Number(day)),p,'Progress preserved Day '+day);
}
console.log('PASS PRD V55: '+checks+' checks, '+(process.argv.includes('--preflight')?'source-only':'compiled PRD release')+', no network, D1 or external writes.');

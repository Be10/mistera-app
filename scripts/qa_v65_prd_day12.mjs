#!/usr/bin/env node
/* MISTERA V65: exact Day12 PRD promotion, immutable V64 assets, future-day isolation,
   PIN, D1, historical content, and returning-recipient progress. Read-only audit. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const bytes=f=>fs.readFileSync(path.join(ROOT,f));
const json=f=>JSON.parse(read(f));
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const rh=o=>digest(JSON.stringify(o));
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let count=0;
const ok=(c,m)=>{assert.ok(c,m);count++;};
const same=(a,b,m)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),m);count++;};
const fileExists=f=>fs.existsSync(path.join(ROOT,f));
const before=[1,2,3,4,5,6,7,8,9,10,11];
const approved=[...before,12];
const expectedNote='Dia 12 aprobado expresamente para PRD el 10/12/2026; experiencia V64 validada en TEST.';
const originalNote='Dia 12 preparado exclusivamente para TEST. PRD no autorizada.';
const originalHash='8d9550f5cbe8e9e6ff352d0c53329a83d0cf5a2a60a0504656be35c98872eb54';
const promotedHash='f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002';
const originalContentHash='2250ea7272a355fd061bf472e696e0b0ce0395a470c27fbc40e32812e98704a6';
const originalModules={
 'public/mistera-day12.js':'b12e83d5d612b1e2b0cad57b1877a3980ca3102fa1e199cc1fd96cb3f6c71676',
 'public/mistera-day12.css':'96627d5c63cfb30d53925ced6c05a99c357472f8bb6bb46a9616f68a86322198'
};
const source=json('public/content/sorpresas-2026.json');
const sourceSeed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const day=source.days[11];
const history=json('scripts/published-history.json');
const cfg=json('wrangler.prd.jsonc');
const preserved={"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","13":"3a513fe454bf021f70ce40f71c8530969af8cb80c70d9d161df8dd5fb7890cc1","14":"36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"};
const preflight=process.argv.includes('--preflight');
ok(source.days.length===25&&source.days.every((r,i)=>r.day===i+1),'Canonical calendar has exactly 25 ordered days');
same(sourceSeed,source,'Canonical JS and JSON sources exactly aligned');
same(source.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),approved,'Only Days 01-12 authorized in PRD source');
ok(source.days.slice(12).every(d=>d.publicationStatus==='BORRADOR'),'Days 13-25 remain private');
for(const [n,h] of Object.entries(preserved))ok(rh(source.days[Number(n)-1])===h,'Untouched editorial Day'+n+' matches V64 immutable baseline');
ok(day.day===12&&day.date==='2026-12-12'&&day.unlockAt==='2026-12-12T00:00:00-05:00','Day12 release is midnight Peru on December 12');
ok(day.title==='Un secretito para descubrir juntitos'&&day.specialExperience==='secret-day12-v64','Original approved V64 experience retained');
ok(day.publicationStatus==='PUBLICADO'&&day.planningStatus==='DEFINIDO'&&day.editorNotes===expectedNote,'Day12 authorized with approved metadata only');
ok(rh(day)===promotedHash,'Promoted Day12 entire record matches pinned approved version');
const restored=structuredClone(day);
restored.publicationStatus='BORRADOR';restored.editorNotes=originalNote;
ok(rh(restored)===originalHash,'Reverse-patching exactly two metadata fields reconstructs V64 unchanged');
ok(rh(day.day12)===originalContentHash,'Exact V64 introduction, search, 2 hints, finale, punctuation and labels unchanged');
ok(day.day12.intro.length===4&&day.day12.search.length===2&&day.day12.hints.length===2&&day.day12.final.length===4,'No new stages or hints');
ok(day.day12.hints.every(h=>h.includes('\n')),'Both approved poetic line breaks retained');
ok(day.blocks.length===1&&day.blocks[0].id==='d12-discovery'&&day.blocks[0].type==='physical','Only approved physical discovery block');
ok(day.minigameType==='none'&&day.audioBehavior==='inherit'&&day.mediaPending.length===0,'No added audio, minigame or media');
ok(!('item' in day.blocks[0])&&!('image' in day.blocks[0])&&!('audio' in day.blocks[0]),'No hidden gift revealed in physical block');
for(const [name,h] of Object.entries(originalModules))ok(digest(bytes(name))===h,'Original V64 Day12 module byte-identical: '+name);
ok(equal(history.days,before)||equal(history.days,approved),'Publication history is old until deploy, or includes Day12 afterward');
ok(cfg.name==='mistera-prd'&&cfg.preview_urls===false&&cfg.assets?.directory==='./.deploy/prd'&&cfg.assets?.run_worker_first===true&&cfg.vars?.MISTERA_AUTH_REQUIRED==='1','PRD Worker and private access requirements unchanged');
ok(cfg.d1_databases?.length===1&&cfg.d1_databases[0].binding==='MISTERA_DB'&&cfg.d1_databases[0].database_name==='mistera-prd'&&cfg.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','Exclusive PRD D1 identifier unchanged');
ok(['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(x=>cfg.secrets.required.includes(x)),'Required PRD secrets declared');
ok(read('scripts/build_worker_release.mjs').includes('!privateTest && !approved.has(12)'),'Future unpublishing still removes Day12 assets');
ok(read('scripts/ci_build_prd.sh').includes('node scripts/qa_v64_day12.mjs --release')&&read('scripts/ci_build_prd.sh').includes('node scripts/qa_v65_prd_day12.mjs'),'PRD CI executes Day12 original and promotion-specific QA');
if(!preflight){
 const prd=json('.deploy/prd/content/sorpresas-2026.json');
 const prdSeed=JSON.parse(read('.deploy/prd/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
 same(prd.days,prdSeed.days,'Compiled PRD JSON and JS catalogs match');
 same(prd.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),approved,'Compiled PRD publishes exactly Days 01-12');
 same(prd.days[11].day12,day.day12,'PRD contains exact approved V64 Day12 text, hints and labels');
 ok(prd.days[11].specialExperience==='secret-day12-v64'&&prd.days[11].publicationStatus==='PUBLICADO','PRD experience resolver receives published Day12');
 ok(prd.days[11].title===''&&!Object.hasOwn(prd.days[11],'description')&&!Object.hasOwn(prd.days[11],'editorNotes'),'PRD removes internal/editorial metadata');
 const html=read('.deploy/prd/index.html');
 for(const suffix of ['js','css']){
  const name='mistera-day12.'+suffix;
  ok(fileExists('.deploy/prd/'+name)&&bytes('.deploy/prd/'+name).equals(bytes('public/'+name)),'Day12 original '+suffix+' identical in PRD');
  ok(html.includes(name+'?v=64'),'PRD references original V64 '+suffix);
 }
 ok(html.includes('mistera-public mistera-prd')&&!html.includes('mistera-test-drafts'),'Public package has no TEST markers');
 ok(!html.includes('surprise-drafts.js')&&read('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'Private editor and date simulation absent');
 for(const name of ['editor','surprise-drafts.js','functions','db'])ok(!fileExists('.deploy/prd/'+name),'Private development/backend removed: '+name);
 for(const d of prd.days.slice(12)){
  ok(d.publicationStatus==='BORRADOR'&&d.specialExperience===null&&d.blocks.length===0&&!d.title,'Future Day'+d.day+' completely redacted');
  ok(!fileExists('.deploy/prd/assets/sorpresas/dia-'+String(d.day).padStart(2,'0')),'No future media for Day'+d.day);
 }
 // This is a local in-memory compatibility test: no remote recipient data is touched.
 const previous=structuredClone(source);previous.days[11]=restored;
 const receipt={1:{'d01-scratch':true},4:{'d04-found':true},8:{'d08-hint-1':true},10:{'d10-found':{found:true,at:10}},11:{'d11-found':{found:true,at:11}},12:{'d12-welcome-seen':true,'d12-search-started':true,'d12-hint-1':true,'d12-hint-2':true,'d12-found':{found:true,at:12},'d12-final-unlocked':true}};
 const saved=new Map([['mistera-surprises-v23-config',JSON.stringify(previous)],['mistera-surprises-v23-progress',JSON.stringify(receipt)],['mistera-special-days-v33-migrated','{"version":33}']]);
 const browserWindow={MISTERA_SURPRISES_SEED:prd,dispatchEvent:()=>{}};
 const browser={window:browserWindow,location:{search:''},document:{documentElement:{classList:{contains:()=>false}}},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},JSON,Date,console,URLSearchParams,structuredClone,CustomEvent:class{},Event:class{}};
 vm.runInNewContext(read('public/surprises-store.js'),browser,{timeout:2500});
 ok(browserWindow.MisteraSurprises.applyPublished(prd)===true,'Returning recipient accepts newly published Day12 without reset');
 ok(browserWindow.MisteraSurprises.get(12).publicationStatus==='PUBLICADO','Returning recipient sees published Day12');
 same(browserWindow.MisteraSurprises.getAllProgress(),receipt,'All saved gifts and all Day12 hint/receipt states preserved');
 for(let i=1;i<=11;i++)same(browserWindow.MisteraSurprises.get(i),prd.days[i-1],'Returning recipient retains exact published Day'+i);
}
console.log(`PASS PRD V65: ${count} checks (${preflight?'preflight':'compiled production'}), no network, D1 or external writes.`);

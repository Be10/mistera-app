#!/usr/bin/env node
/* MISTERA V63: Day11 publication approval, immutable V62 assets, PIN/D1, privacy, progress.
   Read-only local QA. No Cloudflare API, network or D1 writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const full=name=>path.join(ROOT,name);
const read=name=>fs.readFileSync(full(name),'utf8');
const json=name=>JSON.parse(read(name));
const sha=content=>crypto.createHash('sha256').update(content).digest('hex');
const hashRecord=record=>sha(JSON.stringify(record));
let checks=0;
const ok=(pass,message)=>{assert(pass,message);checks++};
const same=(actual,expected,message)=>{assert.deepEqual(JSON.parse(JSON.stringify(actual)),JSON.parse(JSON.stringify(expected)),message);checks++};
const approval=[1,2,3,4,5,6,7,8,9,10,11,12];
const historyBefore=approval.slice(0,-1);
const published=cat=>cat.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day);
const source=json('public/content/sorpresas-2026.json');
const sourceSeed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const history=json('scripts/published-history.json');
const config=json('wrangler.prd.jsonc');
const d=source.days[10];
const oldDay11Hash='68cb345fa830bd909bb46f1ecaec41b0edc64e3e4f01e72840994ac1a8d1eb50';
const newDay11Hash='88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03';
const oldNote='Día 11 preparado exclusivamente para TEST. PRD no autorizada.';
const newNote='Día 11 aprobado expresamente para PRD el 10/12/2026; experiencia V62 validada en TEST.';
const expected={
 intro:['Mi esposita bonita 💝🐣','Hoy tengo otro mini regalito para ti, porque me encanta consentirte siempre. 🤭💕','Hasta los detallitos más sencillos también pueden llevar muchísimo amor. 🥹💖','¿Quieres descubrir tu sorpresita? ❤️'],
 search:['En nuestro nidito hay un rinconcito especial, donde mi pollita a veces se pone a trabajar. 🐣💕','Acércate a tu mesita y mira con atención, allí te espera tu regalito preparado con mucho amor. 🤭💝'],
 final:['¡Otra sorpresita para mi pollita! 🥰💝','Lo escogí pensando mucho en ti. 💕','Me hace feliz poder compartir estos pequeños detalles contigo, porque tú te mereces muchas cositas bonitas, mi amorcita. 💝🥹','Te amo muchísimo. 💝🐣✨'],
 labels:{search:'Buscar mi sorpresita 🎁',found:'Ya lo encontré ❤️'}
};
// Immutable baseline from the original V62 audit: protected days 01-10 and 12-25.
const priorDays={"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"3a513fe454bf021f70ce40f71c8530969af8cb80c70d9d161df8dd5fb7890cc1","14":"36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"};
const assetSignatures={'public/mistera-day11.js':'', 'public/mistera-day11.css':''};
// The two V62 asset hashes are pinned explicitly so PRD promotion cannot silently alter their bytes.
assetSignatures['public/mistera-day11.js']='b48d17916d577dfaab382256fba64661f7584b786dd9cf85ee8856d6dae8b08f';
assetSignatures['public/mistera-day11.css']='94c81a788031556ba4f2a5625bbd76c45c2e0c630fbbac0261622c54b0297847';
const preflight=process.argv.includes('--preflight');
ok(source.days.length===25&&source.days.every((r,i)=>r.day===i+1),'Full original calendar remains in order');
same(source.days,sourceSeed.days,'Canonical JSON and JS seed remain identical');
same(published(source),approval,'Only Days 01-11 approved');
ok(source.days.slice(12).every(r=>r.publicationStatus==='BORRADOR'),'Days 12-25 remain private');
for(const [k,v] of Object.entries(priorDays))ok(hashRecord(source.days[Number(k)-1])===v,'Unchanged Day'+k+' original editorial record');
ok(d.date==='2026-12-11'&&d.unlockAt==='2026-12-11T00:00:00-05:00','Day11 Peru unlock schedule exact');
ok(d.publicationStatus==='PUBLICADO'&&d.specialExperience==='secret-day11-v62'&&d.planningStatus==='DEFINIDO','Day11 original experience approved for PRD');
ok(d.editorNotes===newNote&&hashRecord(d)===newDay11Hash,'Only approved metadata changed');
const reverted=structuredClone(d);reverted.publicationStatus='BORRADOR';reverted.editorNotes=oldNote;
ok(hashRecord(reverted)===oldDay11Hash,'Day11 V62 unchanged except exactly two approved metadata fields');
same(d.day11,expected,'Every approved romantic word, emoji, punctuation and button label identical');
ok(d.blocks.length===1&&d.blocks[0].id==='d11-discovery'&&d.minigameType==='none'&&d.audioBehavior==='inherit'&&d.mediaPending.length===0,'No additional games, media, audio or hint stages');
ok(!/cuchillo|retractil|retráctil|broma|regalo a comprar|perfume|fragancia|aretes|collar/i.test(JSON.stringify({title:d.title,description:d.description,blocks:d.blocks,day11:d.day11})),'Day11 has no leftover physical gift spoiler');
for(const [name,digest] of Object.entries(assetSignatures))ok(sha(fs.readFileSync(full(name)))===digest,'Exact previously approved V62 asset unchanged: '+name);
ok(JSON.stringify(history.days)===JSON.stringify(historyBefore)||JSON.stringify(history.days)===JSON.stringify(approval),'History remains 01-10 until successful remote deploy, or is 01-11 afterwards');
ok(config.name==='mistera-prd'&&config.preview_urls===false&&config.assets.directory==='./.deploy/prd'&&config.assets.run_worker_first===true&&config.vars?.MISTERA_AUTH_REQUIRED==='1','PRD Worker and private PIN settings preserved');
ok(config.d1_databases.length===1&&config.d1_databases[0].binding==='MISTERA_DB'&&config.d1_databases[0].database_name==='mistera-prd'&&config.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','Production D1 binding unchanged');
ok(['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(k=>config.secrets.required.includes(k)),'Required PRD secrets still configured');
ok(read('scripts/build_worker_release.mjs').includes('!privateTest && !approved.has(11)'),'Builder only includes Day11 when approved');
ok(read('scripts/ci_build_prd.sh').includes('node scripts/qa_v62_day11.mjs --release')&&read('scripts/ci_build_prd.sh').includes('node scripts/qa_v63_prd_day11.mjs'),'PRD CI runs independent V62 and V63 Day11 tests');
if(!preflight){
 const prd=json('.deploy/prd/content/sorpresas-2026.json');
 const prdSeed=JSON.parse(read('.deploy/prd/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
 same(published(prd),approval,'Compiled PRD publishes exactly Days 01-11');
 same(prd.days,prdSeed.days,'Compiled PRD JSON and JS calendars identical');
 same(prd.days[10].day11,expected,'Exact V62 Day11 texts included in production payload');
 ok(prd.days[10].specialExperience==='secret-day11-v62'&&prd.days[10].publicationStatus==='PUBLICADO','Day11 renders through its original experience ID');
 ok(prd.days[10].title===''&&!Object.hasOwn(prd.days[10],'description')&&!Object.hasOwn(prd.days[10],'editorNotes'),'Internal metadata removed from PRD payload');
 const html=read('.deploy/prd/index.html');
 for(const suffix of ['js','css']){
  const name='mistera-day11.'+suffix;
  ok(fs.existsSync(full('.deploy/prd/'+name))&&fs.readFileSync(full('public/'+name)).equals(fs.readFileSync(full('.deploy/prd/'+name))),'Original Day11 '+suffix+' byte-identical in PRD');
  ok(html.includes(name+'?v=62'),'PRD references original approved Day11 '+suffix);
 }
 for(const r of prd.days.slice(12)){
  ok(r.publicationStatus==='BORRADOR'&&r.specialExperience===null&&r.blocks.length===0,'Future Day'+r.day+' sanitized');
  ok(!fs.existsSync(full('.deploy/prd/assets/sorpresas/dia-'+String(r.day).padStart(2,'0'))),'Future Day'+r.day+' media not copied');
 }
 for(const secret of ['editor','surprise-drafts.js','db','functions'])ok(!fs.existsSync(full('.deploy/prd/'+secret)),'Private editor and backend excluded: '+secret);
 ok(!html.includes('surprise-drafts.js')&&!html.includes('mistera-test-drafts')&&html.includes('mistera-public mistera-prd'),'No TEST controls in PRD');
 ok(read('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'Date simulations disabled in PRD');
 // Simulation: returning recipient with saved progress receives new approved Day11,
 // and neither catalog upgrade nor renderer resets existing days or private progress.
 const stale=structuredClone(source);stale.days[10]=reverted;
 const receipts={1:{'d01-scratch':true},2:{'d02-hints':2},5:{'d05-revealed':true},7:{'d07-found':true},9:{'d09-found':true},10:{'d10-found':true},11:{'d11-search-started':true,'d11-found':{found:true,at:1790000000},'d11-final-unlocked':true}};
 const storage=new Map([['mistera-surprises-v23-config',JSON.stringify(stale)],['mistera-surprises-v23-progress',JSON.stringify(receipts)],['mistera-special-days-v33-migrated','{"version":33}']]);
 const win={MISTERA_SURPRISES_SEED:prd,dispatchEvent:()=>{}};
 const browser={window:win,document:{documentElement:{classList:{contains:()=>false}}},location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},Event:class{},CustomEvent:class{constructor(t,o){this.type=t;this.detail=o?.detail}}};
 vm.runInNewContext(read('public/surprises-store.js'),browser,{timeout:2000});
 ok(win.MisteraSurprises.applyPublished(prd)===true,'Existing recipient accepts newly approved PRD catalog');
 ok(win.MisteraSurprises.get(11).publicationStatus==='PUBLICADO','Existing recipient receives approved Day11');
 same(win.MisteraSurprises.getAllProgress(),receipts,'All prior and Day11 saved receipts survive promotion');
 for(let n=1;n<=10;n++)same(win.MisteraSurprises.get(n),prd.days[n-1],'Other published Day'+n+' preserved in recipient store exactly as published');
}
console.log(`PASS PRD V63: ${checks} verifications (${preflight?'preflight':'compiled PRD'}), no external writes.`);

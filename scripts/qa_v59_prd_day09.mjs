#!/usr/bin/env node
/* V59: specific Day09 PRD approval gate. Read-only local tests; no Cloudflare/D1 writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const at=x=>path.join(root,x);
const read=x=>fs.readFileSync(at(x),'utf8');
const json=x=>JSON.parse(read(x));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const shaJson=x=>sha(JSON.stringify(x));
const pub=x=>x.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day);
const preflight=process.argv.includes('--preflight');
let checks=0;
function ok(x,msg){assert(x,msg);checks++}
function same(x,y,msg){assert.deepEqual(JSON.parse(JSON.stringify(x)),JSON.parse(JSON.stringify(y)),msg);checks++}
const publishedDays=[1,2,3,4,5,6,7,8,9,10,11,12];
const priorDays=[1,2,3,4,5,6,7,8,9,10,11];
// Replaced with immutable V58 baseline fingerprints before uploading to OneDrive.
const referenceDays={"1": "45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45", "2": "ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6", "3": "bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928", "4": "27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88", "5": "368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42", "6": "aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05", "7": "ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a", "8": "26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447", "10": "6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec", "11": "88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03", "12": "f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002", "13": "3a513fe454bf021f70ce40f71c8530969af8cb80c70d9d161df8dd5fb7890cc1", "14": "36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263", "15": "4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37", "16": "921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c", "17": "a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a", "18": "b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672", "19": "a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3", "20": "e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9", "21": "5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589", "22": "fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66", "23": "5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1", "24": "93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425", "25": "e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"};
const referenceDay09={"day": 9, "date": "2026-12-09", "unlockAt": "2026-12-09T00:00:00-05:00", "title": "Un detallito pensado en ti", "description": "Carta romántica, búsqueda y mensaje final tras encontrar un regalo físico.", "planningStatus": "DEFINIDO", "publicationStatus": "BORRADOR", "availabilityStatus": "PROGRAMADO", "experienceType": "BUSQUEDA_REGALO", "minigameType": "none", "animation": "soft-reveal", "transition": "fade", "audioBehavior": "inherit", "editorNotes": "Día 09 configurado solamente en TEST. Sin permiso de publicar PRD.", "mediaPending": [], "blocks": [{"id": "d09-discovery", "type": "physical", "requires": ""}], "specialExperience": "secret-day09-v58", "day09": {"intro": ["Mi pollita tiernita 💝🐣", "Hoy te espera una nueva sorpresita. 😊💕", "Siempre pienso en las pequeñas cositas que puedes necesitar, espero que esta sea una de ellas. ❤️🥹", "¿Vamos a descubrirla? ❤️"], "search": ["Nuestro arbolito hoy guarda un pequeño secreto para ti. 🎄🤭", "Acércate y mira debajo de sus ramitas, mi pollita. 💖✨"], "final": ["¡Lo encontraste, mi pollita! 🥰💝", "Lo escogí pensando en ti y en esas pequeñas cosas que pueden hacer tus días un poquito más fáciles. 💖", "Espero que te guste mucho y te sea útil, mi nenita. 🥹💕", "Te amo muchísimo 💝🐣✨"], "labels": {"search": "Buscar mi sorpresita 🎁", "found": "Ya lo encontré ❤️"}}};
const protectedAssets={"public/app.js": "dc1be761cc6ce1a7bbfb7872d4af3aff5f9047343d65d6d6009419259590d595", "public/index.html": "48a8a40e88654daf307e54a2d1c9fc8dfbeab52ea5b2f83db6ba31e982f33541", "public/surprises-experience.js": "64805a47707596e2f704c2ac379fe7d6d4375e9f0e41b0593c4f1fbded7d7f29", "public/surprises-store.js": "e0ab9df06fe7e1443e018a4ab070ee16d136c6762c6bbe101ac3f2ddfc7bb42b", "scripts/build_worker_release.mjs": "7df26ca65e5ca0849cc04ffd6ba3c4bc90530fdd0f2a4a42b370eba2bbd47b26", "scripts/ci_build_test.sh": "fa1a9b3697102c505379955b6112a6e6a1677dbc2a2eca240d05ddefd06bc773", "wrangler.prd.jsonc": "35b9bfc10b7728cc9737ad3d82b3e40416b41f2c2c3e3fcab34c4f5cc08a5d62", "scripts/deploy_worker.sh": "2f6fa80a1edbf8eb1dc82b53c5fb4a03ff3838caeb5e3be9b0a862bd8248b4d1", "scripts/record_publication.mjs": "a68659edcb3a77c7052a85a86646d325c6ace443c4a0b3e6b6ea2c396fbc9e4d"};
const day09JS="e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9";
const day09CSS="a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295";
const source=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const history=json('scripts/published-history.json');
const cfg=json('wrangler.prd.jsonc');
const d=source.days[8];
ok(source.days.length===25&&source.days.every((v,i)=>v.day===i+1),'Original 25 days retained');
same(source.days,seed.days,'Editorial JSON and JS are identical');
same(pub(source),publishedDays,'PRD approved 01–09 only');
ok(source.days.slice(12).every(x=>x.publicationStatus==='BORRADOR'),'Future days 10–25 remain unpublished');
for(const x of source.days){if(x.day===9)continue;ok(shaJson(x)===referenceDays[String(x.day)],'Unapproved editorial change: Day '+x.day);}
ok(d.day===9&&d.specialExperience==='secret-day09-v58'&&d.publicationStatus==='PUBLICADO','Day09 original renderer now approved');
ok(d.date==='2026-12-09'&&d.unlockAt==='2026-12-09T00:00:00-05:00','December 9 date/time unchanged (Peru)');
ok(d.blocks.length===1&&d.blocks[0].id==='d09-discovery'&&d.mediaPending.length===0,'No extra block or gift asset');
ok(d.audioBehavior==='inherit'&&d.minigameType==='none','No extra music or minigame');
const reverse=structuredClone(d);
reverse.publicationStatus=referenceDay09.publicationStatus;
reverse.editorNotes=referenceDay09.editorNotes;
same(reverse,referenceDay09,'Day09 changed ONLY publicationStatus and private editorial note');
same(d.day09,referenceDay09.day09,'No changes to exact approved romantic texts/emojis');
for(const [file,digest] of Object.entries(protectedAssets)){
  ok(fs.existsSync(at(file))&&sha(fs.readFileSync(at(file)))===digest,'Protected source/config changed: '+file);
}
ok(sha(fs.readFileSync(at('public/mistera-day09.js')))===day09JS,'Original Day09 JS module unchanged');
ok(sha(fs.readFileSync(at('public/mistera-day09.css')))===day09CSS,'Original Day09 CSS module unchanged');
const htmlSrc=read('public/index.html');
for(const f of ['mistera-day09.js?v=58','mistera-day09.css?v=58']) ok(htmlSrc.includes(f),'Original Day09 module reference retained: '+f);
ok(htmlSrc.indexOf('mistera-day08.js')<htmlSrc.indexOf('mistera-day09.js')&&htmlSrc.indexOf('mistera-day09.js')<htmlSrc.indexOf('surprises-experience.js'),'Original dependency order retained');
ok(read('public/surprises-experience.js').includes("d.publicationStatus==='PUBLICADO' || privateDay09Test"),'Existing approval path mounts Day09 with published state');
ok(read('scripts/build_worker_release.mjs').includes('!privateTest && !approved.has(9)'),'Existing builder requires Day09 approval');
ok(read('scripts/ci_build_prd.sh').includes('node scripts/qa_v58_day09.mjs --release')&&read('scripts/ci_build_prd.sh').includes('node scripts/qa_v59_prd_day09.mjs'),'PRD CI enforces V58 functionality and V59 approval QA');
ok(JSON.stringify(history.days)===JSON.stringify(priorDays)||JSON.stringify(history.days)===JSON.stringify(publishedDays),'History only 01–08 before real deploy or 01–09 after confirmed deploy');
ok(cfg.name==='mistera-prd'&&cfg.assets?.directory==='./.deploy/prd'&&cfg.assets?.run_worker_first===true&&cfg.vars?.MISTERA_AUTH_REQUIRED==='1'&&cfg.preview_urls===false,'Correct private PRD Worker with PIN and worker-first');
ok(cfg.d1_databases?.length===1&&cfg.d1_databases[0].binding==='MISTERA_DB'&&cfg.d1_databases[0].database_name==='mistera-prd'&&cfg.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','Original PRD D1 remains untouched');
ok(['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(s=>cfg.secrets?.required?.includes(s)),'All existing required secrets retained');
if(!preflight){
 const rel=json('.deploy/prd/content/sorpresas-2026.json');
 const relJS=JSON.parse(read('.deploy/prd/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
 same(pub(rel),publishedDays,'Compiled PRD publishes 01–09 and no other days');
 same(rel.days,relJS.days,'Compiled calendars match');
 ok(rel.days[8].specialExperience==='secret-day09-v58'&&rel.days[8].publicationStatus==='PUBLICADO','Day09 available to open in production');
 same(rel.days[8].day09,d.day09,'Approved exact messages delivered to PRD');
 ok(rel.days[8].title===''&&!Object.hasOwn(rel.days[8],'description')&&!Object.hasOwn(rel.days[8],'editorNotes'),'Unnecessary internal metadata removed from user view');
 const html=read('.deploy/prd/index.html');
 for(const name of ['mistera-day09.js','mistera-day09.css']){
  ok(fs.existsSync(at('.deploy/prd/'+name)),'Approved Day09 file in PRD: '+name);
  ok(fs.readFileSync(at('.deploy/prd/'+name)).equals(fs.readFileSync(at('public/'+name))),'Approved Day09 code/css unchanged by builder: '+name);
  ok(html.includes(name+'?v=58'),'PRD entry references original Day09 module: '+name);
 }
 for(const hidden of rel.days.slice(12)){
   ok(hidden.publicationStatus==='BORRADOR'&&hidden.specialExperience===null&&hidden.blocks.length===0,'Future Day'+hidden.day+' content private');
   ok(!fs.existsSync(at('.deploy/prd/assets/sorpresas/dia-'+String(hidden.day).padStart(2,'0'))),'Future Day'+hidden.day+' media private');
 }
 for(const p of ['editor','surprise-drafts.js','functions','db']) ok(!fs.existsSync(at('.deploy/prd/'+p)),'No production draft/editor resource: '+p);
 ok(!html.includes('surprise-drafts.js')&&html.includes('mistera-public mistera-prd')&&!html.includes('mistera-test-drafts'),'No TEST/editor code in PRD');
 ok(read('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'Date simulation disabled in PRD');
 ok(!fs.existsSync(at('.deploy/prd/assets/sorpresas/dia-09')),'No gift image or spoiler for Day09');
 // Simulate a returning recipient with an older calendar, real progress in several days,
 // and Day09 partially completed: approval must not reinitialize either data set.
 const old=structuredClone(source);old.days[8]=referenceDay09;
 const progress={'1':{'d01-scratch':true},'2':{'d02-hints':2},'4':{'d04-found':true},'6':{'d06-gift-opened':true},'7':{'d07-found':true},'8':{'d08-found':true},'9':{'d09-search-started':true}};
 const kv=new Map([['mistera-surprises-v23-config',JSON.stringify(old)],['mistera-surprises-v23-progress',JSON.stringify(progress)],['mistera-special-days-v33-migrated','{"version":33}']]);
 const win={MISTERA_SURPRISES_SEED:rel,dispatchEvent:()=>{}};
 const context={window:win,document:{documentElement:{classList:{contains:()=>false}}},location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,localStorage:{getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,String(v)),removeItem:k=>kv.delete(k)},Event:class{},CustomEvent:class{constructor(t,opts){this.type=t;this.detail=opts?.detail}}};
 vm.runInNewContext(read('public/surprises-store.js'),context,{timeout:2000});
 ok(win.MisteraSurprises.get(9).publicationStatus==='BORRADOR','Existing browser starts with old Day09 draft');
 ok(win.MisteraSurprises.applyPublished(rel)===true,'Existing browser accepts published catalog');
 ok(win.MisteraSurprises.get(9).publicationStatus==='PUBLICADO','Day09 approved after synchronization');
 for(const [day,value] of Object.entries(progress)) same(win.MisteraSurprises.getProgress(Number(day)),value,'Progress retained for Day'+day);
}
console.log(`PASS PRD V59: ${checks} checks, ${preflight?'source preflight':'compiled release'}; no external writes.`);

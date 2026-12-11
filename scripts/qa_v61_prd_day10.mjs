#!/usr/bin/env node
/* V61 Day10 PRD release approval; read-only protection and progress regression. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pathOf=p=>path.join(ROOT,p);
const text=p=>fs.readFileSync(pathOf(p),'utf8');
const json=p=>JSON.parse(text(p));
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const hashObject=v=>sha(JSON.stringify(v));
const same=(a,b,msg)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),msg);checks++;};
const ok=(yes,msg)=>{assert(yes,msg);checks++;};
let checks=0;
const baseline={"previous":{"day":10,"date":"2026-12-10","unlockAt":"2026-12-10T00:00:00-05:00","title":"Un secretito navide\u00f1o","description":"B\u00fasqueda navide\u00f1a con tres pistas opcionales y una carta final tras encontrar el regalo.","planningStatus":"DEFINIDO","publicationStatus":"BORRADOR","availabilityStatus":"PROGRAMADO","experienceType":"BUSQUEDA_REGALO","minigameType":"hints","animation":"soft-reveal","transition":"fade","audioBehavior":"inherit","editorNotes":"D\u00eda 10 preparado exclusivamente para TEST. PRD no autorizada.","mediaPending":[],"blocks":[{"id":"d10-discovery","type":"physical","requires":""}],"specialExperience":"secret-day10-v60","day10":{"intro":["Mi pollita navide\u00f1ita \ud83d\udc9d\ud83d\udc23","Entre luces y magia navide\u00f1ita,\nte tengo preparada una sorpresita. \ud83c\udf84\u2764\ufe0f","\u00bfQuieres encontrarla? \ud83e\udd2d\ud83d\udc95"],"search":["En nuestra sala comienza esta misi\u00f3n,\nmira a tu alrededor y presta mucha atenci\u00f3n. \ud83d\udc9d\ud83e\uddd0"],"hints":["Debes concentrarte en buscar,\ndonde reci\u00e9n terminamos de decorar. \ud83e\udd2d\ud83d\udc95","En alguno de sus rincones,\nes donde tu regalito se esconde. \u2728\ud83d\udc9d","Si abres el primer cajoncito, te vas a desilusionar,\npero si intentas de nuevo, entonces lo vas a encontrar. \ud83e\udd2d\u2764\ufe0f"],"final":["\u00a1Lo encontraste, mi pollita preciosa! \ud83e\udd70\ud83d\udc9d","Hoy nos toca probar algo nuevo juntos, quiero hacer que cada d\u00eda de esta Navidad tenga un poquito de magia para ti. \ud83c\udf84\u2728","Te amo much\u00edsimo. \u2764\ufe0f\ud83d\udc23"],"labels":{"search":"Buscar mi sorpresita \ud83c\udf81\ud83d\udd0d","hint":"Ayuda \ud83d\udca1","found":"Ya lo encontr\u00e9 \ud83d\udc9d"}}},"otherHashes":{"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"3a513fe454bf021f70ce40f71c8530969af8cb80c70d9d161df8dd5fb7890cc1","14":"36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"},"moduleHashes":{"public/mistera-day08.css":"7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31","public/mistera-day06.js":"38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d","public/app.js":"dc1be761cc6ce1a7bbfb7872d4af3aff5f9047343d65d6d6009419259590d595","public/mistera-day06.css":"a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123","public/mistera-day09.js":"e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9","public/mistera-day03.js":"5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999","public/mistera-day08.js":"1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066","public/surprises-experience.js":"64805a47707596e2f704c2ac379fe7d6d4375e9f0e41b0593c4f1fbded7d7f29","public/mistera-day05.css":"89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81","public/mistera-day10.css":"09270f09bf5b32abc6d5228ee3a57db16df4ec322fb36bfb2db5b96525a4b41e","public/mistera-day10.js":"8bfe4912d788f4fef11817f5c340628b120dfbd9303d00aae62a48cc3f40de6b","public/mistera-day05.js":"d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41","public/mistera-day03.css":"9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb","public/mistera-day09.css":"a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295","public/surprises-store.js":"e0ab9df06fe7e1443e018a4ab070ee16d136c6762c6bbe101ac3f2ddfc7bb42b","public/mistera-day04.js":"39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab","public/mistera-day07.js":"ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9","public/mistera-day07.css":"e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e","public/mistera-day04.css":"129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086","wrangler.prd.jsonc":"35b9bfc10b7728cc9737ad3d82b3e40416b41f2c2c3e3fcab34c4f5cc08a5d62","wrangler.test.jsonc":"d2bed0bdc1dc11a117cb55383656c9199ad06431d3c741a5809a58f41bb5795c","scripts/deploy_worker.sh":"2f6fa80a1edbf8eb1dc82b53c5fb4a03ff3838caeb5e3be9b0a862bd8248b4d1","scripts/record_publication.mjs":"a68659edcb3a77c7052a85a86646d325c6ace443c4a0b3e6b6ea2c396fbc9e4d","worker/splash.js":"d7ae18797a579cc4217672b4f368ce8c4deccfe86f485ee96eee93538b0cd61f","worker/index.js":"acbcd35f84d92b433a73e2e9ad67a3cf43bfd624ae979113054b9c4dab0bc819","worker/private-access.js":"d39ee4d67b02982ab0e4c1fbd4ab3eb06d034ff7865bdfdd04743903d3e69c0a"},"day10Hash":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec"};
const expectedDays=Array.from({length:12},(_,i)=>i+1);
const previousDays=expectedDays.slice(0,-1);
const approved=x=>x.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day);
const source=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(text('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const history=json('scripts/published-history.json');
const config=json('wrangler.prd.jsonc');
const day=source.days[9];
const preflight=process.argv.includes('--preflight');
ok(source.days.length===25&&source.days.every((d,i)=>d.day===i+1),'Original 25-day calendar retained in sequence');
same(source.days,seed.days,'Canonical JSON and JS calendars synchronized');
same(approved(source),expectedDays,'Only Days 01-10 authorized in PRD');
ok(source.days.slice(12).every(d=>d.publicationStatus==='BORRADOR'),'Days 11-25 unpublished');
for (const d of source.days) if(d.day!==10) ok(hashObject(d)===baseline.otherHashes[String(d.day)],'Original Day '+d.day+' editorial record retained');
ok(day.day===10&&day.date==='2026-12-10'&&day.unlockAt==='2026-12-10T00:00:00-05:00','Peru date unlock exactly unchanged');
ok(day.publicationStatus==='PUBLICADO'&&day.planningStatus==='DEFINIDO'&&day.specialExperience==='secret-day10-v60','Only Day10 approval promoted');
ok(hashObject(day)===baseline.day10Hash,'Approved Day10 record matches V61 fingerprint');
const before=structuredClone(day);
before.publicationStatus=baseline.previous.publicationStatus;
before.editorNotes=baseline.previous.editorNotes;
same(before,baseline.previous,'Day10 V60 unchanged except status and internal editorial note');
same(day.day10,baseline.previous.day10,'Exact approved rhymes, punctuation, emoji and labels preserved');
ok(day.day10.hints.length===3&&day.day10.intro.length===3&&day.day10.search.length===1&&day.day10.final.length===3,'No extra messages, puzzles or hints');
for (const [file,digest] of Object.entries(baseline.moduleHashes)){
  ok(fs.existsSync(pathOf(file))&&sha(fs.readFileSync(pathOf(file)))===digest,'Original source/config protected: '+file);
}
ok(text('scripts/build_worker_release.mjs').includes('!privateTest && !approved.has(10)'),'Existing build includes Day10 only when approved');
ok(text('scripts/ci_build_prd.sh').includes('node scripts/qa_v60_day10.mjs --release')&&text('scripts/ci_build_prd.sh').includes('node scripts/qa_v61_prd_day10.mjs'),'PRD CI validates V60 experience and V61 approval');
ok(JSON.stringify(history.days)===JSON.stringify(previousDays)||JSON.stringify(history.days)===JSON.stringify(expectedDays),'Publication history only prior 01-09 or confirmed 01-10');
ok(config.name==='mistera-prd'&&config.assets.directory==='./.deploy/prd'&&config.assets.run_worker_first===true&&config.preview_urls===false&&config.vars?.MISTERA_AUTH_REQUIRED==='1','PRD Worker-first PIN gate preserved');
ok(config.d1_databases.length===1&&config.d1_databases[0].binding==='MISTERA_DB'&&config.d1_databases[0].database_name==='mistera-prd'&&config.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','Existing PRD D1 unchanged');
ok(['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(x=>config.secrets.required.includes(x)),'Existing three required PRD secrets unchanged');
if(!preflight){
 const prd=json('.deploy/prd/content/sorpresas-2026.json');
 const prdJS=JSON.parse(text('.deploy/prd/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
 same(approved(prd),expectedDays,'PRD artifact contains exactly Days 01-10');
 same(prd.days,prdJS.days,'PRD published calendars identical');
 ok(prd.days[9].publicationStatus==='PUBLICADO'&&prd.days[9].specialExperience==='secret-day10-v60','Approved Day10 renderer present in PRD');
 same(prd.days[9].day10,day.day10,'Day10 exact words and riddle lines delivered to PRD');
 ok(!Object.hasOwn(prd.days[9],'editorNotes')&&!Object.hasOwn(prd.days[9],'description')&&prd.days[9].title==='','Internal Day10 metadata removed from recipient payload');
 const html=text('.deploy/prd/index.html');
 for(const f of ['mistera-day10.js','mistera-day10.css']){
  ok(fs.existsSync(pathOf('.deploy/prd/'+f)),'Approved Day10 asset in release: '+f);
  ok(fs.readFileSync(pathOf('.deploy/prd/'+f)).equals(fs.readFileSync(pathOf('public/'+f))),'Day10 original asset preserved exactly: '+f);
  ok(html.includes(f+'?v=60'),'PRD index references original Day10 module: '+f);
 }
 for(const future of prd.days.slice(12)){
   ok(future.publicationStatus==='BORRADOR'&&future.specialExperience===null&&future.blocks.length===0,'Private future Day'+future.day+' is sanitized');
   ok(!fs.existsSync(pathOf('.deploy/prd/assets/sorpresas/dia-'+String(future.day).padStart(2,'0'))),'No leaked private future media '+future.day);
 }
 for(const excluded of ['editor','surprise-drafts.js','functions','db'])ok(!fs.existsSync(pathOf('.deploy/prd/'+excluded)),'No editor/API backend leaked: '+excluded);
 ok(!html.includes('surprise-drafts.js')&&html.includes('mistera-public mistera-prd')&&!html.includes('mistera-test-drafts'),'PRD does not include TEST drafts/editor controls');
 ok(text('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD date simulation disabled');
 // Reproduce upgrade from an earlier published calendar with real recipient state.
 const stale=structuredClone(source);stale.days[9]=baseline.previous;
 const savedProgress={1:{'d01-scratch':true},2:{'d02-hints':2},4:{'d04-found':true},5:{'d05-final':true},6:{'d06-final-unlocked':true},7:{'d07-found':true},8:{'d08-found':true},9:{'d09-found':true},10:{'d10-search-started':true,'d10-hint-1':true}};
 const cache=new Map([['mistera-surprises-v23-config',JSON.stringify(stale)],['mistera-surprises-v23-progress',JSON.stringify(savedProgress)],['mistera-special-days-v33-migrated','{"version":33}']]);
 const win={MISTERA_SURPRISES_SEED:prd,dispatchEvent:()=>{}};
 const ctx={window:win,document:{documentElement:{classList:{contains:()=>false}}},location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,String(v)),removeItem:k=>cache.delete(k)},Event:class{},CustomEvent:class{constructor(t,options){this.type=t;this.detail=options?.detail}}};
 vm.runInNewContext(text('public/surprises-store.js'),ctx,{timeout:2000});
 ok(win.MisteraSurprises.get(10).publicationStatus==='BORRADOR','Returning browser carries prior Day10 draft');
 ok(win.MisteraSurprises.applyPublished(prd)===true,'Returning browser receives published PRD catalog');
 ok(win.MisteraSurprises.get(10).publicationStatus==='PUBLICADO','New Day10 published catalog available after refresh');
 for (const [d,state] of Object.entries(savedProgress))same(win.MisteraSurprises.getProgress(Number(d)),state,'Previously saved progress remains for Day'+d);
}
console.log(`PASS PRD V61: ${checks} checks (${preflight?'preflight':'compiled PRD'}); no external writes.`);

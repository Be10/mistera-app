#!/usr/bin/env node
/* V78: actual Day17 TEST private house -> router -> isolated module -> persisted store.
   Explicitly reproduces the stale local/cloud catalog bug experienced on Day16.
   No network and no changes to PRD/D1/progress. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const rootDir=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(rootDir,p),'utf8');
const data=p=>JSON.parse(read(p));
const check=(p,msg)=>{assert.ok(p,msg);checks++;};
const equals=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++;};
let checks=0;
const catalog=data('public/content/sorpresas-2026.json');
const sourceSeed=JSON.parse(read('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
const d17=catalog.days[16];
const approved={
  intro:[
    'Mi pollita preciosa 💝🐣✨',
    'Nuestro arbolito navideño parece guardar más de un secretito. 🤭🎄',
    'Hoy he escondido un pequeño detallito para ti.',
    '¿Vamos a buscarlo, mi amor? 🥰💕',
  ],
  search:[
    'Entre lucecitas y verde ilusión,\nse esconde algo hecho con mucho amor. 🎄✨',
    'No busques abajo, tampoco al pasar,\nentre sus adornos lo podrás encontrar. 💝',
  ],
  hints:[
    '«Acércate a nuestro arbolito navideño, mi pollita. 🎄💕»',
    '«Mira con atención entre sus ramitas, hay una sorpresita enganchadita esperando por ti. 🤭💝»',
  ],
  final:[
    '¡Lo encontraste, mi pollita hermosa! 🥹💝',
    'Quise esconderte este pequeño detallito en un rinconcito mágico de nuestra Navidad, para regalarte otra sonrisita y recordarte lo muchísimo que me encanta consentirte. 🥰🎄💕',
    '¡Te amo con todo mi corazón, mi esposita preciosa! ❤️🐣',
  ],
  labels:{search:'Buscar mi sorpresita 🔎💝',hint:'Una pistita 💡',found:'¡Lo encontré! 💝'}
};
check(catalog.days.length===25,'25 exact calendar entries');
check(catalog.days.every((d,i)=>d.day===i+1),'days ordered 01-25');
check(catalog.days.slice(0,16).every(d=>d.publicationStatus==='PUBLICADO'),'01-16 remain published');
check(catalog.days.slice(16).every(d=>d.publicationStatus==='BORRADOR'),'17-25 remain drafts');
check(d17.unlockAt==='2026-12-17T00:00:00-05:00','Peru midnight unlock remains 17 December');
check(d17.specialExperience==='secret-day17-v78','Day17 exact experience ID');
check(d17.blocks.length===1&&d17.blocks[0].id==='d17-discovery','Day17 one independent block');
check(!('item' in d17.blocks[0])&&!('image' in d17.blocks[0]),'No gift identity or media');
equals(d17.day17,approved,'Every approved Day17 line, verse, quote and emoji is exact');
equals(catalog,sourceSeed,'Data seed and editable JSON are equivalent');
check(read('public/index.html').includes('mistera-day17.js?v=78'),'HTML explicitly imports Day17');
check(read('public/index.html').includes('mistera-day16.css?v=77'),'Day17 reuses existing approved Day16 CSS');
check((read('public/index.html').match(/day17=78/g)||[]).length===4,'Cache invalidation for all four shared JS modules');
check(!read('public/mistera-day17.js').includes('innerHTML')&&!read('public/mistera-day17.js').includes('<img'),'Day17 does not add unsafe HTML or gift images');
check(read('public/mistera-day17.js').includes('m16-root m17-root'),'Day17 shares existing card visual classes without edits');
const history=data('scripts/published-history.json').days;
equals(history,Array.from({length:16},(_,i)=>i+1),'Production history is unchanged 01-16');

function makeNode(tag){
 return {tagName:tag.toUpperCase(),className:'',id:'',children:[],textContent:'',hidden:false,disabled:false,
  type:'',style:{},dataset:{},isConnected:true,attrs:{},listeners:{},
  append(...items){this.children.push(...items);},replaceChildren(...items){this.children=[...items];},
  addEventListener(n,cb){this.listeners[n]=cb;},click(){if(!this.disabled)this.listeners.click?.();},
  setAttribute(n,v){this.attrs[n]=v;},querySelectorAll(){return [];}};
}
const collect=n=>[n,...(n.children||[]).flatMap(collect)];
const elements=(n,cls)=>collect(n).filter(x=>x.className?.split(' ').includes(cls));
const flatten=n=>[n.textContent||'',...(n.children||[]).map(flatten)].filter(Boolean).join(' ');
function extractOpen(src){
 const a=src.indexOf('function openHouse(day){'),b=src.indexOf('\nfunction openFinal(){',a);
 check(a>=0&&b>a,'Actual application openHouse is available');
 return src.slice(a,b);
}
function launch({progress={},stale=true,locked=false,privateTest=true,fromPackage=false,simulated=false,lateCloud=false}={}){
 const pref=fromPackage?'.deploy/test/':'public/';
 const source=read(pref+'app.js');
 const engine=read(pref+'surprises-experience.js');
 const module=read(pref+'mistera-day17.js');
 const seed=fromPackage?data('.deploy/test/content/sorpresas-2026.json').days[16]:d17;
 check(seed.specialExperience==='secret-day17-v78','Source or private package contains Day17 experience');
 check(seed.publicationStatus==='BORRADOR','Day17 stays a draft even in private TEST');
 let local=stale?{...seed,day17:null,specialExperience:null,blocks:[]}:seed;
 const persisted=JSON.stringify(Object.fromEntries(Object.entries(progress).filter(([key])=>key!=='17')));
 const store={
   get(day){return day===17?local:catalog.days[day-1]},
   getSeed(day){return structuredClone(day===17?seed:catalog.days[day-1])},
   getProgress(day){return progress[String(day)]||{}},
   complete(day,key,val){(progress[String(day)]??={})[key]=val},
   isCompleted(day,key){return Boolean(progress[String(day)]?.[key])},
 };
 const ids={};for(const id of ['surprise-draft-content','surprise-dialog','dialog-title','dialog-copy','dialog-kicker','toast'])ids[id]=makeNode('div');
 const document={documentElement:{classList:{contains:n=>privateTest&&n==='mistera-test-drafts'}},
   createElement:makeNode,getElementById:id=>ids[id]||makeNode('div')};
 const calls=[];const opened=new Set();
 const window={MisteraSurprises:store,__misteraAudio:{playInteractionSound:()=>{}},dispatchEvent:()=>{}};
 const ctx={window,document,console,Date,Number,Math,JSON,Object,Array,String,URL,URLSearchParams,
  root:document.documentElement,MISTERA_TEST_MODE:simulated,opened,
  houseIsUnlocked:()=>!locked,openDockBecauseLocked:()=>calls.push('locked'),
  notify:t=>calls.push('notice:'+t),persist:()=>calls.push('persist'),render:()=>{},
  closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>calls.push('dialog'),unlockedTree:()=>false,
  $:id=>ids[id]||makeNode('div'),selectedDay:null,dialogKind:'house'};
 vm.createContext(ctx);
 vm.runInContext(module,ctx,{timeout:1500});
 vm.runInContext(engine,ctx,{timeout:1500});
 vm.runInContext(extractOpen(source)+'\nthis.openHouseReal=openHouse;',ctx,{timeout:1500});
 if(lateCloud)local={...local,publicationStatus:'BORRADOR',specialExperience:'old-legacy-draft'};
 ctx.openHouseReal(17);
 check(JSON.stringify(Object.fromEntries(Object.entries(progress).filter(([key])=>key!=='17')))===persisted,'Other days progress never changes');
 return {ctx,ids,calls,progress,opened,seed,setLocal:x=>{local=x},
  content:()=>flatten(ids['surprise-draft-content']),root:()=>ids['surprise-draft-content'],
  reopen:()=>window.MisteraExperience.show(17)};
}
function clickClass(a,cls,label){const btn=elements(a.root(),cls)[0];check(!!btn,'Button found: '+label);btn.click();return btn;}
function checkIntro(a){
 check(a.calls.includes('dialog'),'House 17 opens its normal dialog');
 check(a.opened.has(17),'House 17 registers normal opening');
 check(a.content().includes(approved.intro[0]),'Approved welcome is visible');
 check(!a.content().includes('Esta casita todavía guarda su secreto'),'Day16 secret fallback never appears');
 equals(elements(a.root(),'m17-paragraph').map(flatten),approved.intro,'Exactly four introductory paragraphs');
 equals(elements(a.root(),'m17-paper').flatMap(n=>collect(n).filter(e=>e.tagName==='STRONG').map(flatten)),[approved.intro[0],approved.intro[3]],'Correct bold headings in welcome');
 equals(elements(a.root(),'m17-action').map(n=>n.textContent),[approved.labels.search],'Single approved search button');
}
function checkRiddle(a,n=0){
 equals(elements(a.root(),'m17-paragraph').map(flatten),approved.search,'Two approved riddle stanzas with preserved line breaks');
 check(a.content().includes('Entre lucecitas y verde ilusión'),'Riddle is readable');
 equals(elements(a.root(),'m17-hint').map(n=>n.textContent),approved.hints.slice(0,n),'Only requested hints are present in order');
 check(!!elements(a.root(),'m17-found')[0],'Found button remains available');
 check(elements(a.root(),'m17-help')[0]?.hidden===(n===2),'Help control disappears after 2 hints');
}
function checkFinal(a){
 equals(elements(a.root(),'m17-paragraph').map(flatten),approved.final,'Exact complete final letter');
 equals(collect(a.root()).filter(n=>n.tagName==='STRONG').map(flatten),[approved.final[0],approved.final[2]],'Correct final bold paragraphs');
 check(a.progress['17']['d17-found']?.found===true,'Found state saved');
 check(a.progress['17']['d17-final-unlocked']===true,'Final state saved');
 check(!a.content().includes('Esta casita todavía guarda su secreto'),'No generic fallback');
}
// A. Direct found without hints. Old Day17 cached data cannot block house or engine.
const a=launch({progress:{'16':{'d16-found':{found:true}},'14':{'d14-hint-1':true}},stale:true,lateCloud:true});
checkIntro(a);clickClass(a,'m17-action','Start Day17');checkRiddle(a,0);
clickClass(a,'m17-found','Found directly');checkFinal(a);
check(!a.progress['17']['d17-hint-1']&&!a.progress['17']['d17-hint-2'],'Hints truly optional');
// B. One hint, then found.
const b=launch({progress:{}});checkIntro(b);clickClass(b,'m17-action','Start with one hint');
clickClass(b,'m17-help','First hint');checkRiddle(b,1);clickClass(b,'m17-found','Found after one hint');checkFinal(b);
// C. Two hints only, no extras.
const c=launch({progress:{},stale:false});checkIntro(c);clickClass(c,'m17-action','Start with two hints');
const help=clickClass(c,'m17-help','First hint');checkRiddle(c,1);
help.click();checkRiddle(c,2);help.click();checkRiddle(c,2);
clickClass(c,'m17-found','Found after two hints');checkFinal(c);
// D. Reopen with each progress stage including stale cloud overwrites.
const states=[
 {name:'Welcome',progress:{}},
 {name:'Search no hints',progress:{'17':{'d17-search-started':true}}},
 {name:'Search 1 hint',progress:{'17':{'d17-search-started':true,'d17-hint-1':true}}},
 {name:'Search 2 hints',progress:{'17':{'d17-search-started':true,'d17-hint-1':true,'d17-hint-2':true}}},
 {name:'Final',progress:{'17':{'d17-search-started':true,'d17-found':{found:true},'d17-final-unlocked':true}}},
];
for(let i=0;i<states.length;i++){
 const sample=launch({progress:structuredClone(states[i].progress),stale:true,lateCloud:true});
 if(i===0)checkIntro(sample);else if(i===4)checkFinal(sample);else checkRiddle(sample,i-1);
 check(!sample.content().includes('Esta casita todavía guarda su secreto'),'Reopened '+states[i].name+' ignores stale Day17 draft');
}
const blocked=launch({locked:true});
check(blocked.calls.includes('locked')&&!blocked.calls.includes('dialog'),'Before 17 December the house stays locked');
const unprivileged=launch({privateTest:false,simulated:true});
check(!unprivileged.calls.includes('dialog')&&!unprivileged.content().includes(approved.intro[0]),'Unprivileged TEST cannot expose a private draft');
// Independently prove the actual *compiled* private TEST bundle works with a stale local record.
if(process.argv.includes('--verify-private-test-build')){
 const compiled=launch({fromPackage:true,stale:true,lateCloud:true});checkIntro(compiled);
 clickClass(compiled,'m17-action','Compiled TEST start');checkRiddle(compiled,0);
 clickClass(compiled,'m17-help','Compiled TEST first hint');checkRiddle(compiled,1);
 clickClass(compiled,'m17-help','Compiled TEST second hint');checkRiddle(compiled,2);
 clickClass(compiled,'m17-found','Compiled TEST found');checkFinal(compiled);
 const html=read('.deploy/test/index.html');
 check(html.includes('mistera-test-drafts')&&html.includes('mistera-day17.js?v=78'),'Protected TEST has Day17 script');
 check(fs.existsSync(path.join(rootDir,'.deploy/test/mistera-day17.js')),'Day17 JS actually included in private TEST');
}
if(process.argv.includes('--verify-public-test-build')||process.argv.includes('--verify-prd-build')){
 const stage=process.argv.includes('--verify-prd-build')?'prd':'test';const prefix='.deploy/'+stage+'/';
 const c=data(prefix+'content/sorpresas-2026.json');
 check(c.days[16].publicationStatus==='BORRADOR'&&c.days[16].blocks.length===0&&c.days[16].specialExperience===null,'Day17 public data completely redacted');
 check(!fs.existsSync(path.join(rootDir,prefix+'mistera-day17.js')),'No unpublished module in public build');
 for(const f of ['index.html','app.js','surprises-store.js','surprises-experience.js','data/sorpresas-2026.js']){
   check(!read(prefix+f).includes('secret-day17-v78'),'No Day17 marker leaked in public '+f);
   check(!read(prefix+f).includes('MisteraDay17'),'No Day17 hook leaked in public '+f);
   check(!read(prefix+f).includes(approved.intro[0]),'No Day17 content leaked in public '+f);
 }
 check(!read(prefix+'index.html').includes('day17=78'),'No stale Day17 cache keys in public');
 check(c.days.slice(16).every(d=>!d.specialExperience&&!(d.blocks||[]).length),'Future gifts entirely hidden');
 check(!fs.existsSync(path.join(rootDir,prefix+'assets/sorpresas/dia-17')),'No unpublished Day17 assets in public');
}
// Pin recipient package against the already-approved V77 release: no extra changes to PRD.
const V77_PRD_HASHES={"index.html":"820ab06e733d74d540a9f26637f2f811237594a7e3e70be02c9dd4763e555911","app.js":"e7753a44af3b3ab05fb4bc3362bcf30297c96780fabbe90174eb85a468e2983a","surprises-store.js":"0a3f55123f98a59a81c079face4d308ce6776b76627de87679dd4345dc8928cd","surprises-experience.js":"837eefd85a39837a9d8f3515153a5816f2afb2b16dfa389f4a429e09d30a4a71","data/sorpresas-2026.js":"74b5920a200c6e2fd5719d8123c27eba11d554327e8a716afb3e8b9407c7dd7b","content/sorpresas-2026.json":"e84527a0ea01bb2b3b32960f688c6cfb723f6ef337653e14897101c9ffacbcb6","mistera-day16.js":"7c3a5d691b4b66bf16342a2b797954fe3584fa7c595ab7bd6564e61e752b2877","mistera-day16.css":"df8d49c323b420cf150885f705d937f26eaa4fc27b8bfbde964dfe31e58fef2c","mistera-day15.js":"8cc522d6c8366985455902a12e3f69f4df8742e236565ef04e31f091ad499d5e","mistera-day15.css":"3510285d2e2b6dd3c7c424b4e049b77ef1a6f67fb53afcafe022a6a961a85bfa"};
const V77_PUBLIC_TEST_HASHES={"index.html":"9accc2e1fe7b7a3d493ac0b5ecf3f577b12aa45737a4bf32ac74379cd9bce6e5","app.js":"7dda02d6d5c587bf4bb221177af173e0de1f258a3367ee0c353840465f6c154b","surprises-store.js":"084eb33681ea0ac9970d3ca306b13753076d2ec6d382b8908f380aebb820fea4","surprises-experience.js":"837eefd85a39837a9d8f3515153a5816f2afb2b16dfa389f4a429e09d30a4a71","data/sorpresas-2026.js":"74b5920a200c6e2fd5719d8123c27eba11d554327e8a716afb3e8b9407c7dd7b","content/sorpresas-2026.json":"e84527a0ea01bb2b3b32960f688c6cfb723f6ef337653e14897101c9ffacbcb6","mistera-day16.js":"7c3a5d691b4b66bf16342a2b797954fe3584fa7c595ab7bd6564e61e752b2877","mistera-day16.css":"df8d49c323b420cf150885f705d937f26eaa4fc27b8bfbde964dfe31e58fef2c","mistera-day15.js":"8cc522d6c8366985455902a12e3f69f4df8742e236565ef04e31f091ad499d5e","mistera-day15.css":"3510285d2e2b6dd3c7c424b4e049b77ef1a6f67fb53afcafe022a6a961a85bfa"};

if(process.argv.includes('--verify-prd-build')||process.argv.includes('--verify-public-test-build')){
 const isPrd=process.argv.includes('--verify-prd-build');
 const dir=isPrd?'prd':'test';
 const expected=isPrd?V77_PRD_HASHES:V77_PUBLIC_TEST_HASHES;
 const sha=await import('node:crypto');
 for(const [name,hash] of Object.entries(expected)){
   const bytes=fs.readFileSync(path.join(rootDir,'.deploy',dir,name));
   check(sha.createHash('sha256').update(bytes).digest('hex')===hash,'V77 '+dir+' recipient unchanged: '+name);
 }
}
// Real localStorage implementation, not just a mocked Store, must migrate only Day17.
function testRealStore(privateTest=true){
 const old=structuredClone(catalog);old.days[16]={...old.days[16],specialExperience:null,day17:null,blocks:[]};
 const keepProgress={'14':{'d14-found':true},'16':{'d16-found':{found:true}},'17':{'d17-hint-1':true}};
 const bytes=new Map([
   ['mistera-surprises-v23-config',JSON.stringify(old)],
   ['mistera-surprises-v23-progress',JSON.stringify(keepProgress)],
 ]);
 const storage={getItem:k=>bytes.get(k)??null,setItem:(k,v)=>bytes.set(k,String(v)),removeItem:k=>bytes.delete(k)};
 const win={MISTERA_SURPRISES_SEED:catalog,dispatchEvent:()=>{}};
 const context={window:win,localStorage:storage,location:{search:''},console,Date,JSON,URLSearchParams,
   document:{documentElement:{classList:{contains:n=>privateTest&&n==='mistera-test-drafts'}}},
   CustomEvent:class CustomEvent{},Event:class Event{}};
 vm.runInNewContext(read('public/surprises-store.js'),context,{timeout:1600});
 const store=win.MisteraSurprises;
 check(!!store&&typeof store.getSeed==='function','Actual Store initializes');
 equals(store.getAllProgress(),keepProgress,'Actual Store retains all 14/16/17 progress');
 check(store.get(16).publicationStatus==='PUBLICADO','Actual Store does not alter approved Day16');
 if(privateTest){
   equals(store.get(17).day17,approved,'Protected TEST repairs exact Day17 editorial data');
   check(store.get(17).specialExperience==='secret-day17-v78','Actual protected TEST has correct experience');
   check(JSON.parse(bytes.get('mistera-surprises-v23-config')).days[16].specialExperience==='secret-day17-v78','Updated Day17 is persisted locally');
 }else{
   check(!store.get(17).day17,'Outside protected TEST does not install the private draft');
 }
 check(store.get(18).specialExperience===old.days[17].specialExperience,'Actual Store retains future Day18 record');
}
testRealStore(true);testRealStore(false);
console.log('PASS V78 Day17: '+checks+' checks; real house+router+module, 0-2 hints, 5 resumes, stale browser, TEST private, PRD isolated.');

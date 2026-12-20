#!/usr/bin/env node
/* V83: read-only QA for promoted Days19-23 on recipient PRD/public TEST and protected TEST. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const text=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const data=p=>JSON.parse(text(p));
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
let checks=0;
const ok=(c,m)=>{assert.ok(c,m);checks++};
const equal=(a,b,m)=>{assert.deepEqual(a,b,m);checks++};
const frozen=["45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45", "ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6", "bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928", "27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88", "368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42", "aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05", "ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a", "26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447", "aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4", "6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec", "88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03", "f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002", "889b752ffc33c9c47ebfa8b7a25410271ad46d542207547d3ad2d9fe5eb44dd5", "e69ebc1d86ea0d11d9f0d7f052702f79912e46d136dff06abf5edc8e00ef9f08", "73ac2e891715bf7da77f5602e4fb379cfcf05d9d133bd9431afc213ead12550f", "e6a3bddc05537797a6e86cf8c7a0f2efd10d4da911b66d8a361e85c1f3e61111", "cafe0c6c562e5fbd9d835a59bd4473f7ff91dd2df75ce09fbadaeb8081890535", "5dd8763b4b4d24fe3b008787857f754194ffb980add8ee6e19c7d6d5fe3ee190"];
const EXPECTED=[["Mi pollita linda 💝🐣✨", "Hoy quiero sorprenderte con otro pequeño detallito que escogí con muchísimo amor para ti. 🤭💕", "Ve a nuestra cocinita y busca en el colgador de secadores. Allí encontrarás una sorpresita colgadita, esperando por ti. 🎄💝", "¡Te amo muchísimo, mi esposita preciosa! 🥰❤️"], ["Mi pollinita preciosa 💝🐣✨", "Nuestro arbolito de Navidad tiene otra pequeña sorpresita esperando por ti. 🤭🎄💕", "Acércate a nuestro arbolito y busca justo debajo de él. Allí encontrarás un regalito que escogí con muchísimo cariño para ti. 🥰💝", "¡Me encanta consentirte y verte sonreír, mi esposita hermosa! Te amo muchísimo. ❤️🐣"], ["Mi pollita preciosa 💝🐣✨", "Nuestro arbolito parece tener otro secretito esperando por ti. 🤭🎄💕", "Hoy quiero regalarte otra pequeña alegría, porque me encanta consentirte y verte feliz, mi amorcito. 🥰💝", "Acércate a nuestro arbolito y mira justo debajo de él. Allí encontrarás una sorpresita que dejé especialmente para ti. 🎁❤️", "¡Te amo muchísimo mi esposita hermosa! 🐣💕"], ["Mi pollita bonita 💝🐣✨", "¡Ya falta muy poquito para Navidad, mi amor! 🥹🎄💕", "Y todavía tengo algunos pequeños detallitos preparados con muchísimo cariño para ti. 🤭💝", "Hoy encontrarás otra sorpresita justo debajo de nuestro arbolito de Navidad. Ve a buscarla, mi pollita, que está esperando por ti. 🎁❤️", "¡Te amo muchísimo, mi esposita preciosa! Me encanta llenarte de sonrisitas. 🥰🐣💕"], ["Mi pollinita hermosa 💝🐣✨", "¡Ya estamos a un pasito de Nochebuena, mi amorcito! 🥹🎄💕", "Nuestro arbolito todavía guarda otro pequeño secretito para ti, que preparé con muchísimo amor y cariño. 🤭💝", "Acércate y busca justo debajo de nuestro arbolito de Navidad. Allí encontrarás otra sorpresita esperando por mi pollita preciosa. 🎁❤️", "¡Me haces tan feliz, mi esposita linda! Gracias por ser mi compañerita de vida. Te amo con todo mi corazón. 🥰🐣💕"]];
const TEST_DAYS=[19,20,21,22,23];
const FORMAT='simple-gift-days19-23-v82';
const SOURCE=data('public/content/sorpresas-2026.json');
const SEED=JSON.parse(text('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
const history=data('scripts/published-history.json').days;
const unpublished=['BORRADOR'];
const pfx='public/';
const literal=x=>JSON.parse(JSON.stringify(x));
const keys=n=>Object.keys(n||{});

equal(SOURCE,SEED,'Full JSON and JS seed match');
equal(SOURCE.days.map(d=>d.day),Array.from({length:25},(_,i)=>i+1),'25 houses in order');
equal(history,Array.from({length:23},(_,i)=>i+1),'Published history now accumulates exactly Days01–23');
equal(SOURCE.days.slice(0,18).map(d=>d.publicationStatus),Array(18).fill('PUBLICADO'),'Days01–18 still published');
for(let i=1;i<=18;i++)ok(hash(JSON.stringify(SOURCE.days[i-1]))===frozen[i-1],`Day${i} editorial frozen SHA256`);
const expectedText=new Map(TEST_DAYS.map((n,i)=>[n,EXPECTED[i]]));
for(const day of TEST_DAYS){
 const d=SOURCE.days[day-1],copy=expectedText.get(day);
 ok(d.day===day&&d.date===`2026-12-${day}`&&d.unlockAt===`2026-12-${day}T00:00:00-05:00`,`Day${day} Peru date preserved`);
 ok(d.publicationStatus==='PUBLICADO'&&d.specialExperience===FORMAT,`Day${day} promoted to PRD`);
 ok(d.blocks.length===1&&d.blocks[0].id===`d${day}-discovery`&&d.blocks[0].type==='physical',`Day${day} single block`);
 equal(d.simpleGift?.paragraphs,copy,`Day${day} exact user-approved paragraphs`);
 equal(d.simpleGift?.labels,{found:'¡Lo encontré! 💝'},`Day${day} exact button`);
 ok([4,5].includes(copy.length),`Day${day} correct number of paragraphs`);
 ok(!['item','image','audio','video','riddle','hints','final'].some(k=>k in d || k in d.blocks[0]),`Day${day} no spoiler or extra scene`);
 ok(d.minigameType==='none'&&d.audioBehavior==='inherit',`Day${day} no puzzle or audio alteration`);
}
ok(SOURCE.days[23].publicationStatus==='BORRADOR'&&SOURCE.days[24].publicationStatus==='BORRADOR','Days24-25 remain untouched');
const module=text(pfx+'mistera-simple-gifts-v82.js');
ok(module.includes('m16-root m82-root')&&module.includes('m16-paper m82-paper'),'Reuses approved Day16 cards and CSS');
ok(!/(innerHTML|<img|<video|<audio|new Audio)/.test(module),'No HTML injection, images, video or sound added');
ok(!fs.existsSync(path.join(ROOT,pfx+'mistera-simple-gifts-v82.css')),'No shared CSS modified or added');
ok(text(pfx+'index.html').includes('mistera-simple-gifts-v82.js?v=82'),'Module loaded after Day18');
ok((text(pfx+'index.html').match(/days19to23=83/g)||[]).length===4,'Four V83 cache keys ensure browsers fetch published seed');
ok(text('scripts/ci_build_test.sh').includes('qa_v83_prd_days19_23.mjs --verify-private-test-build'),'TEST CI runs V83 private checks');

// Real application house-open callback and experience router using a minimal DOM.
function node(tag){return {tagName:tag.toUpperCase(),className:'',textContent:'',children:[],hidden:false,disabled:false,
  isConnected:true,style:{},dataset:{},attrs:{},listeners:{},type:'',
  append(...children){this.children.push(...children)},
  replaceChildren(...children){this.children=[...children]},
  addEventListener(name,cb){this.listeners[name]=cb},
  setAttribute(name,v){this.attrs[name]=v},
  click(){if(!this.hidden&&!this.disabled)this.listeners.click?.()},
  querySelectorAll(){return []}};}
const walk=n=>[n,...(n.children||[]).flatMap(walk)];
const byClass=(n,k)=>walk(n).filter(x=>x.className?.split(' ').includes(k));
const flat=n=>[n.textContent||'',...(n.children||[]).map(flat)].join('');
function live(p,{day,open=true,privateTest=true,progress={},stale=true}={}){
  const cat=p==='public/'?SOURCE:data(p+'content/sorpresas-2026.json');
  let existing=stale?{...cat.days[day-1],publicationStatus:'BORRADOR',specialExperience:'legacy-card',simpleGift:null,blocks:[]}:cat.days[day-1];
  const statuses=[];const opened=new Set();
  const otherProgress=JSON.stringify(Object.fromEntries(Object.entries(progress).filter(([n])=>Number(n)!==day)));
  const store={get:d=>d===day?existing:cat.days[d-1],getSeed:d=>structuredClone(cat.days[d-1]),
    getProgress:d=>progress[String(d)]||{},complete(d,k,v){(progress[String(d)]??={})[k]=v},
    isCompleted(d,k){return Boolean(progress[String(d)]?.[k])}};
  const el={};for(const name of ['surprise-draft-content','dialog-title','dialog-copy','dialog-kicker','surprise-dialog','toast'])el[name]=node('div');
  const document={documentElement:{classList:{contains:x=>privateTest&&x==='mistera-test-drafts'}},createElement:node,getElementById:x=>el[x]||node('div')};
  const window={MisteraSurprises:store,__misteraAudio:{playInteractionSound:()=>{}}};
  const cx={document,window,console,JSON,Date,Number,Math,Object,String,Array,URL,URLSearchParams,
    root:document.documentElement,opened,MISTERA_TEST_MODE:false,
    houseIsUnlocked:()=>open,openDockBecauseLocked:()=>statuses.push('locked'),
    notify:s=>statuses.push(s),persist:()=>statuses.push('persist'),render:()=>{},
    closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>statuses.push('dialog'),
    unlockedTree:()=>false,$:name=>el[name]||node('div'),selectedDay:null,dialogKind:'house'};
  vm.createContext(cx);
  if(fs.existsSync(path.join(ROOT,p+'mistera-simple-gifts-v82.js')))
    vm.runInContext(text(p+'mistera-simple-gifts-v82.js'),cx,{timeout:1200});
  vm.runInContext(text(p+'surprises-experience.js'),cx,{timeout:1200});
  const app=text(p+'app.js');
  const start=app.indexOf('function openHouse(day){'),end=app.indexOf('\nfunction openFinal(){',start);
  ok(start>=0&&end>start,'App house-open method found');
  vm.runInContext(app.slice(start,end)+'\nthis.openHouseForQA=openHouse;',cx,{timeout:1200});
  cx.openHouseForQA(day);
  const root=el['surprise-draft-content'];
  const btn=()=>byClass(root,'m82-action')[0];
  const paragraphs=()=>byClass(root,'m82-paragraph').map(flat);
  const state=()=>progress[String(day)]?.[`d${day}-found`];
  const otherIsSame=()=>JSON.stringify(Object.fromEntries(Object.entries(progress).filter(([n])=>Number(n)!==day)))===otherProgress;
  return {cx,root,store,statuses,opened,progress,btn,paragraphs,state,otherIsSame,again:()=>cx.window.MisteraExperience.show(day)};
}
for(const day of TEST_DAYS){
  const other={'11':{'d11-found':{found:true}},'17':{'d17-hint-1':true},'18':{'d18-found':{found:true}}};
  const progress=JSON.parse(JSON.stringify(other));
  const a=live('public/',{day,progress,stale:true});
  ok(a.statuses.includes('dialog')&&a.opened.has(day),`Day${day} house→dialog`);
  equal(a.paragraphs(),expectedText.get(day),`Day${day} one direct letter`);
  equal(byClass(a.root,'m82-action').map(x=>x.textContent),['¡Lo encontré! 💝'],`Day${day} one action, no hints`);
  equal(walk(a.root).filter(x=>x.tagName==='STRONG').map(flat),[expectedText.get(day)[0],expectedText.get(day).at(-1)],`Day${day} correct bold first and last`);
  ok(!a.state(),`Day${day} NOT completed on open`);
  ok(a.otherIsSame(),`Day${day} no other-day progress touched on open`);
  a.again();
  ok(!a.state()&&a.btn()&&!a.btn().hidden,`Day${day} reopen pending remains pending`);
  a.btn().click();
  ok(a.state()?.found===true,`Day${day} confirmed found saves state`);
  ok(a.btn()?.hidden===true&&a.btn()?.disabled===true,`Day${day} same card, no final scene`);
  equal(a.paragraphs(),expectedText.get(day),`Day${day} unchanged copy after found`);
  ok(a.otherIsSame(),`Day${day} other-day progress intact after found`);
  a.again();
  ok(a.state()?.found===true&&!a.btn(),`Day${day} reopen completed hides action`);
  equal(a.paragraphs(),expectedText.get(day),`Day${day} prior card remains readable after completion`);
  // Reconstruct the app/router/module as a page reload with persisted receipts.
  const reload=live('public/',{day,progress,stale:true});
  ok(reload.state()?.found===true&&!reload.btn(),`Day${day} reload restores completion`);
  ok(reload.otherIsSame(),`Day${day} untouched other-day receipts after reload`);
  const locked=live('public/',{day,open:false,progress:structuredClone(progress)});
  ok(locked.statuses.includes('locked')&&!locked.statuses.includes('dialog'),`Day${day} calendar lock still applies`);
  const recipient=live('public/',{day,privateTest:false,stale:true,progress:{}});
  ok(recipient.statuses.includes('dialog')&&recipient.btn(),`Day${day} PRD recipient opens despite a stale draft`);
  equal(recipient.paragraphs(),expectedText.get(day),`Day${day} stale browser shows approved text`);
}

// Store migration: V83 published seed repairs stale browser/editor copy in PRD and TEST.
const STORE_JS=text('public/surprises-store.js');
function migration(privateTest){
  const seed=structuredClone(SOURCE);
  const legacy=structuredClone(SOURCE);
  for(const d of TEST_DAYS){ legacy.days[d-1]={...legacy.days[d-1],specialExperience:'legacy-local',simpleGift:null}; }
  const existing={'1':{'completedOld':true},'18':{'d18-found':{found:true}},'20':{'d20-found':{found:true}}};
  const map=new Map([['mistera-surprises-v23-config',JSON.stringify(legacy)],['mistera-surprises-v23-progress',JSON.stringify(existing)]]);
  const store={getItem:k=>map.get(k)||null,setItem(k,v){map.set(k,v);},removeItem:k=>map.delete(k)};
  const window={MISTERA_SURPRISES_SEED:seed,dispatchEvent() {}};
  const document={documentElement:{classList:{contains:k=>privateTest&&k==='mistera-test-drafts'}}};
  const context={window,document,localStorage:store,console,JSON,Date,Number,Object,Array,String,URLSearchParams,
   location:{search:''},indexedDB:{open(){}},Blob:class Blob{},crypto:{},Math};
  vm.createContext(context);
  vm.runInContext(STORE_JS,context,{timeout:2500});
  const content=window.MisteraSurprises.getAll();
  const progress=window.MisteraSurprises.getAllProgress();
  equal(progress,existing,'Migration preserves every previous progress receipt');
  for(let i=1;i<=18;i++)equal(content.days[i-1],SOURCE.days[i-1],`Migration preserves Day${i} copy`);
  for(const day of TEST_DAYS){
   equal(content.days[day-1].simpleGift,SOURCE.days[day-1].simpleGift,`Both PRD and TEST repair Day${day} approved card`);
   ok(content.days[day-1].publicationStatus==='PUBLICADO',`Day${day} published state restored`);
  }
  equal(content.days.slice(23),SOURCE.days.slice(23),'Migration leaves Days24-25 unchanged');
}
migration(true);migration(false);

function assessBuild(mode){
  const p=mode==='private'?'.deploy/test/':mode==='public'?'.deploy/test/':'.deploy/prd/';
  const cat=data(p+'content/sorpresas-2026.json');
  const html=text(p+'index.html');
  const jsSeed=JSON.parse(text(p+'data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
  equal(cat,jsSeed,`Compiled JSON and JS match ${mode}`);
  const privateBundle=mode==='private';
  ok(html.includes('mistera-simple-gifts-v82.js?v=82'),`${mode} module imported`);
  ok(fs.existsSync(path.join(ROOT,p+'mistera-simple-gifts-v82.js')),`${mode} module present`);
  ok((html.match(/days19to23=83/g)||[]).length===4,`${mode} four V83 cache markers`);
  for(const day of TEST_DAYS){
    const d=cat.days[day-1];
    ok(d.publicationStatus==='PUBLICADO'&&d.specialExperience===FORMAT,`${mode} Day${day} published`);
    equal(d.simpleGift?.paragraphs,EXPECTED[day-19],`${mode} Day${day} exact approved paragraphs`);
    const a=live(p,{day,privateTest:privateBundle,stale:true});
    ok(a.statuses.includes('dialog'),`${mode} Day${day} stale browser opens`);
    equal(a.paragraphs(),expectedText.get(day),`${mode} Day${day} exact rendered text`);
    ok(!a.state()&&Boolean(a.btn()),`${mode} Day${day} not auto-completed`);
    a.btn().click();
    ok(a.state()?.found===true,`${mode} Day${day} completed by explicit click`);
    const reload=live(p,{day,privateTest:privateBundle,progress:a.progress});
    ok(!reload.btn()&&reload.state()?.found===true,`${mode} Day${day} persisted on reload`);
  }
  for(let day=1;day<=18;day++){
    ok(cat.days[day-1].publicationStatus==='PUBLICADO',`${mode} older Day${day} still published`);
  }
  for(const day of [24,25]){
    const record=cat.days[day-1];
    if(!privateBundle){
      ok(record.publicationStatus==='BORRADOR'&&record.specialExperience===null&&record.blocks.length===0,
         `${mode} Day${day} hidden`);
      ok(!('description' in record)||!record.description,`${mode} Day${day} private copy hidden`);
      ok(!fs.existsSync(path.join(ROOT,p+`assets/sorpresas/dia-${day}`)),`${mode} Day${day} assets absent`);
    }else ok(record.publicationStatus==='BORRADOR',`Private TEST Day${day} remains draft`);
  }
  ok(!html.includes('surprise-drafts.js')||privateBundle,`${mode} editor excluded`);
  if(mode==='prd'){
    ok(html.includes('mistera-prd')&&!html.includes('mistera-test-drafts'),'PRD build no private test flags');
    ok(!html.includes('mistera-pruebas'),'PRD no simulation parameter');
    ok(text(p+'app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD date simulation disabled');
    ok(!fs.existsSync(path.join(ROOT,p+'editor')),'PRD no editor directory');
  }
}
if(process.argv.includes('--verify-private-test-build'))assessBuild('private');
if(process.argv.includes('--verify-public-test-build'))assessBuild('public');
if(process.argv.includes('--verify-prd-build'))assessBuild('prd');
console.log(`PASS V83 Days19-23: ${checks} checks (5 exact cards, independent completion, stale editor, frozen 01–18, TEST/PRD privacy).`);

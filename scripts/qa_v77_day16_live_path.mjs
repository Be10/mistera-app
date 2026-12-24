#!/usr/bin/env node
/* MISTERA V77: real recipient PRD path including stale browser records and approved published seed.
   Executes the production code in a deterministic DOM VM, not a mocked router.
   In private TEST, a stale editor/local/cloud catalog cannot hide Day16.
   Public and PRD packaging remain sanitized; all approved days are unchanged. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const json=p=>JSON.parse(read(p));
const requireTest=(yes,what)=>{checks++;if(!yes)throw Error('FAIL V76 Day16 live path: '+what)};
let checks=0;
const catalog=json('public/content/sorpresas-2026.json');
const released=catalog.days[15];
const exact='secret-day16-v74';
const originalDay16=JSON.stringify(released);
const prior=catalog.days.slice(0,15).map(JSON.stringify);
const originalHistory=json('scripts/published-history.json');
const beforeLegacy=json('public/content/sorpresas-2026.json');
requireTest(released.specialExperience===exact && released.publicationStatus==='PUBLICADO','Day16 is now recipient-approved');
const publishedCount = catalog.days.filter(d=>d.publicationStatus==='PUBLICADO').length;
requireTest([publishedCount-1,publishedCount].some(n=>JSON.stringify(originalHistory.days)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),'History must be the current published sequence or the immediately preceding sequence');
function node(tag){
 const obj={tagName:tag.toUpperCase(),className:'',id:'',children:[],textContent:'',hidden:false,style:{},dataset:{},isConnected:true,attrs:{},listeners:{},
 append(...items){this.children.push(...items);},replaceChildren(...items){this.children=[...items];},
 addEventListener(name,fn){this.listeners[name]=fn;},click(){this.listeners.click?.()},
 setAttribute(name,value){this.attrs[name]=value;},querySelectorAll(){return[];}};
 return obj;
}
function text(el){return [el.textContent||'',...(el.children||[]).map(text)].filter(Boolean).join(' ')}
function find(root,selector){const all=[root,...(root.children||[]).flatMap(x=>collect(x))];return all.find(x=>x.className?.includes(selector));}
function collect(el){return [el,...(el.children||[]).flatMap(collect)]}
const extractOpen=source=>{
 const a=source.indexOf('function openHouse(day){'),b=source.indexOf('\nfunction openFinal(){',a);
 requireTest(a>=0&&b>a,'Real openHouse is found');return source.slice(a,b);
};
function journey({privateTest=true,stale=true,simulated=false,packaged=false,locked=false,stage='test'}={}){
 const prefix=packaged?`.deploy/${stage}/`:'public/';
 const source=read(prefix+'app.js');
 const experience=read(prefix+'surprises-experience.js');
 const dayModule=read(prefix+'mistera-day16.js');
 const seed=packaged?json(`.deploy/${stage}/content/sorpresas-2026.json`).days[15]:released;
 requireTest(seed.specialExperience===exact,'Real bundled seed includes correct Day16');
 const staleRecord={...seed,specialExperience:null,day16:null,blocks:[]};
 let activeRecord=stale?staleRecord:seed;
 const progress={};
 const S={
  get(day){return day===16?activeRecord:catalog.days[day-1]},
  getSeed(day){return day===16?structuredClone(seed):structuredClone(catalog.days[day-1])},
  getProgress(day){return progress[String(day)]||{}},
  complete(day,key,value){progress[String(day)]??={};progress[String(day)][key]=value},
  isCompleted(day,key){return Boolean(progress[String(day)]?.[key])}
 };
 const ids={};for(const id of ['surprise-draft-content','surprise-dialog','dialog-title','dialog-copy','dialog-kicker','toast'])ids[id]=node('div');
 const root={classList:{contains:name=>privateTest && name==='mistera-test-drafts'}};
 const document={documentElement:root,createElement:node,getElementById:name=>ids[name]||node('div')};
 const events=[];const opened=new Set();
 const window={MisteraSurprises:S,__misteraAudio:{playInteractionSound:()=>{}},dispatchEvent:()=>{}};
 const ctx={window,document,console,Date,Number,Math,JSON,Object,Array,String,URL,URLSearchParams,root,
  MISTERA_TEST_MODE:simulated,opened,
  houseIsUnlocked:()=>!locked,openDockBecauseLocked:()=>events.push('locked'),
  notify:message=>events.push('notice:'+message),persist:()=>events.push('persist'),render:()=>{},
  closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>events.push('dialog'),unlockedTree:()=>false,
  $:id=>ids[id]||node('div'),selectedDay:null,dialogKind:'house'};
 vm.createContext(ctx);
 vm.runInContext(dayModule,ctx,{timeout:1800});
 vm.runInContext(experience,ctx,{timeout:1800});
 vm.runInContext(extractOpen(source)+'\nthis.open=openHouse;',ctx,{timeout:1800});
 if(stale) activeRecord={...staleRecord,publicationStatus:'BORRADOR'}; // Simulate a late cloud catalog overwrite.
 ctx.open(16);
 return {ids,events,opened,progress,ctx,window,S,seed,getRecord:()=>activeRecord,setRecord:n=>{activeRecord=n},
  text:()=>text(ids['surprise-draft-content'])};
}
const stale=journey({privateTest:true,stale:true});
requireTest(stale.events.includes('dialog'),'Real app opens dialog with stale Day16 local data');
requireTest(stale.text().includes('Mi pollita hermosa'),'Real engine shows Day16 introduction, not generic secret message');
requireTest(!stale.text().includes('Esta casita todavía guarda su secreto'),'Exact user-reported fault absent');
requireTest(stale.progress['16']['d16-welcome-seen'],'Day16 welcome progress recorded');
requireTest(stale.opened.has(16),'Normal house opening progress retained');
const article=find(stale.ids['surprise-draft-content'],'m16-paper');
requireTest(Boolean(article),'Approved Day16 intro card rendered');
find(article,'m16-action')?.click();
requireTest(stale.text().includes('En un rinconcito de nuestra sala-comedor'),'Exact riddle appears after tapping search');
const help1=find(stale.ids['surprise-draft-content'],'m16-help');requireTest(Boolean(help1),'First hint control available');
help1.click();
requireTest(stale.text().includes('Busca en nuestro comedor'),'Hint 1 renders');
help1.click();
requireTest(stale.text().includes('Mira justo detrás de la vela'),'Hint 2 renders');
requireTest(help1.hidden===true,'Hints stop after exactly two');
const found=find(stale.ids['surprise-draft-content'],'m16-found');requireTest(Boolean(found),'Found control exists');
found.click();
requireTest(stale.text().includes('Escogí este pequeño detallito'),'Final letter rendered');
requireTest(stale.progress['16']['d16-found'],'Completed Day16 is persisted');
requireTest(!stale.text().includes('Esta casita todavía guarda su secreto'),'No secret-message fallback throughout the flow');
const fresh=journey({privateTest:true,stale:false,simulated:true});
requireTest(fresh.text().includes('Mi pollita hermosa'),'Simulated TEST URL shows approved intro');
if(process.argv.includes('--verify-private-test-build')){
 const build=journey({privateTest:true,stale:true,packaged:true});
 requireTest(build.text().includes('Mi pollita hermosa'),'ACTUAL packaged private TEST files render correctly with a stale catalog');
 requireTest(build.events.includes('dialog'),'Packaged TEST completes click-to-dialog path');
 requireTest(read('.deploy/test/index.html').includes('mistera-test-drafts'),'Private TEST bundle still carries protected CSS class');
}
const locked=journey({privateTest:true,stale:true,locked:true});
requireTest(locked.events.includes('locked')&&!locked.events.includes('dialog'),'Before unlock date the normal calendar lock still applies');
const publicContext=journey({privateTest:false,stale:true});
requireTest(publicContext.events.includes('dialog'),'Recipient with STALE Day16 draft opens the approved Day16');
requireTest(publicContext.text().includes('Mi pollita hermosa'),'Public recipient renders approved Day16 even before cloud sync');
requireTest(!publicContext.text().includes('Esta casita todavía guarda su secreto'),'Reported bug cannot reappear on PRD');
const publicLocked=journey({privateTest:false,stale:true,locked:true});
requireTest(!publicLocked.events.includes('dialog')&&publicLocked.events.includes('locked'),'Real recipient cannot open before 16 December unlock');
if(process.argv.includes('--verify-prd-build')||process.argv.includes('--verify-public-test-build')){
 const stage=process.argv.includes('--verify-prd-build')?'prd':'test';
 const publicBuild=read(`.deploy/${stage}/surprises-experience.js`);
 const publicApp=read(`.deploy/${stage}/app.js`);
 const published=json(`.deploy/${stage}/content/sorpresas-2026.json`);
 requireTest(publicBuild.includes('publishedDay16')&&publicBuild.includes('window.MisteraDay16.mount'),'Recipient router uses the immutable published seed');
 requireTest(publicApp.includes('publishedDay16')&&publicApp.includes('secret-day16-v74'),'Recipient house gate recognizes an approved Day16');
 requireTest(published.days[15].publicationStatus==='PUBLICADO'&&published.days[15].specialExperience===exact,'Recipient catalog publishes correct Day16');
 requireTest(fs.existsSync(path.join(ROOT,`.deploy/${stage}/mistera-day16.js`)),'Recipient bundle includes approved Day16 module');
 requireTest(fs.existsSync(path.join(ROOT,`.deploy/${stage}/mistera-day16.css`)),'Recipient bundle includes approved Day16 styles');
 const bundle=journey({privateTest:false,stale:true,packaged:true,stage});
 requireTest(bundle.events.includes('dialog')&&bundle.text().includes('Mi pollita hermosa'),'ACTUAL recipient package renders approved Day16 with stale data');
 requireTest(!bundle.text().includes('Esta casita todavía guarda su secreto'),'ACTUAL recipient package has no Day16 fallback message');
 const html=read(`.deploy/${stage}/index.html`);
 requireTest(!html.includes('mistera-test-drafts')&&!html.includes('surprise-drafts.js'),'Recipient HTML excludes private editor');
 requireTest(published.days[24].publicationStatus==='PUBLICADO'&&published.days[24].specialExperience==='true-finale-day25-v86','V91 Day25 approved without changing Day16');
 requireTest(!fs.existsSync(path.join(ROOT,`.deploy/${stage}/assets/sorpresas/dia-17`)),'No Day17 private assets');
 if(stage==='prd'){
  requireTest(publicApp.includes('const MISTERA_TEST_MODE = false;'),'PRD cannot simulate unlock dates');
  requireTest(html.includes('mistera-prd'),'PRD release is marked recipient-only');
 }
}
// Recipient-local migration must update only Day16 and preserve every progress receipt.
{
 const original=structuredClone(catalog);
 const staleContent=structuredClone(catalog);
 staleContent.days[15]={day:16,publicationStatus:'BORRADOR',specialExperience:'old-puzzle',blocks:[]};
 const beforeProgress={1:{'old':'yes'},15:{'d15-current-view':{phase:'letter'}},16:{'d16-hint-1':true}};
 const storeSource=read('public/surprises-store.js');
 const storage=new Map([
  ['mistera-surprises-v23-config',JSON.stringify(staleContent)],
  ['mistera-surprises-v23-progress',JSON.stringify(beforeProgress)],
  ['mistera-special-days-v33-migrated',JSON.stringify({done:true})],
  ['mistera-day15-v73-published',JSON.stringify({done:true})]
 ]);
 const create=()=>{
  const w={MISTERA_SURPRISES_SEED:original,dispatchEvent:()=>{}};
  const ctx={window:w,document:{documentElement:{classList:{contains:()=>false}}},
   localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
   location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,CustomEvent:class{},Event:class{}};
  vm.runInNewContext(storeSource,ctx,{timeout:3000});return w.MisteraSurprises;
 };
 let repo=create();
 requireTest(repo.get(16).specialExperience===exact&&repo.get(16).publicationStatus==='PUBLICADO','Recipient migration replaces stale Day16 puzzle');
 requireTest(JSON.stringify(repo.get(16).day16)===JSON.stringify(released.day16),'Recipient migration preserves exact approved romantic text');
 requireTest(JSON.stringify(repo.getAllProgress())===JSON.stringify(beforeProgress),'Recipient migration does not reset progress of any day');
 requireTest(catalog.days.every((v,i)=>i===15||JSON.stringify(repo.get(i+1))===JSON.stringify(v)),'Recipient migration does not alter any other day');
 repo=create();
 requireTest(repo.get(16).publicationStatus==='PUBLICADO','Recipient migration remains valid on subsequent reload');
}
requireTest(originalDay16===JSON.stringify(json('public/content/sorpresas-2026.json').days[15]),'Original approved Day16 content unchanged');
requireTest(prior.every((x,i)=>x===JSON.stringify(json('public/content/sorpresas-2026.json').days[i])),'All Days01-15 records are unchanged');
console.log(`PASS V77 real Day16 click-to-final: ${checks} checks; stale recipient catalogs repaired, PRD scheduled and isolated.`);

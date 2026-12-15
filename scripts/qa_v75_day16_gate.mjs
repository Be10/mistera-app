#!/usr/bin/env node
/* V75: regression for opening the Day16 house on ordinary PIN-protected TEST URLs.
   There is no bypass on PRD, no edits to other days, and no progress reset. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const fail=msg=>{throw new Error('FAIL V75 Day16: '+msg)};
let checks=0;
const ok=(x,msg)=>{checks++;if(!x)fail(msg);};
const src=JSON.parse(read('public/content/sorpresas-2026.json'));
const day16=src.days[15];
const code=read('public/app.js');
const html=read('public/index.html');
const builder=read('scripts/build_worker_release.mjs');
const router=read('public/surprises-experience.js');
const store=read('public/surprises-store.js');
const history=JSON.parse(read('scripts/published-history.json')).days;
const actualOpenCode=app=>{
 const start=app.indexOf('function openHouse(day){'),end=app.indexOf('\nfunction openFinal(){',start);
 ok(start>=0&&end>start,'Real application house-opening implementation is present');
 return app.slice(start,end);
};
const actual=actualOpenCode(code);
function runHouse(body,{day=16,privateTest=false,simulated=false,unlocked=true,record=day16}={}){
 const events=[],opened=new Set();const els=new Map();
 const ctx={Number,root:{classList:{contains:x=>privateTest&&x==='mistera-test-drafts'}},MISTERA_TEST_MODE:simulated,opened,
  houseIsUnlocked:()=>unlocked,openDockBecauseLocked:()=>events.push('locked'),
  window:{MisteraSurprises:{get:()=>record,getSeed:()=>day16},MisteraDay16:privateTest?{mount:()=>true}:undefined,__misteraAudio:{playInteractionSound:()=>{}},MisteraExperience:{show:n=>events.push('content:'+n)}},
  notify:x=>events.push('notice:'+x),persist:()=>events.push('persist'),render:()=>{},closeSettings:()=>{},closeAdventDock:()=>{},
  showSurpriseDialog:()=>events.push('dialog'),unlockedTree:()=>false,
  $:k=>{if(!els.has(k))els.set(k,{textContent:''});return els.get(k);},selectedDay:null,dialogKind:'house'};
 vm.runInNewContext(body+'\nthis.run=openHouse;',ctx,{timeout:1500});
 ctx.run(day);return{events,opened:[...opened]};
}
ok(day16.specialExperience==='secret-day16-v74' && day16.publicationStatus==='BORRADOR','Only Day16 remains a private draft');
ok(src.days.slice(0,15).every(x=>x.publicationStatus==='PUBLICADO'),'Days01-15 remain published');
ok(history.length===15 && history.every((n,i)=>n===i+1),'Published history untouched');
ok(html.includes('mistera-day16.js?v=76') && html.includes('mistera-day16.css?v=74'),'Approved Day16 module stays unchanged');
ok(/<script src="app\.js\?[^"\n]*day16=76" defer><\/script>/.test(html),'V76 cache-busts main app.js');
ok(/<script src="surprises-store\.js\?[^"\n]*day16=76" defer><\/script>/.test(html),'V76 cache-busts Day16 stale-draft repair in store');
ok(code.includes("const privateDay16=privateDrafts && day===16 &&")&&code.includes("getSeed?.(16)?.specialExperience==='secret-day16-v74'"),'V76 opens from the approved private TEST seed, independent of cached drafts');
ok(code.includes(' && !privateDay15 && !privateDay16 && !(privateDrafts && MISTERA_TEST_MODE)'),'Day16 is included in original unpublished-content guard');
ok(router.includes('window.MisteraDay16.mount'),'Actual experience router mounts the interactive module');
ok(store.includes("const DAY16_V74_MIGRATION='mistera-day16-v74-migrated'"),'Only Day16 draft is refreshed in private TEST');
ok(store.includes('const staleDay16=') && store.includes('|| staleDay16'), 'Old Day16 puzzle is repaired even if migration receipt already exists');
ok(builder.includes('V76: remove private-only Day16 gate from PUBLIC/PRD app.js.'),'Public builder removes the unpublished Day16 guard');
const privateOpen=runHouse(actual,{privateTest:true,simulated:false});
ok(privateOpen.events.includes('content:16')&&privateOpen.events.includes('dialog'),'PIN-protected TEST without URL parameter opens Day16 content');
ok(privateOpen.opened.includes(16)&&privateOpen.events.includes('persist'),'Opening the house retains normal progress behavior');
ok(!privateOpen.events.some(e=>e.includes('aún guarda un pequeño secreto')),'Day16 does not display misleading unavailable notice');
// A returning TEST browser might have a V74 migration receipt but still cache the old puzzle.
// Repair only Day16 and retain all progress, without touching earlier records.
const savedDraft=structuredClone(src);
savedDraft.days[15]={day:16,publicationStatus:'BORRADOR',specialExperience:'old-puzzle',blocks:[]};
const previousProgress={1:{'old':true},15:{'seen':true},16:{'d16-hint-1':true}};
const storage=new Map([
 ['mistera-surprises-v23-config',JSON.stringify(savedDraft)],
 ['mistera-surprises-v23-progress',JSON.stringify(previousProgress)],
 ['mistera-day16-v74-migrated',JSON.stringify({version:74,at:123})],
 ['mistera-day15-v73-published',JSON.stringify({version:73,at:123})],
 ['mistera-special-days-v33-migrated',JSON.stringify({version:33,at:123})],
]);
const storeContext={window:{MISTERA_SURPRISES_SEED:src,dispatchEvent:()=>{}},
 document:{documentElement:{classList:{contains:k=>k==='mistera-test-drafts'}}},
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,CustomEvent:class{},Event:class{}};
vm.runInNewContext(store,storeContext,{timeout:3000});
const repaired=storeContext.window.MisteraSurprises;
ok(repaired.get(16).specialExperience==='secret-day16-v74','Previously migrated TEST device repairs an old Day16 puzzle');
ok(JSON.stringify(repaired.get(16).day16)===JSON.stringify(day16.day16),'Recovered Day16 exact approved riddle, hints, closing copy');
ok(JSON.stringify(repaired.getAllProgress())===JSON.stringify(previousProgress),'Recovered Day16 preserves all progress and hints');
ok(src.days.slice(0,15).every((d,i)=>JSON.stringify(d)===JSON.stringify(repaired.get(i+1))),'Recovered Day16 leaves Days01-15 untouched');
const privateSim=runHouse(actual,{privateTest:true,simulated:true});
ok(privateSim.events.includes('content:16'),'PIN-protected TEST with simulated date also opens Day16');
const publicNo=runHouse(actual,{privateTest:false,simulated:false});
ok(!publicNo.events.includes('content:16')&&!publicNo.events.includes('dialog'),'Without TEST protection an unpublished Day16 never opens');
ok(publicNo.events.some(e=>e.startsWith('notice:')),'Recipient sees standard locked-draft notice');
const beforeUnlock=runHouse(actual,{privateTest:true,unlocked:false});
ok(beforeUnlock.events.includes('locked')&&!beforeUnlock.events.includes('content:16'),'Day16 still respects calendar unlock date');
const approvedDay15=runHouse(actual,{day:15,record:src.days[14]});
ok(approvedDay15.events.includes('content:15')&&approvedDay15.events.includes('dialog'),'Published Day15 opens normally without test flag');
const privateDay14=runHouse(actual,{day:14,privateTest:true,record:src.days[13]});
ok(privateDay14.events.includes('content:14'),'Older day opening remains unchanged');
const oldPuzzle=runHouse(actual,{privateTest:true,record:{...day16,specialExperience:'old-puzzle'}});
ok(oldPuzzle.events.includes('content:16'),'Stale Day16 drafts do not block the approved private TEST experience');
for(const [arg,buildPath] of [['--verify-private-test-build','test'],['--verify-public-test-build','test'],['--verify-prd-build','prd']]){
 if(!process.argv.includes(arg))continue;
 const prefix='.deploy/'+buildPath+'/';
 const deployedApp=read(prefix+'app.js');
 const deployedHtml=read(prefix+'index.html');
 const deployedCatalog=JSON.parse(read(prefix+'content/sorpresas-2026.json'));
 const builtOpen=actualOpenCode(deployedApp);
 if(arg==='--verify-private-test-build'){
  ok(deployedHtml.includes('class="mistera-test mistera-test-drafts"'),'Actual private TEST bundle has protected class');
  ok(deployedHtml.includes('day16=76')&&deployedApp.includes('privateDay16'),'Actual private TEST bundle has V76 gate and cache key');
  ok(deployedCatalog.days[15].specialExperience==='secret-day16-v74','Private TEST bundle keeps the correct Day16 record');
  const opened=runHouse(builtOpen,{record:deployedCatalog.days[15],privateTest:true,simulated:false});
  ok(opened.events.includes('content:16')&&opened.events.includes('dialog'),'Built private TEST opens Day16 without extra query parameter');
  ok(fs.existsSync(path.join(ROOT,prefix,'mistera-day16.js')),'Built private TEST contains interactive Day16 module');
 }else{
  ok(!deployedHtml.includes('mistera-day16.js')&&!deployedHtml.includes('mistera-day16.css'),'No private Day16 entrypoints in public release');
  ok(!deployedApp.includes('privateDay16')&&!deployedApp.includes('secret-day16-v74'),'Unapproved Day16 gate never appears in public app.js');
  ok(deployedCatalog.days[15].publicationStatus==='BORRADOR'&&!deployedCatalog.days[15].specialExperience,'Day16 unpublished in public release');
  const denied=runHouse(builtOpen,{record:deployedCatalog.days[15],privateTest:false,simulated:false});
  ok(!denied.events.includes('content:16')&&!denied.events.includes('dialog'),'Actual public release prevents Day16 before approval');
  ok(!fs.existsSync(path.join(ROOT,prefix,'mistera-day16.js')),'Actual public release excludes private module');
 }
}
console.log(`PASS V75 Day16 gate: ${checks} checks; ordinary TEST URL opens Day16, public/private isolation preserved.`);

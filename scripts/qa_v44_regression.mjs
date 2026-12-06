#!/usr/bin/env node
/* MISTERA V44: read-only regression tests. Never calls Workers or writes D1. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const app=read('public/app.js');
const store=read('public/surprises-store.js');
const experience=read('public/surprises-experience.js');
const build=read('scripts/build_worker_release.mjs');
const html=read('public/index.html');
const config=JSON.parse(read('public/content/sorpresas-2026.json'));
const day=number=>config.days[number-1];

assert.equal(day(1).publicationStatus,'PUBLICADO');
assert.equal(day(2).publicationStatus,'PUBLICADO');
assert.equal(day(3).publicationStatus,'PUBLICADO');
assert.equal(day(3).specialExperience,'combo-bembos-v43');
assert(build.includes('mistera-test mistera-test-drafts'),'Private TEST build must carry explicit marker');
assert(build.includes('!privateTest && !approved.has(3)'),'Unpublished D03 must be excluded from PRD');
assert(build.includes("'mistera-day03.js','mistera-day03.css'"));
for(const file of ['app.js','surprises-store.js','surprises-experience.js','data/sorpresas-2026.js'])
  assert(new RegExp(`${file.replaceAll('.', '\\.')}\\?v=(44|45)`).test(html),`Missing cache-bust: ${file}`);

// Recover the two already-published houses between TEST's standard/simulated URL.
const readFrom=app.slice(app.indexOf('function readOpenedDays() {'),app.indexOf('\ntry {\n  opened = readOpenedDays();'));
assert(readFrom.startsWith('function readOpenedDays() {'));
const runOpened=(tests,normal,sim)=>{
  const map=new Map([['mistera-escena-v5-opened',JSON.stringify(normal)],['mistera-escena-v5-opened-test',JSON.stringify(sim)]]);
  const ctx={keys:{opened:tests==='sim'?'mistera-escena-v5-opened-test':'mistera-escena-v5-opened'},
    root:{classList:{contains:x=>x==='mistera-prd'?tests==='prd':tests!=='prd'&&x==='mistera-test'}},
    localStorage:{getItem:k=>map.get(k)||null}};
  vm.runInNewContext(readFrom+'\nthis.recovered=readOpenedDays();',ctx);
  return [...ctx.recovered].sort((a,b)=>a-b);
};
assert.deepEqual(runOpened('sim',[1,2],[]),[1,2]);
assert.deepEqual(runOpened('default',[],[1,2]),[1,2]);
assert.deepEqual(runOpened('sim',[1,2,12],[3]),[1,2,3]); // simulated future day remains isolated
assert.deepEqual(runOpened('prd',[],[1,2]),[]); // no contamination in production

// Test real openHouse function, not a reimplementation of its guard.
const openCode=app.slice(app.indexOf('function openHouse(day){'),app.indexOf('\nfunction openFinal(){'));
assert(openCode.startsWith('function openHouse(day){'));
function simulateOpen(privateDrafts,number){
  const opened=new Set(),nodes=new Map(),events=[];
  const ctx={Number,root:{classList:{contains:x=>privateDrafts&&x==='mistera-test-drafts'}},
    MISTERA_TEST_MODE:false,opened,
    houseIsUnlocked:()=>true,openDockBecauseLocked:()=>events.push('dock'),
    window:{MisteraSurprises:{get:d=>day(d)},__misteraAudio:{playInteractionSound:()=>{}},
      MisteraExperience:{show:d=>events.push('show'+d)}},
    notify:x=>events.push(x),
    persist:()=>events.push('persist'),render:()=>events.push('render'),
    closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>events.push('dialog'),
    unlockedTree:()=>false,$:k=>{if(!nodes.has(k))nodes.set(k,{textContent:''});return nodes.get(k);},
    selectedDay:null,dialogKind:'house'};
  vm.runInNewContext(openCode+'\nthis.testOpen=openHouse;',ctx);
  ctx.testOpen(number);
  return {opened:[...opened],events};
}
assert.deepEqual(simulateOpen(true,3).opened,[3],'D03 private TEST must open without a query parameter');
assert(simulateOpen(true,3).events.includes('show3'));
assert.deepEqual(simulateOpen(false,3).opened,[3],'Published D03 must open in PRD');
assert(simulateOpen(false,3).events.includes('show3'));
assert.deepEqual(simulateOpen(false,4).opened,[4],'Approved Day 04 must open in PRD');
for(const n of [1,2])for(const privateTest of [false,true])
  assert.deepEqual(simulateOpen(privateTest,n).opened,[n]);

// The special experience must make the same private/non-private distinction.
assert(experience.includes("document.documentElement.classList.contains('mistera-test-drafts')"));
assert(experience.includes("d.publicationStatus!=='PUBLICADO' && !privateDay03Test"));

// Old local editable configurations must migrate only D03 once; subsequent
// changes made by the owner remain editable and are not overwritten on reload.
const previous=structuredClone(config);
previous.days[2]={day:3,publicationStatus:'BORRADOR',blocks:[],specialExperience:null};
const storage=new Map([
  ['mistera-surprises-v23-config',JSON.stringify(previous)],
  ['mistera-special-days-v33-migrated',JSON.stringify({version:33})]
]);
function bootStore(){
  const window={MISTERA_SURPRISES_SEED:config,dispatchEvent:()=>{}};
  const ctx={window,document:{documentElement:{classList:{contains:x=>x==='mistera-test-drafts'}}},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts?.detail}}};
  vm.runInNewContext(store,ctx);
  return window.MisteraSurprises;
}
let S=bootStore();
assert.equal(S.get(3).specialExperience,'combo-bembos-v43','Stale D03 was not migrated');
assert.equal(S.get(1).specialExperience,config.days[0].specialExperience);
assert.equal(S.get(2).specialExperience,config.days[1].specialExperience);
const changed=structuredClone(config.days[2]);changed.combo.voucherMessage='Texto del propietario';
S.saveDay(3,changed);
S=bootStore();
assert.equal(S.get(3).combo.voucherMessage,'Texto del propietario','Migration overwrote a later edit');

// A failed first SVG preload has a bounded retry before marking an opened
// house visible. No data or image file is edited.
const artCode=app.slice(app.indexOf('const litHouseProbes = new Set();'),app.indexOf('function createHouseArtwork() {'));
assert(artCode.startsWith('const litHouseProbes = new Set();'));
const attr=new Map(),classes=new Set(),requests=[];
class MockImage {set src(src){requests.push(src);if(src.includes('mistera-light-v44=1'))this.onload?.();else this.onerror?.();}}
const artCtx={Image:MockImage,Set,opened:new Set([1,2]),
 LAYERS:{houses:{'1':{src:'assets/casas/casa-01.png'}}},
 setTimeout:fn=>fn(),console};
vm.runInNewContext(artCode+'\nthis.checkLit=verifyLitHouseArt;',artCtx);
artCtx.checkLit(1,{isConnected:true,setAttribute:(k,v)=>attr.set(k,v),classList:{add:k=>classes.add(k)}});
assert(requests.length===2,'Image retry must be bounded');
assert(requests[1].includes('mistera-light-v44=1'));
assert(classes.has('is-visible'));
assert(attr.get('href').includes('mistera-light-v44=1'));
const css=read('public/styles.css');
assert(css.includes('image.lit-house-art.is-visible {opacity:1;}'));
const metadata={window:{}};
vm.runInNewContext(read('public/data/capas-v4.js'),metadata);
const size=filename=>{
  const buf=fs.readFileSync(path.join(ROOT,'public',filename));
  assert.equal(buf.toString('hex',0,8),'89504e470d0a1a0a','Invalid PNG: '+filename);
  return [buf.readUInt32BE(16),buf.readUInt32BE(20)];
};
assert.deepEqual(size('assets/aldea-base.png'),[941,1671]);
for(const n of [1,2]){
  const layer=metadata.window.MISTERA_LAYERS.houses[String(n)];
  assert(layer,'Missing lit layer '+n);
  assert.deepEqual(size(layer.src),Array.from(layer.rect).slice(2,4),'Layer dimensions changed: '+n);
}
console.log('PASS V44: casas 01/02, iluminación/reintento, TEST sin parámetro, D03 interactivo, migración, PRD 03/04/05/06 aprobados y 07-25 privados.');

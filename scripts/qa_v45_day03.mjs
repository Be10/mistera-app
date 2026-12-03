#!/usr/bin/env node
/* Read-only V45 regression: images, circular navigation, save/reopen and private publication. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const source = JSON.parse(read('public/content/sorpresas-2026.json'));
const seed = JSON.parse(read('public/data/sorpresas-2026.js').split('= ').slice(1).join('= ').trim().replace(/;\s*$/,''));
const names = ['Cl\u00e1sica','Royal','Parrillera'];
const files = ['clasica.webp','royal.webp','parrillera.webp','papitas.webp','inca-kola.webp'];
const folder = 'public/assets/sorpresas/dia-03/';
assert.deepEqual(source.days.slice(0,2).map(d=>d.publicationStatus),['PUBLICADO','PUBLICADO']);
assert.equal(source.days[2].publicationStatus,'PUBLICADO');
assert.equal(source.days[2].specialExperience,'combo-bembos-v43');
assert.deepEqual(source.days[2],seed.days[2]);
assert.deepEqual(source.days[2].combo.burgers,names);
assert(!('disclaimer' in source.days[2].combo));
assert(source.days[2].combo.voucherMessage.includes('Inca Kolita'));
assert(source.days[2].combo.voucherMessage.includes('Te amo mucho'));
assert(!/mistera|cup[o\u00f3]n oficial|vale personal/i.test(source.days[2].combo.voucherMessage));
for(let day=1;day<25;day++) if(day!==2) assert.deepEqual(source.days[day],seed.days[day]);
for(const file of files){
  const buf=fs.readFileSync(path.join(root,folder,file));
  assert.equal(buf.subarray(0,4).toString(),'RIFF');
  assert.equal(buf.subarray(8,12).toString(),'WEBP');
}
const html=read('public/index.html');
assert(html.includes('mistera-day03.js?v=45'));
assert(html.includes('mistera-day03.css?v=45'));
assert(html.includes('data/sorpresas-2026.js?v=45'));
assert(html.includes('app.js?v=45'));
const build=read('scripts/build_worker_release.mjs');
assert(build.includes("!privateTest && !approved.has(3)"));
assert(build.includes('(?:\\?v=\\d+)?'),'Versioned private assets must be stripped in PRD');
const app=read('public/app.js');
assert(app.includes("details='Hamburguesa '+burger+' + Papas + Inca Kola';"));

class Elem {
  constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.handlers={};this.isConnected=true;this.hidden=false;this.textContent='';}
  append(...items){this.children.push(...items);return this;}
  replaceChildren(...items){this.children=[...items];}
  setAttribute(key,value){this.attributes[key]=String(value);}
  addEventListener(name,handler){this.handlers[name]=handler;}
  querySelectorAll(){return [];}
  click(){assert(this.handlers.click,'No click handler on '+this.textContent);this.handlers.click({target:this});}
}
const walk = e => [e,...e.children.flatMap(walk)];
const find = (e,test) => walk(e).find(test);
const press = (e,text) => {const b=find(e,x=>x.tagName==='button'&&x.textContent.includes(text));assert(b,'Missing button '+text);b.click();};
const labeled = (e,label) => {const b=find(e,x=>x.tagName==='button'&&x.attributes['aria-label']===label);assert(b,'Missing button '+label);return b;};
const currentName=e=>{const n=find(e,x=>x.className==='m45-current-name');assert(n,'Missing carousel name');return n.textContent;};
function boot(privateDrafts){
  const els=new Map();const progress={};let saves=0;
  const document={documentElement:{classList:{contains:x=>privateDrafts&&x==='mistera-test-drafts'}},
    createElement:tag=>new Elem(tag),getElementById:id=>{if(!els.has(id))els.set(id,new Elem('div'));return els.get(id);}};
  const store={get:day=>seed.days[day-1],getProgress:day=>progress[day]||{},
    complete:(day,key,value)=>{progress[day] ||= {};progress[day][key]=value;saves++;},
    isCompleted:(day,key)=>!!progress[day]?.[key]};
  const window={MisteraSurprises:store};
  const sandbox={window,document,URLSearchParams,location:{search:''},Date,console};
  vm.runInNewContext(read('public/mistera-day03.js'),sandbox);
  vm.runInNewContext(read('public/surprises-experience.js'),sandbox);
  return {window,document,progress,get saves(){return saves;},host:document.getElementById('surprise-draft-content')};
}
// Published Day03 must open in PRD without private TEST flags, but cannot be reset there.
const prd=boot(false);prd.window.MisteraExperience.show(3);
press(prd.host,'Preparar mi sorpresa');
assert.equal(currentName(prd.host),'Cl\u00e1sica');
press(prd.host,'Elegir Cl\u00e1sica');
press(prd.host,'Agregar papitas');
press(prd.host,'Agregar gaseosa');
assert.equal(prd.saves,1);
assert(find(prd.host,n=>n.textContent==='Hamburguesa Cl\u00e1sica + Papas + Inca Kola'));
assert(!find(prd.host,n=>n.textContent==='Elegir otra hamburguesita'));
prd.window.MisteraExperience.show(3);
assert(find(prd.host,n=>n.textContent==='Hamburguesa Cl\u00e1sica + Papas + Inca Kola'));
assert.equal(prd.saves,1);

const test=boot(true);test.window.MisteraExperience.show(3);
press(test.host,'Preparar mi sorpresa');
assert.equal(currentName(test.host),'Cl\u00e1sica');
let photos=walk(test.host).filter(x=>x.tagName==='img');
assert.equal(photos.length,3,'All three product photos must appear');
assert(photos.some(x=>x.src.endsWith('clasica.webp')));
assert(photos.some(x=>x.src.endsWith('royal.webp')));
assert(photos.some(x=>x.src.endsWith('parrillera.webp')));
// Both directions wrap forever.
labeled(test.host,'Hamburguesa anterior').click();
assert.equal(currentName(test.host),'Parrillera');
labeled(test.host,'Hamburguesa siguiente').click();
assert.equal(currentName(test.host),'Cl\u00e1sica');
labeled(test.host,'Hamburguesa siguiente').click();
assert.equal(currentName(test.host),'Royal');
// Pointer swipe on the main carousel moves to the next burger.
const carousel=find(test.host,x=>x.className==='m45-carousel');
assert(carousel,'Missing swipe stage');
carousel.handlers.pointerdown({pointerId:7,pointerType:'touch',clientX:190,clientY:45});
carousel.handlers.pointerup({pointerId:7,pointerType:'touch',clientX:70,clientY:46});
assert.equal(currentName(test.host),'Parrillera');
carousel.handlers.keydown({key:'ArrowRight',preventDefault(){}});
assert.equal(currentName(test.host),'Cl\u00e1sica');
labeled(test.host,'Hamburguesa siguiente').click();
assert.equal(currentName(test.host),'Royal');
press(test.host,'Elegir Royal');
assert(find(test.host,n=>n.tagName==='img'&&n.src.endsWith('papitas.webp')));
press(test.host,'Agregar papitas');
assert(find(test.host,n=>n.tagName==='img'&&n.src.endsWith('inca-kola.webp')));
assert.equal(test.saves,0);
press(test.host,'Agregar gaseosa');
assert.equal(test.saves,1,'Save only after the third step');
assert.equal(test.progress[3]['d03-combo'].burger,'Royal');
assert.deepEqual([test.progress[3]['d03-combo'].fries,test.progress[3]['d03-combo'].drink],[true,true]);
assert(find(test.host,n=>n.textContent==='Hamburguesa Royal + Papas + Inca Kola'));
assert.equal(walk(test.host).filter(n=>n.tagName==='img').length,3,'Final must show 3 pictures');
assert(find(test.host,n=>String(n.textContent).includes('Inca Kolita')));
assert(!walk(test.host).some(n=>typeof n.textContent==='string'&&/MISTERA|No es un cup[o\u00f3]n oficial|Vale personal/i.test(n.textContent)));
test.window.MisteraExperience.show(3);
assert(find(test.host,n=>n.textContent==='Hamburguesa Royal + Papas + Inca Kola'));
assert.equal(test.saves,1,'Reopening must not resave');
// TEST can replay and choose again without resetting any earlier days.
press(test.host,'Elegir otra hamburguesita');
press(test.host,'Preparar mi sorpresa');
press(test.host,'Elegir Cl\u00e1sica');
press(test.host,'Agregar papitas');press(test.host,'Agregar gaseosa');
assert.equal(test.saves,2);
assert.equal(test.progress[3]['d03-combo'].burger,'Cl\u00e1sica');

// The editor preview cannot change real progress.
const preview=boot(true),host=new Elem('div'),previewProgress={};
preview.window.MisteraExperience.mount(3,host,{preview:true,previewProgress});
press(host,'Preparar mi sorpresa');press(host,'Elegir Cl\u00e1sica');
press(host,'Agregar papitas');press(host,'Agregar gaseosa');
assert.equal(previewProgress['d03-combo'].burger,'Cl\u00e1sica');
assert.equal(preview.saves,0);

// Voucher appears once in the existing dock, with the actual selected meal.
const start=app.indexOf('function syncEditorialVouchers(){');
const end=app.indexOf('\nconst HEADLINES',start);
assert(start>0&&end>start);
const entries=[],voucherStage={};let writes=0;
const sandbox={opened:new Set([3]),vouchers:entries,store:()=>{writes++;},keys:{vouchers:'qa-only'},
  window:{MisteraSurprises:{get:day=>seed.days[day-1],getProgress:()=>voucherStage,isCompleted:(day,key)=>!!voucherStage[key]}},
  renderVoucherControls:()=>{},renderTicketControls:()=>{}};
vm.runInNewContext(app.slice(start,end)+'\nthis.sync=syncEditorialVouchers;',sandbox);
sandbox.sync();assert.equal(entries.length,0);
voucherStage['d03-combo']={burger:'Royal',fries:true,drink:true};
sandbox.sync();
assert.equal(entries.length,1);
assert.equal(entries[0].details,'Hamburguesa Royal + Papas + Inca Kola');
sandbox.sync();assert.equal(entries.length,1);assert.equal(writes,1);
console.log('PASS V45: images, infinite carousel, touch/keyboard, all 3 steps, romantic combo, persistence, voucher, preview and recipient-safe PRD publication.');

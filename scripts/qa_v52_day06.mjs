#!/usr/bin/env node
/* V52 - Day06-only static + behavioral tests. No network or D1 writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = p => path.join(ROOT, p);
const read = p => fs.readFileSync(file(p), 'utf8');
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const json = p => JSON.parse(read(p));
const source = json('public/content/sorpresas-2026.json');
const seed = JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const day = source.days[5];
let checks = 0;
const check = (condition, message) => {assert(condition, message); checks++;};
const eq = (a,b,message) => {assert.deepEqual(a,b,message); checks++;};
check(source.days.length===25 && seed.days.length===25,'25 calendar days required');
eq(seed.days, source.days, 'JSON and JS calendars must match');
eq(source.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day), [1,2,3,4,5,6,7,8,9,10,11,12], 'Day06 expressly approved for PRD');
check(day.day===6 && day.date==='2026-12-06' && day.publicationStatus==='PUBLICADO', 'Day06 approved for PRD');
check(day.specialExperience==='three-hearts-day06-v52','Day06 registered');
check(day.day06.heart==='assets/sorpresas/dia-06/corazon-navideno.webp','Single original image reference');
check(day.day06.hearts.length===3,'Exactly three hearts');
eq(day.day06.intro, [
  'Mi hermosa pollita \u{1F49D}\u{1F423}',
  'Hoy quiero verte sonre\u00edr. \u{1F92D}\u{1F495}',
  'Toca los corazoncitos y descubre lo que adoro de ti.'
], 'Exact welcome content');
eq(day.day06.hearts, [
  'Adoro c\u00f3mo tu sonrisita enchina tus ojitos al re\u00edr \u{1F496}\u{1F92D}',
  'Adoro verte dormir y despertar conmigo cada d\u00eda \u{1F49E}\u{1F917}',
  'Adoro compartir nuestros sue\u00f1os e imaginarnos un futuro juntos \u{1F49D}\u{1F979}'
], 'Exact heart messages');
eq(day.day06.surprise, [
  '\u00a1Una cosita m\u00e1s! \u{1F92D}\u2764\uFE0F',
  'Hoy tambi\u00e9n tengo un detallito para ti, porque me encanta consentirte.',
  'Descubre tu sorpresita al ver nuestro arbolito \u{1F384} y ven por un abrazo de tu pollito. \u{1F970}\u{1F495}'
], 'Exact surprise');
check(day.day06.confirmLabel==='Ya abr\u00ed mi regalito \u2764\uFE0F', 'Exact button');
eq(day.day06.final, [
  'Espero que te guste y sea \u00fatil para ti, mi pollita. \u{1F49D}\u{1F423}',
  'M\u00e1s sorpresas est\u00e1n en camino, solo ten un poquito m\u00e1s de paciencia. \u{1F92D}',
  'Te amo much\u00edsimo \u{1F49D}\u2728'
], 'Exact final note');
const previousDays = source.days.filter(x=>x.day!==6 && x.day!==7 && x.day!==8 && x.day!==9);
check(hash(JSON.stringify(previousDays))==='ea8c9d64a932326098959becac1b3f522a29dcca958d7410e6bc07693ee38ddc','Existing Days 01-05 and 09-25 must remain unchanged; Day07 checked in V54');
for(const [name,fingerprint] of [
  ['mistera-day05.js','d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41'],
  ['mistera-day05.css','89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81']
]) check(hash(fs.readFileSync(file('public/'+name)))===fingerprint, 'Preserved original '+name);
const html = read('public/index.html');
check(html.includes('<script src="mistera-day06.js?v=52" defer></script>'), 'Day06 JS registered');
check(html.includes('<link rel="stylesheet" href="mistera-day06.css?v=52" />'), 'Day06 CSS registered');
check(html.indexOf('mistera-day06.js?v=52')<html.indexOf('surprises-experience.js?'), 'Day06 load order');
const css = read('public/mistera-day06.css');
check(css.includes('cubic-bezier(.2,.8,.17,1)') && css.includes('.72s'), 'Original 3D flip timing preserved');
check(css.includes('prefers-reduced-motion:reduce') && css.includes('m06-float'), 'Reduced motion and float provided');
const releaseBuilder = read('scripts/build_worker_release.mjs');
check(releaseBuilder.includes("!privateTest && !approved.has(6)"), 'PRD must exclude Day06 only while it is draft');
check(releaseBuilder.includes('mistera-day06.js') && releaseBuilder.includes('mistera-day06.css'), 'PRD supports Day06 privacy before publication');

// Minimal in-process DOM for click-flow, no browser/network/data writes.
class Element {
  constructor(tag){this.tagName=tag;this.className='';this.children=[];this.listeners={};this.attributes={};this.textContent='';this.isConnected=false;this.inert=false;this.tabIndex=0;this.hidden=false;}
  setAttribute(key,val){this.attributes[key]=String(val);}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
  append(...elements){for(const x of elements){x.parent=this;this.children.push(x);x.connect(this.isConnected);}}
  replaceChildren(...elements){for(const x of this.children)x.connect(false);this.children=[];this.append(...elements);}
  connect(on){this.isConnected=on;for(const x of this.children)x.connect(on);}
  get classList(){return {toggle:(key,on)=>{const parts=new Set(this.className.split(/\s+/).filter(Boolean));if(on===undefined?!parts.has(key):on)parts.add(key);else parts.delete(key);this.className=[...parts].join(' ');},contains:key=>this.className.split(/\s+/).includes(key)};}
  click(){if(!this.inert)for(const fn of this.listeners.click||[])fn();}
}
const walk=(root,classname)=>{const found=[];function scan(x){if(x.className.split(/\s+/).includes(classname))found.push(x);for(const c of x.children)scan(c);}scan(root);return found;};
const moduleSrc=read('public/mistera-day06.js');
for(const order of [[0,1,2],[2,1,0],[1,0,2]]){
 const progress={6:{},1:{'preserved-day01':true},5:{'preserved-day05':true}};
 const store={getProgress:d=>progress[d]||{},complete:(d,key,val)=>{(progress[d]??={})[key]=val;}};
 const win={MisteraSurprises:store};
 const context={window:win,document:{createElement:t=>new Element(t)}};
 vm.runInNewContext(moduleSrc,context,{timeout:2000});
 const host=new Element('div');host.connect(true);
 check(win.MisteraDay06.mount(6,host,day)===true,'Day06 mounts');
 check(walk(host,'m06-heart-front').length===3, 'Three identical front faces');
 check(walk(host,'m06-heart-image').every(x=>x.src===day.day06.heart),'All heart images identical');
 check(walk(host,'m06-surprise-section').length===0,'Surprise initially locked');
 for(let step=0;step<3;step++){
   const i=order[step];walk(host,'m06-heart-front')[i].click();
   check(progress[6][`d06-heart-${i+1}-discovered`]===true,'Discovery persisted');
   check(walk(host,'m06-surprise-section').length===(step===2?1:0),'Unlock only after third discovery');
 }
 const front=walk(host,'m06-heart-front')[order[0]];
 const back=walk(host,'m06-heart-back')[order[0]];
 back.click();check(front.inert===false && back.inert===true,'Heart flips back to front');
 front.click();check(front.inert===true && back.inert===false,'Heart flips to back again');
 check(walk(host,'m06-confirm').length===1,'Confirmation available');
 const copy=walk(host,'m06-paragraph');
 check(copy.filter(p=>p.children.some(c=>c.tagName==='strong')).length===2,'Only welcome and surprise headings bold');
 win.MisteraDay06.stop();
 const host2=new Element('div');host2.connect(true);
 win.MisteraDay06.mount(6,host2,day);
 check(walk(host2,'m06-surprise-section').length===1,'Unlocked after reopening');
 check(walk(host2,'m06-heart-front').every(x=>x.inert===false),'Reopened hearts can flip');
 check(walk(host2,'m06-final').length===0,'Final remains locked until confirmation');
 walk(host2,'m06-confirm')[0].click();
 check(progress[6]['d06-gift-opened']===true,'Physical gift confirmation persisted');
 check(walk(host2,'m06-final').length===1,'Final note revealed once');
 win.MisteraDay06.stop();
 const host3=new Element('div');host3.connect(true);
 win.MisteraDay06.mount(6,host3,day);
 check(walk(host3,'m06-final').length===1,'Final persists after reopen');
 check(progress[1]['preserved-day01']&&progress[5]['preserved-day05'],'Prior day progress untouched');
}
const media=file('public/'+day.day06.heart);
if(!process.argv.includes('--code-only')){
 check(fs.existsSync(media),'MISSING ORIGINAL IMAGE: '+day.day06.heart);
 const magic=fs.readFileSync(media).subarray(0,12);
 check(magic.toString('ascii',0,4)==='RIFF' && magic.toString('ascii',8,12)==='WEBP','Heart must be the original WebP');
 check(hash(fs.readFileSync(media))==='c97dfb41cd11f2c5f8e69abc3b97c65998e354cb24d0025d03074eb6d35cf058','Heart bytes must match the unchanged original upload');
}
if(process.argv.includes('--release')) {
 const prd=file('.deploy/prd');
 check(fs.existsSync(prd),'PRD build must be generated locally before release QA');
 const release=json('.deploy/prd/content/sorpresas-2026.json');
 check(release.days[5].specialExperience==='three-hearts-day06-v52' && release.days[5].publicationStatus==='PUBLICADO','Day06 published in PRD');
 check(fs.existsSync(path.join(prd,'mistera-day06.js')),'Day06 JS included in PRD');
 check(fs.existsSync(path.join(prd,'mistera-day06.css')),'Day06 CSS included in PRD');
 check(fs.existsSync(path.join(prd,day.day06.heart)),'Day06 original image included in PRD');
}
console.log(`PASS Day06 V52: ${checks} assertions; mode=${process.argv.includes('--code-only')?'code-only':'full'}; no PRD writes`);

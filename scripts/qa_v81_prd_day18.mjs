#!/usr/bin/env node
/* MISTERA V81: Day18 approved PRD source -> app house -> engine -> isolated component -> progress;
 * exact approved copy, 0/1/2 optional clues, five resumable stages and public privacy.
 * Pure local read-only tests: no Cloudflare, no D1, no writes to user progress. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const data=p=>JSON.parse(read(p));
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++;};
const equal=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const catalog=data('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
const copy={
  intro:['Mi pollita curiosita 💝🐣✨','Hoy hay otra pequeña sorpresita esperando por ti en nuestro nidito. 🤭🎄','¿Te animas a resolver un nuevo acertijo, mi amor? 🥰💕'],
  search:['Siempre que a casita llegamos,\nnos recibe en la sala, donde reposamos. 🎄✨','Descansa tranquilo con su decoración,\ny un secretito se esconde en su corazón. 💝'],
  hints:['«Busca en el recibidor de nuestra sala, mi pollita. 🤭💕»','«Mira justo en el centro de la coronita. 🎄💝»'],
  final:['¡Lo encontraste mi pollita! 🥹💝','Otro pequeñito detallito que escogí pensando en ti, con todo mi cariño y con muchas ganas de seguir sorprendiéndote cada día con cosas que te gustan. 🤭💕','Porque cada sonrisita tuya es un regalito hermoso para mi corazón. 🥰❤️','¡Te amo muchísimo mi esposita! ❤️🐣'],
  labels:{search:'Buscar mi sorpresita 🔎💝',hint:'Una pistita 💡',found:'¡Lo encontré! 💝'}
};
const day=catalog.days[17];
equal(catalog,seed,'Source JSON and JS seed are byte-equivalent after parse');
equal(catalog.days.map(d=>d.day),Array.from({length:25},(_,i)=>i+1),'25 calendar days in order');
equal(catalog.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),Array.from({length:25},(_,i)=>i+1),'All 25 days approved for PRD');
ok(catalog.days[24].publicationStatus==='PUBLICADO','V91 Day25 published by express approval');
ok(day.date==='2026-12-18'&&day.unlockAt==='2026-12-18T00:00:00-05:00','Day18 Peru unlock date');
ok(day.specialExperience==='secret-day18-v80'&&day.blocks.length===1&&day.blocks[0].id==='d18-discovery','Day18 exclusive isolated integration');
for(const x of [day,day.blocks[0]])ok(!('item' in x)&&!('image' in x),'Gift identity/images omitted');
equal(day.day18,copy,'Exact approved texts, verses, punctuation, quotes and emojis');
equal(day.day18.search.map(s=>s.split('\n').length),[2,2],'Four poetic verses in two separate stanzas');
ok(!day.day18.intro.join(' ').includes(copy.hints[1]),'No hint leaks in welcome');
const srcModule=read('public/mistera-day18.js');
ok(srcModule.includes('m16-root m18-root')&&srcModule.includes('m16-hint m18-hint'),'Reuses Day16 CSS classes');
ok(!srcModule.includes('innerHTML')&&!srcModule.includes('<img')&&!srcModule.includes('<audio'),'No image, audio, HTML injection');
ok(!read('public/index.html').includes('mistera-day18.css'),'No new shared styles');
ok(read('public/index.html').includes('mistera-day18.js?v=81'),'Day18 imported after Day17');
ok((read('public/index.html').match(/day18=81/g)||[]).length===4,'Cache keys updated only on shared JS URLs');
// Frozen days and frozen Day03-Day17 modules from the authoritative V79 baseline.
const frozen={"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"889b752ffc33c9c47ebfa8b7a25410271ad46d542207547d3ad2d9fe5eb44dd5","14":"e69ebc1d86ea0d11d9f0d7f052702f79912e46d136dff06abf5edc8e00ef9f08","15":"73ac2e891715bf7da77f5602e4fb379cfcf05d9d133bd9431afc213ead12550f","16":"e6a3bddc05537797a6e86cf8c7a0f2efd10d4da911b66d8a361e85c1f3e61111","17":"cafe0c6c562e5fbd9d835a59bd4473f7ff91dd2df75ce09fbadaeb8081890535"};
for(let i=1;i<=17;i++)ok(hash(JSON.stringify(catalog.days[i-1]))===frozen[String(i)],`Frozen Day ${i} source editorial record`);
const modules={"mistera-day03.css":"9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb","mistera-day03.js":"5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999","mistera-day04.css":"129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086","mistera-day04.js":"39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab","mistera-day05.css":"89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81","mistera-day05.js":"d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41","mistera-day06.css":"a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123","mistera-day06.js":"38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d","mistera-day07.css":"e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e","mistera-day07.js":"ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9","mistera-day08.css":"7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31","mistera-day08.js":"1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066","mistera-day09.css":"a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295","mistera-day09.js":"e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9","mistera-day10.css":"09270f09bf5b32abc6d5228ee3a57db16df4ec322fb36bfb2db5b96525a4b41e","mistera-day10.js":"8bfe4912d788f4fef11817f5c340628b120dfbd9303d00aae62a48cc3f40de6b","mistera-day11.css":"94c81a788031556ba4f2a5625bbd76c45c2e0c630fbbac0261622c54b0297847","mistera-day11.js":"b48d17916d577dfaab382256fba64661f7584b786dd9cf85ee8856d6dae8b08f","mistera-day12.css":"96627d5c63cfb30d53925ced6c05a99c357472f8bb6bb46a9616f68a86322198","mistera-day12.js":"b12e83d5d612b1e2b0cad57b1877a3980ca3102fa1e199cc1fd96cb3f6c71676","mistera-day13.css":"561bc4f5941221c177bc5e94fb1479f8f384c5eb9ea73aa93e2851bc2f689647","mistera-day13.js":"fccff2c73dbdc2cbdb49de943df91b3caa051a5b572b50a0184e2a7ea6071a3a","mistera-day14.css":"ff840c97ff4c18e15e23b9ab0caf1cb77d0db6e1b6c84f06a2b137dd31532b64","mistera-day14.js":"e05b7a0f83169050ed6100a2c190be6d802b31195017a7d40e45935d02a6b59c","mistera-day15.css":"3510285d2e2b6dd3c7c424b4e049b77ef1a6f67fb53afcafe022a6a961a85bfa","mistera-day15.js":"8cc522d6c8366985455902a12e3f69f4df8742e236565ef04e31f091ad499d5e","mistera-day16.css":"df8d49c323b420cf150885f705d937f26eaa4fc27b8bfbde964dfe31e58fef2c","mistera-day16.js":"7c3a5d691b4b66bf16342a2b797954fe3584fa7c595ab7bd6564e61e752b2877","mistera-day17.js":"93f27358e2d6813369339d48e7ad99e16f6c3da41e2100b575dd67e9d7d4c7d5"};
// Preserve strict approved hashes, independent of CRLF checkout on Windows.
for(const [file,sha] of Object.entries(modules))ok(hash(fs.readFileSync(path.join(ROOT,'public',file),'utf8').replace(/\r\n/g,'\n'))===sha,'Unmodified approved module '+file);
ok([24,25].some(n=>JSON.stringify(data('scripts/published-history.json').days)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),'History cumulative 01-24 or 01-25');
// Minimal DOM and real app->router integration without browser modification.
function node(tag){return {tagName:tag.toUpperCase(),className:'',id:'',children:[],textContent:'',hidden:false,disabled:false,
  type:'',style:{},dataset:{},isConnected:true,attrs:{},listeners:{},
  append(...v){this.children.push(...v);},replaceChildren(...v){this.children=[...v];},
  addEventListener(n,fn){this.listeners[n]=fn;},click(){if(!this.hidden&&!this.disabled)this.listeners.click?.();},
  setAttribute(n,v){this.attrs[n]=v;},querySelectorAll(){return [];}};}
const nodes=n=>[n,...(n.children||[]).flatMap(nodes)];
const els=(n,cls)=>nodes(n).filter(x=>x.className?.split(' ').includes(cls));
const flat=n=>[n.textContent||'',...(n.children||[]).map(flat)].filter(Boolean).join(' ');
function openFunc(text){
 const a=text.indexOf('function openHouse(day){'),b=text.indexOf('\nfunction openFinal(){',a);
 ok(a>=0&&b>a,'Application openHouse found');return text.slice(a,b);
}
function launch({stage='source',lock=false,old=true,progress={},mode='private',fromPackage=false,lateCloud=false}={}){
 const p=fromPackage?`.deploy/${stage}/`:'public/';
 const pub=fromPackage?data(p+'content/sorpresas-2026.json'):catalog;
 const d=pub.days[17];
 if(mode==='private')equal(d.day18,copy,'TEST private bundle includes exact approved Day18');
 const local=old?{...d,publicationStatus:'BORRADOR',day18:null,specialExperience:'old-draft',blocks:[]}:d;
 let existing=local;
 const other=JSON.stringify(Object.fromEntries(Object.entries(progress).filter(([day])=>day!=='18')));
 const state={get:n=>n===18?existing:pub.days[n-1],getSeed:n=>structuredClone(pub.days[n-1]),getProgress:n=>progress[String(n)]||{},
  complete(n,k,v){(progress[String(n)]??={})[k]=v},isCompleted(n,k){return !!progress[String(n)]?.[k]}};
 const ids={};for(const n of ['surprise-draft-content','dialog-title','dialog-copy','dialog-kicker','surprise-dialog','toast'])ids[n]=node('div');
 const document={documentElement:{classList:{contains:t=>mode==='private'&&t==='mistera-test-drafts'}},createElement:node,getElementById:n=>ids[n]||node('div')};
 const trace=[],opened=new Set();const win={MisteraSurprises:state,__misteraAudio:{playInteractionSound:()=>{}},dispatchEvent:()=>{}};
 const context={window:win,document,console,JSON,Date,Number,Math,Object,Array,String,URL,URLSearchParams,
  root:document.documentElement,opened,MISTERA_TEST_MODE:false,
  houseIsUnlocked:()=>!lock,openDockBecauseLocked:()=>trace.push('locked'),notify:s=>trace.push('notify:'+s),
  persist:()=>trace.push('persist'),render:()=>{},closeSettings:()=>{},closeAdventDock:()=>{},
  showSurpriseDialog:()=>trace.push('dialog'),unlockedTree:()=>false,
  $:id=>ids[id]||node('div'),selectedDay:null,dialogKind:'house'};
 vm.createContext(context);
 if(fs.existsSync(path.join(ROOT,p+'mistera-day18.js')))
   vm.runInContext(read(p+'mistera-day18.js'),context,{timeout:1500});
 vm.runInContext(read(p+'surprises-experience.js'),context,{timeout:1500});
 vm.runInContext(openFunc(read(p+'app.js'))+'\nthis.actualOpen=openHouse;',context,{timeout:1500});
 if(lateCloud)existing={...existing,publicationStatus:'BORRADOR',specialExperience:'overwritten-late'};
 context.actualOpen(18);
 equal(JSON.stringify(Object.fromEntries(Object.entries(progress).filter(([day])=>day!=='18'))),other,'Other days progress unchanged after opening D18');
 return {context,trace,opened,ids,progress,content:()=>flat(ids['surprise-draft-content']),root:()=>ids['surprise-draft-content'],reopen:()=>win.MisteraExperience.show(18)};
}
function click(s,cls,label){const b=els(s.root(),cls)[0];ok(Boolean(b),'Button '+label+' exists');b.click();return b;}
function welcome(s){ok(s.trace.includes('dialog')&&s.opened.has(18),'Normal house→dialog path');
 equal(els(s.root(),'m18-paragraph').map(flat),copy.intro,'Exact three welcome paragraphs');
 equal(nodes(s.root()).filter(n=>n.tagName==='STRONG').map(flat),[copy.intro[0]],'Welcome bold heading only');
 equal(els(s.root(),'m18-action').map(n=>n.textContent),[copy.labels.search],'Welcome button');
 ok(!s.content().includes(copy.hints[1]),'Clue 2 not disclosed in welcome');}
function search(s,n=0){equal(els(s.root(),'m18-paragraph').map(flat),copy.search,'Exact two poetic stanzas');
 equal(els(s.root(),'m18-hint').map(n=>n.textContent),copy.hints.slice(0,n),'Only revealed clues visible in order');
 ok(Boolean(els(s.root(),'m18-found')[0]),'Find button available regardless of clues');
 ok(els(s.root(),'m18-help')[0]?.hidden===(n===2),'Hint button hidden after second clue');}
function done(s){equal(els(s.root(),'m18-paragraph').map(flat),copy.final,'Exact four ending paragraphs');
 equal(nodes(s.root()).filter(n=>n.tagName==='STRONG').map(flat),[copy.final[0],copy.final[3]],'Final first and last bold');
 ok(s.progress['18']?.['d18-found']?.found===true,'Found progress persisted');
 ok(s.progress['18']?.['d18-final-unlocked']===true,'Final unlocked persisted');
 ok(s.content().includes(copy.final[3]),'End card renders final words');}
// A: direct found, no clue.
const a=launch({progress:{'16':{'d16-hint-1':true},'17':{'d17-found':{found:true}}},old:true,lateCloud:true});
welcome(a);click(a,'m18-action','start');search(a);click(a,'m18-found','direct found');done(a);
ok(!a.progress['18']['d18-hint-1']&&!a.progress['18']['d18-hint-2'],'Zero clues truly optional');
// B: one clue then found.
const b=launch({});welcome(b);click(b,'m18-action','start 1');search(b);click(b,'m18-help','clue 1');search(b,1);click(b,'m18-found','found after clue1');done(b);
// C: both progressive clues, disable extras, then found.
const c=launch({});click(c,'m18-action','start 2');search(c);click(c,'m18-help','clue 1');search(c,1);click(c,'m18-help','clue 2');search(c,2);
ok(els(c.root(),'m18-help')[0]?.hidden===true,'No third clue can be shown');click(c,'m18-found','found with clue2');done(c);
// D: all five persisted states, re-entry and click events restore correctly.
const cases=[['welcome',{}],['search',{'d18-search-started':true}],['hint1',{'d18-search-started':true,'d18-hint-1':true}],
 ['hint2',{'d18-search-started':true,'d18-hint-1':true,'d18-hint-2':true}],
 ['final',{'d18-search-started':true,'d18-found':{found:true},'d18-final-unlocked':true}]];
for(const [label,saved] of cases){
 const s=launch({progress:{'11':{'d11-found':true},'18':structuredClone(saved)}});
 if(label==='welcome')welcome(s);else if(label==='final')done(s);else search(s,label==='hint2'?2:label==='hint1'?1:0);
 s.reopen();if(label==='welcome')welcome(s);else if(label==='final')done(s);else search(s,label==='hint2'?2:label==='hint1'?1:0);
 ok(s.progress['11']['d11-found']===true,'Preserved another day during '+label);
}
// E: 17 December (locked) and any public without drafts cannot see Day18.
const locked=launch({lock:true});ok(locked.trace.includes('locked')&&!locked.trace.includes('dialog'),'Real-time date gate denies Day18 before Dec18');
const recipient=launch({mode:'public',lateCloud:true});welcome(recipient);click(recipient,'m18-action','recipient start');search(recipient,0);click(recipient,'m18-found','recipient found');done(recipient);
// F: Actual localStorage-backed migration only in private TEST, preserving existing progress and all other editorial entries.
for(const privateTest of [false,true]){
 const old=structuredClone(catalog);old.days[17]={day:18,publicationStatus:'BORRADOR',specialExperience:null,blocks:[]};
 const currentOther=JSON.stringify(old.days.filter(d=>d.day!==18));
 const receipts={'2':{'d02-01':true},'16':{'d16-hint-1':true},'17':{'d17-found':true},'18':{'d18-search-started':true,'d18-hint-1':true}};
 const memory=new Map([['mistera-surprises-v23-config',JSON.stringify(old)],['mistera-surprises-v23-progress',JSON.stringify(receipts)]]);
 const storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,String(v))};
 const win={MISTERA_SURPRISES_SEED:catalog,dispatchEvent:()=>{}};
 const context={window:win,localStorage:storage,location:{search:''},console,Date,JSON,URLSearchParams,
  document:{documentElement:{classList:{contains:v=>privateTest&&v==='mistera-test-drafts'}}},
  CustomEvent:class CustomEvent{},Event:class Event{}};
 vm.runInNewContext(read('public/surprises-store.js'),context,{timeout:1600});
 equal(win.MisteraSurprises.getAllProgress(),receipts,'Store preserves all progress, private '+privateTest);
 ok(JSON.stringify(win.MisteraSurprises.list().filter(d=>d.day!==18))===currentOther,'Store migration changes only Day18');
 equal(win.MisteraSurprises.get(18).day18,copy,'Approved Day18 repaired in TEST and PRD');
 ok(win.MisteraSurprises.get(18).publicationStatus==='PUBLICADO','Published Day18 restored across browser state');
}
// G: Verify public/PRD sanitization independently of private TEST build.
const args=process.argv;
if(args.includes('--verify-private-test-build')){
 const p='.deploy/test/'; const c=data(p+'content/sorpresas-2026.json');
 equal(c.days[17].day18,copy,'Private TEST contains Day18 text');
 ok(fs.existsSync(path.join(ROOT,p+'mistera-day18.js')),'Private TEST includes Day18 module');
 ok(read(p+'index.html').includes('mistera-test-drafts')&&read(p+'index.html').includes('mistera-day18.js?v=81'),'TEST draft mode and module loaded');
 const t=launch({stage:'test',fromPackage:true,mode:'private'});welcome(t);click(t,'m18-action','compiled start');search(t,0);
 click(t,'m18-help','compiled hint1');search(t,1);click(t,'m18-help','compiled hint2');search(t,2);
 click(t,'m18-found','compiled found');done(t);
}
if(args.includes('--verify-public-test-build')||args.includes('--verify-prd-build')){
 const stage=args.includes('--verify-prd-build')?'prd':'test',p=`.deploy/${stage}/`;
 const c=data(p+'content/sorpresas-2026.json');
 ok(c.days.slice(0,18).every(d=>d.publicationStatus==='PUBLICADO'),'All Days01-18 shipped as PUBLICADO');
 ok(c.days[24].publicationStatus==='PUBLICADO'&&c.days[24].specialExperience==='true-finale-day25-v86','V91 Day25 approved without changing Day18');
 equal(c.days[17].day18,copy,'PRD Day18 exact published texts');
 ok(c.days[17].unlockAt==='2026-12-18T00:00:00-05:00','Day18 still date-locked in Peru time');
 ok(!('item' in c.days[17])&&!('image' in c.days[17].blocks[0]),'No gift identity or image in PRD Day18');
 equal(c,JSON.parse(read(p+'data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,'')),'JSON and JS bundled catalog identical');
 ok(fs.existsSync(path.join(ROOT,p+'mistera-day18.js')),'Approved module shipped in PRD');
 ok(hash(read(p+'mistera-day18.js'))===hash(read('public/mistera-day18.js')),'Day18 V80 JS module byte-identical');
 const html=read(p+'index.html');
 ok(html.includes('mistera-day18.js?v=81')&&(html.match(/day18=81/g)||[]).length===4,'PRD HTML imports Day18 with V81 cache keys');
 ok(!html.includes('mistera-test-drafts')&&!html.includes('surprise-drafts.js'),'No private editor in PRD or public TEST');
 if(stage==='prd')ok(read(p+'app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD date simulation remains disabled');
 for(const phrase of ['El osito, la pollita y Nessa','Un honguito acogedor']){
  ok(!JSON.stringify(c.days.slice(18)).includes(phrase),'Unpublished gift content sanitized');
 }
 const t=launch({stage,fromPackage:true,mode:'public',lateCloud:true});
 welcome(t);click(t,'m18-action','recipient compiled start');search(t,0);
 click(t,'m18-help','recipient compiled hint1');search(t,1);
 click(t,'m18-help','recipient compiled hint2');search(t,2);
 click(t,'m18-found','recipient compiled found');done(t);
}
console.log(`PASS V81 Day18: ${checks} checks (recipient PRD, 0/1/2 hints, stale devices, 5 resumes, Day01-17 frozen, future 24-25 private).`);

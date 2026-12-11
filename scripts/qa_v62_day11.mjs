#!/usr/bin/env node
/* MISTERA V62: only Day11. Exact approved text, independent receipts, and TEST-only privacy.
 * Local QA; no network requests, Cloudflare actions, or D1 writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=f=>path.join(ROOT,f);
const read=f=>fs.readFileSync(file(f),'utf8');
const json=f=>JSON.parse(read(f));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const hashObject=o=>hash(JSON.stringify(o));
let checks=0;
const ok=(x,message)=>{assert(x,message);checks++;};
const same=(a,b,message)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),message);checks++;};

const expected={
  intro:[
    'Mi esposita bonita 💝🐣',
    'Hoy tengo otro mini regalito para ti, porque me encanta consentirte siempre. 🤭💕',
    'Hasta los detallitos más sencillos también pueden llevar muchísimo amor. 🥹💖',
    '¿Quieres descubrir tu sorpresita? ❤️',
  ],
  search:[
    'En nuestro nidito hay un rinconcito especial, donde mi pollita a veces se pone a trabajar. 🐣💕',
    'Acércate a tu mesita y mira con atención, allí te espera tu regalito preparado con mucho amor. 🤭💝',
  ],
  final:[
    '¡Otra sorpresita para mi pollita! 🥰💝',
    'Lo escogí pensando mucho en ti. 💕',
    'Me hace feliz poder compartir estos pequeños detalles contigo, porque tú te mereces muchas cositas bonitas, mi amorcita. 💝🥹',
    'Te amo muchísimo. 💝🐣✨',
  ],
  labels:{search:'Buscar mi sorpresita 🎁',found:'Ya lo encontré ❤️'},
};
const baseline={"days":{"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"3a513fe454bf021f70ce40f71c8530969af8cb80c70d9d161df8dd5fb7890cc1","14":"36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"},"files":{"public/mistera-day03.js":"5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999","public/mistera-day03.css":"9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb","public/mistera-day04.js":"39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab","public/mistera-day04.css":"129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086","public/mistera-day05.js":"d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41","public/mistera-day05.css":"89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81","public/mistera-day06.js":"38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d","public/mistera-day06.css":"a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123","public/mistera-day07.js":"ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9","public/mistera-day07.css":"e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e","public/mistera-day08.js":"1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066","public/mistera-day08.css":"7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31","public/mistera-day09.js":"e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9","public/mistera-day09.css":"a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295","public/mistera-day10.js":"8bfe4912d788f4fef11817f5c340628b120dfbd9303d00aae62a48cc3f40de6b","public/mistera-day10.css":"09270f09bf5b32abc6d5228ee3a57db16df4ec322fb36bfb2db5b96525a4b41e","wrangler.prd.jsonc":"35b9bfc10b7728cc9737ad3d82b3e40416b41f2c2c3e3fcab34c4f5cc08a5d62","wrangler.test.jsonc":"d2bed0bdc1dc11a117cb55383656c9199ad06431d3c741a5809a58f41bb5795c","worker/private-access.js":"d39ee4d67b02982ab0e4c1fbd4ab3eb06d034ff7865bdfdd04743903d3e69c0a","scripts/deploy_worker.sh":"2f6fa80a1edbf8eb1dc82b53c5fb4a03ff3838caeb5e3be9b0a862bd8248b4d1","scripts/record_publication.mjs":"a68659edcb3a77c7052a85a86646d325c6ace443c4a0b3e6b6ea2c396fbc9e4d","public/styles.css":"a9d027432042201840226900594c9a17c74e7a6e4a3f7f40866c15dda42e7a2d","public/audio-manager.js":"e20ae831c9bdacc6fcc8c82349d8ee306903d21afb7a4a5bf1c5da9be6530370","public/mistera-special-days.js":"7870b25b55f4ea2094287bd06d33f191f420a304b794cf783cb6bfc2b039fc42"}};
const source=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const history=json('scripts/published-history.json');
const published=[1,2,3,4,5,6,7,8,9,10,11,12];
ok(source.days.length===25&&source.days.every((d,i)=>d.day===i+1),'Exactly 25 calendar days in order');
same(source.days,seed.days,'JSON and JS calendars identical');
same(source.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),published,'Only approved Days 01-11 public');
ok(JSON.stringify(history.days)===JSON.stringify(published.slice(0,-1))||JSON.stringify(history.days)===JSON.stringify(published),'History is previous 01-10 or updated 01-11, never ahead');
for(const [key,signature] of Object.entries(baseline.days)){
  const record=source.days[Number(key)-1];
  ok(hashObject(record)===signature,`Previously approved or future Day${key} unchanged`);
}
for(const [name,signature] of Object.entries(baseline.files)){
  ok(fs.existsSync(file(name))&&hash(fs.readFileSync(file(name)))===signature,'Previously approved component/config untouched: '+name);
}
const d=source.days[10];
ok(d.date==='2026-12-11'&&d.unlockAt==='2026-12-11T00:00:00-05:00','Peru unlock date unchanged');
ok(d.publicationStatus==='PUBLICADO'&&d.planningStatus==='DEFINIDO'&&d.specialExperience==='secret-day11-v62','Day11 approved for PRD with original V62 experience');
ok(d.minigameType==='none'&&d.audioBehavior==='inherit'&&d.mediaPending.length===0,'No minigame, music, spoiler media');
ok(d.blocks.length===1&&d.blocks[0].id==='d11-discovery'&&d.blocks[0].type==='physical'&&d.blocks[0].requires==='','One local integration block only');
same(d.day11,expected,'Approved exact words, emoji, punctuation, typography positions and buttons');
ok(d.day11.intro.length===4&&d.day11.search.length===2&&d.day11.final.length===4,'Exactly three scenes and no additional narrative');
ok(!/cuchillo|retractil|retráctil|broma|arete|collar|medias|objeto|perfume|fragancia|aroma|material/i.test(JSON.stringify({title:d.title,description:d.description,blocks:d.blocks,day11:d.day11})),'No past planned gift or identifiable spoiler');
ok(source.days.slice(12).every(z=>z.publicationStatus==='BORRADOR'),'Days 12-25 remain private drafts');
const html=read('public/index.html'),app=read('public/app.js'),engine=read('public/surprises-experience.js');
const store=read('public/surprises-store.js'),builder=read('scripts/build_worker_release.mjs'),ci=read('scripts/ci_build_test.sh');
for(const f of ['mistera-day11.css?v=62','mistera-day11.js?v=62'])ok(html.includes(f),'Day11 resource linked: '+f);
ok(html.indexOf('mistera-day10.js')<html.indexOf('mistera-day11.js')&&html.indexOf('mistera-day11.js')<html.indexOf('surprises-experience.js'),'New module loads after Store, before renderer');
ok((html.match(/day11=62/g)||[]).length===4,'Four entry-point cache versions updated locally');
ok(app.includes('privateDay11=privateDrafts && day===11')&&app.includes('!privateDay11'),'House permits private Day11 on PIN-protected TEST only');
ok(engine.includes('privateDay11Test')&&engine.includes('window.MisteraDay11.mount(day,wrap,d')&&engine.includes('window.MisteraDay11?.stop?.()'),'Independent render and cleanup integration');
ok(store.includes('mistera-day11-v62-migrated')&&store.includes('content.days[10] = clone(seed.days[10])'),'Only Day11 TEST editor draft migrated');
ok(builder.includes('!privateTest && !approved.has(11)')&&builder.includes("'mistera-day11.js','mistera-day11.css'"),'PRD/standard TEST drops Day11 private resources');
ok(ci.includes('node scripts/qa_v62_day11.mjs'),'TEST CI validates V62');
const css=read('public/mistera-day11.css'),script=read('public/mistera-day11.js');
ok(css.includes('#surprise-dialog:has(.m11-root)')&&css.includes('#surprise-dialog .m11-paper')&&css.includes('m11-appear'),'Style and fade only scoped to Day11');
ok(css.includes('max-width:360px')&&css.includes('prefers-reduced-motion:reduce')&&css.includes('min-height:46px'),'Mobile, accessible motion, touch target');
ok(!/setTimeout|setInterval|fetch\(|Audio\(|\.mp3|\.mp4|\.webp|\.svg|\.jpg|\.png|hint-|pista|acertijo/i.test(script),'No timers, media, audio or clue mechanisms');
class Element {
  constructor(tag='div') {this.tagName=tag.toUpperCase();this.className='';this.children=[];this.handlers={};this.hidden=false;this.attributes={};this._text='';this.isConnected=false;}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
  append(...nodes){for(const x of nodes){this.children.push(x);x.connect(this.isConnected);}}
  replaceChildren(...nodes){for(const x of this.children)x.connect(false);this.children=[];this._text='';this.append(...nodes);}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
  setAttribute(k,v){this.attributes[k]=String(v);}
  connect(yes){this.isConnected=yes;for(const c of this.children)c.connect(yes);}
  click(){for(const callback of this.handlers.click||[])callback({target:this});}
}
const walk=(root,condition)=>[...(condition(root)?[root]:[]),...root.children.flatMap(n=>walk(n,condition))];
const cls=(host,name)=>walk(host,e=>e.className.split(/\s+/).includes(name));
const paras=host=>cls(host,'m11-paragraph').map(x=>x.textContent);
const strong=host=>walk(host,x=>x.tagName==='STRONG').map(x=>x.textContent);
const buttons=host=>walk(host,x=>x.tagName==='BUTTON');
const progress={1:{keep1:true},3:{keep3:true},7:{keep7:true},9:{keep9:true},10:{keep10:true},11:{}};
const previous=JSON.stringify({1:progress[1],3:progress[3],7:progress[7],9:progress[9],10:progress[10]});
const receipts=[];
const mockStore={getProgress:day=>progress[day]||{},complete:(day,key,value)=>{receipts.push({day,key,value});(progress[day]??={})[key]=value;}};
const win={MisteraSurprises:mockStore};
vm.runInNewContext(script,{window:win,document:{createElement:t=>new Element(t)},Date,console},{timeout:2500});
ok(typeof win.MisteraDay11?.mount==='function'&&typeof win.MisteraDay11?.stop==='function','Independent Day11 renderer API');
const open=()=>{let h=new Element();h.connect(true);ok(win.MisteraDay11.mount(11,h,d),'Day11 house mounts');return h;};
let host=open();
same(paras(host),expected.intro,'First card exact text, line order and emojis');
same(strong(host),[expected.intro[0],expected.intro[3]],'Welcome first and last paragraphs bold');
ok(progress[11]['d11-welcome-seen']===true,'Welcome viewed state persisted');
ok(buttons(host).length===1&&buttons(host)[0].textContent===expected.labels.search,'Search button immediate and exact');
ok(!host.textContent.includes(expected.search[0])&&!host.textContent.includes(expected.final[0]),'Search and final cannot leak in welcome');
const stale=buttons(host)[0];
buttons(host)[0].click();
same(paras(host),expected.search,'Search card exact and immediate');
ok(strong(host).length===0,'Search paragraphs not unexpectedly bold');
ok(buttons(host).length===1&&buttons(host)[0].textContent===expected.labels.found,'Found button immediately available without other steps');
ok(progress[11]['d11-search-started']===true,'Search initiated receipt persisted');
ok(!host.textContent.includes(expected.final[0]),'Final not visible in search');
win.MisteraDay11.stop();host=open();
same(paras(host),expected.search,'Reopen restores search stage without restarting');
ok(buttons(host).length===1,'No hints, riddles, timers or extra actions on reopen');
buttons(host)[0].click();
same(paras(host),expected.final,'Exact romantic final after explicit Found');
same(strong(host),[expected.final[0],expected.final[3]],'Final first and last paragraphs bold');
ok(buttons(host).length===0,'Final has no additional buttons or narrative');
ok(progress[11]['d11-found']?.found===true&&typeof progress[11]['d11-found'].at==='number'&&progress[11]['d11-final-unlocked']===true,'Found receipt and final state persisted');
win.MisteraDay11.stop();host=open();
same(paras(host),expected.final,'Final readable immediately after closing/reopening');
ok(receipts.every(x=>x.day===11&&x.key.startsWith('d11-')),'Never writes progress to another day');
ok(JSON.stringify({1:progress[1],3:progress[3],7:progress[7],9:progress[9],10:progress[10]})===previous,'Previously saved states intact');
// Recover after interrupted cloud sync: found saved, final flag lost.
delete progress[11]['d11-final-unlocked'];win.MisteraDay11.stop();host=open();
same(paras(host),expected.final,'Interrupted final receipt reconstructed from prior found flag');
ok(progress[11]['d11-final-unlocked']===true,'Recovered final state persisted');
// Preview is isolated and must not modify real progress.
let count=receipts.length;const preview={};let previewHost=new Element();previewHost.connect(true);
ok(win.MisteraDay11.mount(11,previewHost,d,{preview:true,previewProgress:preview}),'TEST preview independent');
same(paras(previewHost),expected.intro,'Preview opens initial message despite completed normal progress');
buttons(previewHost)[0].click();same(paras(previewHost),expected.search,'Preview search');
buttons(previewHost)[0].click();same(paras(previewHost),expected.final,'Preview final');
ok(preview['d11-welcome-seen']===true&&preview['d11-search-started']===true&&preview['d11-found']?.found===true&&preview['d11-final-unlocked']===true,'Preview receipts isolated');
ok(receipts.length===count,'Preview writes no real progress');
win.MisteraDay11.stop();stale.click();ok(receipts.length===count,'Detached event cannot change saved state');
ok(win.MisteraDay11.mount(10,new Element(),source.days[9])===false,'Renderer cannot mount another day');
ok(win.MisteraDay11.mount(11,new Element(),{...d,specialExperience:'other'})===false,'Renderer cannot mount incorrect experience');
if(process.argv.includes('--test-drafts')) {
 const test=json('.deploy/test/content/sorpresas-2026.json');
 same(test.days[10].day11,expected,'PIN-protected TEST contains exact Day11 approved content');
 ok(test.days[10].publicationStatus==='PUBLICADO','Day11 remains published in protected TEST after approval');
 for(const f of ['mistera-day11.js','mistera-day11.css'])ok(fs.existsSync(file('.deploy/test/'+f))&&read('.deploy/test/index.html').includes(f+'?v=62'),'Protected TEST includes local Day11 module '+f);
 ok(read('.deploy/test/index.html').includes('mistera-test-drafts'),'TEST explicitly private mode');
}
if(process.argv.includes('--release')) {
 const prd=json('.deploy/prd/content/sorpresas-2026.json');
 same(prd.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),published,'PRD only approved Days 01-11');
 ok(prd.days[10].publicationStatus==='PUBLICADO'&&prd.days[10].specialExperience==='secret-day11-v62','PRD publishes approved Day11 V62');
 same(prd.days[10].day11,expected,'PRD delivers exact Day11 V62 texts');
 ok(!Object.hasOwn(prd.days[10],'editorNotes')&&!Object.hasOwn(prd.days[10],'description')&&prd.days[10].title==='','PRD removes internal Day11 metadata');
 for(const f of ['mistera-day11.js','mistera-day11.css'])ok(fs.existsSync(file('.deploy/prd/'+f))&&fs.readFileSync(file('.deploy/prd/'+f)).equals(fs.readFileSync(file('public/'+f)))&&read('.deploy/prd/index.html').includes(f+'?v=62'),'Original approved Day11 asset published intact: '+f);
 ok(read('.deploy/prd/content/sorpresas-2026.json').includes(expected.final[0])&&read('.deploy/prd/data/sorpresas-2026.js').includes(expected.search[0]),'Day11 approved texts available in protected PRD');
 ok(prd.days.slice(12).every(z=>z.publicationStatus==='BORRADOR'&&z.specialExperience===null&&z.blocks.length===0),'Future Days 12-25 remain sanitized');
 ok(read('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD date simulation disabled');
}
// Exercise the real browser store with a stale local Day11 draft and intact history.
const staleCatalog=structuredClone(source);
staleCatalog.days[10]={...d,specialExperience:'old-private-draft',day11:undefined};
const originalReceipts={1:{'d01-scratch':true},5:{'d05-revealed':true},9:{'d09-found':true},10:{'d10-found':true},11:{'d11-search-started':true}};
const cache=new Map([
 ['mistera-surprises-v23-config',JSON.stringify(staleCatalog)],
 ['mistera-surprises-v23-progress',JSON.stringify(originalReceipts)],
 ['mistera-special-days-v33-migrated','{"version":33}'],
]);
for(const [suffix,version] of [['03-v44',44],['03-v45',45],['04-v47',47],['05-v49',49],['06-v52',52],['07-v54',54],['08-v56',56],['09-v58',58],['10-v60',60]]){
 const prefix=suffix==='03-v44'?'mistera-day03-v44-migrated':suffix==='03-v45'?'mistera-day03-v45-migrated':'mistera-day'+suffix+'-migrated';
 cache.set(prefix,JSON.stringify({version}));
}
const storeWin={MISTERA_SURPRISES_SEED:source,dispatchEvent:()=>{}};
const storeEnv={window:storeWin,document:{documentElement:{classList:{contains:c=>c==='mistera-test-drafts'}}},
 location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,
 localStorage:{getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,String(v)),removeItem:k=>cache.delete(k)},
 Event:class{},CustomEvent:class {constructor(t,o){this.type=t;this.detail=o?.detail;}}};
vm.runInNewContext(read('public/surprises-store.js'),storeEnv,{timeout:2500});
same(storeWin.MisteraSurprises.get(11),d,'Existing browser receives only new Day11 editorial experience');
for(let day=1;day<=10;day++)same(storeWin.MisteraSurprises.get(day),source.days[day-1],'Day'+day+' local editorial config preserved');
same(storeWin.MisteraSurprises.getAllProgress(),originalReceipts,'Actual Store keeps all prior and Day11 progress receipts');
ok(cache.has('mistera-day11-v62-migrated'),'Day11-only migration receipt persisted');
const updatedCache=JSON.parse(cache.get('mistera-surprises-v23-config'));
same(updatedCache.days[10],d,'Updated local catalog contains the approved Day11 only');
ok(updatedCache.days.every((rec,i)=>i===10||hashObject(rec)===baseline.days[String(i+1)]),'No other day overwritten during migration');
console.log(`PASS V62 Day11: ${checks} checks; exact romantic flow, no spoilers, isolated persistence; no external writes.`);

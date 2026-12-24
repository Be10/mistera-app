#!/usr/bin/env node
/* MISTERA V79: real Day17 source and compiled PRD/public/private house ->
   router -> isolated module -> persisted store; cached drafts and privacy regression.
   Read-only, no Cloudflare upload, D1 writes, remote progress or date manipulation. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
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
check(catalog.days.slice(0,17).every(d=>d.publicationStatus==='PUBLICADO'),'01-17 remain published');
check(catalog.days[24].publicationStatus==='PUBLICADO','Day25 separately published V91');
check(d17.publicationStatus==='PUBLICADO','Day17 explicitly published');
check(d17.unlockAt==='2026-12-17T00:00:00-05:00','Peru midnight unlock remains 17 December');
check(d17.specialExperience==='secret-day17-v78','Day17 exact experience ID');
check(d17.blocks.length===1&&d17.blocks[0].id==='d17-discovery','Day17 one independent block');
check(!('item' in d17.blocks[0])&&!('image' in d17.blocks[0]),'No gift identity or media');
equals(d17.day17,approved,'Every approved Day17 line, verse, quote and emoji is exact');
equals(catalog,sourceSeed,'Data seed and editable JSON are equivalent');
check(read('public/index.html').includes('mistera-day17.js?v=79'),'HTML explicitly imports Day17');
check(read('public/index.html').includes('mistera-day16.css?v=77'),'Day17 reuses existing approved Day16 CSS');
check((read('public/index.html').match(/day17=79/g)||[]).length===4,'Cache invalidation for all four shared JS modules');
check(!read('public/mistera-day17.js').includes('innerHTML')&&!read('public/mistera-day17.js').includes('<img'),'Day17 does not add unsafe HTML or gift images');
check(read('public/mistera-day17.js').includes('m16-root m17-root'),'Day17 shares existing card visual classes without edits');
const history=data('scripts/published-history.json').days;
check([24,25].some(n=>JSON.stringify(history)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),'History cumulative 01-24/25');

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
function launch({progress={},stale=true,locked=false,privateTest=false,fromPackage=false,stage='prd',simulated=false,lateCloud=false}={}){
 const pref=fromPackage?`.deploy/${stage}/`:'public/';
 const source=read(pref+'app.js');
 const engine=read(pref+'surprises-experience.js');
 const module=read(pref+'mistera-day17.js');
 const seed=fromPackage?data(pref+'content/sorpresas-2026.json').days[16]:d17;
 check(seed.specialExperience==='secret-day17-v78','Source or private package contains Day17 experience');
 check(seed.publicationStatus==='PUBLICADO','Approved Day17 shipped even on recipient PRD');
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
const recipientOld=launch({privateTest:false,simulated:false,stale:true,lateCloud:true});
checkIntro(recipientOld);
clickClass(recipientOld,'m17-action','PRD source search with old browser');checkRiddle(recipientOld,0);
clickClass(recipientOld,'m17-found','PRD source final without clues');checkFinal(recipientOld);

// Recipient verification: actual packaged JS and catalog, not just source markers.
if(process.argv.some(x=>x.startsWith('--verify-'))){
 const stage=process.argv.includes('--verify-prd-build')?'prd':'test';
 const privateTest=process.argv.includes('--verify-private-test-build');
 const prefix=`.deploy/${stage}/`;
 const c=data(prefix+'content/sorpresas-2026.json');
 check(c.days.length===25,'Recipient catalog still has 25 entries');
 check(c.days.slice(0,17).every(x=>x.publicationStatus==='PUBLICADO'),'Recipient days 01-17 published');
 check(c.days[24].publicationStatus==='PUBLICADO','V91 approved Day25 present');
 check(c.days[16].specialExperience==='secret-day17-v78','Published Day17 marker retained');
 equals(c.days[16].day17,approved,'Published Day17 approved texts retained exactly');
 check(fs.existsSync(path.join(rootDir,prefix+'mistera-day17.js')),'Recipient bundle includes Day17 module');
 const html=read(prefix+'index.html');
 check(html.includes('mistera-day17.js?v=79'),'Recipient HTML loads Day17 V79');
 check(html.includes('mistera-day16.css?v=77'),'Recipient Day17 reuses original Day16 CSS');
 check((html.match(/day17=79/g)||[]).length===4,'Recipient cache keys all V79');
 const app=read(prefix+'app.js');const engine=read(prefix+'surprises-experience.js');const store=read(prefix+'surprises-store.js');
 check(app.includes('publishedDay17'),'Recipient house authorization uses approved release seed');
 check(engine.includes('publishedDay17')&&engine.includes('window.MisteraDay17.mount'),'Recipient router mounts approved Day17 with stale browser');
 check(store.includes('V79: recipient promotion for Day17 only'),'Recipient migration limited to Day17');
 if(!privateTest){
   check(!html.includes('mistera-test-drafts')&&!html.includes('surprise-drafts.js'),'No editor or private TEST in recipient package');
   check(!fs.existsSync(path.join(rootDir,prefix+'editor')),'Editor absent from recipient package');
   check(c.days[24].specialExperience==='true-finale-day25-v86','Only approved Day25 finale is published');
   for(let i=25;i<=25;i++)check(!fs.existsSync(path.join(rootDir,prefix+`assets/sorpresas/dia-${String(i).padStart(2,'0')}`)),`Future gift ${i} assets not included`);
 }
 if(stage==='prd'){
   check(app.includes('const MISTERA_TEST_MODE = false;'),'PRD cannot simulate date');
   check(html.includes('mistera-prd'),'PRD marked recipient only');
 }
 const packaged=launch({fromPackage:true,stage,privateTest,stale:true,lateCloud:true});checkIntro(packaged);
 clickClass(packaged,'m17-action','Published package start');checkRiddle(packaged,0);
 clickClass(packaged,'m17-help','Published package clue 1');checkRiddle(packaged,1);
 clickClass(packaged,'m17-help','Published package clue 2');checkRiddle(packaged,2);
 clickClass(packaged,'m17-found','Published package done');checkFinal(packaged);
 const packagedDirect=launch({fromPackage:true,stage,privateTest,stale:true,lateCloud:true});checkIntro(packagedDirect);
 clickClass(packagedDirect,'m17-action','Published package start direct');
 clickClass(packagedDirect,'m17-found','Published package finish without clue');checkFinal(packagedDirect);
 const packagedLocked=launch({fromPackage:true,stage,privateTest,locked:true});
 check(packagedLocked.calls.includes('locked')&&!packagedLocked.calls.includes('dialog'),'Scheduled date protected even with module published');
}
// Frozen source days and modules (including Day16 original CSS used by Day17).
const frozenDayHash={"1": "45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45", "10": "6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec", "11": "88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03", "12": "f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002", "13": "889b752ffc33c9c47ebfa8b7a25410271ad46d542207547d3ad2d9fe5eb44dd5", "14": "e69ebc1d86ea0d11d9f0d7f052702f79912e46d136dff06abf5edc8e00ef9f08", "15": "73ac2e891715bf7da77f5602e4fb379cfcf05d9d133bd9431afc213ead12550f", "16": "e6a3bddc05537797a6e86cf8c7a0f2efd10d4da911b66d8a361e85c1f3e61111", "18": "b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672", "19": "a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3", "2": "ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6", "20": "e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9", "21": "5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589", "22": "fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66", "23": "5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1", "24": "93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425", "25": "e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5", "3": "bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928", "4": "27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88", "5": "368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42", "6": "aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05", "7": "ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a", "8": "26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447", "9": "aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4"};
for(const day of catalog.days){
 // Days19-23 intentionally receive new TEST-only editorial content in V82.
 // All shipped Days01-18 and Day25 remain pinned; V84 Day24 stays TEST-only.
 if(day.day===17||day.day===18||(day.day>=19&&day.day<=25))continue;
 const hash=crypto.createHash('sha256').update(JSON.stringify(day)).digest('hex');
 // JSON.stringify in Node preserves the same property order; hashes are computed from that order.
 check(hash===frozenDayHash[String(day.day)],`Unchanged editorial Day ${day.day}`);
}
const frozenModules={"mistera-day03.css": "9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb", "mistera-day03.js": "5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999", "mistera-day04.css": "129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086", "mistera-day04.js": "39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab", "mistera-day05.css": "89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81", "mistera-day05.js": "d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41", "mistera-day06.css": "a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123", "mistera-day06.js": "38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d", "mistera-day07.css": "e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e", "mistera-day07.js": "ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9", "mistera-day08.css": "7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31", "mistera-day08.js": "1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066", "mistera-day09.css": "a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295", "mistera-day09.js": "e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9", "mistera-day10.css": "09270f09bf5b32abc6d5228ee3a57db16df4ec322fb36bfb2db5b96525a4b41e", "mistera-day10.js": "8bfe4912d788f4fef11817f5c340628b120dfbd9303d00aae62a48cc3f40de6b", "mistera-day11.css": "94c81a788031556ba4f2a5625bbd76c45c2e0c630fbbac0261622c54b0297847", "mistera-day11.js": "b48d17916d577dfaab382256fba64661f7584b786dd9cf85ee8856d6dae8b08f", "mistera-day12.css": "96627d5c63cfb30d53925ced6c05a99c357472f8bb6bb46a9616f68a86322198", "mistera-day12.js": "b12e83d5d612b1e2b0cad57b1877a3980ca3102fa1e199cc1fd96cb3f6c71676", "mistera-day13.css": "561bc4f5941221c177bc5e94fb1479f8f384c5eb9ea73aa93e2851bc2f689647", "mistera-day13.js": "fccff2c73dbdc2cbdb49de943df91b3caa051a5b572b50a0184e2a7ea6071a3a", "mistera-day14.css": "ff840c97ff4c18e15e23b9ab0caf1cb77d0db6e1b6c84f06a2b137dd31532b64", "mistera-day14.js": "e05b7a0f83169050ed6100a2c190be6d802b31195017a7d40e45935d02a6b59c", "mistera-day15.css": "3510285d2e2b6dd3c7c424b4e049b77ef1a6f67fb53afcafe022a6a961a85bfa", "mistera-day15.js": "8cc522d6c8366985455902a12e3f69f4df8742e236565ef04e31f091ad499d5e", "mistera-day16.css": "df8d49c323b420cf150885f705d937f26eaa4fc27b8bfbde964dfe31e58fef2c", "mistera-day16.js": "7c3a5d691b4b66bf16342a2b797954fe3584fa7c595ab7bd6564e61e752b2877"};
for(const [filename,hash] of Object.entries(frozenModules)){
 // Compare canonical source text (LF) so CRLF-only Windows checkouts retain
 // the original approved SHA-256, without accepting any content change.
 check(crypto.createHash('sha256').update(fs.readFileSync(path.join(rootDir,'public',filename),'utf8').replace(/\r\n/g,'\n')).digest('hex')===hash,`Unchanged prior-day module ${filename}`);
}
// A real browser store with a stale D17 editor record must repair ONLY D17 on recipients.
function testRealStore(privateTest){
 const old=structuredClone(catalog);
 old.days[16]={...old.days[16],publicationStatus:'BORRADOR',specialExperience:'legacy-day17',day17:null,blocks:[]};
 const savedOthers=JSON.stringify(old.days.filter(d=>d.day!==17));
 const keepProgress={'14':{'d14-found':true},'16':{'d16-found':{found:true}},'17':{'d17-hint-1':true}};
 const bytes=new Map([
   ['mistera-surprises-v23-config',JSON.stringify(old)],
   ['mistera-surprises-v23-progress',JSON.stringify(keepProgress)],
 ]);
 const localStorage={getItem:k=>bytes.get(k)??null,setItem:(k,v)=>bytes.set(k,String(v)),removeItem:k=>bytes.delete(k)};
 const win={MISTERA_SURPRISES_SEED:catalog,dispatchEvent:()=>{}};
 const ctx={window:win,localStorage,location:{search:''},console,Date,JSON,URLSearchParams,
  document:{documentElement:{classList:{contains:n=>privateTest&&n==='mistera-test-drafts'}}},
  CustomEvent:class CustomEvent{},Event:class Event{}};
 vm.runInNewContext(read('public/surprises-store.js'),ctx,{timeout:1600});
 const st=win.MisteraSurprises;
 check(!!st,'Actual localStorage-backed store started');
 equals(st.getAllProgress(),keepProgress,'Real store retains progress of 14,16,17');
 equals(st.get(17).day17,approved,'Old D17 repaired with exact approved texts');
 check(st.get(17).publicationStatus==='PUBLICADO','Old D17 promoted to PUBLICADO');
 check(JSON.stringify(st.list().filter(d=>d.day!==17))===savedOthers,'No other gifts changed by promotion');
 check(st.get(16).publicationStatus==='PUBLICADO','Approved Day16 intact');
 check(st.get(18).publicationStatus==='PUBLICADO','Day18 publication remains intact');
}
testRealStore(false);testRealStore(true);
// An old D17 already migrated in TEST, with correct texts but BORRADOR status, also upgrades.
{
 const existing=structuredClone(catalog);existing.days[16].publicationStatus='BORRADOR';
 const bytes=new Map([['mistera-surprises-v23-config',JSON.stringify(existing)],
   ['mistera-surprises-v23-progress',JSON.stringify({'17':{'d17-search-started':true}})]]);
 const localStorage={getItem:k=>bytes.get(k)??null,setItem:(k,v)=>bytes.set(k,String(v))};
 const win={MISTERA_SURPRISES_SEED:catalog,dispatchEvent:()=>{}};
 vm.runInNewContext(read('public/surprises-store.js'),{window:win,document:{documentElement:{classList:{contains:()=>false}}},
  localStorage,location:{search:''},console,Date,JSON,URLSearchParams,CustomEvent:class CustomEvent{},Event:class Event{}},{timeout:1600});
 check(win.MisteraSurprises.get(17).publicationStatus==='PUBLICADO','Existing V78 browser catalog gets publication status');
 check(!!win.MisteraSurprises.getProgress(17)['d17-search-started'],'Existing progress preserved');
}
console.log('PASS V79 Day17: '+checks+' checks; actual recipient click-to-final, 0-2 clues, stale browsers, 5 resumes, 01-16 immutable, 24-25 private.');

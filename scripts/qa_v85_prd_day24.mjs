#!/usr/bin/env node
/* V85: read-only promoted Day24 production QA. Exact approved text, real
 * navigation/confirmation, old-browser repair, source/compiled integrity, Day25 privacy.
 * No deployment, network calls or database writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const text=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const data=f=>JSON.parse(text(f));
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
const APPROVED=data('scripts/qa_v84_approved_day24.json');
const FROZEN=data('scripts/qa_v84_baseline.json');
const SOURCE=data('public/content/sorpresas-2026.json');
const SOURCE_JS=JSON.parse(text('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
const HIST=data('scripts/published-history.json').days;
let checks=0;
function ok(condition,desc){assert.ok(condition,desc);checks++;}
function same(actual,expected,desc){assert.deepEqual(actual,expected,desc);checks++;}
const clone=a=>JSON.parse(JSON.stringify(a));
const D=SOURCE.days[23];
same(SOURCE,SOURCE_JS,'Source JS and JSON match exactly');
ok([24,25].some(n=>JSON.stringify(HIST)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),'History is cumulative 01–24 or 01–25 after actual PRD');
for(let i=0;i<25;i++)if(i!==23&&i!==24){
  // Canonical recursive sorted hashing of protected previous records.
  const canonical=v=>JSON.stringify(v,(k,value)=>value&&typeof value==='object'&&!Array.isArray(value)
    ? Object.keys(value).sort().reduce((o,key)=>(o[key]=value[key],o),{}) : value);
  ok(sha(canonical(SOURCE.days[i]))===FROZEN[String(i+1)],`Day${i+1} immutable`);
}
for(let i=0;i<23;i++)ok(SOURCE.days[i].publicationStatus==='PUBLICADO',`Day${i+1} published`);
ok(D.day===24 && D.date==='2026-12-24' && D.unlockAt==='2026-12-24T00:00:00-05:00','Day24 original date and unlock');
ok(D.publicationStatus==='PUBLICADO' && D.specialExperience==='night-before-christmas-day24-v84','Day24 explicitly approved for PRD');
ok(D.blocks.length===1&&D.blocks[0].id==='d24-discovery'&&D.blocks[0].type==='physical','Existing physical gift completion block');
same(D.day24,APPROVED,'All Day24 text, punctuation, typography markers and emoji exact');
ok(D.audioBehavior==='inherit'&&D.minigameType==='none','No new audio or minigames');
ok(!Object.keys(D.day24).some(k=>/image|video|audio|day25|nextGift/i.test(k)),'No gift identity or Day25 disclosure');
ok(SOURCE.days[24].publicationStatus==='PUBLICADO','Day25 separately approved for PRD in V91');
const html=text('public/index.html');
ok(html.includes('mistera-day24.css?v=85')&&html.includes('mistera-day24.js?v=85'),'Day24 CSS/JS versioned for PRD');
ok((html.match(/day24=85/g)||[]).length===4,'Four V85 Day24 cache keys');
ok(text('public/mistera-day24.css').includes('#surprise-dialog:has(.m24-root)'),'Scoped responsive Day24 CSS');
ok(text('public/mistera-day24.js').includes('m15-envelope')&&text('public/mistera-day24.js').includes('m15-letter-sheet'),'Reuses Day15 envelope and paper');
ok(!/innerHTML|new Audio|<video|<img|Día 25|day25/iu.test(text('public/mistera-day24.js')),'Module has no injection, multimedia or future references');
ok(text('scripts/ci_build_test.sh').includes('qa_v85_prd_day24.mjs --verify-private-test-build'),'TEST CI validates Day24 after promotion');
ok(text('scripts/ci_build_prd.sh').includes('qa_v85_prd_day24.mjs --verify-prd-build'),'PRD CI validates approved Day24');

function node(tag){
  const item={tagName:tag.toUpperCase(),textContent:'',className:'',children:[],attrs:{},listeners:{},dataset:{},
    type:'',hidden:false,disabled:false,isConnected:true,style:{},scrollTop:0,tabIndex:0,
    append(...children){this.children.push(...children);},replaceChildren(...children){this.children=[...children]},
    addEventListener(event,fn){this.listeners[event]=fn},setAttribute(name,value){this.attrs[name]=value},
    click(){if(!this.disabled&&!this.hidden)this.listeners.click?.()},querySelectorAll(){return []},
    closest(selector){return selector==='#surprise-dialog'?this._dialog:null}};
  const cls={add(k){if(!item.className.split(' ').includes(k))item.className=(item.className+' '+k).trim()},
    contains(k){return item.className.split(' ').includes(k)}};
  item.classList=cls;
  return item;
}
const walk=n=>[n,...(n.children||[]).flatMap(walk)];
const inClass=(r,css)=>walk(r).filter(n=>n.className?.split(' ').includes(css));
const flat=n=>(n.textContent||'')+(n.children||[]).map(flat).join('');
const click=(r,label)=>{const el=walk(r).find(x=>x.tagName==='BUTTON'&&x.textContent===label&&!x.disabled&&!x.hidden);ok(!!el,`Button ${label} available`);el.click();};

function component({progress={},preview=false,stage=null}={}){
  const receipts=clone(progress);
  const old=clone(progress);
  const host=node('div');host._dialog=node('dialog');
  const store={getProgress(d){return receipts[String(d)]||{};},complete(d,key,value){(receipts[String(d)]??={})[key]=value}};
  const pending=[];let nextTimer=0;
  const window={MisteraSurprises:store,matchMedia:()=>({matches:false})};
  const document={createElement:node,createTextNode:t=>node('#text')};
  document.createTextNode=t=>{const n=node('#text');n.textContent=t;return n};
  const context={window,document,Date,JSON,Array,Object,String,Number,Math,console,
    setTimeout(fn){const id=++nextTimer;pending.push({id,fn,cleared:false});return id;},
    clearTimeout(id){const p=pending.find(v=>v.id===id);if(p)p.cleared=true}};
  vm.createContext(context);
  vm.runInContext(text('public/mistera-day24.js'),context,{timeout:1800});
  const previewProgress=preview?clone(progress['24']||{}):{};
  const opts={preview,previewProgress};
  function mount(){const success=window.MisteraDay24.mount(24,host,D,opts);ok(success,'Day24 module mounts');}
  function reopen(){window.MisteraDay24.stop();mount();}
  function phase(){return (preview?previewProgress:receipts['24'])?.['d24-current-view']?.phase;}
  function found(){return (preview?previewProgress:receipts['24'])?.['d24-found'];}
  function finishAnimation(){const p=pending.shift();ok(!!p&&!p.cleared,'Envelope opening timer active');p.fn();}
  const current=()=>host.children[0];
  const paragraphs=()=>inClass(host,'m24-paragraph').map(flat);
  const letter=()=>inClass(host,'m24-letter-paragraph').map(flat);
  const title=()=>inClass(host,'m24-message-title').map(flat);
  const otherSafe=()=>Object.entries(old).every(([k,value])=>k==='24'||JSON.stringify(receipts[k])===JSON.stringify(value));
  if(stage){receipts['24']={'d24-current-view':{phase:stage,at:10}};}
  return {host,store,receipts,window,mount,reopen,phase,found,finishAnimation,
    current,paragraphs,letter,title,otherSafe,previewProgress};
}
function flow(){
  const others={'6':{'d06-heart-1-discovered':true},'15':{'d15-current-view':{phase:'letter'}},
    '18':{'d18-found':{found:true}},'19':{'d19-found':{found:true}},'23':{'d23-found':{found:true}},
    '25':{'test':true}};
  const c=component({progress:others});c.mount();
  same(c.paragraphs(),APPROVED.welcome.map(l=>l.replaceAll('**','')),'Welcome exact prose');
  same(inClass(c.host,'m24-paragraph').flatMap(n=>walk(n).filter(x=>x.tagName==='STRONG').map(flat)),
       [APPROVED.welcome[0].replaceAll('**',''),APPROVED.welcome[4].replaceAll('**','')], 'Welcome approved bold');
  same(inClass(c.host,'m24-paragraph').filter(x=>inClass(x,'never').length).length,0,'No phantom decoration');
  ok(!c.found() && c.otherSafe(),'Opening cannot mark found or change other days');
  click(c.host,APPROVED.labels.start);
  same(c.phase(),'message1','First card only');same(c.title(),[APPROVED.messages[0].title],'Message1 heading');
  same(c.paragraphs(),[APPROVED.messages[0].title,APPROVED.messages[0].body],'Message1 exact');
  ok(!flat(c.host).includes(APPROVED.messages[1].body),'Message2 not revealed early');
  click(c.host,APPROVED.labels.next);
  same(c.phase(),'message2','Message2 phase');same(c.paragraphs(),[APPROVED.messages[1].title,APPROVED.messages[1].body],'Message2 typo preserved');
  c.reopen();same(c.phase(),'message2','Reopening Message2 preserves progress');
  click(c.host,APPROVED.labels.next);
  same(c.phase(),'message3','Message3 phase');same(c.paragraphs(),[APPROVED.messages[2].title,APPROVED.messages[2].body],'Message3 exact');
  click(c.host,'← '+APPROVED.labels.back);
  same(c.phase(),'message2','Back from message3');
  click(c.host,APPROVED.labels.next);click(c.host,APPROVED.labels.letter);
  same(c.phase(),'envelope','Envelope visible, not opened automatically');
  ok(inClass(c.host,'m15-envelope').length===1&&inClass(c.host,'m15-envelope-flap').length===1,'Day15 actual envelope layers');
  ok(!flat(c.host).includes(APPROVED.letter[2]),'Letter hidden before opening');
  c.reopen();same(c.phase(),'envelope','Envelope stage persists');
  click(c.host,APPROVED.labels.envelope);
  ok(inClass(c.host,'m15-envelope--opening').length===1,'Opening animation engaged');
  same(c.phase(),'envelope','No early jump until envelope opens');
  c.finishAnimation();same(c.phase(),'letter','Envelope transitions to letter');
  same(c.letter(),APPROVED.letter.map(l=>l.replaceAll('**','')),'11 letter paragraphs exact');
  ok(inClass(c.host,'m24-letter-sheet').length===1,'Scrollable letter sheet present');
  ok(flat(inClass(c.host,'m24-letter-sheet')[0]).indexOf(APPROVED.letter[10].replaceAll('**','')) < flat(inClass(c.host,'m24-letter-sheet')[0]).indexOf(APPROVED.labels.continue), 'Continue after the signature');
  c.reopen();same(c.letter(),APPROVED.letter.map(l=>l.replaceAll('**','')),'Letter restored after reopen');
  ok(!c.found(),'Reading never marks gift found');
  click(c.host,APPROVED.labels.continue);same(c.phase(),'gift','Gift stage');
  same(c.paragraphs(),APPROVED.gift.map(l=>l.replaceAll('**','')),'Gift message exact');
  ok(!flat(c.host).includes(APPROVED.final[0].replaceAll('**','')),'No finale until confirmation');
  c.reopen();same(c.phase(),'gift','Gift stage persists without marking found');
  ok(!c.found() && c.otherSafe(),'No other days or gift receipt changed');
  click(c.host,APPROVED.labels.found);
  same(c.phase(),'final','Final stage after explicit found');
  ok(c.found()?.found===true,'Found receipt saved only on click');
  ok(c.receipts['24']['d24-discovery']?.found===true,'Original physical completion block receipt');
  same(c.paragraphs(),APPROVED.final.map(l=>l.replaceAll('**','')),'Final text exact');
  c.reopen();same(c.phase(),'final','Final resumed on reload');
  same(c.paragraphs(),APPROVED.final.map(l=>l.replaceAll('**','')),'Final remains readable');
  click(c.host,'← '+APPROVED.labels.back);same(c.phase(),'gift','Final permits return to gift');
  ok(!walk(c.host).some(n=>n.tagName==='BUTTON'&&n.textContent===APPROVED.labels.found),'Gift not marked twice');
  click(c.host,'← '+APPROVED.labels.back);same(c.phase(),'letter','Gift permits letter reread');
  ok(c.otherSafe(),'Other-day progress including Day25 remains unmodified');
  // Stop cancels a pending opening when the user leaves mid-animation.
  const pending=component({stage:'envelope'});pending.mount();click(pending.host,APPROVED.labels.envelope);pending.window.MisteraDay24.stop();
  ok(pending.phase()==='envelope','Closing mid-envelope does not advance stage');
}
flow();
for(const phase of ['welcome','message1','message2','message3','envelope','letter','gift']){
  const c=component({stage:phase});c.mount();same(c.phase(),phase,`${phase} reload restored`);
  ok(!c.found(),`${phase} reload cannot complete gift`);
}
{const p=component({progress:{'24':{'d24-found':{found:true,at:123},'d24-current-view':{phase:'final',at:123}}}});p.mount();same(p.phase(),'final','Finished device resumes final');}
{const p=component({preview:true});p.mount();click(p.host,APPROVED.labels.start);ok(p.previewProgress['d24-current-view']?.phase==='message1','Preview writes to previewProgress only');ok(!p.receipts['24'],'Preview does not persist into real progress');}

function storeMigration(privateTest){
  const legacy=clone(SOURCE);const oldDay=clone(legacy.days[23]);
  legacy.days[23]={...oldDay,specialExperience:'old-video-day24',day24:null};
  const progress={'10':{'d10-found':{found:true}},'23':{'d23-found':{found:true}},'24':{'d24-current-view':{phase:'message2',at:1}}};
  const map=new Map([['mistera-surprises-v23-config',JSON.stringify(legacy)],['mistera-surprises-v23-progress',JSON.stringify(progress)]]);
  const localStorage={getItem(k){return map.get(k)||null},setItem(k,v){map.set(k,v)},removeItem(k){map.delete(k)}};
  const document={documentElement:{classList:{contains:k=>privateTest&&k==='mistera-test-drafts'}}};
  const window={MISTERA_SURPRISES_SEED:clone(SOURCE),dispatchEvent() {}};
  const cx={window,document,localStorage,console,JSON,Date,Object,Number,Array,String,URLSearchParams,
    location:{search:''},indexedDB:{open(){}},Blob:class Blob{},Math};
  vm.createContext(cx);vm.runInContext(text('public/surprises-store.js'),cx,{timeout:2200});
  const c=clone(window.MisteraSurprises.getAll());
  same(c.days.slice(0,23),SOURCE.days.slice(0,23),'Migration cannot modify Days01–23');
  same(c.days[24],SOURCE.days[24],'Migration cannot modify Day25');
  same(c.days[23],D,'TEST and PRD repair only approved Day24 editorial record');
  same(clone(window.MisteraSurprises.getAllProgress()),progress,'Migration cannot change receipts');
}
storeMigration(true);storeMigration(false);

function assess(p,mode){
  const cat=data(p+'content/sorpresas-2026.json');
  const html=text(p+'index.html');
  const privateBundle=mode==='private';
  const mod='mistera-day24.js',css='mistera-day24.css';
  same(cat.days.map(x=>x.publicationStatus),Array(25).fill('PUBLICADO'),`${mode}: exactly 01-24 published`);
  for(let i=0;i<23;i++){
    const before=SOURCE.days[i],after=cat.days[i];
    ok(after.day===before.day&&after.publicationStatus==='PUBLICADO',`${mode}: prior Day${i+1} published`);
    if(privateBundle)same(after,before,`${mode}: Day${i+1} unchanged editorial record`);
    else {
      same(after.specialExperience,before.specialExperience,`${mode}: prior Day${i+1} renderer unchanged`);
      for(const key of ['cinema','combo','anniversary','day04','day06','day07','day08','day09','day10','day11','day12','day13','day14','day15','day16','day17','day18','simpleGift']){
        if(Object.hasOwn(before,key))same(after[key],before[key],`${mode}: Day${i+1} ${key} approved text`);
      }
    }
  }
  const d24=cat.days[23];
  ok(d24.publicationStatus==='PUBLICADO'&&d24.specialExperience==='night-before-christmas-day24-v84',`${mode}: Day24 published with correct renderer`);
  same(d24.day24,APPROVED,`${mode}: exact Day24 approved words/emojis/bold`);
  same(d24.unlockAt,'2026-12-24T00:00:00-05:00',`${mode}: Peru time correct`);
  ok(fs.existsSync(path.join(ROOT,p+mod))&&fs.existsSync(path.join(ROOT,p+css)),`${mode}: Day24 module and CSS shipped`);
  ok(sha(fs.readFileSync(path.join(ROOT,p+mod)))===sha(fs.readFileSync(path.join(ROOT,'public',mod))),`${mode}: approved Day24 module byte identical`);
  ok(sha(fs.readFileSync(path.join(ROOT,p+css)))===sha(fs.readFileSync(path.join(ROOT,'public',css))),`${mode}: approved Day24 CSS byte identical`);
  ok(html.includes('mistera-day24.js?v=85')&&html.includes('mistera-day24.css?v=85'),`${mode}: V85 module and CSS referenced`);
  ok((html.match(/day24=85/g)||[]).length===4,`${mode}: four V85 cache keys`);
  const c25=cat.days[24];
  if(privateBundle){
    same(c25,SOURCE.days[24],`${mode}: Day25 original private source`);
    ok(html.includes('mistera-test-drafts'),`${mode}: private TEST explicitly marked`);
  }else{
    ok(c25.publicationStatus==='PUBLICADO' && c25.specialExperience==='true-finale-day25-v86',`${mode}: Day25 approved`);
    ok(!fs.existsSync(path.join(ROOT,p+'assets/sorpresas/dia-25')),`${mode}: no public Day25 video assets`);
    ok(!html.includes('mistera-test-drafts')&&!html.includes('surprise-drafts.js'),`${mode}: no preview/editor`);
    for(const name of ['content/sorpresas-2026.json','data/sorpresas-2026.js']){
      ok(!/Un detalle para siempre|Posible collar|collar por confirmar/i.test(text(p+name)),`${mode}: no unapproved editorial content`);
    }
  }
  if(mode==='prd'){
    ok(html.includes('mistera-prd')&&!html.includes('mistera-pruebas'),`PRD: no simulation or editor`);
    ok(text(p+'app.js').includes('const MISTERA_TEST_MODE = false;'),`PRD: date simulation disabled`);
    ok(!fs.existsSync(path.join(ROOT,p+'editor')),`PRD: editor directory absent`);
    ok(!fs.existsSync(path.join(ROOT,p+'db'))&&!fs.existsSync(path.join(ROOT,p+'functions')),`PRD: no DB or backend bundled`);
  }
  ok(text(p+'app.js').includes('publishedDay24'),`${mode}: published house open authorization`);
  ok(text(p+'surprises-experience.js').includes('publishedDay24')&&text(p+'surprises-experience.js').includes('window.MisteraDay24.mount'),`${mode}: seed-based PRD renderer present`);
  ok(text(p+'surprises-store.js').includes('V85: migrate only Day24'),`${mode}: browser migration included`);
}
if(process.argv.includes('--verify-private-test-build'))assess('.deploy/test/','private');
if(process.argv.includes('--verify-public-test-build'))assess('.deploy/test/','public');
if(process.argv.includes('--verify-prd-build'))assess('.deploy/prd/','prd');

// Run the ACTUAL packaged PRD house-open method and its router with stale
// local/editor Day24. A status flag alone is not a working release.
function recipientFlow(p){
  const cat=data(p+'content/sorpresas-2026.json');
  const receipts={'10':{'d10-found':{found:true}},'23':{'d23-found':{found:true}}};
  const before=JSON.stringify(receipts);
  const stale={...clone(cat.days[23]),publicationStatus:'BORRADOR',specialExperience:'old-video-day24',day24:null,blocks:[]};
  const store={get(day){return day===24?stale:cat.days[day-1]},getSeed(day){return clone(cat.days[day-1])},
    getProgress(day){return receipts[String(day)]||{}},complete(day,key,value){(receipts[String(day)]??={})[key]=value},
    isCompleted(day,key){return !!receipts[String(day)]?.[key]}};
  const el={};for(const id of ['surprise-draft-content','dialog-kicker','dialog-title','dialog-copy','surprise-dialog','toast'])el[id]=node('div');
  const pending=[];
  const doc={documentElement:{classList:{contains:x=>false}},createElement:node,createTextNode:t=>{const n=node('#text');n.textContent=t;return n},getElementById:id=>el[id]||node('div')};
  const win={MisteraSurprises:store,matchMedia:()=>({matches:false}),__misteraAudio:{playInteractionSound(){}}};
  const cx={window:win,document:doc,console,JSON,Date,Number,Math,Object,Array,String,URL,URLSearchParams,
    root:doc.documentElement,opened:new Set(),MISTERA_TEST_MODE:false,houseIsUnlocked:()=>true,
    openDockBecauseLocked:()=>{throw Error('Unexpected locked Day24')},notify:()=>{},persist:()=>{},render:()=>{},
    closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>{cx.shown=true},
    unlockedTree:()=>false,$:id=>el[id]||node('div'),selectedDay:null,dialogKind:'house',
    setTimeout(fn){pending.push(fn);return pending.length},clearTimeout() {}};
  vm.createContext(cx);
  vm.runInContext(text(p+'mistera-day24.js'),cx,{timeout:1800});
  vm.runInContext(text(p+'surprises-experience.js'),cx,{timeout:1800});
  const app=text(p+'app.js');const first=app.indexOf('function openHouse(day){'),last=app.indexOf('\nfunction openFinal(){',first);
  ok(first>=0&&last>first,`${p}: real openHouse method located`);
  vm.runInContext(app.slice(first,last)+'\nthis.realHouse=openHouse;',cx,{timeout:1800});
  cx.realHouse(24);ok(cx.shown===true,`${p}: stale Day24 still opens dialog`);
  const host=el['surprise-draft-content'];
  ok(flat(host).includes(APPROVED.welcome[0].replaceAll('**','')),`${p}: approved welcome rendered, not old video`);
  ok(!receipts['24']?.['d24-found'],`${p}: opening is not automatic completion`);
  click(host,APPROVED.labels.start);ok(flat(host).includes(APPROVED.messages[0].body),`${p}: recipient sees message 1`);
  click(host,APPROVED.labels.next);click(host,APPROVED.labels.next);
  click(host,APPROVED.labels.letter);
  ok(inClass(host,'m15-envelope').length===1,`${p}: animated envelope reused`);
  click(host,APPROVED.labels.envelope);
  ok(pending.length===1,`${p}: letter awaits interaction`);
  pending.shift()();
  ok(flat(host).includes(APPROVED.letter[2]),`${p}: real signed letter rendered`);
  click(host,APPROVED.labels.continue);ok(flat(host).includes(APPROVED.gift[2]),`${p}: gift instructions only after letter`);
  click(host,APPROVED.labels.found);
  ok(flat(host).includes(APPROVED.final[1]),`${p}: final visible after explicit found`);
  ok(receipts['24']?.['d24-found']?.found && receipts['24']?.['d24-discovery']?.found,`${p}: Day24 completion stored`);
  ok(JSON.stringify(Object.fromEntries(Object.entries(receipts).filter(([n])=>n!=='24')))===before,`${p}: all other days' progress untouched`);
  // Refresh the native dialog in the same context, preserving the receipt.
  win.MisteraExperience.show(24);
  ok(flat(host).includes(APPROVED.final[1]),`${p}: reopens at final after receipt persisted`);
}
if(process.argv.includes('--verify-prd-build'))recipientFlow('.deploy/prd/');
if(process.argv.includes('--verify-public-test-build'))recipientFlow('.deploy/test/');
console.log(`PASS V85 Day24: ${checks} assertions (approved text, envelope, eight stages, persistence, stale browsers, Days01-23 frozen, Day25 private, recipient PRD).`);

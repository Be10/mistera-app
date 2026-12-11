#!/usr/bin/env node
/* V47 Day04 regression. Read-only: never calls Cloudflare or writes D1. */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => fs.readFileSync(path.join(ROOT,name),'utf8');
const hash = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const config = JSON.parse(read('public/content/sorpresas-2026.json'));
const seed = JSON.parse(read('public/data/sorpresas-2026.js').split('= ',1)[1] || read('public/data/sorpresas-2026.js').split('= ')[1].replace(/;\s*$/,''));
const originalDayHashes = {"1": "45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45", "2": "ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6", "3": "bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928", "5": "6c52297a1e75a75313ac01309ee76e2ece1e67f45c6f227d171cdec6a38d8d41", "6": "80e660baf595a78e92d7d9dbb9993f606a5782993ca0c6f2047c969793752918", "7": "f3a1ea3abad5911cb035e9f1993dcb44432e68a1247d84268c4f38749963d9ac", "8": "c255fe2c6828c1fe1b7d08aec2f2073291793f5e61dac6d5a24206a941af57f4", "9": "aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4", "10": "6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec", "11": "88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03", "12": "f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002", "13": "3a513fe454bf021f70ce40f71c8530969af8cb80c70d9d161df8dd5fb7890cc1", "14": "36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263", "15": "4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37", "16": "921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c", "17": "a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a", "18": "b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672", "19": "a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3", "20": "e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9", "21": "5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589", "22": "fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66", "23": "5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1", "24": "93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425", "25": "e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"};
const day4 = config.days[3];
assert.equal(config.days.length,25);
assert.deepEqual(config.days,seed.days);
for (let n=1;n<=25;n++) if(n!==4 && n!==5 && n!==6 && n!==7 && n!==8) { // Days 05-07 have separate regression tests
  assert.equal(hash(config.days[n-1]),originalDayHashes[n],`Previously approved Day ${n} was modified`);
}
assert.deepEqual(config.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),[1,2,3,4,5,6,7,8,9,10,11,12]);
assert.equal(day4.publicationStatus,'PUBLICADO','Day04 is explicitly approved for PRD');
assert.equal(day4.specialExperience,'secret-day04-v47');
assert.equal(day4.audioBehavior,'inherit');
assert.deepEqual(day4.mediaPending,[]);
assert.equal(day4.day04.hints.length,3);
assert.equal(day4.day04.labels.reveal,'Descubrir sorpresa');
assert.equal(day4.day04.labels.hint,'Ver pista');
assert.equal(day4.day04.labels.found,'Ya lo encontr\u00e9 \u2764\ufe0f');
assert(!/si nos dejan|jim\u00e9nez|songTitle|artist|mediaLabel|disclaimer/i.test(JSON.stringify(day4)),'Removed Day04 song or editorial text still present');
const html=read('public/index.html');
for(const f of ['mistera-day04.js','mistera-day04.css'])
  assert(html.includes(f+'?v=47'),`Missing Day04 asset: ${f}`);
for(const [f,v] of [['app.js','45'],['surprises-store.js','45'],['surprises-experience.js','44'],['data/sorpresas-2026.js','45']])
  assert(html.includes(f+'?v='+v+'&amp;day04=47'),`Missing cache-bust for ${f}`);
const css=read('public/mistera-day04.css');
assert(css.includes('m04-reveal-button[hidden]')&&css.includes('prefers-reduced-motion'));
assert(css.includes('max-width:380px'),'Mobile rule missing');
const app=read('public/app.js');
const experience=read('public/surprises-experience.js');
assert(app.includes("privateDay04=privateDrafts && day===4"));
assert(experience.includes("window.MisteraDay04.mount(day,wrap,d"));
assert(experience.includes('window.MisteraDay04?.stop?.()'));
const builder=read('scripts/build_worker_release.mjs');
assert(builder.includes('!privateTest && !approved.has(4)'));
assert(builder.includes("'mistera-day04.js','mistera-day04.css'"));

const events=[];
const storage=new Map();
const baseline=JSON.parse(read('public/content/sorpresas-2026.json'));
const localDraft=structuredClone(baseline);
localDraft.days[3]={day:4,publicationStatus:'BORRADOR',specialExperience:null,blocks:[]};
storage.set('mistera-surprises-v23-config',JSON.stringify(localDraft));
storage.set('mistera-special-days-v33-migrated',JSON.stringify({version:33}));
storage.set('mistera-day03-v44-migrated',JSON.stringify({version:44}));
storage.set('mistera-day03-v45-migrated',JSON.stringify({version:45}));
storage.set('mistera-surprises-v23-progress',JSON.stringify({'2':{'d02-hints':2}}));
const window={MISTERA_SURPRISES_SEED:baseline,dispatchEvent:ev=>events.push(ev)};
const document={documentElement:{classList:{contains:x=>x==='mistera-test-drafts'}}};
const storageAPI={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
const storeCtx={window,document,localStorage:storageAPI,location:{search:''},URLSearchParams,JSON,Date,console,structuredClone,
  CustomEvent:class{constructor(type,detail){this.type=type;this.detail=detail?.detail}},Event:class{constructor(type){this.type=type}}};
vm.runInNewContext(read('public/surprises-store.js'),storeCtx);
const S=window.MisteraSurprises;
assert.deepEqual(S.get(4),day4,'Only Day04 must migrate from stale TEST draft');
for(let i=1;i<=25;i++)if(i!==4)assert.deepEqual(S.get(i),localDraft.days[i-1]);
assert.equal(S.getProgress(2)['d02-hints'],2);

class Element {
  constructor(tag='div'){
    this.tagName=tag.toUpperCase();this.className='';this.children=[];this.attrs={};this.dataset={};
    this.events={};this.hidden=false;this.isConnected=true;this._text='';
    this.classList={
      add:(name)=>{if(!this.className.split(/\s+/).includes(name))this.className=(this.className+' '+name).trim();},
      contains:(name)=>this.className.split(/\s+/).includes(name)
    };
  }
  set textContent(value){this._text=String(value);this.children=[];}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this._text='';this.children=[...children];}
  setAttribute(name,value){this.attrs[name]=String(value);}
  addEventListener(type,callback){(this.events[type]||=[]).push(callback);}
  click(){for(const listener of this.events.click||[])listener({target:this});}
}
function find(node,predicate){if(predicate(node))return node;for(const child of node.children||[]){const match=find(child,predicate);if(match)return match;}return null;}
function gather(node,predicate){return [ ...(predicate(node)?[node]:[]),...(node.children||[]).flatMap(child=>gather(child,predicate))];}
let now=0,nextId=0;
const timers=new Map();
function setTimeoutFake(fn,ms){const id=++nextId;timers.set(id,{at:now+ms,fn});return id;}
function clearTimeoutFake(id){timers.delete(id);}
function advance(ms){const end=now+ms;let guard=0;
  while(1){let selected=null;
    for(const [id,t] of timers)if(t.at<=end && (!selected || t.at<selected.t.at))selected={id,t};
    if(!selected)break;
    assert(++guard<1000,'Timer loop');now=selected.t.at;timers.delete(selected.id);selected.t.fn();
  }now=end;
}
const doc={createElement:tag=>new Element(tag)};
const playCtx={window:{MisteraSurprises:S,matchMedia:()=>({matches:false})},document:doc,Date,
  setTimeout:setTimeoutFake,clearTimeout:clearTimeoutFake,requestAnimationFrame:fn=>setTimeoutFake(fn,16)};
vm.runInNewContext(read('public/mistera-day04.js'),playCtx);
const game=playCtx.window.MisteraDay04;
assert(game?.mount && game?.stop);
const host=new Element('div');
const keyLabel=label=>find(host,n=>n.tagName==='BUTTON'&&n.textContent===label);
const classNodes=cls=>gather(host,n=>n.classList?.contains(cls));
assert(game.mount(4,host,day4));
let reveal=keyLabel(day4.day04.labels.reveal);
assert(reveal && reveal.hidden);
advance(519);assert(reveal.hidden,'Reveal button appeared before text');
assert.equal(!!S.getProgress(4)['d04-intro-visible'],false);
advance(1);assert(S.getProgress(4)['d04-intro-visible'],'Intro text was not saved as visible');
advance(2999);assert(reveal.hidden,'Reveal button appeared before 3 seconds elapsed');
advance(1);assert(!reveal.hidden,'Reveal button did not appear after 3 seconds');
assert(S.getProgress(4)['d04-reveal-ready'],'Reveal readiness was not saved');
game.stop();host.replaceChildren();assert(game.mount(4,host,day4));
reveal=keyLabel(day4.day04.labels.reveal);assert(reveal&&!reveal.hidden,'Reveal delay repeated on reopen');
reveal.click();
assert(S.getProgress(4)['d04-search-started'],'Search start was not persisted');
assert(host.textContent.includes(day4.day04.search));
assert.equal(classNodes('m33-hint-note').length,0,'Hints must initially be hidden');
assert(keyLabel(day4.day04.labels.found),'Found button absent when zero hints');
let hint=keyLabel(day4.day04.labels.hint);
hint.click();hint.click();
assert.equal(classNodes('m33-hint-note').length,2);
assert.equal(S.getProgress(4)['d04-hint-1'],true);
assert.equal(S.getProgress(4)['d04-hint-2'],true);
assert.equal(S.getProgress(2)['d02-hints'],2,'Day02 hint progress changed');
game.stop();host.replaceChildren();assert(game.mount(4,host,day4));
assert(host.textContent.includes(day4.day04.search),'Search not restored on reopen');
assert.equal(classNodes('m33-hint-note').length,2,'Hints not restored after closing');
hint=keyLabel(day4.day04.labels.hint);hint.click();
assert.equal(classNodes('m33-hint-note').length,3);
assert.deepEqual(classNodes('m33-hint-note').map(n=>n.textContent),day4.day04.hints);
assert(hint.hidden,'Hint button must disappear after third hint');
keyLabel(day4.day04.labels.found).click();
assert(S.getProgress(4)['d04-found'],'Found state missing');
assert.deepEqual(classNodes('m33-found-note')[0].children.map(n=>n.textContent),day4.day04.foundNote.split(/\n\s*\n/));
game.stop();host.replaceChildren();assert(game.mount(4,host,day4));
assert(host.textContent.includes(day4.day04.foundNote.split('\n')[0]),'Final letter not restored on reopening');
assert(!keyLabel(day4.day04.labels.reveal)&&!keyLabel(day4.day04.labels.hint),'Completed gift restarted unexpectedly');
assert.equal(S.getProgress(2)['d02-hints'],2);

// Verify an immediate find without consuming a single hint.
const anotherHost=new Element('div');
const previewProgress={'d04-search-started':true};
assert(game.mount(4,anotherHost,day4,{preview:true,previewProgress}));
let zeroFound=find(anotherHost,n=>n.tagName==='BUTTON'&&n.textContent===day4.day04.labels.found);
assert(zeroFound,'Find must be available before requesting hints');zeroFound.click();
assert(previewProgress['d04-found']);
assert.equal(S.getProgress(2)['d02-hints'],2);
assert.equal(S.getProgress(4)['d04-hint-1'],true);

// Actual openHouse guard from current app, preserving Days 01-03 and isolating PRD.
const openCode=app.slice(app.indexOf('function openHouse(day){'),app.indexOf('\nfunction openFinal(){'));
assert(openCode.startsWith('function openHouse(day){'));
const simulateOpen=(isDrafts,day)=>{
  const opened=new Set(),events=[],nodes=new Map();
  const ctx={Number,root:{classList:{contains:k=>isDrafts&&k==='mistera-test-drafts'}},MISTERA_TEST_MODE:false,opened,
    houseIsUnlocked:()=>true,openDockBecauseLocked:()=>events.push('locked'),
    window:{MisteraSurprises:{get:n=>config.days[n-1]},__misteraAudio:{playInteractionSound:()=>{}},MisteraExperience:{show:n=>events.push('show'+n)}},
    notify:t=>events.push(t),persist:()=>{},render:()=>{},closeSettings:()=>{},closeAdventDock:()=>{},
    showSurpriseDialog:()=>events.push('dialog'),unlockedTree:()=>false,
    $:k=>{if(!nodes.has(k))nodes.set(k,{textContent:''});return nodes.get(k);},selectedDay:null,dialogKind:'house'};
  vm.runInNewContext(openCode+'\nthis.testOpen=openHouse;',ctx);
  ctx.testOpen(day);return {opened:[...opened],events};
};
for(const n of [1,2,3])for(const test of [true,false])assert.deepEqual(simulateOpen(test,n).opened,[n],`Day${n} changed`);
assert.deepEqual(simulateOpen(true,4).opened,[4],'TEST Day04 must open without special query');
assert.deepEqual(simulateOpen(false,4).opened,[4],'Approved Day04 must open in PRD');
assert.deepEqual(simulateOpen(true,5).opened,[5],'TEST Day05 must open with the verified PIN');
assert.deepEqual(simulateOpen(false,5).opened,[5],'Approved Day05 must open in PRD');
assert.deepEqual(simulateOpen(true,6).opened,[6],'Approved Day06 remains accessible in PIN-protected TEST');
assert.deepEqual(simulateOpen(false,6).opened,[6],'Approved Day06 must open in PRD');
console.log('PASS V47: exact Day04 content, 3-second reveal, 3 optional cumulative hints, D1-compatible persistence, instant found, reopened final, Day02 unchanged, Day04 approved for PRD.');

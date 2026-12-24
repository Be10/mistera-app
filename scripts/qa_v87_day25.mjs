#!/usr/bin/env node
/* V87: Day25 TEST playback + missing-media safety, audio, QA and protected R2.
 * Offline; no remote writes, deployment or fake media exposed to recipients.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const text=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const json=f=>JSON.parse(text(f));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++};
const ok=(a,m)=>{assert.ok(a,m);checks++};
const copy=o=>JSON.parse(JSON.stringify(o));
let checks=0;
const all=json('public/content/sorpresas-2026.json');
const jsSeed=JSON.parse(text('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
eq(all,jsSeed,'Source JS and JSON match');
const d=all.days[24],A=json('scripts/qa_v86_approved_day25.json');
ok(all.days.length===25 && all.days.every((x,i)=>x.day===i+1),'25 original calendar slots');
ok(all.days.slice(0,24).every(x=>x.publicationStatus==='PUBLICADO'),'01–24 still published');
ok([24,25].some(n=>JSON.stringify(json('scripts/published-history.json').days)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),'History 01-24 pending / 01-25 after PRD');
ok(d.publicationStatus==='PUBLICADO'&&d.unlockAt==='2026-12-24T23:30:00-05:00','Day25 approved for PRD at 24 Dec 23:30 Peru');
ok(d.specialExperience==='true-finale-day25-v86','Day25 exclusive renderer');
ok(d.blocks.length===1&&d.blocks[0].id==='d25-discovery','One physical completion marker');
for(const k of Object.keys(A))eq(d.day25[k],A[k],`Exact owner-approved ${k}`);
eq(d.day25.video,{ready:true,src:'/api/private/day25-video',mimeType:'video/mp4'},'Video uses protected Worker only');
ok(!text('public/mistera-day25.js').includes('innerHTML')&&!text('public/mistera-day25.js').includes('setTimeout('),'No unsafe injection or video timer');
ok(!text('public/mistera-day25.js').includes('behind')&&!text('public/mistera-day25.js').includes('detrás'),'No hidden-location disclosure');
ok(!text('public/mistera-day25.css').includes('tree-target')&&!/\b__misteraFireworks\b|startFinalCelebration\s*\(/.test(text('public/mistera-day25.js')),'No tree or fireworks changes');
ok(!text('public/index.html').includes('video-day25.mp4'),'No premature video loading');
ok(text('public/index.html').includes('mistera-day25.css?v=88')&&text('public/index.html').includes('mistera-day25.js?v=96'),'Versioned Day25 module');

// Simple DOM adapter for executing the ACTUAL source code, not duplicating state logic.
function node(tag){
  const el={tagName:tag.toUpperCase(),children:[],_text:'',className:'',dataset:{},attrs:{},listeners:{},
    hidden:false,disabled:false,isConnected:true,style:{},paused:true,currentTime:0,scrollTop:0,
    set textContent(x){this._text=String(x);this.children=[]},
    get textContent(){return this._text+this.children.map(c=>c.textContent).join('')},
    append(...nodes){this.children.push(...nodes)},
    replaceChildren(...nodes){this.children=[...nodes]},
    addEventListener(kind,fn){(this.listeners[kind]??=[]).push(fn)},
    removeEventListener(kind,fn){this.listeners[kind]=(this.listeners[kind]||[]).filter(f=>f!==fn)},
    emit(kind){for(const fn of this.listeners[kind]||[])fn({type:kind})},
    setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
    click(){if(!this.hidden&&!this.disabled)this.emit('click')},
    pause(){this.paused=true;this.emit('pause')},load(){},
    closest(k){return k==='#surprise-dialog'?this._dialog:null}
  };
  el.classList={contains:k=>el.className.split(' ').includes(k),add:k=>{el.className+=' '+k}};
  return el;
}
const walk=r=>[r,...(r.children||[]).flatMap(walk)];
const findBtn=(root,label)=>walk(root).find(x=>x.tagName==='BUTTON'&&x.textContent===label&&!x.hidden&&!x.disabled);
const tap=(root,label)=>{const a=findBtn(root,label);ok(!!a,'Button exists: '+label);a.click()};
const paragraphs=root=>walk(root).filter(x=>x.className?.split(' ').includes('m25-paragraph')).map(x=>x.textContent);
const videos=root=>walk(root).filter(x=>x.tagName==='VIDEO');
const hints=root=>walk(root).filter(x=>x.className?.split(' ').includes('m25-hint')).map(x=>x.textContent);
function harness({qa=false,ready=false,progress={},audioEnabled=true}={}){
  const storeProgress=copy(progress);
  const priorOther=JSON.stringify(Object.fromEntries(Object.entries(storeProgress).filter(([k])=>k!=='25')));
  const mock=copy(d);mock.day25.video={ready:!!ready,src:ready?'/api/private/day25-video':'',mimeType:'video/mp4'}
  const store={getProgress(day){return storeProgress[day]||{};},complete(day,k,value){(storeProgress[day]??={})[k]=value}};
  const host=node('div');host._dialog=node('dialog');
  const kicker=node('span');kicker.textContent='NAVIDAD';
  host._dialog.querySelector=s=>s==='#dialog-kicker'?kicker:null;
  const music={paused:!audioEnabled,playCount:0,pause(){this.paused=true},play(){this.paused=false;this.playCount++;return Promise.resolve()}};
  const fireplace={element:{paused:!audioEnabled},stop(){this.element.paused=true},start(){this.element.paused=false}};
  const bus={gain:{value:audioEnabled?.1:0,cancelScheduledValues(){}}};
  const audio={ambientMusicEnabled:audioEnabled,ambientMusicVolume:.1,music,fireplace,_misteraSuspended:false,
    _v17WindTimer:0,_v17AmbientBus:bus,context:{currentTime:20},_cancelFade(){},_playMusicIfPossible(){music.play()}};
  const doc={hidden:false,createElement:node,createTextNode:s=>{const t=node('#text');t.textContent=s;return t},
    listeners:{},addEventListener(k,fn){this.listeners[k]=fn},removeEventListener(k){delete this.listeners[k]},
    documentElement:{classList:{contains:k=>qa&&k==='mistera-test-drafts'}}};
  const win={MisteraSurprises:store,__misteraAudio:audio};
  const state={window:win,document:doc,location:{search:qa?'?mistera-pruebas=1':''},URLSearchParams,
    console,Date,JSON,Array,String,Object,Math,clearTimeout,Promise};
  vm.runInNewContext(text('public/mistera-day25.js'),state,{timeout:1500});
  function mount(){ok(win.MisteraDay25.mount(25,host,mock),'Day25 mounts');}
  function reenter(){win.MisteraDay25.stop();mount()}
  return{host,kicker,win,store,storeProgress,doc,audio,mock,mount,reenter,tap:label=>tap(host,label),
    video:()=>videos(host)[0],videoStage:()=>walk(host).some(x=>x.className?.split(' ').includes('m25-video')),
    hints:()=>hints(host),paragraphs:()=>paragraphs(host),
    receipt:k=>storeProgress['25']?.[k],others:()=>JSON.stringify(Object.fromEntries(Object.entries(storeProgress).filter(([k])=>k!=='25')))===priorOther};
}
// Normal recipient cannot skip an absent video, even via stale progress.
{
 const c=harness({progress:{'15':{'d15-story':true},'24':{'d24-found':true}}});
 c.mount();eq(c.kicker.textContent,'FELIZ NAVIDAD','Day25 heading exact');eq(c.paragraphs(),A.welcome.map(x=>x.replaceAll('**','')),'Welcome exact');
 ok(!c.receipt('d25-found'),'No false completion at first tree access');
 c.tap(A.labels.start);ok(c.receipt('d25-video-entered'),'Stage saved');
 ok(c.video()===undefined,'No fake video rendered');
 ok(c.paragraphs().length===0,'Video stage has no invented prose');
 ok(!findBtn(c.host,A.labels.gift),'Video not seen: cannot find gift');
 c.reenter();ok(!findBtn(c.host,A.labels.gift),'No gift action after reload without video');
 ok(!c.receipt('d25-video-watched'),'No synthetic video-ended marker');
 ok(c.others(),'Other 24 days receipts untouched');
}
// TEST-only simulation: see all approved cards without claiming video watched.
for(let n=0;n<4;n++){
 const c=harness({qa:true,progress:{'6':{'d06-heart-1':true}}});c.mount();c.tap(A.labels.start);
 c.tap('Simular final de video (solo TEST)');
 ok(!c.receipt('d25-video-watched'),'QA simulation does not forge video playback');
 c.tap(A.labels.gift);eq(c.paragraphs(),A.search.map(x=>x.replaceAll('**','')),'Search exact');
 for(let i=0;i<n;i++){c.tap(A.labels.hint);eq(c.hints(),A.hints.slice(0,i+1),`Progressive hint ${i+1}`)}
 ok(c.hints().length===n,'No automatic hints');
 if(n===3){ok(!findBtn(c.host,A.labels.hint),'Fourth hint unavailable');c.reenter();ok(c.videoStage(),'Reopening search always shows video first');c.tap(A.labels.gift);eq(c.hints(),A.hints,'Three hints survive replay-first reopening')}
 c.tap(A.labels.found);
 eq(c.paragraphs(),A.final.map(x=>x.replaceAll('**','')),'Approved final only after finding');
 ok(c.receipt('d25-found')?.found===true&&c.receipt('d25-discovery')?.found===true,'Day25 completed only on found');
 c.reenter();ok(c.videoStage(),'Completed TEST gift still reopens at video');
 c.tap(A.labels.gift);eq(c.paragraphs(),A.search.map(x=>x.replaceAll('**','')),'Found gift reopens search after video');
 eq(c.hints(),A.hints.slice(0,n),'Revealed hints persist after the gift is found');
 c.tap(A.labels.found);eq(c.paragraphs(),A.final.map(x=>x.replaceAll('**','')),'Final remains accessible from preserved search');
 ok(c.others(),'Other-day progress never changed');
}
// V88: pre-existing test/legacy hint receipts cannot expose any hint at first entry.
{
 const c=harness({qa:true,ready:true,progress:{'25':{
   'd25-video-entered':true,'d25-video-watched':{ended:true},'d25-search-entered':true,
   'd25-hint-1':true,'d25-hint-2':true,'d25-hint-3':true
 }}});
 c.mount();
 eq(c.kicker.textContent,'FELIZ NAVIDAD','Heading remains FELIZ NAVIDAD on resumed search');
 ok(c.videoStage(),'Returning visitor with old hints sees video first');
 ok(!!c.video(),'Protected video player present on returning visit');
 c.tap(A.labels.gift);
 eq(c.hints(),[],'Legacy hints must remain invisible at first V88 search');
 const hintWrap=walk(c.host).find(x=>x.className?.split(' ').includes('m25-hints'));
 ok(hintWrap?.hidden===true,'Empty hint region initially hidden');
 ok(!!findBtn(c.host,A.labels.hint),'Optional first-hint button visible');
 c.tap(A.labels.hint);
 eq(c.hints(),A.hints.slice(0,1),'Exactly first hint revealed on click');
 ok(hintWrap.hidden===false,'Hint region becomes visible on click');
 ok(c.receipt('d25-hint-v88-1'),'Explicit first-hint receipt stored');
 c.reenter();ok(c.videoStage(),'Video reappears before recovered hints');
 c.tap(A.labels.gift);eq(c.hints(),A.hints.slice(0,1),'Only explicitly requested hint survives replay-first reopening');
 c.tap(A.labels.hint);eq(c.hints(),A.hints.slice(0,2),'Second hint revealed only by second click');
 c.tap(A.labels.hint);eq(c.hints(),A.hints,'Third hint revealed only by third click');
 ok(!findBtn(c.host,A.labels.hint),'No fourth hint button');
 ok(c.others(),'Other day progress remains unchanged when handling old hint records');
}

// V96: found status is a completion receipt, NOT a reason to erase search.
// Already discovered gifts must show the exact text, preserved hints and
// idempotent found action without changing their original completion timestamp.
{
 const original={found:true,at:1728000000000};
 const c=harness({ready:true,progress:{'7':{'d07-found':true},'25':{
  'd25-video-entered':true,'d25-video-watched':{ended:true},
  'd25-search-entered':true,'d25-found':original,'d25-discovery':original,
  'd25-hint-v88-1':{at:1},'d25-hint-v88-2':{at:2}
 }}});
 c.mount();ok(c.videoStage(),'Completed gift video remains the first screen');
 c.tap(A.labels.gift);
 eq(c.paragraphs(),A.search.map(x=>x.replaceAll('**','')),'Completed gift still has approved search card');
 eq(c.hints(),A.hints.slice(0,2),'Exactly two previously seen hints remain');
 c.tap(A.labels.hint);eq(c.hints(),A.hints,'Third hint remains accessible after completion');
 ok(!findBtn(c.host,A.labels.hint),'No fourth hint after completion');
 c.tap(A.labels.found);
 eq(c.paragraphs(),A.final.map(x=>x.replaceAll('**','')),'Completed gift can re-open approved final');
 eq(c.receipt('d25-found'),original,'Found receipt is idempotent and not overwritten');
 ok(c.others(),'Previously published gift receipts remain intact');
 c.reenter();ok(c.videoStage(),'Video replays first after a second visit');
 c.tap(A.labels.gift);eq(c.hints(),A.hints,'All disclosed hints remain on subsequent visits');
}
// TEST browser requests video via the marked private preview, not a public/static URL.
{
 const c=harness({qa:true,ready:true});c.mount();c.tap(A.labels.start);
 ok(c.video()?.src==='/api/private/day25-video?mistera-pruebas=1','Private TEST playback URL carries only preview marker');
 ok(!findBtn(c.host,'Simular final de video (solo TEST)'),'Real video disables QA simulation');
 ok(!findBtn(c.host,A.labels.gift),'Real playback has not ended, gift remains closed');
}
// The private QA flag must not be honored on a recipient/non-QA page.
{
 const c=harness({progress:{'25':{'d25-video-entered':true,'d25-qa-simulated':true,'d25-search-entered':true,'d25-found':true}}});
 c.mount();ok(!findBtn(c.host,A.labels.gift),'QA bypass invalid outside private test');
 eq(c.paragraphs(),[],'Non-QA returned to unavailable video, not final');
}
// With a real configured URL, only the actual video ended event unlocks continuation.
for(const enabled of [true,false]){
 const c=harness({ready:true,audioEnabled:enabled});c.mount();c.tap(A.labels.start);
 const player=c.video();ok(!!player&&player.controls&&player.preload==='none'&&player.playsInline,'Video controls, no auto play');
 ok(player.src==='/api/private/day25-video','Only protected same-origin route');
 ok(!findBtn(c.host,A.labels.gift),'No advance before real ended event');
 player.paused=false;player.emit('playing');
 ok(c.audio.music.paused,'Music stopped during video');
 ok(c.audio.fireplace.element.paused,'Fireplace stopped during video');
 ok(c.audio._v17AmbientBus.gain.value===0,'Wind muted during video');
 player.emit('pause');
 ok(c.audio.ambientMusicEnabled===enabled,'Ambient preference untouched');
 ok(enabled?!c.audio.music.paused:c.audio.music.paused,'Original music state restored after pause');
 player.emit('playing');player.emit('ended');
 ok(c.receipt('d25-video-watched')?.ended===true,'Ended event saves viewed receipt');
 ok(!!findBtn(c.host,A.labels.gift),'Gift button appears only after playback ended');
 c.reenter();ok(!!c.video()&&!!findBtn(c.host,A.labels.gift),'Video can replay or continue on re-entry');
 c.tap(A.labels.gift);eq(c.paragraphs(),A.search.map(x=>x.replaceAll('**','')),'Next after complete video');
 c.tap(A.labels.found);ok(c.receipt('d25-discovery')?.found===true,'Physical completion recorded');
 c.reenter();ok(!!c.video(),'Completed recipient gift reopens at real video');
 ok(c.receipt('d25-found')?.found===true,'Existing completed gift receipt preserved');
 c.tap(A.labels.gift);eq(c.paragraphs(),A.search.map(x=>x.replaceAll('**','')),'Completed gift retains search after video');
 ok(!!findBtn(c.host,A.labels.hint),'Previously found gift still offers hints');
 c.tap(A.labels.found);eq(c.paragraphs(),A.final.map(x=>x.replaceAll('**','')),'Final remains accessible through found button');
}

// V89 regression: every already-opened Day25 session starts at VIDEO, not
// at a previously saved search or finale. Preserve progress and earlier days.
for(const stage of ['video','search','found']) {
 const p={'d25-video-entered':true};
 if(stage!=='video') {p['d25-video-watched']={ended:true};p['d25-search-entered']=true;}
 if(stage==='found') {p['d25-found']={found:true};p['d25-discovery']={found:true};}
 const c=harness({ready:true,progress:{'24':{'d24-found':true},'25':p}});
 c.mount();ok(!!c.video()&&c.videoStage(),`Video first on ${stage} reentry`);
 eq(c.kicker.textContent,'FELIZ NAVIDAD','Title persists on repeat entry');
 eq(c.paragraphs(),[],'No later-stage text replaces the opening video');
 ok(c.others(),'Other days untouched by repeat video entry');
 if(stage==='video')ok(!findBtn(c.host,A.labels.gift),'Interrupted first watch still requires completion');
 else {
   ok(!!findBtn(c.host,A.labels.gift),'Previously watched video offers optional continuation');
   c.tap(A.labels.gift);
   eq(c.paragraphs(),A.search.map(x=>x.replaceAll('**','')),`Search follows video on ${stage} reentry`);
   if(stage==='found'){
     ok(!!findBtn(c.host,A.labels.hint),'Hints remain available after completed reentry');
     c.tap(A.labels.found);
     eq(c.paragraphs(),A.final.map(x=>x.replaceAll('**','')),'Previously completed gift still shows its final letter');
   }
   c.reenter();ok(!!c.video()&&c.videoStage(),'Video remains first on multiple reopenings');
 }
}

// Extract and execute the ORIGINAL central-tree openFinal() function. The only
// new branch is the private/editorial gate; fireworks and date rules stay intact.
{
  const app=text('public/app.js');
  const beg=app.indexOf('function openFinal(){'),end=app.indexOf('\n// V90: the final celebration starts ONLY',beg);
  ok(beg>0&&end>beg,'Original tree callback remains available');
  const code=app.slice(beg,end)+'\nthis.invokeTree=openFinal;';
  function runTree({protectedTest=false,published=false,complete=true,unlocked=true,previouslyOpened=false}={}){
    const events=[];
    const ref={};for(const n of ['dialog-kicker','dialog-title','dialog-copy'])ref[n]={textContent:''};
    const w={MisteraSurprises:{get:()=>({publicationStatus:'BORRADOR'}),getSeed:()=>({publicationStatus:published?'PUBLICADO':'BORRADOR',specialExperience:'true-finale-day25-v86'})},
      MisteraDay25:{mount(){}},MisteraExperience:{show:d=>events.push('show:'+d)},
      __misteraAudio:{playInteractionSound:k=>events.push('audio:'+k),ensureEffectsActive:()=>events.push('effects')},
      __misteraFireworks:{unlockAudio:()=>events.push('fireworks-audio')}};
    const context={window:w,document:{documentElement:{classList:{contains:c=>protectedTest&&c==='mistera-test-drafts'}}},
      unlockedTree:()=>unlocked,treeIsAvailable:()=>complete,MISTERA_TEST_MODE:false,
      finalOpened:previouslyOpened,selectedDay:null,dialogKind:null,
      $:n=>ref[n],notify:m=>events.push('notify'),openDockBecauseLocked:()=>events.push('locked'),
      persist:()=>events.push('persist'),render:()=>events.push('render'),
      closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>events.push('dialog'),
      startFinalCelebration:()=>events.push('fireworks'),console};
    vm.runInNewContext(code,context,{timeout:1000});context.invokeTree();
    return {events,context};
  }
  eq(runTree({protectedTest:true,complete:false}).events,['locked'],'Date/house gate preserved before Day25');
  eq(runTree({protectedTest:true,complete:false,previouslyOpened:true}).events,['locked'],
    'V90: stale TEST completion cannot bypass 23:30 release gate');
  ok(app.includes('if(!treeIsAvailable()){openDockBecauseLocked();return;}'),
    '23:30 clock gate applies also to previously opened Day25');
  eq(runTree({protectedTest:true,unlocked:false}).events,[],'Tree remains locked until all 24 opened');
  const no=runTree();ok(no.events.includes('notify')&&!no.events.includes('show:25'),'No premature recipient access');
  const yes=runTree({protectedTest:true});
  ok(yes.events.includes('show:25')&&!yes.events.includes('fireworks')&&!yes.events.includes('fireworks-audio'),
     'Private TEST tree opens Day25 WITHOUT early fireworks');
  ok(yes.context.finalOpened===true&&yes.events.includes('persist'),'Original tree opened receipt persists');
  const later=runTree({published:true});
  ok(later.events.includes('show:25')&&!later.events.includes('fireworks'),
     'Approved Day25 will not launch fireworks on opening');
  ok(!app.includes('if(firstVisit){window.__misteraAudio?.ensureEffectsActive?.();window.__misteraFireworks?.unlockAudio();startFinalCelebration();}'),
     'Old early celebration trigger removed');
}
// Execute the ACTUAL Day25 close handler, including Escape, backdrop and X
// (all route through closeSurpriseDialog), with complete/incomplete screens.
{
  const app=text('public/app.js');
  const begin=app.indexOf('function closeSurpriseDialog(){');
  const end=app.indexOf('\nfunction initializeAdventDock()',begin);
  ok(begin>=0&&end>begin,'Close handler exists for Day25');
  function closeCase({kind='final',found=false,finalCard=false}={}){
    const events=[];
    const dialog={open:true,dataset:{closing:'no'},
      querySelector:selector=>selector==='.m25-root .m25-final'&&finalCard?{}:null,
      close(){this.open=false;events.push('closed');}};
    const ctx={window:{MisteraSurprises:{getProgress:()=>({'d25-found':found})},
      __misteraAudio:{ensureEffectsActive:()=>events.push('effects'),playInteractionSound:()=>events.push('sound')},
      __misteraFireworks:{unlockAudio:()=>events.push('audio-unlocked')},
      matchMedia:()=>({matches:false})},
      $:()=>dialog,dialogKind:kind,getMotionEnabled:()=>true,
      startFinalCelebration:()=>events.push('rockets'),console};
    vm.runInNewContext(app.slice(begin,end)+'\nthis.closeIt=closeSurpriseDialog;',ctx,{timeout:1000});
    ctx.closeIt();return {events,dialog};
  }
  for(const x of [{kind:'house',found:true,finalCard:true},{found:false,finalCard:false},
                  {found:true,finalCard:false},{found:false,finalCard:true}]){
    const y=closeCase(x);ok(y.events.includes('closed')&&!y.events.includes('rockets'),
      'No fireworks on house or incomplete Day25 close');
  }
  const complete=closeCase({found:true,finalCard:true});
  eq(complete.events,['effects','audio-unlocked','sound','closed','rockets'],
     'Completed Day25: close the modal BEFORE launching fireworks');
  ok(!complete.dialog.open,'Modal is closed when fireworks begin');
}
// The celebration uses a fresh V90 success receipt. Any V89 rocket that was
// triggered prematurely MUST NOT suppress the new end-of-story finale.
{
  const app=text('public/app.js');
  const begin=app.indexOf('function startFinalCelebration() {');
  const end=app.indexOf('\nfunction positionSky()',begin);
  ok(begin>=0&&end>begin,'Delayed finale function exists');
  const receipts={'mistera-escena-v11-celebrated':'yes'};
  const fired=[];
  const ctx={finalCelebrationQueued:false,finalOpened:true,keys:{celebration:'mistera-escena-v90-finale-closed-test'},
    safeGet:k=>receipts[k],store:(k,v)=>{receipts[k]=v},getMotionEnabled:()=>true,
    window:{__misteraFireworks:{play:cfg=>{fired.push(cfg.duration);return true}}},
    setTimeout:(fn,ms)=>{eq(ms,180,'Fireworks delayed after modal close');fn();return 1}};
  vm.runInNewContext(app.slice(begin,end)+'\nthis.launch=startFinalCelebration;',ctx,{timeout:1000});
  ctx.launch();eq(fired,[60000],'Full 60-second fireworks launch at completed close');
  eq(receipts['mistera-escena-v90-finale-closed-test'],'yes','New completion receipt stored');
  ctx.launch();eq(fired,[60000],'No repeated fireworks after closing the completed gift again');
}

// The actual app time resolver must read the canonical seed even if the local
// editing catalog is stale, and must keep the boundary at 23:30 in Peru.
{
 const app=text('public/app.js');
 const start=app.indexOf('const giftAt = day => {');
 const end=app.indexOf('\nconst houseIsUnlocked',start);
 ok(start>=0&&end>start,'App has canonical date resolver');
 const vmCtx={window:{MisteraSurprises:{get:()=>({unlockAt:'2026-12-25T00:00:00-05:00'}),
     getSeed:()=>({unlockAt:d.unlockAt})}},Date};
 vm.runInNewContext(app.slice(start,end)+'\nthis.resolve=giftAt;',vmCtx,{timeout:1000});
 eq(vmCtx.resolve(25),Date.parse('2026-12-24T23:30:00-05:00'),
   'Stale local editor cannot delay Day25 unlock');
 ok(Date.parse('2026-12-24T23:29:59-05:00')<vmCtx.resolve(25),
   '23:29:59 Peru remains locked');
 ok(Date.parse('2026-12-24T23:30:00-05:00')>=vmCtx.resolve(25),
   '23:30:00 Peru becomes available');
}

const videoSource=text('worker/day25-video.js');
ok(videoSource.includes('MISTERA_PRIVATE_MEDIA')&&videoSource.includes('COUNT(DISTINCT day)'),'Backend uses private bucket and cloud progress');
ok(!text('worker/index.js').includes('skipAuthDay25'),'Worker does not bypass existing PIN');
const media=await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(videoSource));
const gate='2026-12-24T23:30:00-05:00';
const now=Date.parse(gate)+10000;
const r2={head:async()=>({size:10}),get:async()=>({body:new Uint8Array(10)})};
const env={MISTERA_AUTH_REQUIRED:'1',MISTERA_PRIVATE_MEDIA:r2,MISTERA_DB:{prepare:()=>({bind:()=>({first:async()=>({n:24})})})}};
const request=(method='GET',range)=>new Request('https://example.invalid/api/private/day25-video',{method,headers:range?{range}:undefined});
async function status(req,ctx=env,t=now,user='recipient'){return (await media.serveDay25Video({request:req,env:ctx,progressUserHash:user,now:t})).status;}
eq(await status(request(),env,Date.parse(gate)-1),404,'Video server refuses before 24 Dec 23:30 in Peru');
eq(await status(request(),env,Date.parse(gate)),200,'Protected video unlocks exactly at 24 Dec 23:30');
eq(Date.parse(d.unlockAt),Date.parse(gate),'Client and server must agree on unlock time');
eq(await status(request(),{...env,MISTERA_PRIVATE_MEDIA:null}),404,'No R2 binding: fail closed');
eq(await status(new Request('https://example.invalid/api/private/day25-video?mistera-pruebas=1'),env,Date.parse(gate)-1000),404,'Preview query alone cannot bypass date');
const previewReq=new Request('https://example.invalid/api/private/day25-video?mistera-pruebas=1');
eq(await status(previewReq,{...env,MISTERA_TEST_VIDEO_PREVIEW:'1'},Date.parse(gate)-1000),200,'Verified private TEST QA may stream before 25 December');
eq(await status(request(),{...env,MISTERA_TEST_VIDEO_PREVIEW:'1'},Date.parse(gate)-1000),404,'TEST flag alone cannot bypass date');

eq(await status(request(),{...env,MISTERA_DB:null}),404,'No DB: fail closed');
eq(await status(request(),{...env,MISTERA_AUTH_REQUIRED:'0'}),404,'Missing PIN requirement: fail closed');
eq(await status(request(),env,now,null),404,'No recipient identity: fail closed');
const behind={...env,MISTERA_DB:{prepare:()=>({bind:()=>({first:async()=>({n:23})})})}};
eq(await status(request(),behind),404,'24 houses required server-side');
eq(await status(request('POST')),405,'Media is read only');
eq(await status(request('GET','bytes=15-18')),416,'Invalid range rejected');
eq(await status(request('GET','bytes=0-4')),206,'Partial MP4 response for iOS/Android');
eq(await status(request('HEAD')),200,'HEAD is available privately');
eq(await status(request()),200,'Full authenticated MP4 response');

for(const mode of ['--verify-prd-build','--verify-public-test-build','--verify-private-test-build'])if(process.argv.includes(mode)){
 const p=mode==='--verify-prd-build'?'.deploy/prd/':'.deploy/test/';
 const isPrivate=mode==='--verify-private-test-build';
 const catalog=json(p+'content/sorpresas-2026.json');const html=text(p+'index.html');
 ok(catalog.days[24].publicationStatus==='PUBLICADO'&&catalog.days[24].specialExperience==='true-finale-day25-v86',
   'Approved Day25 included in authorized recipient build');
 eq(catalog.days[24].day25,{...A,video:{ready:true,src:'/api/private/day25-video',mimeType:'video/mp4'}},'Published Day25 exact approved content and private video');
 ok(html.includes('mistera-day25.js?v=96')&&html.includes('mistera-day25.css?v=88'),'Day25 module and CSS referenced');
 ok(fs.existsSync(path.join(ROOT,p+'mistera-day25.js'))&&fs.existsSync(path.join(ROOT,p+'mistera-day25.css')),
   'Day25 JS/CSS included in final approved build');
 if(isPrivate)ok(html.includes('mistera-test-drafts'),'TEST preview remains PIN-only');
 else {
   ok(!html.includes('mistera-test-drafts'),'Recipient build excludes private TEST mode');
   if(mode==='--verify-prd-build') {
     ok(html.includes('mistera-prd')&&!html.includes('mistera-pruebas'),'PRD excludes simulation controls');
     ok(text(p+'app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD cannot bypass date');
   }
 }
}
console.log(`PASS V91 Day25: ${checks} assertions; video configured, TEST preview gated, 0–3 hints, QA-only simulation, audio restore, R2/24-house/date gate.`);

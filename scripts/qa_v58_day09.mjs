#!/usr/bin/env node
/* V58 Day09: exact content, flow, persistence and private-release audit. Read-only, no Cloudflare writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const json=p=>JSON.parse(read(p));
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const h=v=>sha(JSON.stringify(v));
let checks=0;
const ok=(x,msg)=>{assert(x,msg);checks++};
const same=(x,y,msg)=>{assert.deepEqual(x,y,msg);checks++};
const originalDays={"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"342510979d0f20920ea6b89c95d248c6b6320ce6b4c2cd4a2707ddeb39622aaf","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"092478728dfcbe39844ca9eee9733316f7b61c3d7585707d35c0a0c14367a4bd","14":"36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"};
const originalModules={"public/mistera-day07.js":"ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9","public/mistera-day08.js":"1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066","public/mistera-day07.css":"e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e","public/mistera-day08.css":"7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31"};
const approved={"intro":["Mi pollita tiernita \ud83d\udc9d\ud83d\udc23","Hoy te espera una nueva sorpresita. \ud83d\ude0a\ud83d\udc95","Siempre pienso en las peque\u00f1as cositas que puedes necesitar, espero que esta sea una de ellas. \u2764\ufe0f\ud83e\udd79","\u00bfVamos a descubrirla? \u2764\ufe0f"],"search":["Nuestro arbolito hoy guarda un peque\u00f1o secreto para ti. \ud83c\udf84\ud83e\udd2d","Ac\u00e9rcate y mira debajo de sus ramitas, mi pollita. \ud83d\udc96\u2728"],"final":["\u00a1Lo encontraste, mi pollita! \ud83e\udd70\ud83d\udc9d","Lo escog\u00ed pensando en ti y en esas peque\u00f1as cosas que pueden hacer tus d\u00edas un poquito m\u00e1s f\u00e1ciles. \ud83d\udc96","Espero que te guste mucho y te sea \u00fatil, mi nenita. \ud83e\udd79\ud83d\udc95","Te amo much\u00edsimo \ud83d\udc9d\ud83d\udc23\u2728"],"labels":{"search":"Buscar mi sorpresita \ud83c\udf81","found":"Ya lo encontr\u00e9 \u2764\ufe0f"}};
const catalog=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
same(catalog.days.length,25,'Exactly 25 days');
same(seed.days,catalog.days,'JS and JSON seeds match');
same(catalog.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),[1,2,3,4,5,6,7,8,9,10,11,12],'Only Days 01-10 published');
const day=catalog.days[8];
ok(day.day===9 && day.date==='2026-12-09' && day.unlockAt==='2026-12-09T00:00:00-05:00','December 9 in Peru');
ok(day.publicationStatus==='PUBLICADO' && day.planningStatus==='DEFINIDO' && day.specialExperience==='secret-day09-v58','Day09 publication approved');
ok(day.blocks.length===1 && day.blocks[0].id==='d09-discovery' && day.mediaPending.length===0,'No media or unapproved blocks');
ok(day.minigameType==='none' && day.audioBehavior==='inherit','No minigame, no custom audio');
same(day.day09,approved,'Exact approved messages, punctuation, emoji and button labels');
ok(day.day09.intro.length===4 && day.day09.search.length===2 && day.day09.final.length===4,'All three scenes and only those');
for(const d of catalog.days) if(d.day!==9) {
 ok(h(d)===originalDays[String(d.day)],'Existing day changed: '+d.day);
}
for(const [name,digest] of Object.entries(originalModules)) ok(sha(fs.readFileSync(path.join(ROOT,name)))===digest,'Prior-day JS/CSS changed: '+name);
ok(catalog.days.slice(12).every(d=>d.publicationStatus==='BORRADOR'),'Days 11-25 unpublished');
const html=read('public/index.html');
for (const file of ['mistera-day09.js?v=58','mistera-day09.css?v=58']) ok(html.includes(file),'Registered module: '+file);
ok(html.indexOf('mistera-day08.js')<html.indexOf('mistera-day09.js') && html.indexOf('mistera-day09.js')<html.indexOf('surprises-experience.js'),'Original dependency order intact');
ok((html.match(/day09=58/g)||[]).length===4,'Entry-point cache-bust only for Day09');
const app=read('public/app.js'),engine=read('public/surprises-experience.js'),store=read('public/surprises-store.js');
ok(app.includes('privateDay09=privateDrafts && day===9') && app.includes('!privateDay09'),'Villa Day09 private TEST routing');
ok(engine.includes('privateDay09Test') && engine.includes('window.MisteraDay09.mount(day,wrap,d') && engine.includes('window.MisteraDay09?.stop?.()'),'Day09 local mount/unmount');
ok(store.includes('mistera-day09-v58-migrated') && store.includes('content.days[8] = clone(seed.days[8])'),'Day09-only local TEST migration');
const builder=read('scripts/build_worker_release.mjs');
ok(builder.includes('!privateTest && !approved.has(9)') && builder.includes("'mistera-day09.js','mistera-day09.css'"),'PRD build drops Day09 assets');
const ci=read('scripts/ci_build_test.sh');
ok(ci.includes('node scripts/qa_v58_day09.mjs'),'TEST CI includes Day09 QA');
const css=read('public/mistera-day09.css');
ok(css.includes('#surprise-dialog:has(.m09-root)'),'CSS scoped to Day09 dialog');
ok(css.includes('#surprise-dialog .m09-stars')&&css.includes('.m09-star-1'),'Stars only in intro');
ok(css.includes('prefers-reduced-motion:reduce') && css.includes('max-width:360px'),'Reduced motion and narrow screens supported');
const js=read('public/mistera-day09.js');
ok(!/setTimeout|setInterval|fetch\(|\.play\(|Audio\(|video|\.mp3|\.mp4|\.webp/.test(js),'Day09 adds no media, timers, network or spoilers');
ok(!/aretes|flor peque|joya|collar|pulsera|tama\u00f1o|producto|perfume/i.test(JSON.stringify({title:day.title,description:day.description,day09:day.day09,blocks:day.blocks})),'No old product hints');
class Element {
 constructor(tag='div') {this.tagName=tag.toUpperCase();this.className='';this.attrs={};this.handlers={};this.hidden=false;this.children=[];this.isConnected=true;this._text='';}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(e,f){this.handlers[e]=f;}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=[...children];}
 set textContent(v){this._text=String(v);this.children=[];}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 click(){this.handlers.click?.();}
}
const createElement=tag=>new Element(tag);
const mockDocument={createElement};
const states={'3':{'d03-combo':true},'6':{'d06-gift-opened':true},'8':{'d08-hint-1':true}};
const prior=JSON.stringify(states);
const receipts=[];
const Store={
 getProgress:i=>states[String(i)]||{},
 complete:(i,key,value)=>{states[String(i)]||={};states[String(i)][key]=value;receipts.push([i,key]);}
};
const win={MisteraSurprises:Store};
vm.runInNewContext(js,{window:win,document:mockDocument,Date}, {timeout:1500});
ok(typeof win.MisteraDay09?.mount==='function'&&typeof win.MisteraDay09?.stop==='function','Local module exposes mount and stop');
const findAll=(el,pred)=>[...(pred(el)?[el]:[]),...el.children.flatMap(c=>findAll(c,pred))];
const texts=el=>findAll(el,x=>x.tagName==='P').map(x=>x.textContent);
const btns=el=>findAll(el,x=>x.tagName==='BUTTON');
const stars=el=>findAll(el,x=>x.className.split(' ').includes('m09-star'));
let host=new Element();
ok(win.MisteraDay09.mount(9,host,day),'Day09 opens');
same(texts(host),approved.intro,'Welcome contains only four approved paragraphs');
same(btns(host).map(b=>b.textContent),[approved.labels.search],'Welcome has only search button');
same(findAll(host,x=>x.tagName==='STRONG').map(x=>x.textContent),[approved.intro[0],approved.intro[3]],'Welcome bold first and last');
same(stars(host).length,5,'Exactly five decorative stars');
ok(findAll(host,x=>x.className==='m09-stars')[0].attrs['aria-hidden']==='true','Stars are decorative to assistive tech');
ok(!!states['9']['d09-welcome-seen'],'Welcome viewed recorded');
ok(!states['9']['d09-search-started']&&!states['9']['d09-found'],'No automatic search/find');
same(JSON.stringify({3:states['3'],6:states['6'],8:states['8']}),prior,'Other days progress unchanged');
btns(host)[0].click();
same(texts(host),approved.search,'Exact search directions');
same(btns(host).map(b=>b.textContent),[approved.labels.found],'Find button immediately available');
ok(!!states['9']['d09-search-started'],'Search started persisted');
same(stars(host).length,0,'Stars are exclusive to welcome');
ok(!states['9']['d09-found'] && !states['9']['d09-final-unlocked'],'No final note before confirmation');
win.MisteraDay09.stop();host=new Element();
ok(win.MisteraDay09.mount(9,host,day),'Reopen search');
same(texts(host),approved.search,'Search resumes without repeating welcome');
btns(host)[0].click();
same(texts(host),approved.final,'Exact final note after confirmation');
same(findAll(host,x=>x.tagName==='STRONG').map(x=>x.textContent),[approved.final[0],approved.final[3]],'Final first and last paragraphs bold');
ok(!!states['9']['d09-found'] && !!states['9']['d09-final-unlocked'],'Find + final unlock persisted');
same(btns(host).length,0,'No extra actions after finding');
win.MisteraDay09.stop();host=new Element();
ok(win.MisteraDay09.mount(9,host,day),'Reopen completed surprise');
same(texts(host),approved.final,'Reopened final available');
same(receipts.filter(([i])=>i===9).map(([,k])=>k),['d09-welcome-seen','d09-search-started','d09-found','d09-final-unlocked'],'Each state saved exactly once');
same(JSON.stringify({3:states['3'],6:states['6'],8:states['8']}),prior,'Cross-day progress isolated after completion');
// An interrupted two-receipt cloud synchronization must not force a second search.
delete states['9']['d09-final-unlocked'];
win.MisteraDay09.stop();host=new Element();
ok(win.MisteraDay09.mount(9,host,day),'Partially synchronized found state can reopen');
same(texts(host),approved.final,'Found state repairs missing final flag without rediscovery');
ok(!!states['9']['d09-final-unlocked'],'Partial sync repaired final unlock');
const receiptCount=receipts.length;const preview={};host=new Element();
ok(win.MisteraDay09.mount(9,host,day,{preview:true,previewProgress:preview}),'TEST preview mount');
same(texts(host),approved.intro,'Preview begins at welcome');
btns(host)[0].click();btns(host)[0].click();
ok(!!preview['d09-found']&&!!preview['d09-final-unlocked'],'Preview flow completes');
same(texts(host),approved.final,'Preview final visible');
same(receipts.length,receiptCount,'Preview did not write to global store');
ok(win.MisteraDay09.mount(10,new Element(),day)===false,'Cannot render another day with Day09 module');
const history=json('scripts/published-history.json');
ok(JSON.stringify(history.days)===JSON.stringify([1,2,3,4,5,6,7,8,9,10,11]) || JSON.stringify(history.days)===JSON.stringify([1,2,3,4,5,6,7,8,9,10,11,12]),'History either last deployed PRD or new confirmed deployment');
const cfg=json('wrangler.prd.jsonc');
ok(cfg.name==='mistera-prd'&&cfg.d1_databases?.[0]?.database_name==='mistera-prd','PRD Worker config unchanged');
if(process.argv.includes('--release')) {
 const prd=json('.deploy/prd/content/sorpresas-2026.json');
 same(prd.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),[1,2,3,4,5,6,7,8,9,10,11,12],'PRD snapshot includes exactly approved Days 01-10');
 ok(prd.days[8].specialExperience==='secret-day09-v58' && prd.days[8].publicationStatus==='PUBLICADO','Day09 exposed as approved published surprise');
 same(prd.days[8].day09,approved,'PRD contains exact V58 approved Day09 texts');
 for(const file of ['mistera-day09.js','mistera-day09.css']) {
   ok(fs.existsSync(path.join(ROOT,'.deploy/prd',file)),'PRD includes approved '+file);
   ok(fs.readFileSync(path.join(ROOT,'.deploy/prd',file)).equals(fs.readFileSync(path.join(ROOT,'public',file))),'Day09 original asset preserved '+file);
   ok(read('.deploy/prd/index.html').includes(file+'?v=58'),'PRD references approved '+file);
 }
 ok(!fs.existsSync(path.join(ROOT,'.deploy/prd/assets/sorpresas/dia-09')),'No gift images added to Day09');
 for(const future of prd.days.slice(12)) ok(future.publicationStatus==='BORRADOR' && future.specialExperience===null && !future.blocks.length,'Future Days 11-25 remain private: '+future.day);
}
if(process.argv.includes('--test-drafts')) {
 const pub=json('.deploy/test/content/sorpresas-2026.json');
 ok(pub.days[8].specialExperience==='secret-day09-v58','Private TEST contains Day09');
 same(pub.days[8].day09,approved,'Private TEST holds exact authorized text');
 ok(read('.deploy/test/index.html').includes('mistera-day09.js?v=58'),'Private TEST references Day09 module');
}
console.log(`PASS V58 Day09: ${checks} checks, exact letters, 5 stars, 3 stages, persistence and PRD isolation`);

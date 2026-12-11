#!/usr/bin/env node
/* V60: Day10 exact editorial content, optional rhyme clues, persistence and private PRD isolation. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=p=>path.join(ROOT,p);
const read=p=>fs.readFileSync(file(p),'utf8');
const json=p=>JSON.parse(read(p));
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const hashRecord=x=>hash(JSON.stringify(x));
const same=(a,b,label)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),label);checks++;};
const ok=(yes,label)=>{assert(yes,label);checks++;};
let checks=0;
const expected={"intro":["Mi pollita navide\u00f1ita \ud83d\udc9d\ud83d\udc23","Entre luces y magia navide\u00f1ita,\nte tengo preparada una sorpresita. \ud83c\udf84\u2764\ufe0f","\u00bfQuieres encontrarla? \ud83e\udd2d\ud83d\udc95"],"search":["En nuestra sala comienza esta misi\u00f3n,\nmira a tu alrededor y presta mucha atenci\u00f3n. \ud83d\udc9d\ud83e\uddd0"],"hints":["Debes concentrarte en buscar,\ndonde reci\u00e9n terminamos de decorar. \ud83e\udd2d\ud83d\udc95","En alguno de sus rincones,\nes donde tu regalito se esconde. \u2728\ud83d\udc9d","Si abres el primer cajoncito, te vas a desilusionar,\npero si intentas de nuevo, entonces lo vas a encontrar. \ud83e\udd2d\u2764\ufe0f"],"final":["\u00a1Lo encontraste, mi pollita preciosa! \ud83e\udd70\ud83d\udc9d","Hoy nos toca probar algo nuevo juntos, quiero hacer que cada d\u00eda de esta Navidad tenga un poquito de magia para ti. \ud83c\udf84\u2728","Te amo much\u00edsimo. \u2764\ufe0f\ud83d\udc23"],"labels":{"search":"Buscar mi sorpresita \ud83c\udf81\ud83d\udd0d","hint":"Ayuda \ud83d\udca1","found":"Ya lo encontr\u00e9 \ud83d\udc9d"}};
const protectedDays={"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"3a513fe454bf021f70ce40f71c8530969af8cb80c70d9d161df8dd5fb7890cc1","14":"36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"};
const protectedModules={"public/mistera-day03.js":"5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999","public/mistera-day03.css":"9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb","public/mistera-day04.js":"39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab","public/mistera-day04.css":"129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086","public/mistera-day05.js":"d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41","public/mistera-day05.css":"89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81","public/mistera-day06.js":"38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d","public/mistera-day06.css":"a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123","public/mistera-day07.js":"ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9","public/mistera-day07.css":"e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e","public/mistera-day08.js":"1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066","public/mistera-day08.css":"7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31","public/mistera-day09.js":"e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9","public/mistera-day09.css":"a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295","wrangler.prd.jsonc":"35b9bfc10b7728cc9737ad3d82b3e40416b41f2c2c3e3fcab34c4f5cc08a5d62","wrangler.test.jsonc":"d2bed0bdc1dc11a117cb55383656c9199ad06431d3c741a5809a58f41bb5795c","worker/private-access.js":"d39ee4d67b02982ab0e4c1fbd4ab3eb06d034ff7865bdfdd04743903d3e69c0a","scripts/record_publication.mjs":"a68659edcb3a77c7052a85a86646d325c6ace443c4a0b3e6b6ea2c396fbc9e4d","scripts/deploy_worker.sh":"2f6fa80a1edbf8eb1dc82b53c5fb4a03ff3838caeb5e3be9b0a862bd8248b4d1"};
const calendar=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const history=json('scripts/published-history.json');
const day=calendar.days[9];
ok(calendar.days.length===25 && calendar.days.every((d,i)=>d.day===i+1),'25 days retained in canonical order');
same(calendar.days,seed.days,'JS and JSON source seeds identical');
same(calendar.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),[1,2,3,4,5,6,7,8,9,10,11,12],'Only previously approved Days 01-10 are published');
ok(JSON.stringify(history.days)===JSON.stringify([1,2,3,4,5,6,7,8,9,10,11]) || JSON.stringify(history.days)===JSON.stringify([1,2,3,4,5,6,7,8,9,10,11,12]),'History is prior deployed PRD or newly confirmed PRD');
ok(calendar.days.slice(12).every(x=>x.publicationStatus==='BORRADOR'),'Days 11-25 remain draft/private');
for(const d of calendar.days) if(d.day!==10) ok(hashRecord(d)===protectedDays[String(d.day)],'Previously developed Day '+d.day+' unchanged');
for(const [p,fingerprint] of Object.entries(protectedModules)) ok(hash(fs.readFileSync(file(p)))===fingerprint,'Original component/media untouched: '+p);
ok(day.day===10 && day.date==='2026-12-10' && day.unlockAt==='2026-12-10T00:00:00-05:00','Peru unlock date unchanged');
ok(day.specialExperience==='secret-day10-v60' && day.publicationStatus==='PUBLICADO' && day.planningStatus==='DEFINIDO','Day10 approved public editorial registration');
ok(day.blocks.length===1 && day.blocks[0].id==='d10-discovery' && day.mediaPending.length===0,'No old Day10 game, voucher or media');
ok(day.audioBehavior==='inherit' && day.minigameType==='hints','Use ambient audio and optional clues only');
same(day.day10,expected,'Every approved word, emoji, punctuation, rhyme line break and button exact');
ok(day.day10.intro.length===3 && day.day10.search.length===1 && day.day10.hints.length===3 && day.day10.final.length===3,'Three screens and exactly three optional rhyme clues');
ok([day.day10.intro[1],day.day10.search[0],...day.day10.hints].every(x=>x.split('\n').length===2),'All rhymes have their original two visible lines');
ok(!/caf[e\u00e9]tos|desayuno|iced mocha|s[a\u00e1]ndwich|vale para|raspa nuestro secreto/i.test(JSON.stringify({title:day.title,description:day.description,day10:day.day10,blocks:day.blocks})),'No leftover planned product, voucher or gift spoiler');
const html=read('public/index.html'),app=read('public/app.js'),engine=read('public/surprises-experience.js'),store=read('public/surprises-store.js');
const builder=read('scripts/build_worker_release.mjs'),ci=read('scripts/ci_build_test.sh');
for(const f of ['mistera-day10.js?v=60','mistera-day10.css?v=60']) ok(html.includes(f),'Entry point loads new Day10 resource '+f);
ok(html.indexOf('mistera-day09.js')<html.indexOf('mistera-day10.js') && html.indexOf('mistera-day10.js')<html.indexOf('surprises-experience.js'),'New renderer loaded in correct dependency order');
ok((html.match(/day10=60/g)||[]).length===4,'All four entry points use Day10 cache refresh');
ok(app.includes('privateDay10=privateDrafts && day===10') && app.includes('!privateDay10'),'House authorizes private TEST only');
ok(engine.includes('privateDay10Test') && engine.includes('window.MisteraDay10.mount(day,wrap,d') && engine.includes('window.MisteraDay10?.stop?.()'),'Day10 integrated and unmouted independently');
ok(store.includes('mistera-day10-v60-migrated') && store.includes('content.days[9] = clone(seed.days[9])'),'TEST migration changes only Day10 configuration');
ok(builder.includes('!privateTest && !approved.has(10)') && builder.includes("'mistera-day10.js','mistera-day10.css'"),'Standard TEST and PRD remove Day10 draft assets');
ok(ci.includes('node scripts/qa_v60_day10.mjs'),'TEST build runs Day10 QA');
const css=read('public/mistera-day10.css'),script=read('public/mistera-day10.js');
ok(css.includes('#surprise-dialog:has(.m10-root)') && css.includes('#surprise-dialog .m10-hint') && css.includes('white-space:pre-line'),'All styling isolated, full rhyme lines visible');
ok(css.includes('prefers-reduced-motion:reduce') && css.includes('m10-twinkle') && css.includes('m10-hint-enter'),'Accessible and subtle transitions');
ok(css.includes('.m10-action[hidden]') && css.includes('min-height:46px'),'Touchable and hidden Help controls');
ok(!/\.mp3|\.mp4|\.webp|Audio\(|play\(|fetch\(|setTimeout|setInterval/i.test(script),'No added media, network, timers or audio');
class Element {
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.className='';this.children=[];this.handlers={};this.hidden=false;this.dataset={};this.attributes={};this._text='';this.isConnected=false;}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
  append(...nodes){for(const n of nodes){this.children.push(n);n.connect(this.isConnected);}}
  replaceChildren(...nodes){for(const n of this.children)n.connect(false);this.children=[];this._text='';this.append(...nodes);}
  addEventListener(event,fn){(this.handlers[event]??=[]).push(fn);}
  setAttribute(key,val){this.attributes[key]=String(val);}
  connect(on){this.isConnected=on;for(const c of this.children)c.connect(on);}
  click(){for(const cb of this.handlers.click||[])cb({target:this});}
}
const walk=(el,pred)=>[...(pred(el)?[el]:[]),...el.children.flatMap(x=>walk(x,pred))];
const nodes=(host,cl)=>walk(host,e=>e.className.split(/\s+/).includes(cl));
const buttons=host=>walk(host,e=>e.tagName==='BUTTON');
const paras=host=>nodes(host,'m10-paragraph').map(x=>x.textContent);
const clues=host=>nodes(host,'m10-hint').map(x=>x.textContent);
const bold=host=>walk(host,e=>e.tagName==='STRONG').map(x=>x.textContent);
const stars=host=>nodes(host,'m10-star');
const progress={1:{keep1:true},2:{keep2:true},8:{keep8:true},9:{keep9:true},10:{}};
const oldSnapshot=JSON.stringify({1:progress[1],2:progress[2],8:progress[8],9:progress[9]});
const receipts=[];
const mockStore={getProgress:d=>progress[d]||{},complete:(d,key,value)=>{receipts.push({d,key,value});(progress[d]??={})[key]=value;}};
const win={MisteraSurprises:mockStore};
vm.runInNewContext(script,{window:win,document:{createElement:t=>new Element(t)},Date,console}, {timeout:2500});
ok(typeof win.MisteraDay10?.mount==='function' && typeof win.MisteraDay10?.stop==='function','Independent renderer API');
const fresh=()=>{let h=new Element('div');h.connect(true);ok(win.MisteraDay10.mount(10,h,day)===true,'House opens at saved stage');return h;};
let host=fresh();
same(paras(host),expected.intro,'Welcome exact in order');
same(bold(host),[expected.intro[0],expected.intro[2]],'First and third welcome paragraphs bold');
ok(stars(host).length===5 && nodes(host,'m10-stars')[0].attributes['aria-hidden']==='true','Five decorative, screenreader-hidden welcome stars');
ok(buttons(host).length===1 && buttons(host)[0].textContent===expected.labels.search,'Approved search action available');
ok(progress[10]['d10-welcome-seen']===true,'Welcome state persisted');
ok(!host.textContent.includes(expected.search[0]) && !host.textContent.includes(expected.final[0]),'Search and final hidden before starting');
buttons(host)[0].click();
same(paras(host),expected.search,'Exact initial search rhyme after search click');
same(clues(host),[],'All three clues initially hidden');
ok(buttons(host).length===2 && buttons(host)[0].textContent===expected.labels.hint && buttons(host)[1].textContent===expected.labels.found,'Help and Found immediately available');
ok(stars(host).length===0,'Stars absent outside welcome');
ok(progress[10]['d10-search-started']===true,'Search started persisted');
win.MisteraDay10.stop();host=fresh();
same(paras(host),expected.search,'Search stage restored on reopening');
buttons(host)[0].click();
same(clues(host),[expected.hints[0]],'First Help displays only first rhyme');
ok(progress[10]['d10-hint-1']===true && !progress[10]['d10-hint-2'] && !progress[10]['d10-hint-3'],'First hint receipt isolated');
ok(!buttons(host)[0].hidden,'Help remains available for second hint');
win.MisteraDay10.stop();host=fresh();
same(clues(host),[expected.hints[0]],'First hint reappears after closing');
buttons(host)[0].click();
same(clues(host),expected.hints.slice(0,2),'Second Help retains first clue in order');
ok(progress[10]['d10-hint-2']===true && !progress[10]['d10-hint-3'],'Second hint receipt isolated');
win.MisteraDay10.stop();host=fresh();
same(clues(host),expected.hints.slice(0,2),'Two clues persist across reopen');
buttons(host)[0].click();
same(clues(host),expected.hints,'Third Help reveals third rhyme and retains all previous clues');
ok(buttons(host)[0].hidden===true && buttons(host)[1].hidden===false,'Help disappears after third hint; Found remains immediately available');
win.MisteraDay10.stop();host=fresh();
same(clues(host),expected.hints,'Three clues remain after reopening');
ok(buttons(host)[0].hidden===true,'Help remains hidden after full discovery');
ok(!host.textContent.includes(expected.final[0]),'Final cannot appear even when all hints are revealed');
buttons(host)[1].click();
same(paras(host),expected.final,'Final note appears only after Found');
same(bold(host),[expected.final[0],expected.final[2]],'First and final paragraphs bold');
ok(buttons(host).length===0 && stars(host).length===0,'No added buttons or decorative stars on final letter');
ok(progress[10]['d10-found']?.found===true && typeof progress[10]['d10-found'].at==='number' && progress[10]['d10-final-unlocked']===true,'Found and final states registered');
win.MisteraDay10.stop();host=fresh();
same(paras(host),expected.final,'Final letter available immediately after closing/reopening');
ok(receipts.every(x=>x.d===10&&x.key.startsWith('d10-')),'No progress writes to any other day');
ok(JSON.stringify({1:progress[1],2:progress[2],8:progress[8],9:progress[9]})===oldSnapshot,'Previously registered progress untouched');
// Found must work with zero hints, and must restore a partially synchronized final flag.
progress[10]={};win.MisteraDay10.stop();host=fresh();
buttons(host)[0].click();buttons(host)[1].click();
same(paras(host),expected.final,'Immediate Found works without revealing any hint');
ok(!progress[10]['d10-hint-1'] && !progress[10]['d10-hint-2'] && !progress[10]['d10-hint-3'],'No forced clue discovery');
delete progress[10]['d10-final-unlocked'];win.MisteraDay10.stop();host=fresh();
same(paras(host),expected.final,'Found receipt repairs interrupted sync on reopen');
ok(progress[10]['d10-final-unlocked']===true,'Final receipt safely restored');
const previousReceiptCount=receipts.length;
const preview={};host=new Element();host.connect(true);
ok(win.MisteraDay10.mount(10,host,day,{preview:true,previewProgress:preview}),'Standalone TEST preview supported');
same(paras(host),expected.intro,'Preview is independent of completed surprise');
buttons(host)[0].click();buttons(host)[0].click();buttons(host)[0].click();buttons(host)[0].click();
same(clues(host),expected.hints,'Preview can reveal all three clues independently');
buttons(host)[1].click();same(paras(host),expected.final,'Preview can complete without production receipts');
ok(preview['d10-found']?.found===true && preview['d10-final-unlocked']===true,'Preview state separate');
ok(receipts.length===previousReceiptCount,'TEST preview did not write progress');
ok(win.MisteraDay10.mount(9,new Element(),calendar.days[8])===false,'Renderer cannot mount any other day');
const compiled=process.argv.includes('--release') ? '.deploy/prd' : null;
if(compiled){
 const prod=json(compiled+'/content/sorpresas-2026.json');
 same(prod.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),[1,2,3,4,5,6,7,8,9,10,11,12],'Compiled PRD publishes only approved days');
 ok(prod.days[9].publicationStatus==='PUBLICADO' && prod.days[9].specialExperience==='secret-day10-v60','Day10 approved special experience included in PRD');
 same(prod.days[9].day10,expected,'Exact approved Day10 romance and riddles delivered to PRD');
 for(const f of ['mistera-day10.js','mistera-day10.css']) {
   ok(fs.existsSync(file(compiled+'/'+f)),'PRD includes approved Day10 file: '+f);
   ok(fs.readFileSync(file(compiled+'/'+f)).equals(fs.readFileSync(file('public/'+f))),'Approved Day10 file bytes preserved: '+f);
   ok(read(compiled+'/index.html').includes(f+'?v=60'),'PRD HTML references approved Day10: '+f);
 }
 ok(!Object.hasOwn(prod.days[9],'editorNotes') && prod.days[9].title==='','Internal Day10 metadata excluded from recipient view');
 ok(prod.days.slice(12).every(d=>d.publicationStatus==='BORRADOR' && d.specialExperience===null),'All Days 11-25 remain private');
 ok(read(compiled+'/app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD date simulation disabled');
}
if(process.argv.includes('--test-drafts')){
 const priv=json('.deploy/test/content/sorpresas-2026.json');
 same(priv.days[9].day10,expected,'PIN-protected TEST holds exact approved Day10 content');
 ok(read('.deploy/test/index.html').includes('mistera-day10.js?v=60'),'Private TEST loads Day10 renderer');
}
console.log(`PASS V60 Day10: ${checks} checks; approved PRD experience, exact rhymes, optional clues, independent persistence, no external writes`);

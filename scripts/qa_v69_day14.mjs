#!/usr/bin/env node
/* MISTERA V69: isolated Day14 QA; no remote requests, no D1 writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const digest=x=>hash(JSON.stringify(x));
const IMMUTABLE={"records":{"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"889b752ffc33c9c47ebfa8b7a25410271ad46d542207547d3ad2d9fe5eb44dd5","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"},"modules":{"public/mistera-day03.js":"5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999","public/mistera-day03.css":"9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb","public/mistera-day04.js":"39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab","public/mistera-day04.css":"129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086","public/mistera-day05.js":"d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41","public/mistera-day05.css":"89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81","public/mistera-day06.js":"38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d","public/mistera-day06.css":"a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123","public/mistera-day07.js":"ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9","public/mistera-day07.css":"e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e","public/mistera-day08.js":"1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066","public/mistera-day08.css":"7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31","public/mistera-day09.js":"e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9","public/mistera-day09.css":"a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295","public/mistera-day10.js":"8bfe4912d788f4fef11817f5c340628b120dfbd9303d00aae62a48cc3f40de6b","public/mistera-day10.css":"09270f09bf5b32abc6d5228ee3a57db16df4ec322fb36bfb2db5b96525a4b41e","public/mistera-day11.js":"b48d17916d577dfaab382256fba64661f7584b786dd9cf85ee8856d6dae8b08f","public/mistera-day11.css":"94c81a788031556ba4f2a5625bbd76c45c2e0c630fbbac0261622c54b0297847","public/mistera-day12.js":"b12e83d5d612b1e2b0cad57b1877a3980ca3102fa1e199cc1fd96cb3f6c71676","public/mistera-day12.css":"96627d5c63cfb30d53925ced6c05a99c357472f8bb6bb46a9616f68a86322198","public/mistera-day13.js":"fccff2c73dbdc2cbdb49de943df91b3caa051a5b572b50a0184e2a7ea6071a3a","public/mistera-day13.css":"561bc4f5941221c177bc5e94fb1479f8f384c5eb9ea73aa93e2851bc2f689647"},"shared":{"public/index.html":"45549b8de623bbef3fa3ca37217299e3dd81b60b08678f720faadee0126cf466","public/app.js":"7c83887fc0e1d0cf48446c8f816b324b6b0ca448caf44bee48fa2e7646a46fa2","public/surprises-experience.js":"587e66b2f06ad7d56df218dd202c2132e3e17892d84b4c0516a011fbe61476ca","public/surprises-store.js":"160d1fb6c7c59bf1f2eea29fec77a09f1befbf23f74dbd0e815da76aeac7302f","scripts/build_worker_release.mjs":"f46e60a8735030e13e6a32196effdb310aea6e26e831777b2d5aaa7416d96915","scripts/ci_build_test.sh":"92439a9e27c249c3c3ebd209c240662bf861f00cf3b40b2cb9f184597af88f8a"}};
const PATCHES={"public/index.html":[{"old":"","new":"  <link rel=\"stylesheet\" href=\"mistera-day14.css?v=69\" />\n"},{"old":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64&amp;day13=66\" defer></script>\n  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64&amp;day13=66\" defer></script>\n","new":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64&amp;day13=66&amp;day14=69\" defer></script>\n  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64&amp;day13=66&amp;day14=69\" defer></script>\n"},{"old":"  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64&amp;day13=66\" defer></script>\n","new":"  <script src=\"mistera-day14.js?v=69\" defer></script>\n  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64&amp;day13=66&amp;day14=69\" defer></script>\n"},{"old":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64&amp;day13=66\" defer></script>\n","new":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64&amp;day13=66&amp;day14=69\" defer></script>\n"}],"public/app.js":[{"old":"  if(record?.publicationStatus!=='PUBLICADO' && !privateDay03 && !privateDay04 && !privateDay05 && !privateDay06 && !privateDay07 && !privateDay08 && !privateDay09 && !privateDay10 && !privateDay11 && !privateDay12 && !privateDay13 && !(privateDrafts && MISTERA_TEST_MODE)){\n","new":"  const privateDay14=privateDrafts && day===14 && record?.specialExperience==='secret-day14-v69';\n  if(record?.publicationStatus!=='PUBLICADO' && !privateDay03 && !privateDay04 && !privateDay05 && !privateDay06 && !privateDay07 && !privateDay08 && !privateDay09 && !privateDay10 && !privateDay11 && !privateDay12 && !privateDay13 && !privateDay14 && !(privateDrafts && MISTERA_TEST_MODE)){\n"}],"public/surprises-experience.js":[{"old":"    if(!current.preview && d.publicationStatus!=='PUBLICADO' && !privateDay03Test && !privateDay04Test && !privateDay05Test && !privateDay06Test && !privateDay07Test && !privateDay08Test && !privateDay09Test && !privateDay10Test && !privateDay11Test && !privateDay12Test && !privateDay13Test){\n","new":"    const privateDay14Test = day===14 && d.specialExperience==='secret-day14-v69' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n    if(!current.preview && d.publicationStatus!=='PUBLICADO' && !privateDay03Test && !privateDay04Test && !privateDay05Test && !privateDay06Test && !privateDay07Test && !privateDay08Test && !privateDay09Test && !privateDay10Test && !privateDay11Test && !privateDay12Test && !privateDay13Test && !privateDay14Test){\n"},{"old":"","new":"    if(day===14 && d.specialExperience==='secret-day14-v69' && window.MisteraDay14 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay14Test)){\n      host.append(wrap);\n      window.MisteraDay14.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n"},{"old":"  function stop(event){window.MisteraSpecialDays?.stop?.();window.MisteraDay03?.stop?.();window.MisteraDay04?.stop?.();window.MisteraDay05?.stop?.();window.MisteraDay06?.stop?.();window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();window.MisteraDay09?.stop?.();window.MisteraDay10?.stop?.();window.MisteraDay11?.stop?.();window.MisteraDay12?.stop?.();window.MisteraDay13?.stop?.();stopStory(event);if(current){for(const url of current.urls)URL.revokeObjectURL(url);current.host.replaceChildren();current.host.hidden=true;current=null;}renderId++;}\n","new":"  function stop(event){window.MisteraSpecialDays?.stop?.();window.MisteraDay03?.stop?.();window.MisteraDay04?.stop?.();window.MisteraDay05?.stop?.();window.MisteraDay06?.stop?.();window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();window.MisteraDay09?.stop?.();window.MisteraDay10?.stop?.();window.MisteraDay11?.stop?.();window.MisteraDay12?.stop?.();window.MisteraDay13?.stop?.();window.MisteraDay14?.stop?.();stopStory(event);if(current){for(const url of current.urls)URL.revokeObjectURL(url);current.host.replaceChildren();current.host.hidden=true;current=null;}renderId++;}\n"}],"public/surprises-store.js":[{"old":"","new":"  // V69: refresh only the new Day14 entry in protected TEST, never any older day or progress.\n  const DAY14_V69_MIGRATION='mistera-day14-v69-migrated';\n  if(document.documentElement.classList.contains('mistera-test-drafts') &&\n     seed.days[13]?.specialExperience==='secret-day14-v69' && !getJSON(DAY14_V69_MIGRATION)){\n    content.days[13]=clone(seed.days[13]);\n    putJSON(CONFIG_KEY,content);\n    putJSON(DAY14_V69_MIGRATION,{version:69,at:Date.now()});\n  }\n"}],"scripts/build_worker_release.mjs":[{"old":"","new":"// V69: Day14's private experience is absent from all standard TEST and PRD assets.\nif (!privateTest && !approved.has(14)) {\n  for (const filename of ['mistera-day14.js','mistera-day14.css']) fs.rmSync(path.join(target,filename),{force:true});\n  html=html.replace(/^\\s*<script src=\"mistera-day14\\.js(?:\\?v=\\d+)?\" defer><\\/script>\\s*\\n/gm,'\\n');\n  html=html.replace(/^\\s*<link rel=\"stylesheet\" href=\"mistera-day14\\.css(?:\\?v=\\d+)?\" \\/>\\s*\\n/gm,'\\n');\n}\n"}],"scripts/ci_build_test.sh":[{"old":"# V67 compares the unchanged Day01-12 records/modules and tests Day13 flow.\n","new":"# V69 checks Day14 and preserves the approved Day01-13 code and source records.\n"},{"old":"node scripts/qa_v67_prd_day13.mjs\n","new":"node scripts/qa_v69_day14.mjs\n"},{"old":"  node scripts/qa_v67_prd_day13.mjs --verify-test-build\n","new":"  node scripts/qa_v69_day14.mjs --verify-private-test-build\n"},{"old":"  node scripts/qa_v67_prd_day13.mjs --verify-public-test-build\n","new":"  node scripts/qa_v69_day14.mjs --verify-public-test-build\n"}]};
const EXACT={"intro":["Mi pollita fisgoncita 💝🐣","Hoy nuestra casita guarda otra sorpresita para ti. 🤭🎄","La escondí con mucho cariño y me hace ilusión que la descubras. 🥹💕","¿Vamos a buscarla, mi amor? ❤️"],"search":["Donde diciembre llena nuestro hogar de ilusión,\nse esconde una sorpresa hecha con el corazón.","No lo verás si solo miras al pasar,\nobserva con atención y lo podrás encontrar. 🧐💕"],"hints":["En nuestra salita todo está muy decorado,\ncon lucecitas y brillos todo está iluminado. 💝✨","No está abajo, aunque lo puedas pensar,\nentre sus ramitas lo debes buscar. 🎄🫣"],"final":["¡Lo encontraste mi pollita! 🥰💝","Escogí este detallito pensando en ti y en esa sonrisita tan bonita que me encanta. 🥹💕","Quise esconderlo entre la magia de nuestra Navidad para que encontrarlo también fuera parte de la sorpresa. 🎄✨","Te amo muchísimo, mi corazoncita hermosa. 💝🐣❤️"],"labels":{"search":"Buscar mi sorpresita 🔍✨","hint":"Ayuda 💡","found":"Ya lo encontré ❤️"}};
let checks=0;
const ok=(x,msg)=>{assert.ok(x,msg);checks++};
const eq=(x,y,msg)=>{assert.deepEqual(x,y,msg);checks++};
const source=JSON.parse(read('public/content/sorpresas-2026.json'));
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
const today=source.days[13];
eq(source,seed,'Identical source JSON and JS data');
eq(source.days.map(d=>d.day),Array.from({length:25},(_,i)=>i+1),'Day order 1-25');
eq(source.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),Array.from({length:13},(_,i)=>i+1),'Only Days01-13 published');
ok(source.days.slice(13).every(d=>d.publicationStatus==='BORRADOR'),'Day14-25 still drafts');
eq(JSON.parse(read('scripts/published-history.json')).days,Array.from({length:13},(_,i)=>i+1),'Publication history 01-13 unchanged');
for(const d of source.days){if(d.day===14)continue;ok(digest(d)===IMMUTABLE.records[String(d.day)],'Day '+d.day+' record exactly preserved');}
for(const [f,h] of Object.entries(IMMUTABLE.modules))ok(hash(fs.readFileSync(path.join(ROOT,f)))===h,'Original day module unchanged: '+f);
for(const [f,h] of Object.entries(IMMUTABLE.shared)){
  let text=read(f);
  for(const edit of [...PATCHES[f]].reverse()){
    ok(text.split(edit.new).length===2,'Unique V69 minimal change: '+f);
    text=text.replace(edit.new,edit.old);
  }
  ok(hash(text)===h,'All pre-existing source preserved after authorized V69 inserts: '+f);
}
eq(today.day14,EXACT,'All exact text, accents, emoji and labels');
ok(today.day===14&&today.date==='2026-12-14'&&today.unlockAt==='2026-12-14T00:00:00-05:00','Correct Lima unlock');
ok(today.publicationStatus==='BORRADOR'&&today.specialExperience==='secret-day14-v69','Private Day14 only');
ok(today.animation==='soft-reveal'&&today.audioBehavior==='inherit'&&today.mediaPending.length===0&&today.minigameType==='none','No added media or minigames');
ok(today.blocks.length===1&&today.blocks[0].type==='physical'&&Object.keys(today.blocks[0]).length===3,'Physical gift metadata minimal');
const raw=JSON.stringify(today);
ok(!/Burbuja|Chicas Superpoderosas|peluche|material|compra/i.test(raw),'No gift spoilers remain in Day14 editorial record');
ok(!JSON.stringify(EXACT).includes('MISTERA')&&!JSON.stringify(EXACT).includes('archivo'),'No technical text in recipient material');
const html=read('public/index.html'),css=read('public/mistera-day14.css'),js=read('public/mistera-day14.js');
ok(html.includes('mistera-day14.js?v=69')&&html.includes('mistera-day14.css?v=69'),'Day14 scripts and CSS linked');
ok(['app.js','surprises-store.js','surprises-experience.js','data/sorpresas-2026.js'].every(f=>html.includes(f+'?v=')&&html.includes('day14=69')),'Selective cache refresh');
ok(css.includes('.m14-root')&&css.includes('prefers-reduced-motion')&&css.includes('white-space:pre-line')&&css.includes('.m14-action[hidden]'),'Scoped responsive style, stanza breaks, reduced motion and hidden Help');
ok(!/\.m(?:0[1-9]|1[0123])-/.test(css),'No CSS selectors belonging to older days');
ok(!/audio|video|<img|innerHTML/i.test(js),'No new media, image, or untrusted markup');
ok(read('scripts/build_worker_release.mjs').includes('!privateTest && !approved.has(14)'),'Private Day14 asset exclusion configured');
ok(read('scripts/ci_build_test.sh').includes('node scripts/qa_v69_day14.mjs'),'TEST CI checks current unpublished Day14');
ok(read('scripts/ci_build_prd.sh').includes('node scripts/qa_v67_prd_day13.mjs'),'PRD CI retained intact');
class E {
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.className='';this.handlers={};this.isConnected=false;this._text='';this.hidden=false;this.dataset={};this.attrs={};}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
  append(...children){for(const c of children){c.isConnected=this.isConnected;this.children.push(c);}}
  replaceChildren(...children){this.children=[];this._text='';this.append(...children);}
  setAttribute(k,v){this.attrs[k]=String(v);}
  querySelectorAll(){return [];}
  addEventListener(k,fn){(this.handlers[k]??=[]).push(fn);}
  click(){for(const fn of this.handlers.click||[])fn();}
}
const walk=(e,test)=>(test(e)?[e]:[]).concat(e.children.flatMap(x=>walk(x,test)));
const paras=e=>walk(e,x=>x.className.split(' ').includes('m14-paragraph')).map(x=>x.textContent);
const hints=e=>walk(e,x=>x.className.split(' ').includes('m14-hint')).map(x=>x.textContent);
const btns=e=>walk(e,x=>x.tagName==='BUTTON');
const bold=e=>walk(e,x=>x.tagName==='STRONG').map(x=>x.textContent);
const states=Object.fromEntries(Array.from({length:13},(_,i)=>[i+1,{'was-open':true}]));states[14]={};
const previous=JSON.stringify(Object.fromEntries(Object.entries(states).filter(([key])=>Number(key)<=13)));
const writes=[];
const store={getProgress:n=>states[n]||{},complete:(n,k,v)=>{writes.push({n,k,v});(states[n]??={})[k]=v}};
const window={MisteraSurprises:store};
vm.runInNewContext(js,{window,document:{createElement:x=>new E(x)},Date},{timeout:2000});
const api=window.MisteraDay14,host=new E('div');host.isConnected=true;
ok(api&&typeof api.mount==='function','Isolated exported module');
ok(api.mount(13,host,source.days[12])===false,'Wrong day rejected');
ok(api.mount(14,host,{...today,specialExperience:'wrong'})===false,'Wrong record rejected');
ok(api.mount(14,host,today),'Day14 mounts successfully');
eq(paras(host),EXACT.intro,'Welcome exact words');
eq(bold(host),[EXACT.intro[0],EXACT.intro[3]],'Welcome two bold paragraphs');
eq(btns(host).map(x=>x.textContent),[EXACT.labels.search],'Only welcome search button');
ok(states[14]['d14-welcome-seen']===true,'Welcome state recorded');
ok(!states[14]['d14-final-unlocked'],'Final locked until discovery');
btns(host)[0].click();
eq(paras(host),EXACT.search,'Search two stanzas exact');
eq(hints(host),[],'Hints initially hidden');
eq(btns(host).map(x=>x.textContent),[EXACT.labels.hint,EXACT.labels.found],'Help and found immediately available');
ok(states[14]['d14-search-started']===true,'Search started recorded');
btns(host)[0].click();
eq(hints(host),[EXACT.hints[0]],'First click reveals first hint only');
ok(states[14]['d14-hint-1']===true&&!states[14]['d14-hint-2'],'Hint1 persisted independently');
api.stop();ok(api.mount(14,host,today),'Reopens Day14');
eq(paras(host),EXACT.search,'Search resumed');
eq(hints(host),[EXACT.hints[0]],'First hint restored');
btns(host)[0].click();
eq(hints(host),EXACT.hints,'Second click reveals second hint, retaining first');
ok(btns(host)[0].hidden,'Help hidden after second hint');
ok(btns(host).find(x=>x.textContent===EXACT.labels.found)?.hidden===false,'Found remains available');
ok(states[14]['d14-hint-2']===true,'Hint2 persisted independently');
btns(host)[0].click();
eq(hints(host),EXACT.hints,'No third hint');
api.stop();api.mount(14,host,today);
ok(btns(host)[0].hidden,'Reopened search hides completed Help');
eq(hints(host),EXACT.hints,'Both hints restored upon reopening');
btns(host)[1].click();
eq(paras(host),EXACT.final,'Final exact and only after found');
eq(bold(host),[EXACT.final[0],EXACT.final[3]],'Final bold first and last');
ok(states[14]['d14-found']?.found===true&&states[14]['d14-final-unlocked']===true,'Found and final receipt saved');
api.stop();api.mount(14,host,today);
eq(paras(host),EXACT.final,'Final remains available after reopening');
ok(writes.every(x=>x.n===14),'All writes target Day14 only');
eq(JSON.stringify(Object.fromEntries(Object.entries(states).filter(([key])=>Number(key)<=13))),previous,'Previous Day01-13 progress untouched');
const writesBefore=writes.length;
api.stop();const stale=btns(host)[0];stale?.click();
ok(writes.length===writesBefore,'Stopped module cannot write stale events');
// A fresh recipient can confirm without viewing any hint.
states[14]={};api.mount(14,host,today);btns(host)[0].click();
eq(hints(host),[],'Fresh search has no hints');btns(host)[1].click();
eq(paras(host),EXACT.final,'Found available without hints');
ok(!states[14]['d14-hint-1']&&!states[14]['d14-hint-2'],'Hints remain optional');
// Preview state never writes to the shared persistent store.
const preview={},before=writes.length;
api.mount(14,host,today,{preview:true,previewProgress:preview});btns(host)[0].click();btns(host)[0].click();btns(host)[1].click();
ok(writes.length===before,'Preview has zero persistent writes');
ok(preview['d14-hint-1']===true&&preview['d14-found']?.found===true,'Preview stores independent state');
// Exercise real villa opening guard and the existing experience router for Day14.
const app=read('public/app.js');
const openCode=app.slice(app.indexOf('function openHouse(day){'),app.indexOf('\nfunction openFinal(){'));
ok(openCode.startsWith('function openHouse(day){'),'Actual existing openHouse extracted');
function tryOpenDay14(privateDrafts,unlocked){
  const events=[],opened=new Set(),nodes=new Map();
  const ctx={Number,root:{classList:{contains:k=>privateDrafts&&k==='mistera-test-drafts'}},
    MISTERA_TEST_MODE:false,opened,houseIsUnlocked:()=>unlocked,openDockBecauseLocked:()=>events.push('locked'),
    window:{MisteraSurprises:{get:()=>today},__misteraAudio:{playInteractionSound:()=>{}},MisteraExperience:{show:d=>events.push('show:'+d)}},
    notify:()=>{},persist:()=>{},render:()=>{},closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>events.push('dialog'),
    unlockedTree:()=>false,$:k=>{if(!nodes.has(k))nodes.set(k,{textContent:''});return nodes.get(k)},selectedDay:null,dialogKind:'house'};
  vm.runInNewContext(openCode+'\nthis.testOpen=openHouse;',ctx,{timeout:1000});
  ctx.testOpen(14);return{events,opened:[...opened]};
}
const blocked=tryOpenDay14(false,true),openInTest=tryOpenDay14(true,true),locked=tryOpenDay14(true,false);
ok(!blocked.events.includes('show:14')&&blocked.opened.length===0,'Standard TEST/PRD do not open private Day14');
ok(openInTest.events.includes('show:14')&&openInTest.opened.includes(14),'Protected TEST can open Day14');
ok(locked.events.includes('locked')&&!locked.events.includes('show:14'),'Existing date lock remains in place');
const routerDOM={createElement:x=>new E(x),documentElement:{classList:{contains:k=>k==='mistera-test-drafts'}},getElementById:()=>null};
const routerWin={MisteraSurprises:{get:n=>n===14?today:null,getProgress:n=>states[n]||{},complete:(n,k,v)=>{(states[n]??={})[k]=v}}};
const routerCtx={window:routerWin,document:routerDOM,Date,console,URLSearchParams};
vm.runInNewContext(js,routerCtx,{timeout:1000});
vm.runInNewContext(read('public/surprises-experience.js'),routerCtx,{timeout:1000});
ok(typeof routerWin.MisteraExperience.mount==='function','Existing router loaded');
const routerHost=new E('div');routerHost.isConnected=true;states[14]={};
routerWin.MisteraExperience.mount(14,routerHost,{preview:false});
eq(paras(routerHost),EXACT.intro,'Existing router presents only Day14 welcome');
ok(routerHost.textContent.includes(EXACT.intro[0])&&!routerHost.textContent.includes(EXACT.final[0]),'No early final from router');
routerWin.MisteraExperience.stop();
// Test the actual catalog migration, not merely the isolated Day14 UI.
const previousCatalog=structuredClone(source);
previousCatalog.days[13]={day:14,publicationStatus:'BORRADOR',blocks:[],specialExperience:null};
const receipts={1:{'d01-scratch':true},12:{'d12-found':{found:true,at:12}},13:{'d13-found':{found:true,at:13}}};
const existing=new Map([
  ['mistera-surprises-v23-config',JSON.stringify(previousCatalog)],
  ['mistera-surprises-v23-progress',JSON.stringify(receipts)]
]);
const storeSource=read('public/surprises-store.js');
for(const [,migration] of storeSource.matchAll(/['"](mistera-[^'"]+-migrated)['"]/g)){
  if(migration!=='mistera-day14-v69-migrated')existing.set(migration,JSON.stringify({done:true}));
}
const bootStore=()=>{
  const win={MISTERA_SURPRISES_SEED:source,dispatchEvent:()=>{}};
  const sandbox={window:win,document:{documentElement:{classList:{contains:k=>k==='mistera-test-drafts'}}},
    localStorage:{getItem:k=>existing.get(k)||null,setItem:(k,v)=>existing.set(k,v),removeItem:k=>existing.delete(k)},
    location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,
    CustomEvent:class{},Event:class{}};
  vm.runInNewContext(storeSource,sandbox,{timeout:2500});
  return win.MisteraSurprises;
};
let catalog=bootStore();
eq(catalog.get(14),today,'Protected TEST migrates the Day14 record once');
ok(!!existing.get('mistera-day14-v69-migrated'),'Day14 migration is recorded');
for(let i=1;i<=13;i++)eq(catalog.get(i),source.days[i-1],'TEST migration preserves Day '+i);
eq(catalog.getAllProgress(),receipts,'TEST migration preserves prior progress receipts');
const edited=structuredClone(today);edited.title='Mi prueba local';catalog.saveDay(14,edited);
catalog=bootStore();
ok(catalog.get(14).title==='Mi prueba local','One-time migration does not override later edits');
eq(catalog.getAllProgress(),receipts,'Reopen preserves prior progress receipts');
// Test private TEST and public TEST compiled assets, without network or D1 operations.
if(process.argv.includes('--verify-private-test-build')){
  const pub='.deploy/test';const data=JSON.parse(read(pub+'/content/sorpresas-2026.json'));
  eq(data.days[13],today,'Private TEST includes exact Day14 only');
  ok(fs.existsSync(path.join(ROOT,pub,'mistera-day14.js'))&&fs.existsSync(path.join(ROOT,pub,'mistera-day14.css')),'Private TEST includes Day14 code and CSS');
  ok(read(pub+'/index.html').includes('mistera-test-drafts'),'Private TEST marker present');
}
if(process.argv.includes('--verify-public-test-build')||process.argv.includes('--verify-prd-build')){
  const pub=process.argv.includes('--verify-prd-build')?'.deploy/prd':'.deploy/test';
  const data=JSON.parse(read(pub+'/content/sorpresas-2026.json'));
  const jsSeed=JSON.parse(read(pub+'/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
  eq(data,jsSeed,'Compiled public JSON/JS identical');
  eq(data.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),Array.from({length:13},(_,i)=>i+1),'Public output 01-13 only');
  for(const d of data.days.slice(13))ok(d.publicationStatus==='BORRADOR'&&d.specialExperience===null&&!d.blocks.length&&!d.day14,'All unpublished days redacted, including Day14');
  const outputHTML=read(pub+'/index.html');
  ok(!fs.existsSync(path.join(ROOT,pub,'mistera-day14.js'))&&!fs.existsSync(path.join(ROOT,pub,'mistera-day14.css')),'Unapproved Day14 code and CSS absent');
  ok(!outputHTML.includes('mistera-day14.js')&&!outputHTML.includes('mistera-day14.css'),'No public Day14 references');
  const exposed=JSON.stringify(data)+read(pub+'/data/sorpresas-2026.js');
  for(const fragment of [...EXACT.intro,...EXACT.search,...EXACT.hints,...EXACT.final])if(!JSON.stringify(source.days.slice(0,13)).includes(fragment))ok(!exposed.includes(fragment),'No leaked Day14-specific narrative');
  ok(!fs.existsSync(path.join(ROOT,pub,'editor'))&&!fs.existsSync(path.join(ROOT,pub,'surprise-drafts.js')),'No editor in public bundle');
}
console.log('PASS V69 Day14: '+checks+' checks; hints 0-2, exact content, isolated progress, historical preservation, no spoilers.');

#!/usr/bin/env node
/* MISTERA V64 Day12: exact copy, hints, persistence, preservation and draft privacy.
   Local QA only: no network, Cloudflare, external writes or D1. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const json=f=>JSON.parse(read(f));
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const shaObject=o=>sha(JSON.stringify(o));
let checks=0;
const ok=(test,label)=>{assert.ok(test,label);checks++;};
const same=(a,b,label)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),label);checks++;};
const meta={"expected":{"intro":["Mi pollita curiosita \ud83d\udc9d\ud83d\udc23","Hoy escond\u00ed otra peque\u00f1a sorpresita para ti en nuestra casita. \ud83e\udd2d\ud83d\udc95","Tendr\u00e1s que observar con mucha atenci\u00f3n.","\u00bfVamos a buscarla, mi amor? \u2764\ufe0f"],"search":["Cerca de donde compartimos nuestras comiditas, hay una sorpresa esperando por mi pollita. \ud83e\udd79\ud83d\udc9d","Mira a tu alrededor con atenci\u00f3n... \ud83e\udd2d\u2728"],"hints":["Donde un hermoso paisaje empieza,\nestar\u00e1s m\u00e1s cerca de lo que piensas. \ud83c\udf33\ud83d\udc95","Si a simple vista no la puedes encontrar,\ndetr\u00e1s de la cortina tendr\u00e1s que mirar. \u2728\ud83d\ude0a"],"final":["\u00a1Lo encontraste, mi pollita preciosa! \ud83e\udd70\ud83d\udc9d","Hoy tenemos otra cosita nueva por descubrir juntitos. \ud83e\udd2d\ud83d\udc95","Me encanta que sigamos viviendo nuevas experiencias, aunque sean peque\u00f1itas, porque cada primera vez contigo se convierte en un recuerdo bonito. \ud83e\udd79\ud83d\udc96","Te amo much\u00edsimo. \ud83d\udc9d\ud83d\udc23\u2728"],"labels":{"search":"Buscar mi sorpresita \ud83d\udd0d\ud83d\udc95","hint":"Ayuda \ud83d\udca1","found":"Ya lo encontr\u00e9 \u2764\ufe0f"}},"day_hashes":{"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","13":"092478728dfcbe39844ca9eee9733316f7b61c3d7585707d35c0a0c14367a4bd","14":"36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"},"module_hashes":{"mistera-day06.js":"38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d","mistera-day03.js":"5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999","mistera-day07.css":"e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e","mistera-day06.css":"a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123","mistera-day08.js":"1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066","mistera-day09.js":"e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9","mistera-day11.css":"94c81a788031556ba4f2a5625bbd76c45c2e0c630fbbac0261622c54b0297847","mistera-day11.js":"b48d17916d577dfaab382256fba64661f7584b786dd9cf85ee8856d6dae8b08f","mistera-day09.css":"a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295","mistera-day05.css":"89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81","mistera-day04.css":"129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086","mistera-day04.js":"39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab","mistera-day10.css":"09270f09bf5b32abc6d5228ee3a57db16df4ec322fb36bfb2db5b96525a4b41e","mistera-day03.css":"9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb","mistera-day07.js":"ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9","mistera-day10.js":"8bfe4912d788f4fef11817f5c340628b120dfbd9303d00aae62a48cc3f40de6b","mistera-day08.css":"7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31","mistera-day05.js":"d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41"},"original_hashes":{"public/app.js":"6bbd026be68a55bec20384aaba54e6640b18d4cd7de56eb23867ec60c43c3884","public/index.html":"c97f01fedd6e277e68cb86342f8b4bcc9f6f0222681a0bb23e0cae4c6888989b","public/surprises-experience.js":"d5e0d9fe10bc392f6616faa27fcd67b9309b89f1331b7f17c42db2055caf422d","public/surprises-store.js":"50a4989e45f5776ad761211319587625122462551458fcf4ad01fb598abcc4a4","scripts/build_worker_release.mjs":"26da1d3d8b7b79125133d28c785422edc52924743b380e20ac90b13ebcef3dd4","scripts/ci_build_test.sh":"acf2f3d17490e27b3468e3c71810d2388411447e5176b4acbd852e559b4fb5e5"},"patches":{"public/app.js":[{"old":"  const privateDay11=privateDrafts && day===11 && record?.specialExperience==='secret-day11-v62';\n","new":"  const privateDay11=privateDrafts && day===11 && record?.specialExperience==='secret-day11-v62';\n  const privateDay12=privateDrafts && day===12 && record?.specialExperience==='secret-day12-v64';\n"},{"old":" && !privateDay11 && !(privateDrafts && MISTERA_TEST_MODE)){","new":" && !privateDay11 && !privateDay12 && !(privateDrafts && MISTERA_TEST_MODE)){"}],"public/surprises-experience.js":[{"old":"    const privateDay11Test = day===11 && d.specialExperience==='secret-day11-v62' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n","new":"    const privateDay11Test = day===11 && d.specialExperience==='secret-day11-v62' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n    const privateDay12Test = day===12 && d.specialExperience==='secret-day12-v64' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n"},{"old":" && !privateDay11Test){","new":" && !privateDay11Test && !privateDay12Test){"},{"old":"    if(!d.blocks.length&&current.preview)","new":"    if(day===12 && d.specialExperience==='secret-day12-v64' && window.MisteraDay12 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay12Test)){\n      host.append(wrap);\n      window.MisteraDay12.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n    if(!d.blocks.length&&current.preview)"},{"old":"window.MisteraDay11?.stop?.();stopStory(event);","new":"window.MisteraDay11?.stop?.();window.MisteraDay12?.stop?.();stopStory(event);"}],"public/surprises-store.js":[{"old":"  let progress=getJSON(PROGRESS_KEY)||{};","new":"  // V64: refresh only Day12 in PIN-protected TEST, without touching prior days or progress.\n  const DAY12_V64_MIGRATION = 'mistera-day12-v64-migrated';\n  if (document.documentElement.classList.contains('mistera-test-drafts') &&\n      seed.days[11]?.specialExperience === 'secret-day12-v64' &&\n      !getJSON(DAY12_V64_MIGRATION)) {\n    content.days[11] = clone(seed.days[11]);\n    putJSON(CONFIG_KEY, content);\n    putJSON(DAY12_V64_MIGRATION, {version:64, at:Date.now()});\n  }\n  let progress=getJSON(PROGRESS_KEY)||{};"}],"public/index.html":[{"old":"  <link rel=\"stylesheet\" href=\"mistera-day11.css?v=62\" />\n","new":"  <link rel=\"stylesheet\" href=\"mistera-day11.css?v=62\" />\n  <link rel=\"stylesheet\" href=\"mistera-day12.css?v=64\" />\n"},{"old":"  <script src=\"mistera-day11.js?v=62\" defer></script>\n","new":"  <script src=\"mistera-day11.js?v=62\" defer></script>\n  <script src=\"mistera-day12.js?v=64\" defer></script>\n"},{"old":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n","new":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64\" defer></script>\n"},{"old":"  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n","new":"  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64\" defer></script>\n"},{"old":"  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n","new":"  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64\" defer></script>\n"},{"old":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n","new":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64\" defer></script>\n"}],"scripts/build_worker_release.mjs":[{"old":"if (privateTest) {\n  // Unsanitized TEST","new":"// Day12 is included only in private PIN-protected TEST while unapproved.\nif (!privateTest && !approved.has(12)) {\n  for (const filename of ['mistera-day12.js','mistera-day12.css']) {\n    fs.rmSync(path.join(target, filename), {force:true});\n  }\n  html = html.replace(/^\\s*<script src=\"mistera-day12\\.js(?:\\?v=\\d+)?\" defer><\\/script>\\s*\\n/gm, '\\n');\n  html = html.replace(/^\\s*<link rel=\"stylesheet\" href=\"mistera-day12\\.css(?:\\?v=\\d+)?\" \\/>\\s*\\n/gm, '\\n');\n}\nif (privateTest) {\n  // Unsanitized TEST"}],"scripts/ci_build_test.sh":[{"old":"node scripts/qa_v62_day11.mjs\n","new":"node scripts/qa_v62_day11.mjs\nnode scripts/qa_v64_day12.mjs\n"}]},"approvedDays":[1,2,3,4,5,6,7,8,9,10,11],"baseline_day12_hash":"4cf533eb5a5a38c30b4b575179adf38ea0ae191040f79feddc7542292ce36c6b"};
const source=json('public/content/sorpresas-2026.json');
const d=source.days[11];
const releaseMode=source.days[11].publicationStatus==='PUBLICADO';
const approved=[...Array(releaseMode?12:11)].map((_,i)=>i+1);
same(source.days.map(x=>x.day),[...Array(25)].map((_,i)=>i+1),'Calendar has 25 ordered days');
same(source.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),approved,'Only authorized days included');
const history=json('scripts/published-history.json');
ok(JSON.stringify(history.days)===JSON.stringify(approved.slice(0,11)) || (releaseMode && JSON.stringify(history.days)===JSON.stringify(approved)), 'Publication history stays 01-11 until live deployment or 01-12 afterward');
for(let i=0;i<source.days.length;i++)if(i!==11){
 ok(shaObject(source.days[i])===meta.day_hashes[String(i+1)],'Day'+String(i+1)+' immutable editorial record');
}
for(const [file,digest] of Object.entries(meta.module_hashes)){
 ok(sha(read('public/'+file))===digest,'Previous standalone module immutable: '+file);
}
const v66Compat = JSON.parse(read('scripts/qa_v66_day13_baseline.json')).patches;
for(const [file,originalDigest] of Object.entries(meta.original_hashes)){
 let contents=read(file);
 for(const p of [...(v66Compat[file]||[])].reverse()){ok(contents.includes(p.new),'V66 isolated: '+file);contents=contents.replace(p.new,p.old);}
 for(const edit of [...(meta.patches[file]||[])].reverse()){
   ok(contents.includes(edit.new),'Approved V64-only insertion exists: '+file);
   contents=contents.replace(edit.new,edit.old);
 }
 ok(sha(contents)===originalDigest,'Pre-V64 shared file fully preserved: '+file);
}
same({intro:d.day12.intro,search:d.day12.search,hints:d.day12.hints,final:d.day12.final,labels:d.day12.labels},meta.expected,'Exact approved paragraphs, rhymes, emoji and button labels');
ok(d.day===12&&d.date==='2026-12-12'&&d.unlockAt==='2026-12-12T00:00:00-05:00','Day12 Peru date preserved');
ok(d.title==='Un secretito para descubrir juntitos'&&d.specialExperience==='secret-day12-v64','Correct Day12 experience');
ok(d.publicationStatus===(releaseMode?'PUBLICADO':'BORRADOR')&&d.planningStatus==='DEFINIDO', 'Day12 source matches its authorized status');
ok(d.blocks.length===1&&d.blocks[0].id==='d12-discovery'&&d.blocks[0].requires==='','Only one non-spoiler discovery block');
ok(d.mediaPending.length===0&&d.audioBehavior==='inherit'&&d.minigameType==='none','No extra media or minigames');
ok(!('item' in d.blocks[0])&&!('image' in d.blocks[0])&&!('audio' in d.blocks[0]),'No gift details in block');
for(const phrase of ['Medias de pareja','Juntitos hasta en los pies','Hasta los calcetines','Cuchillo','Cuchillo retractil']){
 ok(!JSON.stringify(d).includes(phrase),'No obsolete gift spoiler: '+phrase);
}
ok(d.day12.hints[0].includes('\n')&&d.day12.hints[1].includes('\n'),'Rhyme lines preserved');
const seedText=read('public/data/sorpresas-2026.js');
const seed=JSON.parse(seedText.slice(seedText.indexOf('{'),seedText.lastIndexOf(';')));
same(seed,source,'JS and JSON catalogs identical');
const js=read('public/mistera-day12.js');
const css=read('public/mistera-day12.css');
ok(!/\bfetch\s*\(|\bplay\s*\(|setInterval|setTimeout|new Audio|<img|<video|<audio/.test(js),'No Day12 audio, video, timers or network calls');
ok(css.includes('#surprise-dialog:has(.m12-root)')&&css.includes('white-space:pre-line'),'Day12-only responsive styles keep hint breaks');
ok(css.includes('prefers-reduced-motion:reduce')&&css.includes('m12-appear')&&css.includes('m12-hint-enter'),'Subtle animation and reduced-motion support');
ok(css.includes('min-height:46px'),'Comfortable touch target');
const app=read('public/app.js'),engine=read('public/surprises-experience.js'),store=read('public/surprises-store.js'),builder=read('scripts/build_worker_release.mjs'),index=read('public/index.html'),ci=read('scripts/ci_build_test.sh');
ok(app.includes('const privateDay12=privateDrafts')&&app.includes('!privateDay12'),'Private villa gate for Day12');
ok(engine.includes('privateDay12Test')&&engine.includes('window.MisteraDay12.mount(')&&engine.includes('window.MisteraDay12?.stop?.()'),'Day12 exclusive engine mount/unmount');
ok(store.includes('mistera-day12-v64-migrated')&&store.includes('content.days[11] = clone(seed.days[11])'),'TEST-only local Day12 cache repair');
ok(builder.includes('!privateTest && !approved.has(12)')&&builder.includes("'mistera-day12.js','mistera-day12.css'"),'Release builder excludes private Day12 assets');
ok(ci.includes('node scripts/qa_v64_day12.mjs'),'TEST CI requires Day12 QA');
ok(index.includes('mistera-day12.css?v=64')&&index.includes('mistera-day12.js?v=64'),'New Day12 assets registered');
ok((index.match(/day12=64/g)||[]).length===4,'All four cache-busted entrypoints include Day12');
ok(index.indexOf('mistera-day11.js')<index.indexOf('mistera-day12.js')&&index.indexOf('mistera-day12.js')<index.indexOf('surprises-experience.js'),'Module loading order correct');

class Element {
 constructor(tag='div') {this.tagName=tag.toUpperCase();this.className='';this.children=[];this.handlers={};this.hidden=false;this.dataset={};this.attributes={};this._text='';this.isConnected=false;}
 set textContent(v){this._text=String(v);this.children=[];}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 append(...items){for(const e of items){this.children.push(e);e.connect(this.isConnected);}}
 replaceChildren(...items){for(const e of this.children)e.connect(false);this.children=[];this._text='';this.append(...items);}
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
 setAttribute(k,v){this.attributes[k]=String(v);}
 connect(connected){this.isConnected=connected;for(const e of this.children)e.connect(connected);}
 click(){for(const fn of this.handlers.click||[])fn({target:this});}
}
const walk=(root,pred)=>(pred(root)?[root]:[]).concat(root.children.flatMap(x=>walk(x,pred)));
const cls=(root,klass)=>walk(root,x=>x.className.split(/\s+/).includes(klass));
const buttons=root=>walk(root,x=>x.tagName==='BUTTON');
const lines=root=>cls(root,'m12-paragraph').map(x=>x.textContent);
const hints=root=>cls(root,'m12-hint').map(x=>x.textContent);
const strong=root=>walk(root,x=>x.tagName==='STRONG').map(x=>x.textContent);
const storage={1:{sentinel1:true},8:{sentinel8:true},11:{sentinel11:true},12:{}};
const writes=[];
const Store={getProgress:day=>storage[day]||{},complete:(day,key,value)=>{writes.push({day,key,value});(storage[day]??={})[key]=value;}};
const window={MisteraSurprises:Store};
vm.runInNewContext(js,{window,document:{createElement:name=>new Element(name)},Date},{timeout:1500});
ok(!!window.MisteraDay12,'Day12 module mounted globally only');
const api=window.MisteraDay12;
const host=new Element('div');host.connect(true);
ok(api.mount(11,host,source.days[10])===false,'Wrong day cannot mount Day12');
ok(api.mount(12,host,d)===true,'Day12 opens in live host');
same(lines(host),meta.expected.intro,'Intro exact text and paragraph spacing');
same(strong(host),[meta.expected.intro[0],meta.expected.intro[3]],'Intro first/last bold only');
ok(storage[12]['d12-welcome-seen']===true,'Welcome viewed independently');
ok(buttons(host).length===1&&buttons(host)[0].textContent===meta.expected.labels.search,'Intro search button exact');
ok(hints(host).length===0&&strong(host).length===2,'Intro contains no spoiler or hints');
buttons(host)[0].click();
same(lines(host),meta.expected.search,'Search text exact');
ok(storage[12]['d12-search-started']===true,'Search start receipt persisted');
ok(hints(host).length===0,'Hints start hidden');
ok(buttons(host).length===2&&buttons(host)[1].textContent===meta.expected.labels.found,'Found button initially available');
ok(!buttons(host)[0].hidden,'Help button initially visible');
buttons(host)[0].click();
same(hints(host),meta.expected.hints.slice(0,1),'One click shows exclusively hint 1');
ok(storage[12]['d12-hint-1']===true&&!storage[12]['d12-hint-2'],'Only first clue persisted');
api.stop();
api.mount(12,host,d);
same(hints(host),meta.expected.hints.slice(0,1),'Reopen preserves hint 1');
ok(buttons(host)[0].hidden===false,'Help available until second hint');
buttons(host)[0].click();
same(hints(host),meta.expected.hints,'Second click adds hint 2 below first');
ok(storage[12]['d12-hint-2']===true,'Second clue persisted');
ok(buttons(host)[0].hidden===true,'Help hidden after 2 clues');
const hintWrites=writes.length;
buttons(host)[0].click();
ok(writes.length===hintWrites,'Third help click cannot reveal anything');
api.stop();api.mount(12,host,d);
same(hints(host),meta.expected.hints,'Both hints persist on reopen');
ok(buttons(host)[0].hidden===true,'Help remains hidden when both stored');
buttons(host)[1].click();
same(lines(host),meta.expected.final,'Final exact approved text');
same(strong(host),[meta.expected.final[0],meta.expected.final[3]],'Final first/last bold only');
ok(storage[12]['d12-found']?.found===true&&storage[12]['d12-final-unlocked']===true,'Found and final unlocked independent receipts');
api.stop();api.mount(12,host,d);
same(lines(host),meta.expected.final,'Final available on closing and reopening');
ok(!buttons(host).length,'No extra button after final');
ok(writes.every(x=>x.day===12),'No writes outside Day12');
ok(storage[1].sentinel1&&storage[8].sentinel8&&storage[11].sentinel11,'Other days progress untouched');
// Found button works without revealing a single hint.
storage[12]={};api.stop();api.mount(12,host,d);buttons(host)[0].click();buttons(host)[1].click();
same(lines(host),meta.expected.final,'Direct found works with zero clues');
ok(!storage[12]['d12-hint-1']&&!storage[12]['d12-hint-2'],'Zero hints required to finish');
// Recover partially synced final receipt without repeating the hunt.
storage[12]={'d12-found':{found:true,at:456}};api.stop();api.mount(12,host,d);
ok(storage[12]['d12-final-unlocked']===true,'Interrupted final receipt repaired');
same(lines(host),meta.expected.final,'Interrupted completion reopens final');
// A final-unlocked receipt alone must never reveal the finale.
storage[12]={'d12-final-unlocked':true};api.stop();api.mount(12,host,d);
same(lines(host),meta.expected.intro,'Final cannot appear without found receipt');
// Preview is independent from the recipient and global storage.
const beforeWrites=writes.length;const previewProgress={};api.stop();api.mount(12,host,d,{preview:true,previewProgress});
ok(previewProgress['d12-welcome-seen']===true,'Preview welcome receipt local only');
buttons(host)[0].click();buttons(host)[0].click();
ok(previewProgress['d12-hint-1']===true,'Preview hint local only');
buttons(host)[1].click();
ok(previewProgress['d12-found']?.found===true,'Preview found local only');
ok(writes.length===beforeWrites,'Preview cannot write recipient progress');
// Detached/stopped scenes cannot write after close.
api.stop();const afterStop=writes.length;for(const b of buttons(host))b.click();
ok(writes.length===afterStop,'Stopped scene cannot write stale clicks');

const prdDir=path.join(ROOT,'.deploy/prd'),testDir=path.join(ROOT,'.deploy/test');
// V64 QA may run before builds; stale .deploy output must never break source verification.
// A generated artifact is checked ONLY when the explicit corresponding --verify-* flag is supplied.
const verifyPrdBuild=process.argv.includes('--verify-prd-build');
const verifyTestBuild=process.argv.includes('--verify-test-build');
if(verifyPrdBuild){
 ok(fs.existsSync(path.join(prdDir,'content/sorpresas-2026.json')),'PRD build required for explicit verification');
 const released=JSON.parse(fs.readFileSync(path.join(prdDir,'content/sorpresas-2026.json'),'utf8'));
 same(released.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),approved,'Compiled PRD includes exactly authorized days');
 if(releaseMode){
   same(released.days[11].day12,meta.expected,'Compiled PRD carries exactly the approved Day12 words and clues');
   ok(released.days[11].specialExperience==='secret-day12-v64','Compiled PRD authorizes original V64 experience');
   ok(!released.days[11].title && !Object.hasOwn(released.days[11],'description') && !Object.hasOwn(released.days[11],'editorNotes'),'Compiled PRD strips internal Day12 metadata');
   for(const suffix of ['js','css']){
     const rel='mistera-day12.'+suffix;
     ok(fs.existsSync(path.join(prdDir,rel))&&fs.readFileSync(path.join(prdDir,rel)).equals(fs.readFileSync(path.join(ROOT,'public',rel))),'Compiled PRD includes unmodified approved Day12 '+suffix);
     ok(fs.readFileSync(path.join(prdDir,'index.html'),'utf8').includes(rel+'?v=64'),'Compiled PRD HTML references approved Day12 '+suffix);
   }
 }else{
   ok(!released.days[11].specialExperience&&!released.days[11].title&&released.days[11].blocks.length===0,'Compiled PRD Day12 fully redacted');
   ok(!fs.existsSync(path.join(prdDir,'mistera-day12.js'))&&!fs.existsSync(path.join(prdDir,'mistera-day12.css')),'Compiled PRD Day12 JS/CSS excluded');
   ok(!fs.readFileSync(path.join(prdDir,'index.html'),'utf8').includes('mistera-day12'),'Compiled PRD index contains no Day12 references');
   ok(!fs.readFileSync(path.join(prdDir,'data/sorpresas-2026.js'),'utf8').includes(meta.expected.intro[0]),'Compiled PRD has no Day12 text');
 }
}
if(verifyTestBuild){
 ok(fs.existsSync(path.join(testDir,'content/sorpresas-2026.json')),'TEST build required for explicit verification');
 const tested=JSON.parse(fs.readFileSync(path.join(testDir,'content/sorpresas-2026.json'),'utf8'));
 same(tested.days[11],d,'Protected TEST includes entire approved Day12');
 ok(fs.existsSync(path.join(testDir,'mistera-day12.js'))&&fs.existsSync(path.join(testDir,'mistera-day12.css')),'Protected TEST includes original Day12 resources');
}
console.log(`PASS V64 Day12: ${checks} checks; exact text, two cumulative optional hints, independent progress, PRD isolation; no external writes.`);

#!/usr/bin/env node
/* V56: isolated Day08, original prior-days hash audit, no network or D1 writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read = f => fs.readFileSync(path.join(ROOT,f),'utf8');
const json = f => JSON.parse(read(f));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const same=(actual,expected,msg)=>{assert.deepEqual(actual,expected,msg);checks++;};
const check=(ok,msg)=>{assert(ok,msg);checks++;};
let checks=0;
const calendar=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const d=calendar.days[7];
same(calendar.days.length,25,'Original calendar count');
same(seed.days,calendar.days,'Editorial JS and JSON are identical');
same(calendar.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),[1,2,3,4,5,6,7,8,9,10,11,12], 'Days 01-10 approved for PRD');
check(calendar.days.slice(12).every(x=>x.publicationStatus==='BORRADOR'),'Days 11-25 remain unpublished');
check(d.day===8 && d.date==='2026-12-08' && d.unlockAt==='2026-12-08T00:00:00-05:00','Original unlock date retained');
check(d.publicationStatus==='PUBLICADO' && d.planningStatus==='DEFINIDO' && d.specialExperience==='secret-day08-v56' && d.audioBehavior==='inherit','Original Day08 implementation preserved after PRD approval');
check(d.minigameType==='none' && d.mediaPending.length===0 && d.blocks.length===1 && d.blocks[0].id==='d08-discovery','No new minigames or media');
check(!/nessa en nuestro \u00e1rbol|esfera de nuestra|tiktok|medias|aroma|frasco|perfume|vela|caracter\u00edsticas/i.test(JSON.stringify({title:d.title,description:d.description,blocks:d.blocks})),'No old product hints in editorial metadata');
check(!Object.hasOwn(d,'item') && !Object.hasOwn(d,'video') && !Object.hasOwn(d,'image'),'No product fields');
same(d.day08.intro,["Mi dulce pollita \ud83d\udc9d\ud83d\udc23","Hoy escond\u00ed algo para ti en alg\u00fan rinconcito de nuestra casita. \ud83e\udd2d\ud83d\udc95","No est\u00e1 lejos, pero tendr\u00e1s que buscar un poquito.","\u00bfQuieres encontrarla? \u2764\ufe0f"],'Exact welcome paragraphs');
same(d.day08.search,["Hay un peque\u00f1o secreto esperando por ti en nuestra sala. \ud83d\udc9d","Cerca del sill\u00f3n, mira con atenci\u00f3n... \ud83d\udc9e\ud83e\uddd0"],'Exact search paragraphs');
same(d.day08.hints,["Donde nuestra Nessita disfruta el sol, es donde se aprecia mejor \ud83d\udc9e\ud83d\ude38","Para tu regalo encontrar, tras las cortinas debes mirar \ud83c\udf0c\u2728"],'Two exact optional hints in order');
same(d.day08.final,["\u00a1Lo encontraste, mi pollita! \ud83e\udd70\ud83d\udc9d","Hoy quer\u00eda que comparti\u00e9ramos algo nuevo juntitos.","Me hace mucha ilusi\u00f3n que sigamos descubriendo cositas por primera vez, porque hasta los momentos m\u00e1s sencillos se vuelven especiales cuando los vivo contigo. \ud83e\udd79\ud83d\udc95","Te amo much\u00edsimo, mi esposita hermosa. \ud83d\udc9d\ud83d\udc23\u2728"],'Exact final letter');
same(d.day08.labels,{"search":"Buscar mi sorpresita \ud83d\udd0d\ud83d\udc95","hint":"Ayuda","found":"Ya lo encontr\u00e9 \u2764\ufe0f"},'Exact button labels');
check(d.day08.hints.length===2,'No extra hints');
const historic={"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"c255fe2c6828c1fe1b7d08aec2f2073291793f5e61dac6d5a24206a941af57f4","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"092478728dfcbe39844ca9eee9733316f7b61c3d7585707d35c0a0c14367a4bd","14":"36d8d9c1870b758ea40009b55dcb0f9a0dd83e9ce0af572ffdfab5081ed75263","15":"4537b37c519574eb2871bebfb07c14c75f3fc26bb167155a386dc7d888376d37","16":"921d6d0e01e98131bd32a59bab26c404d248ca50995c0673e0c2be2c23ee500c","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"};
for(const rec of calendar.days) if(rec.day!==8) {
 const actual=sha(JSON.stringify(rec));
 check(actual===historic[String(rec.day)],'No changes to Day '+rec.day);
}
const baseline={"public/index.html":"a3e7b85e11c7645c9ff5d01f85fb0c553eaf755e04abcc35686c4d2d63d54b70","public/app.js":"c192229be9ed3598ce98eeec0c126d494217aa9f3094e7842f17d36dc134da05","public/surprises-experience.js":"3fb5bb2ca256403c64757d0d78307a5c84ce3de24f3a6be457590b43d5360192","public/surprises-store.js":"913820d24f260713654e247946c02144721a6fd2cbf4b4a7474a724480bbc2ff","scripts/build_worker_release.mjs":"48400ec947e30ffa8db759bb5faeb1d2429e376fcd3cc552917e279013bc8f0e","scripts/ci_build_test.sh":"918640a81da9ab2996a11d3179371448184833d2e9309cf21f809bcce8ffdec2"};
const edits={"public/index.html":[{"old":"  <link rel=\"stylesheet\" href=\"mistera-day07.css?v=54\" />\n","new":"  <link rel=\"stylesheet\" href=\"mistera-day07.css?v=54\" />\n  <link rel=\"stylesheet\" href=\"mistera-day08.css?v=56\" />\n"},{"old":"  <script src=\"mistera-day07.js?v=54\" defer></script>\n","new":"  <script src=\"mistera-day07.js?v=54\" defer></script>\n  <script src=\"mistera-day08.js?v=56\" defer></script>\n"},{"old":"&amp;day07=54","new":"&amp;day07=54&amp;day08=56","all":true}],"public/app.js":[{"old":"  const privateDay07=privateDrafts && day===7 && record?.specialExperience==='secret-day07-v54';\n","new":"  const privateDay07=privateDrafts && day===7 && record?.specialExperience==='secret-day07-v54';\n  const privateDay08=privateDrafts && day===8 && record?.specialExperience==='secret-day08-v56';\n"},{"old":" && !privateDay07 && !(privateDrafts && MISTERA_TEST_MODE)","new":" && !privateDay07 && !privateDay08 && !(privateDrafts && MISTERA_TEST_MODE)"}],"public/surprises-experience.js":[{"old":"    const privateDay07Test = day===7 && d.specialExperience==='secret-day07-v54' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n","new":"    const privateDay07Test = day===7 && d.specialExperience==='secret-day07-v54' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n    const privateDay08Test = day===8 && d.specialExperience==='secret-day08-v56' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n"},{"old":" && !privateDay07Test){","new":" && !privateDay07Test && !privateDay08Test){"},{"old":"    if(day===7 && d.specialExperience==='secret-day07-v54' && window.MisteraDay07 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay07Test)){\n      host.append(wrap);\n      window.MisteraDay07.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n","new":"    if(day===7 && d.specialExperience==='secret-day07-v54' && window.MisteraDay07 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay07Test)){\n      host.append(wrap);\n      window.MisteraDay07.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n    if(day===8 && d.specialExperience==='secret-day08-v56' && window.MisteraDay08 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay08Test)){\n      host.append(wrap);\n      window.MisteraDay08.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n"},{"old":"window.MisteraDay07?.stop?.();","new":"window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();"}],"public/surprises-store.js":[{"old":"  let progress=getJSON(PROGRESS_KEY)||{};","new":"  // V56: refresh only Day08 in the protected TEST preview; no other day or progress changes.\n  const DAY08_V56_MIGRATION = 'mistera-day08-v56-migrated';\n  if (document.documentElement.classList.contains('mistera-test-drafts') &&\n      seed.days[7]?.specialExperience === 'secret-day08-v56' &&\n      !getJSON(DAY08_V56_MIGRATION)) {\n    content.days[7] = clone(seed.days[7]);\n    putJSON(CONFIG_KEY, content);\n    putJSON(DAY08_V56_MIGRATION, {version:56, at:Date.now()});\n  }\n  let progress=getJSON(PROGRESS_KEY)||{};"}],"scripts/build_worker_release.mjs":[{"old":"if (privateTest) {\n  // Unsanitized TEST allowed only after the PIN gate is explicitly verified.","new":"// Day08 is available only in PIN-protected TEST until separate PRD approval.\nif (!privateTest && !approved.has(8)) {\n  for (const filename of ['mistera-day08.js','mistera-day08.css']) {\n    fs.rmSync(path.join(target, filename), {force:true});\n  }\n  html = html.replace(/^\\s*<script src=\"mistera-day08\\.js(?:\\?v=\\d+)?\" defer><\\/script>\\s*\\n/gm, '\\n');\n  html = html.replace(/^\\s*<link rel=\"stylesheet\" href=\"mistera-day08\\.css(?:\\?v=\\d+)?\" \\/>\\s*\\n/gm, '\\n');\n}\nif (privateTest) {\n  // Unsanitized TEST allowed only after the PIN gate is explicitly verified."}],"scripts/ci_build_test.sh":[{"old":"node scripts/qa_v54_day07.mjs\n","new":"node scripts/qa_v54_day07.mjs\nnode scripts/qa_v56_day08.mjs\n"}]};
const v58Additions={"public/app.js":[{"old":"  if(record?.publicationStatus!=='PUBLICADO' && !privateDay03 && !privateDay04 && !privateDay05 && !privateDay06 && !privateDay07 && !privateDay08 && !(privateDrafts && MISTERA_TEST_MODE)){\n","new":"  const privateDay09=privateDrafts && day===9 && record?.specialExperience==='secret-day09-v58';\n  if(record?.publicationStatus!=='PUBLICADO' && !privateDay03 && !privateDay04 && !privateDay05 && !privateDay06 && !privateDay07 && !privateDay08 && !privateDay09 && !(privateDrafts && MISTERA_TEST_MODE)){\n"}],"public/index.html":[{"old":"","new":"  <link rel=\"stylesheet\" href=\"mistera-day09.css?v=58\" />\n"},{"old":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56\" defer></script>\n  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56\" defer></script>\n","new":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58\" defer></script>\n  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58\" defer></script>\n"},{"old":"  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56\" defer></script>\n","new":"  <script src=\"mistera-day09.js?v=58\" defer></script>\n  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58\" defer></script>\n"},{"old":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56\" defer></script>\n","new":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58\" defer></script>\n"}],"public/surprises-experience.js":[{"old":"    if(!current.preview && d.publicationStatus!=='PUBLICADO' && !privateDay03Test && !privateDay04Test && !privateDay05Test && !privateDay06Test && !privateDay07Test && !privateDay08Test){\n","new":"    const privateDay09Test = day===9 && d.specialExperience==='secret-day09-v58' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n    if(!current.preview && d.publicationStatus!=='PUBLICADO' && !privateDay03Test && !privateDay04Test && !privateDay05Test && !privateDay06Test && !privateDay07Test && !privateDay08Test && !privateDay09Test){\n"},{"old":"","new":"    if(day===9 && d.specialExperience==='secret-day09-v58' && window.MisteraDay09 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay09Test)){\n      host.append(wrap);\n      window.MisteraDay09.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n"},{"old":"  function stop(event){window.MisteraSpecialDays?.stop?.();window.MisteraDay03?.stop?.();window.MisteraDay04?.stop?.();window.MisteraDay05?.stop?.();window.MisteraDay06?.stop?.();window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();stopStory(event);if(current){for(const url of current.urls)URL.revokeObjectURL(url);current.host.replaceChildren();current.host.hidden=true;current=null;}renderId++;}\n","new":"  function stop(event){window.MisteraSpecialDays?.stop?.();window.MisteraDay03?.stop?.();window.MisteraDay04?.stop?.();window.MisteraDay05?.stop?.();window.MisteraDay06?.stop?.();window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();window.MisteraDay09?.stop?.();stopStory(event);if(current){for(const url of current.urls)URL.revokeObjectURL(url);current.host.replaceChildren();current.host.hidden=true;current=null;}renderId++;}\n"}],"public/surprises-store.js":[{"old":"","new":"  }\n  // V58: refresh only Day09 in protected TEST. Do not overwrite days 01-08 or progress.\n  const DAY09_V58_MIGRATION = 'mistera-day09-v58-migrated';\n  if (document.documentElement.classList.contains('mistera-test-drafts') &&\n      seed.days[8]?.specialExperience === 'secret-day09-v58' &&\n      !getJSON(DAY09_V58_MIGRATION)) {\n    content.days[8] = clone(seed.days[8]);\n    putJSON(CONFIG_KEY, content);\n    putJSON(DAY09_V58_MIGRATION, {version:58, at:Date.now()});\n"}],"scripts/build_worker_release.mjs":[{"old":"","new":"// Day09 stays entirely out of PRD and standard TEST until its own approval.\nif (!privateTest && !approved.has(9)) {\n  for (const filename of ['mistera-day09.js','mistera-day09.css']) {\n    fs.rmSync(path.join(target, filename), {force:true});\n  }\n  html = html.replace(/^\\s*<script src=\"mistera-day09\\.js(?:\\?v=\\d+)?\" defer><\\/script>\\s*\\n/gm, '\\n');\n  html = html.replace(/^\\s*<link rel=\"stylesheet\" href=\"mistera-day09\\.css(?:\\?v=\\d+)?\" \\/>\\s*\\n/gm, '\\n');\n}\n"}],"scripts/ci_build_test.sh":[{"old":"","new":"node scripts/qa_v58_day09.mjs\n"}]};
// V62: remove only the explicitly authorized Day11 integration before historical fingerprint comparisons.
const v62Additions = {"public/app.js":[{"old":"  if(record?.publicationStatus!=='PUBLICADO' && !privateDay03 && !privateDay04 && !privateDay05 && !privateDay06 && !privateDay07 && !privateDay08 && !privateDay09 && !privateDay10 && !(privateDrafts && MISTERA_TEST_MODE)){\n","new":"  const privateDay11=privateDrafts && day===11 && record?.specialExperience==='secret-day11-v62';\n  if(record?.publicationStatus!=='PUBLICADO' && !privateDay03 && !privateDay04 && !privateDay05 && !privateDay06 && !privateDay07 && !privateDay08 && !privateDay09 && !privateDay10 && !privateDay11 && !(privateDrafts && MISTERA_TEST_MODE)){\n"}],"public/index.html":[{"old":"","new":"  <link rel=\"stylesheet\" href=\"mistera-day11.css?v=62\" />\n"},{"old":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60\" defer></script>\n  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60\" defer></script>\n","new":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n"},{"old":"  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60\" defer></script>\n","new":"  <script src=\"mistera-day11.js?v=62\" defer></script>\n  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n"},{"old":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60\" defer></script>\n","new":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n"}],"public/surprises-experience.js":[{"old":"    if(!current.preview && d.publicationStatus!=='PUBLICADO' && !privateDay03Test && !privateDay04Test && !privateDay05Test && !privateDay06Test && !privateDay07Test && !privateDay08Test && !privateDay09Test && !privateDay10Test){\n","new":"    const privateDay11Test = day===11 && d.specialExperience==='secret-day11-v62' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n    if(!current.preview && d.publicationStatus!=='PUBLICADO' && !privateDay03Test && !privateDay04Test && !privateDay05Test && !privateDay06Test && !privateDay07Test && !privateDay08Test && !privateDay09Test && !privateDay10Test && !privateDay11Test){\n"},{"old":"","new":"    if(day===11 && d.specialExperience==='secret-day11-v62' && window.MisteraDay11 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay11Test)){\n      host.append(wrap);\n      window.MisteraDay11.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n"},{"old":"  function stop(event){window.MisteraSpecialDays?.stop?.();window.MisteraDay03?.stop?.();window.MisteraDay04?.stop?.();window.MisteraDay05?.stop?.();window.MisteraDay06?.stop?.();window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();window.MisteraDay09?.stop?.();window.MisteraDay10?.stop?.();stopStory(event);if(current){for(const url of current.urls)URL.revokeObjectURL(url);current.host.replaceChildren();current.host.hidden=true;current=null;}renderId++;}\n","new":"  function stop(event){window.MisteraSpecialDays?.stop?.();window.MisteraDay03?.stop?.();window.MisteraDay04?.stop?.();window.MisteraDay05?.stop?.();window.MisteraDay06?.stop?.();window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();window.MisteraDay09?.stop?.();window.MisteraDay10?.stop?.();window.MisteraDay11?.stop?.();stopStory(event);if(current){for(const url of current.urls)URL.revokeObjectURL(url);current.host.replaceChildren();current.host.hidden=true;current=null;}renderId++;}\n"}],"public/surprises-store.js":[{"old":"","new":"  // V62: replace only a stale Day11 editor entry in PIN-protected TEST.\n  // All other days, progress receipts and published content remain untouched.\n  const DAY11_V62_MIGRATION = 'mistera-day11-v62-migrated';\n  if (document.documentElement.classList.contains('mistera-test-drafts') &&\n      seed.days[10]?.specialExperience === 'secret-day11-v62' &&\n      !getJSON(DAY11_V62_MIGRATION)) {\n    content.days[10] = clone(seed.days[10]);\n    putJSON(CONFIG_KEY, content);\n    putJSON(DAY11_V62_MIGRATION, {version:62, at:Date.now()});\n  }\n"}],"scripts/build_worker_release.mjs":[{"old":"","new":"// Day11 remains private in protected TEST until its own PRD approval.\nif (!privateTest && !approved.has(11)) {\n  for (const filename of ['mistera-day11.js','mistera-day11.css']) {\n    fs.rmSync(path.join(target, filename), {force:true});\n  }\n  html = html.replace(/^\\s*<script src=\"mistera-day11\\.js(?:\\?v=\\d+)?\" defer><\\/script>\\s*\\n/gm, '\\n');\n  html = html.replace(/^\\s*<link rel=\"stylesheet\" href=\"mistera-day11\\.css(?:\\?v=\\d+)?\" \\/>\\s*\\n/gm, '\\n');\n}\n"}],"scripts/ci_build_test.sh":[{"old":"","new":"node scripts/qa_v62_day11.mjs\n"}]};
// V64: strip only approved Day12 integration before verifying all older fingerprints.
const v66Compat = JSON.parse(read('scripts/qa_v66_day13_baseline.json')).patches;
function stripDay13Additions(name,contents){
 for(const p of [...(v66Compat[name]||[])].reverse()) {check(contents.includes(p.new),'V66 registration preserved: '+name);contents=contents.replace(p.new,p.old);}
 return contents;
}
const v64Additions = {"public/app.js":[{"old":"  const privateDay11=privateDrafts && day===11 && record?.specialExperience==='secret-day11-v62';\n","new":"  const privateDay11=privateDrafts && day===11 && record?.specialExperience==='secret-day11-v62';\n  const privateDay12=privateDrafts && day===12 && record?.specialExperience==='secret-day12-v64';\n"},{"old":" && !privateDay11 && !(privateDrafts && MISTERA_TEST_MODE)){","new":" && !privateDay11 && !privateDay12 && !(privateDrafts && MISTERA_TEST_MODE)){"}],"public/surprises-experience.js":[{"old":"    const privateDay11Test = day===11 && d.specialExperience==='secret-day11-v62' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n","new":"    const privateDay11Test = day===11 && d.specialExperience==='secret-day11-v62' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n    const privateDay12Test = day===12 && d.specialExperience==='secret-day12-v64' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n"},{"old":" && !privateDay11Test){","new":" && !privateDay11Test && !privateDay12Test){"},{"old":"    if(!d.blocks.length&&current.preview)","new":"    if(day===12 && d.specialExperience==='secret-day12-v64' && window.MisteraDay12 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay12Test)){\n      host.append(wrap);\n      window.MisteraDay12.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n    if(!d.blocks.length&&current.preview)"},{"old":"window.MisteraDay11?.stop?.();stopStory(event);","new":"window.MisteraDay11?.stop?.();window.MisteraDay12?.stop?.();stopStory(event);"}],"public/surprises-store.js":[{"old":"  let progress=getJSON(PROGRESS_KEY)||{};","new":"  // V64: refresh only Day12 in PIN-protected TEST, without touching prior days or progress.\n  const DAY12_V64_MIGRATION = 'mistera-day12-v64-migrated';\n  if (document.documentElement.classList.contains('mistera-test-drafts') &&\n      seed.days[11]?.specialExperience === 'secret-day12-v64' &&\n      !getJSON(DAY12_V64_MIGRATION)) {\n    content.days[11] = clone(seed.days[11]);\n    putJSON(CONFIG_KEY, content);\n    putJSON(DAY12_V64_MIGRATION, {version:64, at:Date.now()});\n  }\n  let progress=getJSON(PROGRESS_KEY)||{};"}],"public/index.html":[{"old":"  <link rel=\"stylesheet\" href=\"mistera-day11.css?v=62\" />\n","new":"  <link rel=\"stylesheet\" href=\"mistera-day11.css?v=62\" />\n  <link rel=\"stylesheet\" href=\"mistera-day12.css?v=64\" />\n"},{"old":"  <script src=\"mistera-day11.js?v=62\" defer></script>\n","new":"  <script src=\"mistera-day11.js?v=62\" defer></script>\n  <script src=\"mistera-day12.js?v=64\" defer></script>\n"},{"old":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n","new":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64\" defer></script>\n"},{"old":"  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n","new":"  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64\" defer></script>\n"},{"old":"  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n","new":"  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64\" defer></script>\n"},{"old":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62\" defer></script>\n","new":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60&amp;day11=62&amp;day12=64\" defer></script>\n"}],"scripts/build_worker_release.mjs":[{"old":"if (privateTest) {\n  // Unsanitized TEST","new":"// Day12 is included only in private PIN-protected TEST while unapproved.\nif (!privateTest && !approved.has(12)) {\n  for (const filename of ['mistera-day12.js','mistera-day12.css']) {\n    fs.rmSync(path.join(target, filename), {force:true});\n  }\n  html = html.replace(/^\\s*<script src=\"mistera-day12\\.js(?:\\?v=\\d+)?\" defer><\\/script>\\s*\\n/gm, '\\n');\n  html = html.replace(/^\\s*<link rel=\"stylesheet\" href=\"mistera-day12\\.css(?:\\?v=\\d+)?\" \\/>\\s*\\n/gm, '\\n');\n}\nif (privateTest) {\n  // Unsanitized TEST"}],"scripts/ci_build_test.sh":[{"old":"node scripts/qa_v62_day11.mjs\n","new":"node scripts/qa_v62_day11.mjs\nnode scripts/qa_v64_day12.mjs\n"}]};
function stripDay12Additions(name, contents) {
 for(const patch of [...(v64Additions[name] || [])].reverse()) {
  check(patch.new && contents.includes(patch.new),'Exact Day12-only addition preserved: '+name);
  contents=contents.replace(patch.new,patch.old);
 }
 return contents;
}
function stripDay11Additions(name,contents) {
 for(const patch of [...(v62Additions[name] || [])].reverse()) {
  check(patch.new && contents.includes(patch.new),'Exact isolated Day11 addition preserved: '+name);
  contents=contents.replace(patch.new,patch.old);
 }
 return contents;
}
// V60: first reverse exactly the approved Day10-only integration; then keep every original V58/V56 fingerprint test.
const v60Additions = {"public/app.js":[{"old":"  if(record?.publicationStatus!=='PUBLICADO' && !privateDay03 && !privateDay04 && !privateDay05 && !privateDay06 && !privateDay07 && !privateDay08 && !privateDay09 && !(privateDrafts && MISTERA_TEST_MODE)){\n","new":"  const privateDay10=privateDrafts && day===10 && record?.specialExperience==='secret-day10-v60';\n  if(record?.publicationStatus!=='PUBLICADO' && !privateDay03 && !privateDay04 && !privateDay05 && !privateDay06 && !privateDay07 && !privateDay08 && !privateDay09 && !privateDay10 && !(privateDrafts && MISTERA_TEST_MODE)){\n"}],"public/index.html":[{"old":"","new":"  <link rel=\"stylesheet\" href=\"mistera-day10.css?v=60\" />\n"},{"old":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58\" defer></script>\n  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58\" defer></script>\n","new":"  <script src=\"data/sorpresas-2026.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60\" defer></script>\n  <script src=\"surprises-store.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60\" defer></script>\n"},{"old":"  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58\" defer></script>\n","new":"  <script src=\"mistera-day10.js?v=60\" defer></script>\n  <script src=\"surprises-experience.js?v=44&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60\" defer></script>\n"},{"old":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58\" defer></script>\n","new":"  <script src=\"app.js?v=45&amp;day04=47&amp;day05=49&amp;day06=52&amp;day07=54&amp;day08=56&amp;day09=58&amp;day10=60\" defer></script>\n"}],"public/surprises-experience.js":[{"old":"    if(!current.preview && d.publicationStatus!=='PUBLICADO' && !privateDay03Test && !privateDay04Test && !privateDay05Test && !privateDay06Test && !privateDay07Test && !privateDay08Test && !privateDay09Test){\n","new":"    const privateDay10Test = day===10 && d.specialExperience==='secret-day10-v60' &&\n      document.documentElement.classList.contains('mistera-test-drafts');\n    if(!current.preview && d.publicationStatus!=='PUBLICADO' && !privateDay03Test && !privateDay04Test && !privateDay05Test && !privateDay06Test && !privateDay07Test && !privateDay08Test && !privateDay09Test && !privateDay10Test){\n"},{"old":"","new":"    if(day===10 && d.specialExperience==='secret-day10-v60' && window.MisteraDay10 &&\n        (current.preview || d.publicationStatus==='PUBLICADO' || privateDay10Test)){\n      host.append(wrap);\n      window.MisteraDay10.mount(day,wrap,d,{preview:current.preview,previewProgress:current.previewProgress});\n      return;\n    }\n"},{"old":"  function stop(event){window.MisteraSpecialDays?.stop?.();window.MisteraDay03?.stop?.();window.MisteraDay04?.stop?.();window.MisteraDay05?.stop?.();window.MisteraDay06?.stop?.();window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();window.MisteraDay09?.stop?.();stopStory(event);if(current){for(const url of current.urls)URL.revokeObjectURL(url);current.host.replaceChildren();current.host.hidden=true;current=null;}renderId++;}\n","new":"  function stop(event){window.MisteraSpecialDays?.stop?.();window.MisteraDay03?.stop?.();window.MisteraDay04?.stop?.();window.MisteraDay05?.stop?.();window.MisteraDay06?.stop?.();window.MisteraDay07?.stop?.();window.MisteraDay08?.stop?.();window.MisteraDay09?.stop?.();window.MisteraDay10?.stop?.();stopStory(event);if(current){for(const url of current.urls)URL.revokeObjectURL(url);current.host.replaceChildren();current.host.hidden=true;current=null;}renderId++;}\n"}],"public/surprises-store.js":[{"old":"","new":"  }\n  // V60: refresh only the Day10 draft in PIN-protected TEST; preserve all other days and progress.\n  const DAY10_V60_MIGRATION = 'mistera-day10-v60-migrated';\n  if (document.documentElement.classList.contains('mistera-test-drafts') &&\n      seed.days[9]?.specialExperience === 'secret-day10-v60' &&\n      !getJSON(DAY10_V60_MIGRATION)) {\n    content.days[9] = clone(seed.days[9]);\n    putJSON(CONFIG_KEY, content);\n    putJSON(DAY10_V60_MIGRATION, {version:60, at:Date.now()});\n"}],"scripts/build_worker_release.mjs":[{"old":"","new":"// Day10 remains exclusively in PIN-protected TEST until separate PRD approval.\nif (!privateTest && !approved.has(10)) {\n  for (const filename of ['mistera-day10.js','mistera-day10.css']) {\n    fs.rmSync(path.join(target, filename), {force:true});\n  }\n  html = html.replace(/^\\s*<script src=\"mistera-day10\\.js(?:\\?v=\\d+)?\" defer><\\/script>\\s*\\n/gm, '\\n');\n  html = html.replace(/^\\s*<link rel=\"stylesheet\" href=\"mistera-day10\\.css(?:\\?v=\\d+)?\" \\/>\\s*\\n/gm, '\\n');\n}\n"}],"scripts/ci_build_test.sh":[{"old":"","new":"node scripts/qa_v60_day10.mjs\n"}]};
function stripDay10Additions(name, contents) {
 for(const patch of [...(v60Additions[name] || [])].reverse()){
  check(patch.new && contents.includes(patch.new), "Exact V60-only insertion preserved: "+name);
  contents=contents.replace(patch.new,patch.old);
 }
 return contents;
}
// Reconstruct pre-V58 code exactly so the historical V56/V55 regression remains strict.
function stripDay09Additions(name,contents){
 for(const patch of [...(v58Additions[name]||[])].reverse()){
   check(contents.includes(patch.new),'Exact isolated V58 addition retained: '+name);
   contents=contents.replace(patch.new,patch.old);
 }
 return contents;
}
for(const [name,digest] of Object.entries(baseline)) {
 let contents=stripDay09Additions(name,stripDay10Additions(name,stripDay11Additions(name,stripDay12Additions(name,stripDay13Additions(name,read(name))))));
 for(const patch of [...(edits[name]||[])].reverse()) {
   check(contents.includes(patch.new),'Only approved V56 insertion present: '+name);
   contents=patch.all?contents.split(patch.new).join(patch.old):contents.replace(patch.new,patch.old);
 }
 check(sha(contents)===digest,'Original approved V55 source preserved: '+name);
}
for(const name of ['mistera-day03.js','mistera-day04.js','mistera-day05.js','mistera-day06.js','mistera-day07.js'])
 check(fs.existsSync(path.join(ROOT,'public',name)),'Previous module remains: '+name);
const html=read('public/index.html'),app=read('public/app.js');
const store=read('public/surprises-store.js'),engine=read('public/surprises-experience.js');
const builder=read('scripts/build_worker_release.mjs'),ci=read('scripts/ci_build_test.sh');
check(html.includes('mistera-day08.css?v=56')&&html.includes('mistera-day08.js?v=56'),'Day08 JS and CSS referenced');
check(html.indexOf('mistera-day07.js')<html.indexOf('mistera-day08.js')&&html.indexOf('mistera-day08.js')<html.indexOf('surprises-experience.js'),'Day08 scripts in safe order');
check((html.match(/day08=56/g)||[]).length===4,'All existing entrypoint caches refreshed');
check(app.includes("privateDay08=privateDrafts && day===8")&&app.includes('!privateDay08'),'Private villa route only in protected TEST');
check(engine.includes('privateDay08Test')&&engine.includes('window.MisteraDay08.mount(day,wrap,d')&&engine.includes('window.MisteraDay08?.stop?.()'),'Engine mounts and unmounts Day08 locally');
check(store.includes("mistera-day08-v56-migrated")&&store.includes('content.days[7] = clone(seed.days[7])'),'Only Day08 TEST cache refreshed');
check(builder.includes('!privateTest && !approved.has(8)')&&builder.includes("'mistera-day08.js','mistera-day08.css'"),'PRD and public TEST exclude unapproved Day08 JS and CSS');
check(ci.includes('node scripts/qa_v56_day08.mjs'),'CI TEST requires Day08 regression');
const css=read('public/mistera-day08.css');
check(css.includes('#surprise-dialog:has(.m08-root)')&&css.includes('#surprise-dialog .m08-paper'),'Responsive styles scoped to Day08');
check(css.includes('prefers-reduced-motion:reduce')&&css.includes('m08-appear')&&css.includes('m08-hint-enter'),'Subtle motion and reduced-motion support');
check(css.includes('min-height:46px')&&css.includes('max-width:100%'),'Touch target and mobile width');
check(!/\.audio|\.video|setTimeout|setInterval|\bfetch\b|play\(/.test(read('public/mistera-day08.js')),'Day08 has no timer, new audio, video or network call');
class Element {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.className='';this.children=[];this.handlers={};this.hidden=false;this.dataset={};this.attributes={};this._text='';this.isConnected=false;}
 set textContent(v){this._text=String(v);this.children=[];}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 append(...items){for(const x of items){this.children.push(x);x.connect(this.isConnected);}}
 replaceChildren(...items){for(const x of this.children)x.connect(false);this.children=[];this._text='';this.append(...items);}
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
 setAttribute(name,v){this.attributes[name]=String(v);}
 connect(isConnected){this.isConnected=isConnected;for(const x of this.children)x.connect(isConnected);}
 click(){for(const fn of this.handlers.click||[])fn({target:this});}
}
const walk=(n,predicate)=>(predicate(n)?[n]:[]).concat(n.children.flatMap(x=>walk(x,predicate)));
const byClass=(host,name)=>walk(host,x=>x.className.split(/\s+/).includes(name));
const buttons=host=>walk(host,x=>x.tagName==='BUTTON');
const paragraphs=host=>byClass(host,'m08-paragraph').map(x=>x.textContent);
const strongs=host=>walk(host,x=>x.tagName==='STRONG').map(x=>x.textContent);
const hints=host=>byClass(host,'m08-hint').map(x=>x.textContent);
const storage={1:{original1:true},2:{original2:true},4:{original4:true},6:{original6:true},7:{original7:true},8:{}};
const writes=[];
const Store={getProgress:day=>storage[day]||{},complete:(day,key,value)=>{writes.push({day,key,value});(storage[day]??={})[key]=value;}};
const win={MisteraSurprises:Store};
vm.runInNewContext(read('public/mistera-day08.js'),{window:win,document:{createElement:t=>new Element(t)},Date},{timeout:1500});
check(!!win.MisteraDay08?.mount && !!win.MisteraDay08?.stop,'Independent Day08 mount/unmount API');
const host=new Element();host.connect(true);
check(win.MisteraDay08.mount(8,host,d)===true,'Opens Day08 house');
same(paragraphs(host),d.day08.intro,'Initial card exactly four paragraphs');
same(strongs(host),[d.day08.intro[0],d.day08.intro[3]],'Only approved intro bold');
check(buttons(host).length===1&&buttons(host)[0].textContent===d.day08.labels.search,'Search button immediate');
check(!host.textContent.includes(d.day08.search[0])&&!host.textContent.includes(d.day08.final[0]),'Nothing revealed before search');
check(win.MisteraDay08.mount(7,new Element(),calendar.days[6])===false,'Never mounts Day07');
win.MisteraDay08.stop();
const host2=new Element();host2.connect(true);
win.MisteraDay08.mount(8,host2,d);
buttons(host2)[0].click();
check(storage[8]['d08-search-started']===true,'Search started receipt');
same(paragraphs(host2),d.day08.search,'Search stage exact');
same(hints(host2),[],'Hints initially hidden');
check(buttons(host2).length===2&&buttons(host2)[0].textContent===d.day08.labels.hint&&buttons(host2)[1].textContent===d.day08.labels.found,'Both buttons immediately available');
check(!host2.textContent.includes(d.day08.final[0]),'Final note is hidden');
win.MisteraDay08.stop();
const host3=new Element();host3.connect(true);
win.MisteraDay08.mount(8,host3,d);
same(hints(host3),[],'Reopened search has no hints yet');
const help=buttons(host3)[0];
help.click();
same(hints(host3),[d.day08.hints[0]],'First help reveals ONLY hint 1');
check(storage[8]['d08-hint-1']===true&&!storage[8]['d08-hint-2'],'First hint receipt only');
check(help.hidden===false,'Help remains visible for second hint');
win.MisteraDay08.stop();
const host4=new Element();host4.connect(true);
win.MisteraDay08.mount(8,host4,d);
same(hints(host4),[d.day08.hints[0]],'First hint persists on reopen');
buttons(host4)[0].click();
same(hints(host4),d.day08.hints,'Second help preserves hint 1 above hint 2');
check(storage[8]['d08-hint-2']===true,'Second hint receipt');
check(buttons(host4)[0].hidden===true,'Help button disappears after two hints');
check(buttons(host4)[1].hidden===false,'Found button remains visible');
win.MisteraDay08.stop();
const host5=new Element();host5.connect(true);
win.MisteraDay08.mount(8,host5,d);
same(hints(host5),d.day08.hints,'Both hints persist on reopen');
check(buttons(host5)[0].hidden===true,'Help stays hidden after reopen');
buttons(host5)[1].click();
check(storage[8]['d08-found']?.found===true&&typeof storage[8]['d08-found'].at==='number','Gift found receipt saved');
same(paragraphs(host5),d.day08.final,'Final exact after confirmation');
same(strongs(host5),[d.day08.final[0],d.day08.final[3]],'First and last paragraphs bold');
check(buttons(host5).length===0,'No extra controls in final letter');
win.MisteraDay08.stop();
const host6=new Element();host6.connect(true);
win.MisteraDay08.mount(8,host6,d);
same(paragraphs(host6),d.day08.final,'Final persists on reopen');
check(writes.every(v=>v.day===8&&v.key.startsWith('d08-')),'Only Day08 progress keys were ever written');
check([1,2,4,6,7].every(n=>storage[n]['original'+n]===true),'Other day progress completely intact');
win.MisteraDay08.stop();
// Optional hint use: after searching, the found button must work with zero hints.
delete storage[8]['d08-found'];delete storage[8]['d08-hint-1'];delete storage[8]['d08-hint-2'];
const noHints=new Element();noHints.connect(true);
win.MisteraDay08.mount(8,noHints,d);
buttons(noHints)[1].click();
same(paragraphs(noHints),d.day08.final,'Found works without requesting any hints');
win.MisteraDay08.stop();
// Preview is isolated from real gift progress.
const currentWriteCount=writes.length,previewProgress={};const preview=new Element();preview.connect(true);
win.MisteraDay08.mount(8,preview,d,{preview:true,previewProgress});
buttons(preview)[0].click();
check(previewProgress['d08-search-started']===true,'Preview search local');
buttons(preview)[0].click();
check(previewProgress['d08-hint-1']===true,'Preview hint local');
buttons(preview)[1].click();
check(previewProgress['d08-found']?.found===true,'Preview found local');
check(writes.length===currentWriteCount,'No production writes from TEST preview');
win.MisteraDay08.stop();
// Source guard: approved Day08 is now available in PRD and protected TEST.
const openCode=app.slice(app.indexOf('function openHouse(day){'),app.indexOf('\nfunction openFinal(){'));
check(openCode.startsWith('function openHouse(day){'),'Use original house guard');
function simulate(privateDrafts){
 const nodes=new Map(),opened=new Set(),events=[];
 const ctx={Number,root:{classList:{contains:x=>privateDrafts&&x==='mistera-test-drafts'}},MISTERA_TEST_MODE:false,opened,
   houseIsUnlocked:()=>true,openDockBecauseLocked:()=>events.push('dock'),
   window:{MisteraSurprises:{get:()=>d},__misteraAudio:{playInteractionSound:()=>{}},MisteraExperience:{show:n=>events.push('show'+n)}},
   notify:()=>{},persist:()=>{},render:()=>{},closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>events.push('dialog'),
   unlockedTree:()=>false,$:key=>{if(!nodes.has(key))nodes.set(key,{textContent:''});return nodes.get(key);},selectedDay:null,dialogKind:'house'};
 vm.runInNewContext(openCode+'\nthis.run=openHouse;',ctx,{timeout:1500});ctx.run(8);
 return {opened:[...opened],events};
}
same(simulate(false).opened,[8],'PRD permits approved Day08');
same(simulate(true).opened,[8],'PIN-protected TEST permits approved Day08');
check(simulate(true).events.includes('show8'),'TEST invokes special renderer');
// Existing store migration refreshes only stale Day08 drafts.
const oldConfig=structuredClone(calendar);oldConfig.days[7]={day:8,publicationStatus:'BORRADOR',blocks:[],specialExperience:null};
const oldProgress={'2':{'d02-hints':2},'7':{'d07-found':true},'8':{'d08-search-started':true}};
const flags=['mistera-special-days-v33-migrated','mistera-day03-v44-migrated','mistera-day03-v45-migrated','mistera-day04-v47-migrated','mistera-day05-v49-migrated','mistera-day06-v52-migrated','mistera-day07-v54-migrated'];
const kv=new Map([['mistera-surprises-v23-config',JSON.stringify(oldConfig)],['mistera-surprises-v23-progress',JSON.stringify(oldProgress)],...flags.map(f=>[f,'{"version":1}'])]);
const sw={MISTERA_SURPRISES_SEED:calendar,dispatchEvent:()=>{}};
vm.runInNewContext(store,{window:sw,document:{documentElement:{classList:{contains:k=>k==='mistera-test-drafts'}}},location:{search:''},URLSearchParams,JSON,Date,console,structuredClone,localStorage:{getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,v),removeItem:k=>kv.delete(k)},Event:class{},CustomEvent:class{}},{timeout:1500});
same(sw.MisteraSurprises.get(8),d,'Stale Day08 draft replaced with approved TEST content');
for(const rec of oldConfig.days) if(rec.day!==8) same(sw.MisteraSurprises.get(rec.day),rec,'No local configuration migration for day '+rec.day);
same(sw.MisteraSurprises.getAllProgress(),oldProgress,'Progress of all days preserved by migration');
check(kv.has('mistera-day08-v56-migrated'),'TEST migration runs once');
if(process.argv.includes('--release')){
 const prd=json('.deploy/prd/content/sorpresas-2026.json');
 same(prd.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),[1,2,3,4,5,6,7,8,9,10,11,12],'PRD snapshot exactly Days 01-10');
 const rec=prd.days[7];
 check(rec.publicationStatus==='PUBLICADO'&&rec.specialExperience==='secret-day08-v56','PRD releases only approved Day08');
 same(rec.day08,d.day08,'Published Day08 texts, hints and labels unchanged');
 const html=read('.deploy/prd/index.html');
 for(const asset of ['mistera-day08.js','mistera-day08.css']){
   check(fs.existsSync(path.join(ROOT,'.deploy/prd',asset)),'PRD includes approved '+asset);
   check(fs.readFileSync(path.join(ROOT,'public',asset)).equals(fs.readFileSync(path.join(ROOT,'.deploy/prd',asset))),'PRD keeps Day08 asset identical: '+asset);
   check(html.includes(asset+'?v=56'),'PRD references approved '+asset);
 }
 check(!fs.existsSync(path.join(ROOT,'.deploy/prd/assets/sorpresas/dia-08')),'No gift photo or spoiler media');
 for(const future of prd.days.slice(12)){
   check(future.publicationStatus==='BORRADOR' && future.specialExperience===null && future.blocks.length===0,'Future draft not exposed: '+future.day);
 }

}
console.log(`PASS V56 Day08: ${checks} checks, exact content, optional cumulative hints, progressive states, no PRD release or D1 writes`);

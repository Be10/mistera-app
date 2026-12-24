#!/usr/bin/env node
/* V77: publication-ready Day16 with full V74 Day15 and Day16 functional regression baseline.
   Purely local checks: no network, database migrations or state deletion. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// Freeze approved text by canonical LF, regardless of Windows CRLF checkout.
// Binary illustrations remain byte-exact; only text JS/CSS is normalized.
const rawHash=f=>{
  const bytes=fs.readFileSync(path.join(ROOT,f));
  return sha(/\.(?:js|css)$/.test(f)?bytes.toString('utf8').replace(/\r\n/g,'\n'):bytes);
};
const assertJSON=(a,b,m)=>{assert.equal(JSON.stringify(a),JSON.stringify(b),m);checks++;};
let checks=0;
const ok=(x,m)=>{assert.ok(x,m);checks++;};
const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const EXACT={"intro":["Mi pollinita linda 💝🐣✨","Hoy es un día muy especial para nuestra pequeña familia. 🥹💕","Nuestra Nessita cumple su primer añito, y quiero que recordemos juntitos cómo comenzó esta hermosa historia. 🐱❤️","¿Empezamos? 😊✨"],"scenes":[{"title":"El encuentro bajo la lluvia 🌧️","body":"«Era tan pequeñita, frágil y había sufrido tanto... Tenía miedo de las personas nuevas que vinieron a verla. 🥹💕»","image":"assets/sorpresas/dia-15/escena-01.webp"},{"title":"Un refugio calentito 💝","body":"«Aquella canastita fue solo el comienzo de una nueva vida, sin miedos y sin tristeza. 🧺🌄»","image":"assets/sorpresas/dia-15/escena-02.webp"},{"title":"Mi nueva casita 🏡","body":"«Todo era nuevo para ella... pero poquito a poquito comenzó a sentirse en casa. 🏡💕»","image":"assets/sorpresas/dia-15/escena-03.webp"},{"title":"Manitas que cuidan 🥹","body":"«Con paciencia, caricias y muchísimo cariño, aquella pequeñita comenzó a crecer. 💝»","image":"assets/sorpresas/dia-15/escena-04.webp"},{"title":"Nuestra pequeña traviesa 🤭","body":"«Y entre jueguitos y travesuras, su miedo se fue convirtiendo en felicidad. 🐱💖»","image":"assets/sorpresas/dia-15/escena-05.webp"},{"title":"Nunca estarás solita ❤️","body":"«Incluso en los momentos más difíciles, nunca le faltaron unos brazos llenos de amor. 🥹💕»","image":"assets/sorpresas/dia-15/escena-06.webp"},{"title":"Pequeños recuerdos 🫧","body":"«Aunque el tiempo pase, ellas siempre tendrán un lugar en nuestros corazones. 💞»","image":"assets/sorpresas/dia-15/escena-07.webp"},{"title":"Nuestra gordita consentida 💝","body":"«Aquella gatita tan frágil se convirtió en nuestra pachona peludita, feliz y llena de amor. 🥹❤️»","image":"assets/sorpresas/dia-15/escena-08.webp"},{"title":"Nuestro primer cumpleaños juntitos 🎂","body":"«Y hoy, nuestra pequeña Nessita cumple su primer añito, junto a su familia que la ama con todo el corazón. 💝🐾»","image":"assets/sorpresas/dia-15/escena-09.webp"}],"transition":["Y así, nuestra pequeñita encontró su lugar en el mundo... 🥹💝","Pero hoy, en su primer cumpleaños, hay alguien muy especial que tiene unas palabritas para ti. 🐱💕","¿Quieres saber qué tiene que decirte? 💌"],"letter":["**Para mi mami 💝🐾:**","¡Mami! 🐱💓","¡Hoy cumplo mi primer añito!","Mi papi me ayudó a escribirte esta cartita porque, aunque tengo cuatro patitas, todavía no he aprendido a escribir muy bien. 🤭","Quiero agradecerte por aquel día en que vinieron a buscarme, cuando llovía muchísimo y yo era una gatita pequeñita que había sufrido mucho y no sabía cómo sería mi futuro.","Gracias por mi camita, mis juguetitos, mi comidita y por tenerme tanta paciencia cuando todavía tenía un poquito de miedo.","Gracias por cuidarme cuando me lastimé, por preocuparte tanto por mí y por darme muchísimo amor hasta que me recuperé. 🥹💝","Ahora soy una gatita gordita y peludita, pero también soy una gatita muy feliz, porque tengo una mamita y un papito que me quieren muchísimo.","Tal vez no pueda decirte «te amo» con palabras, pero espero que lo sepas cada vez que me acerco a ti y me recuesto entre tus piernas, cuando te miro con mis ojitos y te maúllo para que me acompañes a comer o cuando me quedo cerquita de ustedes descansando.","**Si pudiera pedir un deseo por mi primer cumpleaños, sería seguir compartiendo muchísimos añitos más con ustedes.** 💖","Gracias por elegirme, por todo tu amor y por hacerme sentir que siempre he pertenecido a esta familia. 💗","**Te amo muchísimo, mamita hermosa. 🥹💝🐾**","Con mucho amor y unos cuantos miaucitos,","**Tu Nessita pachona. 🐱💕**"],"final":"Encuentra tu regalito en nuestro arbolito 🎄, es muy especial y nos acompañará siempre 💖.","labels":{"start":"Ver nuestra historia 🐾💝","next":"Siguiente","back":"Anterior","continue":"Continuar","openLetter":"Abrir mi cartita 💌","lastSurprise":"Una última sorpresita 🐾💝","return":"Volver"}};
const BASELINE={"1":"45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45","2":"ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6","3":"bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928","4":"27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88","5":"368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42","6":"aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05","7":"ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a","8":"26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447","9":"aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4","10":"6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec","11":"88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03","12":"f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002","13":"889b752ffc33c9c47ebfa8b7a25410271ad46d542207547d3ad2d9fe5eb44dd5","14":"e69ebc1d86ea0d11d9f0d7f052702f79912e46d136dff06abf5edc8e00ef9f08","16":"875f0c3b793c50d5c5078c117fee932c9264aafa76a761e9a90c3b5ed28468ae","17":"a5c51d078295cd4302c110f8a63a5ba9c0d21f116c400a11d4f0eb7254d5b83a","18":"b05aa9dbbdf29119156a4ce001edaa350d041622a3edf8f3589912c520ee9672","19":"a62fc305640f593ac6e9548206a5e481550cb91270260d29a20aa5a421042ba3","20":"e986b790d2f2b6596fdb7ac372e971220d9b855a80702e40739dee89c3437dc9","21":"5a543a46edd8f7d10f38c2e7abe0de0b3c3e32347b2e4655d80a062dbf8d1589","22":"fded97333d550e9a65d7a7628e539903f2aa46733ab640cdb15a51d31cc60a66","23":"5ffff713b3d101b870012b7406a1b74c2fbe7548de399a8ea174915b923faab1","24":"93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425","25":"e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"};
const MODULES={"public/mistera-day03.css":"9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb","public/mistera-day03.js":"5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999","public/mistera-day04.css":"129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086","public/mistera-day04.js":"39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab","public/mistera-day05.css":"89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81","public/mistera-day05.js":"d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41","public/mistera-day06.css":"a252cd78d4e3c7b3313a4eaf3128cdafc2ddec32c2fcca222ea475d002b14123","public/mistera-day06.js":"38bfa5253c10e0fbd5ee8d290dcdc19f126d792ef918ce34e141bb073449ae2d","public/mistera-day07.css":"e5001a005fee3baabf1430e6965d64929f23269112d135f63f551836bc11dd1e","public/mistera-day07.js":"ac1ef83bd7d0fcf886de5ef3ed31b23a2e434cf5c922bbf438b3daa16fa125d9","public/mistera-day08.css":"7f9e930eb526ce0c3fb0675fb8ed55b0080dc8a975661da4d5cb4c7af6dc4d31","public/mistera-day08.js":"1efb36e150b4f629b55e0a2d985a5151aa71db0f8cf90d1aa8859e0668277066","public/mistera-day09.css":"a0ccee2f0316101a4aed2f05dce10127ae16cbf9d5ac9aeec1fe63ef9ed14295","public/mistera-day09.js":"e64ec4680777114c1a755626295c3587bba40403a0985849f8893129e4ba75e9","public/mistera-day10.css":"09270f09bf5b32abc6d5228ee3a57db16df4ec322fb36bfb2db5b96525a4b41e","public/mistera-day10.js":"8bfe4912d788f4fef11817f5c340628b120dfbd9303d00aae62a48cc3f40de6b","public/mistera-day11.css":"94c81a788031556ba4f2a5625bbd76c45c2e0c630fbbac0261622c54b0297847","public/mistera-day11.js":"b48d17916d577dfaab382256fba64661f7584b786dd9cf85ee8856d6dae8b08f","public/mistera-day12.css":"96627d5c63cfb30d53925ced6c05a99c357472f8bb6bb46a9616f68a86322198","public/mistera-day12.js":"b12e83d5d612b1e2b0cad57b1877a3980ca3102fa1e199cc1fd96cb3f6c71676","public/mistera-day13.css":"561bc4f5941221c177bc5e94fb1479f8f384c5eb9ea73aa93e2851bc2f689647","public/mistera-day13.js":"fccff2c73dbdc2cbdb49de943df91b3caa051a5b572b50a0184e2a7ea6071a3a","public/mistera-day14.css":"ff840c97ff4c18e15e23b9ab0caf1cb77d0db6e1b6c84f06a2b137dd31532b64","public/mistera-day14.js":"e05b7a0f83169050ed6100a2c190be6d802b31195017a7d40e45935d02a6b59c"};
const ART_HASHES=["d79cc4a51978bd42b337d4b482a66c3129dcc04a6034ed38951ddaef56bd803d","7cf12f205962f47681e005b9dd2802f05b09f677437c59b7f4f872a31feeba15","4c438cf91ef37a7cf4beff2297029e4dc4f13f6564a31f041231893b7abd8057","c37f4c35e58f79485d6e7b343ed6f4a0f5b94a2f1a65e0f2b702675d82d604d4","5a90fa4efdf49ce1d35cb79525dc95ab15f6d9424378fdda4344db1a3680ea52","6a68d7b92e1dd823676b734f2aeb2580b59777833032dd67c89f6d6ba396c166","b759b049bca39b659a981e479000d75ac7adaabd14fb59d69f31b7de8bbc8d4c","1a6f088abaa63daa498b2b8dabc8ba1aa907930a4c60cd67ab96451afb752919","f2afc0a73f745e9331af8283f0a8c7e386987acf0c95bbf73b5cf731e60fc421"];
const src=JSON.parse(read('public/content/sorpresas-2026.json'));
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
const d=src.days[14];
assertJSON(src,seed,'Catalog JSON and JS are equivalent');
eq(src.days.map(d=>d.day),Array.from({length:25},(_,i)=>i+1),'Day order');
eq(src.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),Array.from({length:25},(_,i)=>i+1),'All 25 approved days published');
ok(src.days[24].publicationStatus==='PUBLICADO','V91 Day25 now published');
const history=JSON.parse(read('scripts/published-history.json')).days;
ok([24,25].some(n=>JSON.stringify(history)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),'Publication history cumulative 01-24/25');
// Historical V77 snapshot pins old days and Day25. Day24 is a TEST-only V84 draft; Day18 is now officially
// published (V81) and Days19-23 are the intentional V82 drafts: V81/V82 QA freeze all 01-18.
for(const [i,h] of Object.entries(BASELINE))if(Number(i)!==16 && Number(i)!==17 && !(Number(i)>=18&&Number(i)<=25))ok(sha(JSON.stringify(src.days[Number(i)-1]))===h,'Unchanged Day '+i);
for(const [f,h] of Object.entries(MODULES))ok(rawHash(f)===h,'Approved day JS/CSS untouched: '+f);
const prdCfg=JSON.parse(read('wrangler.prd.jsonc'));
ok(prdCfg.name==='mistera-prd'&&prdCfg.d1_databases?.[0]?.database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473'&&prdCfg.vars?.MISTERA_AUTH_REQUIRED==='1'&&prdCfg.assets?.run_worker_first===true&&prdCfg.r2_buckets?.[0]?.bucket_name==='mistera-prd-private-media','PRD D1/PIN unchanged and isolated private media added');
ok(read('scripts/ci_build_prd.sh').includes('node scripts/qa_v77_prd_day16.mjs --verify-prd-build'),'PRD CI requires V77 release QA');
ok(read('scripts/ci_build_test.sh').includes('node scripts/qa_v77_prd_day16.mjs'),'TEST CI requires V77 release QA');
const TODAY={intro:EXACT.intro,scenes:EXACT.scenes,transition:EXACT.transition,letter:EXACT.letter,final:EXACT.final,labels:EXACT.labels};
assertJSON(d.day15,TODAY,'All 9 headings, 9 sentences, welcome, transition, complete letter, final and labels EXACT');
ok(d.publicationStatus==='PUBLICADO'&&d.specialExperience==='nessa-birthday-day15-v71','Day15 approved publication and original V71 experience marker');
ok(d.unlockAt==='2026-12-15T00:00:00-05:00','Original Peru unlock preserved');
ok(d.audioBehavior==='inherit'&&d.mediaPending.length===0,'No new audio or missing images');
ok(d.blocks.length===1&&d.blocks[0].id==='d15-story','Day15 integrated in existing calendar');
for(let i=1;i<=9;i++){
  const file=`public/assets/sorpresas/dia-15/escena-${String(i).padStart(2,'0')}.webp`;
  const bytes=fs.readFileSync(path.join(ROOT,file));
  ok(sha(bytes)===ART_HASHES[i-1],`Illustration ${i} is untouched original`);
  ok(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP',`Illustration ${i} is WebP`);
  ok(d.day15.scenes[i-1].image===file.replace('public/',''),`Illustration ${i} correct scene`);
}
const html=read('public/index.html'),css=read('public/mistera-day15.css'),js=read('public/mistera-day15.js');
ok(/\.m15-envelope-sheet\s*\{[^}]*opacity:0;/s.test(css),'Closed envelope hides letter sheet until opening');
ok(/@keyframes m15-rise-letter\s*\{from\{[^}]*opacity:0;/.test(css),'Envelope opens with the letter starting invisible');
ok(html.includes('mistera-day15.css?v=72')&&html.includes('mistera-day15.js?v=72'),'Day15 V72 assets referenced by HTML');
ok(rawHash('public/mistera-day15.css')==='3510285d2e2b6dd3c7c424b4e049b77ef1a6f67fb53afcafe022a6a961a85bfa','Exact approved V72 CSS, OneDrive sync confirmed');
ok(rawHash('public/mistera-day15.js')==='8cc522d6c8366985455902a12e3f69f4df8742e236565ef04e31f091ad499d5e','Exact approved V72 JS, OneDrive sync confirmed');
ok((html.match(/day15=71/g)||[]).length===4,'All four shared cache keys upgraded');
ok(css.includes('object-fit:contain')&&!css.includes('object-fit:cover'),'No art cropping');
ok(css.includes('flex:0 0 auto')&&css.includes('prefers-reduced-motion'),'Compact buttons and reduced-motion support');
ok(!/\.m(?:0[3-9]|1[0-4])-/.test(css),'No styles for earlier day modules');
ok(!/\.innerHTML\s*=|<audio|<video/.test(js),'No unsafe HTML or added audio/video');
ok(read('public/surprises-experience.js').includes('window.MisteraDay15.mount'),'Existing router uses Day15 module');
ok(read('public/app.js').includes('privateDay15'),'Villa Day15 protected opening guard');
ok(read('public/surprises-store.js').includes('mistera-day15-v71-migrated'),'Only-new-day local migration registered');
ok(read('scripts/build_worker_release.mjs').includes('!privateTest && !approved.has(15)'),'Builder retains Day15 while approved and excludes future unpublished assets');

// DOM-free functional module harness, exercising all interactions and resumes.
class TextNode {constructor(t){this._text=String(t);this.children=[];this.tagName='#TEXT';this.isConnected=true;}
  get textContent(){return this._text;}}
class Element {
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.isConnected=false;this._text='';this.handlers={};this.className='';this.attrs={};this.hidden=false;this.disabled=false;this.style={};this.dataset={};this.scrollTop=0;}
  set textContent(t){this._text=String(t);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
  append(...els){for(const el of els){el.isConnected=this.isConnected;this.children.push(el);}}
  replaceChildren(...els){this._text='';this.children=[];this.append(...els);}
  addEventListener(t,fn){(this.handlers[t]??=[]).push(fn);}
  click(){if(this.disabled)return;for(const fn of this.handlers.click??[])fn({target:this});}
  setAttribute(k,v){this.attrs[k]=String(v);}
  closest(){return null;}
  get classList(){return {contains:k=>this.className.split(' ').includes(k),add:k=>{this.className=[...new Set([...this.className.split(' '),k])].join(' ').trim();}};}
  querySelectorAll(){return [];}
}
const walk=(e,fn)=>(fn(e)?[e]:[]).concat((e.children||[]).flatMap(x=>walk(x,fn)));
const matching=(root,cls)=>walk(root,e=>e.className?.split(' ').includes(cls));
const buttons=root=>walk(root,e=>e.tagName==='BUTTON');
const states={1:{'old':true},14:{'d14-found':true},15:{}};
const untouched=JSON.stringify([states[1],states[14]]),writes=[];
const store={getProgress:n=>states[n]||{},complete:(n,k,v)=>{writes.push({n,k,v});(states[n]??={})[k]=v}};
const timeouts=new Map();let nextTimeout=1;
const fakeTimeout=fn=>{const id=nextTimeout++;timeouts.set(id,fn);return id;};
const fakeClear=id=>timeouts.delete(id);
const runTimeouts=()=>{const tasks=[...timeouts.values()];timeouts.clear();for(const fn of tasks)fn();};
const win={MisteraSurprises:store,matchMedia:()=>({matches:false})};
const host=new Element('div');host.isConnected=true;
const dom={createElement:x=>new Element(x),createTextNode:x=>new TextNode(x)};
vm.runInNewContext(js,{window:win,document:dom,Date,console,setTimeout:fakeTimeout,clearTimeout:fakeClear},{timeout:3000});
const api=win.MisteraDay15;
ok(api&&typeof api.mount==='function'&&typeof api.stop==='function','Day15 module exports mount/stop');
ok(!api.mount(14,host,src.days[13]),'Wrong day rejected');
ok(!api.mount(15,host,{...d,specialExperience:'wrong'}),'Wrong experience marker rejected');
ok(api.mount(15,host,d),'Private Day15 mounts');
eq(matching(host,'m15-paragraph').map(e=>e.textContent),EXACT.intro,'Exact welcome');
eq(buttons(host).map(e=>e.textContent),[EXACT.labels.start],'Welcome has only start button');
ok(!Object.keys(states[15]).length,'Opening welcome does not modify old states');
buttons(host)[0].click();
for(let i=0;i<9;i++){
  ok(states[15]['d15-current-view'].phase==='scene'&&states[15]['d15-current-view'].scene===i+1,`Scene ${i+1} state`);
  ok(matching(host,'m15-scene-title').length===0,`Scene ${i+1}: no visible title`);
  ok(matching(host,'m15-scene-counter').length===0,`Scene ${i+1}: no visible counter`);
  eq(matching(host,'m15-scene-narration').map(e=>e.textContent),[EXACT.scenes[i].body],`Scene ${i+1} narration`);
  eq(matching(host,'m15-illustration').map(e=>e.src),[EXACT.scenes[i].image],`Scene ${i+1} correct WebP`);
  eq(matching(host,'m15-illustration').map(e=>e.alt),[EXACT.scenes[i].title],`Scene ${i+1}: illustration keeps descriptive accessible alt`);
  const btn=buttons(host);
  ok(btn.length===2&&btn[1].textContent===(i===8?EXACT.labels.continue:`${EXACT.labels.next} →`),`Scene ${i+1} navigation`);
  if(i===2){
    btn[0].click();ok(states[15]['d15-current-view'].scene===2,'Back goes to previous scene');
    api.stop();api.mount(15,host,d);ok(states[15]['d15-current-view'].scene===2,'Resume after close opens the same scene');
    buttons(host)[1].click();ok(states[15]['d15-current-view'].scene===3,'Forward restores scene three');
  }
  // No scene timer or automatic advance.
  ok(timeouts.size===0,`Scene ${i+1}: no autoplay`);
  buttons(host)[1].click();
}
ok(states[15]['d15-current-view'].phase==='transition','Scene09 Continue opens transition');
eq(matching(host,'m15-paragraph').map(e=>e.textContent),EXACT.transition,'Exact transition');
ok(matching(host,'m15-envelope').length===1,'Envelope appears');
const openBtn=buttons(host).find(x=>x.textContent===EXACT.labels.openLetter);
ok(!!openBtn,'Open letter button');openBtn.click();
ok(timeouts.size===1,'Single envelope animation timer, no reading timer');
ok(openBtn.disabled,'No double-click opening');
runTimeouts();
ok(states[15]['d15-current-view'].phase==='letter','Letter checkpoint saved');
const visibleLetter=matching(host,'m15-letter-paragraph').map(e=>e.textContent);
eq(visibleLetter,EXACT.letter.map(s=>s.replaceAll('**','')),'Exact letter with all paragraphs');
ok(matching(host,'m15-letter-paragraph').length===14,'Full 14 paragraphs displayed');
ok(walk(host,e=>e.tagName==='STRONG').length>=4,'Letter bold passages preserved');
const lastBtn=buttons(host).find(x=>x.textContent===EXACT.labels.lastSurprise);
ok(!!lastBtn,'Final surprise button after letter');
const signature=matching(host,'m15-letter-signature')[0];
ok(signature&&signature.textContent==='Tu Nessita pachona. 🐱💕','Last paragraph is approved signature');
ok(lastBtn && walk(host,e=>e===lastBtn).length===1,'End button is a real control');
api.stop();api.mount(15,host,d);ok(states[15]['d15-current-view'].phase==='letter','Letter resumes after reopening');
buttons(host).find(x=>x.textContent===EXACT.labels.lastSurprise).click();
ok(states[15]['d15-current-view'].phase==='final','Final checkpoint saved');
eq(matching(host,'m15-paragraph').map(e=>e.textContent),[EXACT.final],'Exact final: nothing extra');
ok(buttons(host).every(x=>!x.textContent.includes('Confirmar')),'No new confirmation button');
api.stop();api.mount(15,host,d);
eq(matching(host,'m15-paragraph').map(e=>e.textContent),[EXACT.final],'Final resumes after reopening');
buttons(host)[0].click();ok(states[15]['d15-current-view'].phase==='letter','Final back goes to letter');
buttons(host)[0].click();ok(states[15]['d15-current-view'].phase==='transition','Letter back goes to envelope');
buttons(host).at(-1).click();ok(states[15]['d15-current-view'].phase==='scene'&&states[15]['d15-current-view'].scene===9,'Back from envelope goes to scene 9');
ok(writes.every(x=>x.n===15),'Only Day15 progress written');
ok(JSON.stringify([states[1],states[14]])===untouched,'Earlier progress unchanged');
api.stop();const count=writes.length;buttons(host)[1]?.click();ok(writes.length===count,'Unmount prevents stale callbacks');
const preview={};api.mount(15,host,d,{preview:true,previewProgress:preview});buttons(host)[0].click();
ok(writes.length===count&&preview['d15-current-view'].phase==='scene','Editor preview isolated from real progress');
api.stop();

// Test actual one-time store migration with existing local drafts and previous receipts.
const originalCatalog=structuredClone(src);originalCatalog.days[14]={day:15,blocks:[],publicationStatus:'BORRADOR',specialExperience:null};
const saved=new Map([['mistera-surprises-v23-config',JSON.stringify(originalCatalog)],
 ['mistera-surprises-v23-progress',JSON.stringify({1:{'old':true},14:{'old':true}})]]);
const storeSource=read('public/surprises-store.js');
for(const [,migration] of storeSource.matchAll(/['"](mistera-[^'"]+-migrated)['"]/g))
 if(migration!=='mistera-day15-v71-migrated')saved.set(migration,JSON.stringify({done:true}));
function bootStore(){
 const window={MISTERA_SURPRISES_SEED:src,dispatchEvent:()=>{}};
 const context={window,document:{documentElement:{classList:{contains:k=>k==='mistera-test-drafts'}}},
  localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)},
  location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,CustomEvent:class{},Event:class{}};
 vm.runInNewContext(storeSource,context,{timeout:3000});return window.MisteraSurprises;
}
let catalog=bootStore();
assertJSON(catalog.get(15),d,'Existing TEST draft refreshed with Day15 experience');
for(let i=1;i<=14;i++)assertJSON(catalog.get(i),src.days[i-1],`Day${i} preserved by migration`);
assertJSON(catalog.getAllProgress(),{1:{old:true},14:{old:true}},'Prior device progress unchanged');
ok(!!saved.get('mistera-day15-v71-migrated'),'One-time migration receipt exists');
ok(!!saved.get('mistera-day15-v73-published'),'PRD Day15 promotion migration receipt exists');
const custom=structuredClone(d);custom.editorNotes='Local later edit';catalog.saveDay(15,custom);
catalog=bootStore();ok(catalog.get(15).editorNotes==='Local later edit','One-time migration does not overwrite later edits');
// Existing PRD browser with V70 catalog: update exactly Day15, leave old progress intact.
const savedPrd=new Map([['mistera-surprises-v23-config',JSON.stringify(originalCatalog)],
 ['mistera-surprises-v23-progress',JSON.stringify({1:{old:true},14:{old:true},15:{'d15-current-view':{phase:'scene',scene:4}}})],
 ['mistera-special-days-v33-migrated',JSON.stringify({done:true})]]);
const ctxPrd={window:{MISTERA_SURPRISES_SEED:src,dispatchEvent:()=>{}},document:{documentElement:{classList:{contains:()=>false}}},
 localStorage:{getItem:k=>savedPrd.get(k)||null,setItem:(k,v)=>savedPrd.set(k,v),removeItem:k=>savedPrd.delete(k)},
 location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,CustomEvent:class{},Event:class{}};
vm.runInNewContext(storeSource,ctxPrd,{timeout:3000});
assertJSON(ctxPrd.window.MisteraSurprises.get(15),d,'Returning PRD device receives approved Day15 instead of cached draft');
for(let i=1;i<=14;i++)assertJSON(ctxPrd.window.MisteraSurprises.get(i),originalCatalog.days[i-1],`PRD catalog Day${i} unchanged`);
assertJSON(ctxPrd.window.MisteraSurprises.getAllProgress(),{1:{old:true},14:{old:true},15:{'d15-current-view':{phase:'scene',scene:4}}},'Returning PRD device progress preserved');
ok(!!savedPrd.get('mistera-day15-v73-published'),'PRD migration receipt created');

// Test opening existing villa and router without promoting the unpublished record.
const app=read('public/app.js');
const code=app.slice(app.indexOf('function openHouse(day){'),app.indexOf('\nfunction openFinal(){'));
ok(code.startsWith('function openHouse(day){'),'Actual house-opening implementation extracted');
function tryOpen(priv,unlocked){const events=[],opened=new Set(),nodes=new Map();
 const ctx={Number,root:{classList:{contains:k=>priv&&k==='mistera-test-drafts'}},MISTERA_TEST_MODE:false,
 opened,houseIsUnlocked:()=>unlocked,openDockBecauseLocked:()=>events.push('locked'),
 window:{MisteraSurprises:{get:()=>d},__misteraAudio:{playInteractionSound:()=>{}},MisteraExperience:{show:n=>events.push('show:'+n)}},
 notify:()=>{},persist:()=>{},render:()=>{},closeSettings:()=>{},closeAdventDock:()=>{},showSurpriseDialog:()=>events.push('dialog'),
 unlockedTree:()=>false,$:k=>{if(!nodes.has(k))nodes.set(k,{textContent:''});return nodes.get(k)},selectedDay:null,dialogKind:'house'};
 vm.runInNewContext(code+'\nthis.open=openHouse;',ctx,{timeout:1000});ctx.open(15);
 return{events,opened:[...opened]};
}
const protectedTest=tryOpen(true,true),publicTest=tryOpen(false,true),locked=tryOpen(true,false);
ok(protectedTest.events.includes('show:15')&&protectedTest.opened.includes(15),'Private TEST opens Day15');
ok(publicTest.events.includes('show:15')&&publicTest.opened.includes(15),'PRD and public TEST can open approved Day15 after date unlock');
ok(locked.events.includes('locked')&&!locked.events.includes('show:15'),'Original date lock still works');

if(process.argv.includes('--verify-private-test-build')){
 const p='.deploy/test';const data=JSON.parse(read(p+'/content/sorpresas-2026.json'));
 assertJSON(data.days[14],d,'TEST bundle contains exact approved Day15 story');
 ok(fs.existsSync(path.join(ROOT,p,'mistera-day15.js'))&&fs.existsSync(path.join(ROOT,p,'mistera-day15.css')),'Private TEST has Day15 scripts');
 for(let i=1;i<=9;i++)ok(fs.existsSync(path.join(ROOT,p,'assets/sorpresas/dia-15',`escena-${String(i).padStart(2,'0')}.webp`)),`Private TEST has painting ${i}`);
 ok(read(p+'/index.html').includes('mistera-test-drafts'),'PIN protected TEST is marked private');
}
if(process.argv.includes('--verify-public-test-build')||process.argv.includes('--verify-prd-build')){
 const p=process.argv.includes('--verify-prd-build')?'.deploy/prd':'.deploy/test';
 const data=JSON.parse(read(p+'/content/sorpresas-2026.json'));
 eq(data.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),Array.from({length:25},(_,i)=>i+1),'Recipient bundle includes approved Days01-25');
 {
  const x=data.days[24];ok(x.publicationStatus==='PUBLICADO'&&x.specialExperience==='true-finale-day25-v86',`Day25 approved`);
 }
 const seed=JSON.parse(read(p+'/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
 assertJSON(data,seed,'Recipient JSON+JS identical');
 const h=read(p+'/index.html');
 ok(fs.existsSync(path.join(ROOT,p,'mistera-day15.js'))&&fs.existsSync(path.join(ROOT,p,'mistera-day15.css')),'Approved Day15 code included');
 ok(h.includes('mistera-day15.css?v=72')&&h.includes('mistera-day15.js?v=72'),'Approved V72 styles/scripts referenced');
 for(let i=1;i<=9;i++){
  const image=`assets/sorpresas/dia-15/escena-${String(i).padStart(2,'0')}.webp`;
  ok(fs.existsSync(path.join(ROOT,p,image)) && rawHash(p+'/'+image)===ART_HASHES[i-1],`Day15 image ${i} present, byte-identical`);
 }
 ok(!fs.existsSync(path.join(ROOT,p,'assets/sorpresas/dia-16')),'Future Day16 assets excluded');
 assertJSON(data.days[14].day15,EXACT,'Published Day15 exact approved welcome, scenes, narration, letter and finale');
 ok(data.days[14].title==='' && !data.days[14].editorNotes,'Day15 metadata cleaned');
 const styles=read(p+'/mistera-day15.css'),script=read(p+'/mistera-day15.js');
 ok(/\.m15-envelope-sheet\s*\{[^}]*opacity:0;/s.test(styles),'Published closed envelope opaque sheet hidden');
 ok(!script.includes('m15-scene-counter')&&!script.includes('m15-scene-title'),'Published scenes without titles or counters');
 ok(read(p+'/surprises-store.js').includes('mistera-day15-v73-published'),'Published Day15 migration present');
 if(p.endsWith('/prd')){
  ok(read(p+'/app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD simulation disabled');
  ok(!h.includes('mistera-test-drafts') && !h.includes('surprise-drafts.js'),'No TEST editor controls');
 }
 const exposed=JSON.stringify(data)+read(p+'/data/sorpresas-2026.js');
 for(const line of ['Puzzle Cine','Arma nuestra siguiente aventura','Un honguito acogedor'])
   ok(!exposed.includes(line),'No later-day editorial spoilers');
}

// V74: exact Day16 record, standalone scene/hint/finale and preservation checks.
const d16=src.days[15];
const EXACT16={
 intro:['Mi pollita hermosa 💝🐣✨','Hoy tengo un detallito escondido especialmente para ti. 🤭💕','¿Estás lista para descubrir dónde se encuentra tu sorpresita? 🥰'],
 search:['En un rinconcito de nuestra sala-comedor,\ndescansa una luz sin su resplandor. ✨','No hace falta que la hagas brillar,\nmuy cerquita tu regalo vas a encontrar. 💕'],
 hints:['«Busca en nuestro comedor, mi pollita. 🤭💕»','«Mira justo detrás de la vela del comedor. 🕯️💝»'],
 final:['¡Lo encontraste mi pollita! 🥹💝','Escogí este pequeño detallito pensando en endulzarte con amorcito, con muchísimo cariño y con ganas de sacarte otra sonrisita, que me encanta. 🥰💕','¡Te amo muchísimo! ❤️🐣'],
 labels:{search:'Buscar mi sorpresita 🔎💝',hint:'Una pistita 💡',found:'¡Lo encontré! 💝'}
};
assertJSON(d16.day16,EXACT16,'D16 all user-approved texts, punctuation and emojis exact');
ok(d16.specialExperience==='secret-day16-v74'&&d16.publicationStatus==='PUBLICADO','D16 approved for PRD');
ok(d16.unlockAt==='2026-12-16T00:00:00-05:00'&&d16.audioBehavior==='inherit','D16 unlock and global audio preserved');
ok(d16.blocks.length===1&&d16.blocks[0].id==='d16-discovery','D16 single logical block');
ok(d16.mediaPending.length===0,'D16 no pictures or new media required');
ok(src.days[24].publicationStatus==='PUBLICADO','V91 Day25 approved for release');
const day16Html=read('public/index.html');
ok(day16Html.includes('mistera-day16.css?v=77')&&day16Html.includes('mistera-day16.js?v=77'),'D16 HTML references release V77');
ok((day16Html.match(/day16=77/g)||[]).length===4,'D16 V77 cache keys on data, store, router and app correct');
ok(read('public/surprises-experience.js').includes('window.MisteraDay16.mount'),'D16 routed using existing modal');
ok(read('public/surprises-store.js').includes('mistera-day16-v74-migrated'),'D16-only old browser migration included');
ok(read('scripts/build_worker_release.mjs').includes('!privateTest && !approved.has(16)'),'D16 private module scrub enabled');
const d16Css=read('public/mistera-day16.css'),d16Js=read('public/mistera-day16.js');
ok(d16Css.includes('.m16-search .m16-paragraph {white-space:pre-line;}'),'Two riddle stanzas retain line breaks');
ok(d16Css.includes('touch-action:manipulation')&&d16Css.includes('prefers-reduced-motion'),'D16 accessible mobile touch and animations');
ok(!/\.m(?:0[3-9]|1[0-5])-/.test(d16Css),'D16 styles cannot affect previous days');
ok(!/innerHTML\s*=|<img|<audio|<video/.test(d16Js),'D16 injects no unapproved media or unsafe HTML');
ok(rawHash('public/mistera-day16.js')==='7c3a5d691b4b66bf16342a2b797954fe3584fa7c595ab7bd6564e61e752b2877','Approved V76 Day16 JS is byte identical');
ok(rawHash('public/mistera-day16.css')==='df8d49c323b420cf150885f705d937f26eaa4fc27b8bfbde964dfe31e58fef2c','Approved V74 Day16 CSS is byte identical');
function testD16(initial={},expectedHints=0){
 const states16={1:{old:true},15:{'d15-current-view':{phase:'scene',scene:9}},16:{...initial}};
 const oldState=JSON.stringify([states16[1],states16[15]]),writes16=[];
 const win16={MisteraSurprises:{getProgress:n=>states16[n]||{},complete:(n,k,v)=>{writes16.push([n,k,v]);(states16[n]??={})[k]=v;}}};
 const host16=new Element('div');host16.isConnected=true;
 vm.runInNewContext(d16Js,{window:win16,document:dom,Date,console},{timeout:3000});
 const api16=win16.MisteraDay16;
 ok(api16&&typeof api16.mount==='function'&&typeof api16.stop==='function','D16 independent module mount/stop');
 ok(!api16.mount(15,host16,src.days[14]),'D16 refuses Day15');
 ok(!api16.mount(16,host16,{...d16,specialExperience:'unknown'}),'D16 refuses unknown experience');
 ok(api16.mount(16,host16,d16),'D16 mounts Day16 content');
 const allButtons=()=>buttons(host16);
 if(!initial['d16-search-started']&&!initial['d16-found']){
   eq(matching(host16,'m16-paragraph').map(e=>e.textContent),EXACT16.intro,'D16 welcome exact');
   eq(allButtons().map(e=>e.textContent),[EXACT16.labels.search],'D16 welcome action exact');
   allButtons()[0].click();
 }
 if(!initial['d16-found']){
  eq(matching(host16,'m16-paragraph').map(e=>e.textContent),EXACT16.search,'D16 riddle two stanzas exact');
  const prev=expectedHints;
  eq(matching(host16,'m16-hint').map(e=>e.textContent),EXACT16.hints.slice(0,prev),'D16 resumed existing hints without loss');
  while(matching(host16,'m16-hint').length<2){
   const oldCount=matching(host16,'m16-hint').length;
   const help=allButtons().find(e=>e.textContent===EXACT16.labels.hint);
   ok(!!help&&!help.hidden,'D16 hint available before limit');
   help.click();
   eq(matching(host16,'m16-hint').map(e=>e.textContent),EXACT16.hints.slice(0,oldCount+1),'D16 progressive hints in correct order');
   ok(allButtons().some(e=>e.textContent===EXACT16.labels.found),'D16 found always available');
  }
  const help=allButtons().find(e=>e.textContent===EXACT16.labels.hint);
  ok(help.hidden,'D16 third hint unavailable');
  help.click();
  ok(matching(host16,'m16-hint').length===2,'D16 hint count capped at 2');
  const found=allButtons().find(e=>e.textContent===EXACT16.labels.found);found.click();
 }
 eq(matching(host16,'m16-paragraph').map(e=>e.textContent),EXACT16.final,'D16 final exact');
 ok(matching(host16,'m16-paragraph').filter(e=>e.children.some(n=>n.tagName==='STRONG')).length===2,'D16 final correct two bold paragraphs');
 ok(states16[16]['d16-found']&&states16[16]['d16-final-unlocked'],'D16 final receipt stored');
 const count=writes16.length;api16.stop();
 ok(api16.mount(16,host16,d16),'D16 reopened');
 eq(matching(host16,'m16-paragraph').map(e=>e.textContent),EXACT16.final,'D16 final reopens without redoing search');
 ok(writes16.length===count,'D16 reopen produces no duplicate saves');
 ok(JSON.stringify([states16[1],states16[15]])===oldState,'D16 never writes prior-day progress');
 ok(writes16.every(w=>w[0]===16),'D16 stores events only under Day16');
 api16.stop();
}
// First test: no hints required to find and complete.
{
 const states16={16:{}};
 const win16={MisteraSurprises:{getProgress:n=>states16[n]||{},complete:(n,k,v)=>{(states16[n]??={})[k]=v;}}};
 const host16=new Element('div');host16.isConnected=true;
 vm.runInNewContext(d16Js,{window:win16,document:dom,Date,console},{timeout:3000});
 win16.MisteraDay16.mount(16,host16,d16);
 buttons(host16)[0].click();
 ok(matching(host16,'m16-hint').length===0,'D16 riddle starts with no hints');
 buttons(host16).find(e=>e.textContent===EXACT16.labels.found).click();
 eq(matching(host16,'m16-paragraph').map(e=>e.textContent),EXACT16.final,'D16 completion without hints');
 ok(!states16[16]['d16-hint-1']&&!states16[16]['d16-hint-2'],'D16 does not force hints');
 win16.MisteraDay16.stop();
}
// One-hint case: find with only the first hint.
{
 const states16={16:{'d16-search-started':true}};
 const win16={MisteraSurprises:{getProgress:n=>states16[n]||{},complete:(n,k,v)=>{(states16[n]??={})[k]=v;}}};
 const host16=new Element('div');host16.isConnected=true;
 vm.runInNewContext(d16Js,{window:win16,document:dom,Date,console},{timeout:3000});
 win16.MisteraDay16.mount(16,host16,d16);
 buttons(host16).find(e=>e.textContent===EXACT16.labels.hint).click();
 eq(matching(host16,'m16-hint').map(e=>e.textContent),EXACT16.hints.slice(0,1),'D16 first hint only');
 buttons(host16).find(e=>e.textContent===EXACT16.labels.found).click();
 eq(matching(host16,'m16-paragraph').map(e=>e.textContent),EXACT16.final,'D16 completion after one hint');
 ok(!states16[16]['d16-hint-2'],'D16 second hint not revealed without request');
 win16.MisteraDay16.stop();
}
// Both hints and restored state after leaving/reloading.
testD16();
{
 const states16={16:{'d16-search-started':true,'d16-hint-1':true}};
 const win16={MisteraSurprises:{getProgress:n=>states16[n]||{},complete:(n,k,v)=>{(states16[n]??={})[k]=v;}}};
 const host16=new Element('div');host16.isConnected=true;
 vm.runInNewContext(d16Js,{window:win16,document:dom,Date,console},{timeout:3000});
 win16.MisteraDay16.mount(16,host16,d16);
 eq(matching(host16,'m16-hint').map(e=>e.textContent),EXACT16.hints.slice(0,1),'D16 first hint restored on remount');
 buttons(host16).find(e=>e.textContent===EXACT16.labels.hint).click();
 eq(matching(host16,'m16-hint').map(e=>e.textContent),EXACT16.hints,'D16 both hints cumulative after resume');
 win16.MisteraDay16.stop();
 win16.MisteraDay16.mount(16,host16,d16);
 eq(matching(host16,'m16-hint').map(e=>e.textContent),EXACT16.hints,'D16 second hint survives remount');
 win16.MisteraDay16.stop();
}
// Preview must not create real Day16 completion receipts.
{
 const states16={16:{}};let writes=0;
 const win16={MisteraSurprises:{getProgress:n=>states16[n]||{},complete:()=>{writes++;}}};
 const host16=new Element('div');host16.isConnected=true;
 vm.runInNewContext(d16Js,{window:win16,document:dom,Date,console},{timeout:3000});
 const preview={};win16.MisteraDay16.mount(16,host16,d16,{preview:true,previewProgress:preview});
 buttons(host16)[0].click();
 buttons(host16).find(e=>e.textContent===EXACT16.labels.hint).click();
 buttons(host16).find(e=>e.textContent===EXACT16.labels.found).click();
 ok(writes===0&&Object.keys(states16[16]).length===0,'D16 preview never persists to real progress');
 ok(preview['d16-found']&&preview['d16-hint-1'],'D16 preview tracks local state only');
 win16.MisteraDay16.stop();
}
// Existing stale local Day16 puzzle record must refresh ONLY inside private TEST.
{
 const oldCatalog=structuredClone(src);
 oldCatalog.days[15]={day:16,publicationStatus:'BORRADOR',specialExperience:'old-puzzle',blocks:[]};
 const saved16=new Map([
  ['mistera-surprises-v23-config',JSON.stringify(oldCatalog)],
  ['mistera-surprises-v23-progress',JSON.stringify({1:{existing:true},15:{existing:true},16:{'d16-hint-1':true}})]
 ]);
 for(const [,migration] of storeSource.matchAll(/['"](mistera-[^'"]+-migrated)['"]/g))
  if(migration!=='mistera-day16-v74-migrated')saved16.set(migration,JSON.stringify({done:true}));
 saved16.set('mistera-day15-v73-published',JSON.stringify({done:true}));
 function boot16(privateTest){
  const w={MISTERA_SURPRISES_SEED:src,dispatchEvent:()=>{}};
  const c={window:w,document:{documentElement:{classList:{contains:k=>privateTest&&k==='mistera-test-drafts'}}},
   localStorage:{getItem:k=>saved16.get(k)||null,setItem:(k,v)=>saved16.set(k,v),removeItem:k=>saved16.delete(k)},
   location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,CustomEvent:class{},Event:class{}};
  vm.runInNewContext(storeSource,c,{timeout:3000});return w.MisteraSurprises;
 }
 let st=boot16(true);
 assertJSON(st.get(16),d16,'D16 TEST migration replaces stale editor record');
 for(let i=1;i<=15;i++)assertJSON(st.get(i),oldCatalog.days[i-1],`D16 migration cannot change Day${i}`);
 assertJSON(st.getAllProgress(),{1:{existing:true},15:{existing:true},16:{'d16-hint-1':true}},'D16 migration keeps every prior receipt');
 ok(!!saved16.get('mistera-day16-v74-migrated'),'D16 migration created one-time marker');
 const edited=structuredClone(d16);edited.editorNotes='Unpublished local edit';st.saveDay(16,edited);
 st=boot16(true);ok(st.get(16).editorNotes==='Unpublished local edit','D16 migration idempotent on subsequent reload');
}
if(process.argv.includes('--verify-private-test-build')){
 const p='.deploy/test';const published=JSON.parse(read(p+'/content/sorpresas-2026.json'));
 assertJSON(published.days[15],d16,'Private TEST contains complete Day16 draft');
 ok(fs.existsSync(path.join(ROOT,p,'mistera-day16.js'))&&fs.existsSync(path.join(ROOT,p,'mistera-day16.css')),'Private TEST includes Day16 scripts');
 ok(read(p+'/index.html').includes('mistera-day16.js?v=77'),'Private TEST links new Day16');
}
if(process.argv.includes('--verify-public-test-build')||process.argv.includes('--verify-prd-build')){
 const p=process.argv.includes('--verify-prd-build')?'.deploy/prd':'.deploy/test';
 const release=JSON.parse(read(p+'/content/sorpresas-2026.json'));
 ok(release.days[15].publicationStatus==='PUBLICADO'&&release.days[15].specialExperience==='secret-day16-v74','Day16 is public with correct identity');
 assertJSON(release.days[15].day16,EXACT16,'Day16 published text is identical to approved copy');
 ok(release.days[15].title===''&&!release.days[15].editorNotes,'Day16 editorial metadata is redacted');
 ok(fs.existsSync(path.join(ROOT,p,'mistera-day16.js'))&&fs.existsSync(path.join(ROOT,p,'mistera-day16.css')),'Approved Day16 JS/CSS shipped');
 const releaseHtml=read(p+'/index.html');
 ok(releaseHtml.includes('mistera-day16.js?v=77')&&releaseHtml.includes('mistera-day16.css?v=77'),'Approved Day16 loaded in public HTML');
 ok(!releaseHtml.includes('mistera-test-drafts')&&!releaseHtml.includes('surprise-drafts.js'),'Public release has no drafts/editor code');
 const script=read(p+'/surprises-experience.js');
 ok(script.includes('window.MisteraDay16.mount')&&script.includes('publishedDay16'),'PRD Day16 render path present');
 const v17=JSON.stringify(release.days.slice(23));
 for(const secret of ['Un abracito azul','Una noche de luces navideñas','El osito, la pollita y Nessa','Un honguito acogedor'])
   ok(!v17.includes(secret),'Future-day unreleased metadata remains private');
}

console.log(`PASS V77 Day16 publication: ${checks} checks; Days01-15 immutable, Day16 exact and interactive, PRD release safe.`);

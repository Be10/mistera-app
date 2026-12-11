import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');const hash=x=>crypto.createHash('sha256').update(x).digest('hex');const h=x=>hash(JSON.stringify(x));
const src=JSON.parse(read('public/content/sorpresas-2026.json'));
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
const baseline=JSON.parse(read('scripts/qa_v66_day13_baseline.json'));
const d=src.days[12],pub=Array.from({length:13},(_,i)=>i+1);let count=0;
const ok=(x,msg)=>{assert.ok(x,msg);count++};const eq=(x,y,msg)=>{assert.deepEqual(x,y,msg);count++};
const text={intro:['Mi pollita consentida 💝🐣','Hoy también tengo una cosita que escogí pensando especialmente en ti. 🤭💕','Espero que te guste mucho, mi amorcito.','¿Lista para buscar tu sorpresita? ❤️'],search:['En nuestra alacena, donde reposan las especias,','encontrarás un regalito saludable escondido. 🤭💕'],final:['¡Lo encontraste, mi pollita! 🥰💝','Escogí este detallito pensando que te gustaría algo saludable para variar un poco, sé que te gustó la última vez, espero que lo disfrutes. 🥹💕','Te amo con todo mi corazoncito. 💝🐣✨'],labels:{search:'Buscar mi sorpresita 🔍💕',found:'Ya lo encontré ❤️'}};
eq(seed,src,'Seed equals canonical calendar');eq(src.days.map(x=>x.day),Array.from({length:25},(_,i)=>i+1),'25 days');eq(src.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),pub,'Only 1-13 approved');const history=JSON.parse(read('scripts/published-history.json')).days;ok(JSON.stringify(history)===JSON.stringify(pub.slice(0,-1))||JSON.stringify(history)===JSON.stringify(pub),'History exactly days 01-12 before deploy or 01-13 afterward');
for(const x of src.days)if(x.day!==13)ok(h(x)===baseline.days[String(x.day)],'Day '+x.day+' unchanged');
for(const [f,digest] of Object.entries(baseline.modules))ok(hash(fs.readFileSync(path.join(ROOT,f)))===digest,'Original module unchanged '+f);
for(const [f,patches] of Object.entries(baseline.patches)){if(f==='scripts/ci_build_test.sh')continue;let s=read(f);for(const p of [...patches].reverse()){ok(s.includes(p.new),'Expected insertion '+f);s=s.replace(p.new,p.old)}ok(hash(s)===baseline.shared[f],'No unauthorized shared code '+f)}
ok(read('scripts/ci_build_test.sh').includes('node scripts/qa_v67_prd_day13.mjs')&&read('scripts/ci_build_test.sh').includes('node scripts/qa_test_auth_v41.mjs'),'TEST CI keeps security QA and uses V67 release checks');
for(const f of ['public/app.js','public/surprises-experience.js','public/surprises-store.js'])ok(read(f).includes('day13')||read(f).includes('Day13'),'Day13 routing '+f);
ok(d.day===13&&d.date==='2026-12-13'&&d.unlockAt==='2026-12-13T00:00:00-05:00','Date unchanged');ok(d.publicationStatus==='PUBLICADO'&&d.specialExperience==='secret-day13-v66','V67: Day13 published with unchanged V66 experience');
const v66=structuredClone(d);v66.publicationStatus='BORRADOR';v66.editorNotes='Dia 13 V66 exclusivamente TEST privado; PRD no autorizado.';ok(h(v66)==='092478728dfcbe39844ca9eee9733316f7b61c3d7585707d35c0a0c14367a4bd','V67 changes exactly two Day13 publication fields');ok(d.audioBehavior==='inherit'&&d.mediaPending.length===0&&d.minigameType==='none','No new media');ok(d.blocks.length===1&&d.blocks[0].type==='physical'&&Object.keys(d.blocks[0]).length===3,'No spoilers');eq(d.day13,text,'Exact content and emojis');ok(!('hints' in d.day13)&&!('hint' in d.day13.labels),'No help');
const js=read('public/mistera-day13.js'),css=read('public/mistera-day13.css'),html=read('public/index.html');
ok(html.includes('mistera-day13.js?v=66')&&html.includes('mistera-day13.css?v=66'),'Module registered');ok(css.includes('.m13-root')&&!css.includes('.m11-')&&css.includes('prefers-reduced-motion'),'Scoped responsive CSS');ok(read('scripts/build_worker_release.mjs').includes('!privateTest && !approved.has(13)'),'Builder preserves Day13 unpublished-asset gate');ok(!js.includes('d13-hint')&&!js.includes('labels.hint'),'No hints or help');
class E{constructor(t){this.tagName=t.toUpperCase();this.children=[];this.className='';this.handlers={};this.isConnected=false;this._text='';}set textContent(x){this._text=String(x);this.children=[]}get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}append(...xs){for(const x of xs){x.isConnected=this.isConnected;this.children.push(x);}}replaceChildren(...xs){this.children=[];this._text='';this.append(...xs)}addEventListener(k,v){(this.handlers[k]??=[]).push(v)}click(){for(const x of this.handlers.click||[])x()}}
const walk=(x,f)=>(f(x)?[x]:[]).concat(x.children.flatMap(y=>walk(y,f)));const paras=x=>walk(x,y=>y.className.split(' ').includes('m13-paragraph')).map(y=>y.textContent);const btns=x=>walk(x,y=>y.tagName==='BUTTON');const bold=x=>walk(x,y=>y.tagName==='STRONG').map(y=>y.textContent);
const states={1:{ok1:true},12:{ok12:true},13:{}};const writes=[];const store={getProgress:n=>states[n]||{},complete:(n,k,v)=>{writes.push(n);(states[n]??={})[k]=v}};const window={MisteraSurprises:store};vm.runInNewContext(js,{window,document:{createElement:t=>new E(t)},Date},{timeout:1000});const api=window.MisteraDay13;const host=new E('div');host.isConnected=true;
ok(api.mount(11,host,src.days[10])===false,'Wrong day rejected');ok(api.mount(13,host,d),'Day13 mounts');eq(paras(host),text.intro,'Welcome exact');eq(bold(host),[text.intro[0],text.intro[3]],'Welcome bold');eq(btns(host).map(x=>x.textContent),[text.labels.search],'One search button');btns(host)[0].click();eq(paras(host),text.search,'Separated verses');eq(btns(host).map(x=>x.textContent),[text.labels.found],'Only found button');api.stop();api.mount(13,host,d);eq(paras(host),text.search,'Reopen search');ok(!states[13]['d13-final-unlocked'],'Final locked');btns(host)[0].click();eq(paras(host),text.final,'Final exact');eq(bold(host),[text.final[0],text.final[2]],'Final bold');ok(states[13]['d13-found']?.found===true&&states[13]['d13-final-unlocked']===true,'Found persisted');api.stop();api.mount(13,host,d);eq(paras(host),text.final,'Reopen final');ok(writes.every(x=>x===13)&&states[1].ok1&&states[12].ok12,'Other progress untouched');
if(process.argv.includes('--verify-test-build')){const data=JSON.parse(read('.deploy/test/content/sorpresas-2026.json'));eq(data.days[12],d,'Private TEST contains Day13');ok(fs.existsSync(path.join(ROOT,'.deploy/test/mistera-day13.js')),'Private TEST module exists')}
if(process.argv.includes('--verify-public-test-build')){const data=JSON.parse(read('.deploy/test/content/sorpresas-2026.json'));eq(data.days[12].day13,text,'Approved Day13 included in public TEST');ok(fs.existsSync(path.join(ROOT,'.deploy/test/mistera-day13.js')),'Approved Day13 module included in public TEST');ok(data.days.slice(13).every(x=>x.publicationStatus==='BORRADOR'&&!x.specialExperience&&!x.blocks.length),'Future days redacted in TEST')}
console.log('PASS V67 Day13: '+count+' checks; approved text, independent progress and preserved baseline.');

// V67 production-only audits. Read-only: no remote Cloudflare, GitHub or D1 writes.
if (process.argv.includes('--verify-prd-build')) {
 const prd=JSON.parse(read('.deploy/prd/content/sorpresas-2026.json'));
 const prdSeed=JSON.parse(read('.deploy/prd/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
 eq(prd.days,prdSeed.days,'PRD JS and JSON content identical');
 eq(prd.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),pub,'PRD only Days 01-13 are published');
 eq(prd.days[12].day13,text,'All final Day13 text exactly preserved in compiled PRD');
 ok(prd.days[12].specialExperience==='secret-day13-v66'&&prd.days[12].publicationStatus==='PUBLICADO','PRD executes approved V66 module');
 ok(!Object.hasOwn(prd.days[12],'description')&&!Object.hasOwn(prd.days[12],'editorNotes')&&prd.days[12].title==='','Internal editorial metadata removed');
 for(const x of prd.days.slice(13))ok(x.publicationStatus==='BORRADOR'&&x.specialExperience===null&&x.blocks.length===0&&x.title===''&&!x.day13,'Day '+x.day+' private and redacted');
 const html=read('.deploy/prd/index.html');
 ok(html.includes('mistera-public mistera-prd')&&!html.includes('mistera-test-drafts'),'PRD only, not TEST');
 ok(!html.includes('surprise-drafts.js')&&!html.includes('class="dock-advanced-options"'),'Editor and advanced tests absent from PRD');
 ok(read('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'Date simulation unavailable on PRD');
 for(const ext of ['js','css']){
  const fn='mistera-day13.'+ext;
  ok(html.includes(fn+'?v=66'),'Original Day13 V66 module referenced: '+ext);
  ok(fs.readFileSync(path.join(ROOT,'public',fn)).equals(fs.readFileSync(path.join(ROOT,'.deploy/prd',fn))),'Day13 module exact unmodified bytes: '+fn);
 }
 for(const name of ['editor','surprise-drafts.js','functions','db'])ok(!fs.existsSync(path.join(ROOT,'.deploy/prd',name)),'No private infrastructure: '+name);
 const cfg=JSON.parse(read('wrangler.prd.jsonc'));
 ok(cfg.name==='mistera-prd'&&cfg.assets.directory==='./.deploy/prd'&&cfg.assets.run_worker_first===true&&cfg.vars?.MISTERA_AUTH_REQUIRED==='1'&&cfg.preview_urls===false,'PRD Worker, PIN and private assets unchanged');
 ok(cfg.d1_databases.length===1&&cfg.d1_databases[0].binding==='MISTERA_DB'&&cfg.d1_databases[0].database_name==='mistera-prd'&&cfg.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','Production D1 stable');
 ok(['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'].every(x=>cfg.secrets.required.includes(x)),'All required PRD secrets declared');
 const original=structuredClone(src);original.days[12]=v66;
 const receipt={1:{'d01-scratch':true},6:{'d06-confirmed':true},11:{'d11-found':{found:true,at:11}},12:{'d12-found':{found:true,at:12},'d12-final-unlocked':true}};
 const stored=new Map([['mistera-surprises-v23-config',JSON.stringify(original)],['mistera-surprises-v23-progress',JSON.stringify(receipt)],['mistera-special-days-v33-migrated','{"version":33}']]);
 const browserWindow={MISTERA_SURPRISES_SEED:prd,dispatchEvent:()=>{}};
 const browser={window:browserWindow,location:{search:''},document:{documentElement:{classList:{contains:()=>false}}},localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},JSON,Date,console,URLSearchParams,structuredClone,CustomEvent:class{},Event:class{}};
 vm.runInNewContext(read('.deploy/prd/surprises-store.js'),browser,{timeout:2500});
 ok(browserWindow.MisteraSurprises.applyPublished(prd)===true,'Returning recipient accepts newly approved Day13 without reset');
 ok(browserWindow.MisteraSurprises.get(13).publicationStatus==='PUBLICADO','Returning recipient sees Day13 available by date');
 eq(browserWindow.MisteraSurprises.getAllProgress(),receipt,'Previously saved gift states unchanged');
 for(let i=1;i<=12;i++)eq(browserWindow.MisteraSurprises.get(i),prd.days[i-1],'Original Day '+i+' unchanged for returning recipient');
 console.log('PASS PRD V67: '+count+' checks, zero network or D1 writes.');
}

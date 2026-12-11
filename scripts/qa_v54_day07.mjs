#!/usr/bin/env node
/* V54: Día07 en TEST solamente. Pruebas aisladas; sin red, D1 ni escrituras externas. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = p => JSON.parse(read(p));
const hash = p => crypto.createHash('sha256').update(JSON.stringify(p)).digest('hex');
const calendar = json('public/content/sorpresas-2026.json');
const seed = JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const d = calendar.days[6];
let checks=0;
const check = (condition,label) => {assert(condition,label); checks++;};
const equal = (actual,expected,label) => {assert.deepEqual(actual,expected,label); checks++;};

check(calendar.days.length===25,'Calendario de 25 días intacto');
equal(seed.days,calendar.days,'Fuente JSON y JS idénticas');
equal(calendar.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),[1,2,3,4,5,6,7,8,9,10,11,12],'Día07 aprobado para PRD');
check(hash(calendar.days.filter(x=>x.day!==7 && x.day!==8 && x.day!==9))==='84785df8770ed2a1244917a11cb998bc28b13c25eb4e8e8e7daf1bf1397fd9d4','Los otros 24 días se conservan exactamente');
check(d.day===7 && d.date==='2026-12-07' && d.unlockAt==='2026-12-07T00:00:00-05:00','Fecha de Lima original conservada');
check(d.publicationStatus==='PUBLICADO' && d.planningStatus==='DEFINIDO','Día07 aprobado para PRD');
check(d.specialExperience==='secret-day07-v54' && d.audioBehavior==='inherit','Experiencia exclusiva, audio global heredado');
check(d.minigameType==='none' && d.mediaPending.length===0,'Sin pistas extra, música o contenido pendiente');
check(d.blocks.length===1 && d.blocks[0].id==='d07-discovery','Único bloque de integración D07');
check(!('item' in d) && !('image' in d) && !('video' in d),'Sin datos del regalo en configuración');
check(!/monet|perfume|colonia|vela|fragancia|olor|aroma/i.test([d.title,d.description,JSON.stringify(d.blocks)].join(' ')),'Sin spoilers en metadatos visibles');
equal(d.day07.intro,[
 'Mi pollita 💝🐣',
 'Hoy también preparé una sorpresita para ti, espero que te anime un poquito y te haga sentir más navideñita. 🤭💕',
 '¿Vamos por tu sorpresita? 💖'
],'Bienvenida aprobada exactamente');
equal(d.day07.search,[
 'Hay algo esperándote en tu rinconcito, donde te sientas a trabajar algunas veces. 💖🥹',
 '¡Ve a tu mesita, mi pollita! 🥰'
],'Búsqueda aprobada exactamente');
equal(d.day07.final,[
 'Lo escogí pensando en ti con muchísimo amor, sé que este aroma te va a encantar 💖🥹.',
 'Te amo mucho mi pollita hermosa. 💝🐣✨'
],'Mensaje final aprobado exactamente');
equal(d.day07.labels,{search:'Buscar mi sorpresita 🔍🐣',found:'Ya lo encontré ❤️'},'Botones exactos');
for(const n of calendar.days.slice(12)) check(n.publicationStatus==='BORRADOR','Días 08–25 aún privados: '+n.day);

const html=read('public/index.html');
check(html.includes('<link rel="stylesheet" href="mistera-day07.css?v=54" />'),'CSS registrado');
check(html.includes('<script src="mistera-day07.js?v=54" defer></script>'),'JS registrado');
check(html.indexOf('mistera-day06.js')<html.indexOf('mistera-day07.js') && html.indexOf('mistera-day07.js')<html.indexOf('surprises-experience.js'),'Orden de scripts no alterado');
check((html.match(/day07=54/g)||[]).length===4,'Caché de cuatro scripts independientes renovada');
const css=read('public/mistera-day07.css');
check(css.includes('#surprise-dialog:has(.m07-root)') && css.includes('#surprise-dialog .m07-paper'),'CSS aislado');
check(css.includes('prefers-reduced-motion:reduce') && css.includes('m07-appear'),'Fade y accesibilidad de movimiento');
check(css.includes('min-height:46px') && css.includes('max-width:100%'),'Botón táctil y responsive');
const js=read('public/mistera-day07.js');
check(js.includes("Store.complete(ctx.day, key, value)") && js.includes("'d07-search-started'") && js.includes("'d07-found'"),'Persistencia en progreso existente y exclusiva del día 07');
check(!/setTimeout|setInterval|\.audio|\.video|\bfetch\b|play\(/i.test(js),'Sin temporizadores, música, videos o red propia');
const engine=read('public/surprises-experience.js');
const app=read('public/app.js');
const store=read('public/surprises-store.js');
const builder=read('scripts/build_worker_release.mjs');
check(engine.includes('privateDay07Test') && engine.includes('window.MisteraDay07.mount(day,wrap,d') && engine.includes('window.MisteraDay07?.stop?.()'),'Motor integra sin alterar D01–06');
check(app.includes("privateDay07=privateDrafts && day===7") && app.includes('!privateDay07'),'Villa integra únicamente Día07 en TEST autorizado');
check(store.includes("mistera-day07-v54-migrated") && store.includes('content.days[6] = clone(seed.days[6])'),'Actualización de caché limita cambios al Día07');
check(builder.includes('!privateTest && !approved.has(7)') && builder.includes("'mistera-day07.js','mistera-day07.css'"),'PRD excluye módulo D07 privado');
check(read('scripts/ci_build_test.sh').includes('node scripts/qa_v54_day07.mjs'),'CI TEST exige prueba D07');

class Element {
 constructor(tag='div') {this.tagName=tag.toUpperCase();this.className='';this.children=[];this.handlers={};this._text='';this.isConnected=false;this.type='';}
 set textContent(value) {this._text=String(value);this.children=[];}
 get textContent() {return this._text+this.children.map(x=>x.textContent).join('');}
 append(...items) {for(const x of items){this.children.push(x);x.connect(this.isConnected);}}
 replaceChildren(...items) {for(const x of this.children)x.connect(false);this.children=[];this._text='';this.append(...items);}
 addEventListener(type,callback) {(this.handlers[type]??=[]).push(callback);}
 connect(v){this.isConnected=v;for(const x of this.children)x.connect(v);}
 click(){for(const handler of this.handlers.click||[]) handler({target:this});}
}
const walk = (node,pred) => (pred(node)?[node]:[]).concat(node.children.flatMap(n=>walk(n,pred)));
const byClass = (root,name) => walk(root,x=>x.className.split(/\s+/).includes(name));
const buttons = root => walk(root,x=>x.tagName==='BUTTON');
const paragraphs = root => byClass(root,'m07-paragraph').map(x=>x.textContent);
const strongs = root => walk(root,x=>x.tagName==='STRONG').map(x=>x.textContent);
const saved={1:{'d01-untouched':true},2:{'d02-untouched':true},4:{'d04-untouched':true},6:{'d06-untouched':true},7:{}};
const writes=[];
const S={getProgress:day=>saved[day]||{},complete:(day,key,value)=>{writes.push({day,key,value});(saved[day]??={})[key]=value;}};
const win={MisteraSurprises:S};
vm.runInNewContext(js,{window:win,document:{createElement:tag=>new Element(tag)},Date},{timeout:1500});
check(!!win.MisteraDay07?.mount && !!win.MisteraDay07?.stop,'Módulo montable y desmontable');
const host = new Element();host.connect(true);
check(win.MisteraDay07.mount(7,host,d)===true,'Día07 abre correctamente');
equal(paragraphs(host),d.day07.intro,'Intro: exactamente tres párrafos');
equal(strongs(host),[d.day07.intro[0]],'Solo saludo en negrita');
check(buttons(host).length===1 && buttons(host)[0].textContent===d.day07.labels.search,'Botón Buscar disponible inmediatamente');
check(!host.textContent.includes('aroma') && !host.textContent.includes(d.day07.final[0]),'El mensaje final no aparece en la bienvenida');
check(win.MisteraDay07.mount(6,new Element(),calendar.days[5])===false,'No invade Día06');
win.MisteraDay07.stop();
const hostAgain=new Element();hostAgain.connect(true);
win.MisteraDay07.mount(7,hostAgain,d);
buttons(hostAgain)[0].click();
check(saved[7]['d07-search-started']===true,'Inicio de búsqueda guardado');
equal(paragraphs(hostAgain),d.day07.search,'Búsqueda exacta');
check(buttons(hostAgain).length===1 && buttons(hostAgain)[0].textContent===d.day07.labels.found,'Botón Encontrado inmediato');
check(!hostAgain.textContent.includes('aroma'),'Aroma oculto mientras busca');
check(!hostAgain.textContent.includes(d.day07.final[1]),'Dedicatoria final aún oculta');
win.MisteraDay07.stop();
const searchReopened=new Element();searchReopened.connect(true);
win.MisteraDay07.mount(7,searchReopened,d);
equal(paragraphs(searchReopened),d.day07.search,'Reapertura conserva etapa de búsqueda');
check(buttons(searchReopened).length===1 && buttons(searchReopened)[0].textContent===d.day07.labels.found,'Reapertura mantiene botón encontrado');
buttons(searchReopened)[0].click();
check(saved[7]['d07-found']?.found===true && typeof saved[7]['d07-found'].at==='number','Hallazgo persistido con recibo');
equal(paragraphs(searchReopened),d.day07.final,'Nota final exacta y sin añadidos');
equal(strongs(searchReopened),[d.day07.final[1]],'Solo segunda línea final en negrita');
check(buttons(searchReopened).length===0,'Sin botones ni interacciones posteriores');
win.MisteraDay07.stop();
const finalReopened=new Element();finalReopened.connect(true);
win.MisteraDay07.mount(7,finalReopened,d);
equal(paragraphs(finalReopened),d.day07.final,'Nota final persistente tras cerrar y reabrir');
check(buttons(finalReopened).length===0,'No obliga a reiniciar búsqueda');
check(writes.length===2 && writes.every(x=>x.day===7),'Solo dos recibos de Día07, no se modifican otros días');
check([1,2,4,6].every(n=>saved[n][`d${String(n).padStart(2,'0')}-untouched`]),'Recibos de los otros días intactos');
win.MisteraDay07.stop();
const previewProgress={};const previewHost=new Element();previewHost.connect(true);
win.MisteraDay07.mount(7,previewHost,d,{preview:true,previewProgress});
buttons(previewHost)[0].click();
check(previewProgress['d07-search-started']===true,'TEST preview guarda estado local');
buttons(previewHost)[0].click();
check(previewProgress['d07-found']?.found===true,'TEST preview permite confirmar hallazgo');
check(writes.length===2,'TEST preview no escribe el progreso real');

if (process.argv.includes('--release')) {
 const prd = path.join(ROOT,'.deploy/prd');
 const released = json('.deploy/prd/content/sorpresas-2026.json');
 equal(released.days.filter(x=>x.publicationStatus==='PUBLICADO').map(x=>x.day),[1,2,3,4,5,6,7,8,9,10,11,12],'PRD exactly Days 01-10');
 const r7=released.days[6];
 check(r7.publicationStatus==='PUBLICADO' && r7.specialExperience==='secret-day07-v54','PRD includes approved Day07');
 equal(r7.day07,d.day07,'All Day07 texts and labels survive publication unchanged');
 check(r7.title==='' && !Object.hasOwn(r7,'editorNotes') && !Object.hasOwn(r7,'description'),'Editorial spoilers absent');
 for (const name of ['mistera-day07.js','mistera-day07.css']) {
   check(fs.existsSync(path.join(prd,name)),'PRD includes '+name);
   check(fs.readFileSync(path.join(prd,name)).equals(fs.readFileSync(path.join(ROOT,'public',name))),'PRD retains original '+name);
   check(read('.deploy/prd/index.html').includes(name+'?v=54'),'PRD HTML includes '+name);
 }
 for (const future of released.days.slice(12)) {
   check(future.publicationStatus==='BORRADOR' && !future.specialExperience && !future.blocks.length,'Days 11-25 private: '+future.day);
 }
 check(!fs.existsSync(path.join(prd,'assets/sorpresas/dia-07')),'No Day07 product photo or spoiler assets');
}
console.log(`PASS Día07 V54: ${checks} verificaciones, flujo exacto, PRD validada cuando se solicita --release, 0 escrituras externas.`);

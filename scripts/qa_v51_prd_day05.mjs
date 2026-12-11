#!/usr/bin/env node
/* V51: PRD Day05 publishing gate. Local files only; no external calls or D1 writes. */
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
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const approved=[1,2,3,4,5,6,7,8,9,10,11,12];
const source=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const release=json('.deploy/prd/content/sorpresas-2026.json');
const prodSeed=JSON.parse(read('.deploy/prd/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const html=read('.deploy/prd/index.html');
const history=json('scripts/published-history.json');
const cfg=json('wrangler.prd.jsonc');

const published=x=>x.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day);
assert.deepEqual(published(source),approved,'Only approved Days 01-10 may be published');
assert.deepEqual(published(seed),approved);
assert.deepEqual(published(release),approved);
assert.deepEqual(seed.days,source.days,'Source JSON and JS must match, including Day05');
assert.deepEqual(prodSeed,release,'PRD calendar and JS must match');
assert.equal(source.days.length,25);
assert.equal(release.days.length,25);
assert((history.days||[]).every(n=>approved.includes(n)),'A past publication is missing');
assert([1,2,3,4].every(n=>(history.days||[]).includes(n)),'Prior release history missing');

// Fixed fingerprint of every day other than Day05, as approved before V51.
assert.equal(hash(JSON.stringify(source.days.filter(d=>d.day!==5 && d.day!==6 && d.day!==7 && d.day!==8 && d.day!==9))),
 'ddc2b764db325243cfb56783ed2e8d2d78b93338191130ddd06d256ece2510c4',
 'An earlier day or future draft was modified');
const d=structuredClone(source.days[4]);
assert.equal(d.specialExperience,'anniversary-day05-v49');
assert.equal(d.publicationStatus,'PUBLICADO');
assert.equal(d.audioBehavior,'inherit');
assert.deepEqual(d.mediaPending,[]);
const original=structuredClone(d);
original.publicationStatus='BORRADOR';
original.editorNotes='D\u00eda 05: experiencia aprobada solo para TEST, no publicar en PRD.';
assert.equal(hash(JSON.stringify(original)),
 'a12f2a44dec6b5b43f6a3adc4e0b0740c67ae93197411905f76a66a048c85dde',
 'Day05 changed beyond authorized publication status and editorial note');
assert.deepEqual(release.days[4].anniversary,d.anniversary,'Exact Day05 content missing or altered');
assert.equal(release.days[4].specialExperience,d.specialExperience);
assert.equal(release.days[4].publicationStatus,'PUBLICADO');
for(const key of ['editorNotes','planningStatus','description','mediaPending'])
 assert(!Object.hasOwn(release.days[4],key),'Editorial field leaked to PRD: '+key);

const originals={
 'intro.mp4':'f5826dc5309fb0879f5edcf9043d31f8d7c62745cd17cfaabce5d24b450f67a2',
 'foto-boda.webp':'26c3792b63a513154b9f54d1cbe4048c7e3c66a1bd4f267d9a8008568a1415af',
 'gatito.webp':'c3a765f1bb0627a4d922b26af56ad31101ba77ef8d224a9866a90299dbed46e3',
 'trio-marino.webp':'32ecb1cb0a2e76f34c7d77668d7d350f7d3e82359caebad72014c52e3a4418b7',
 'causa-pulpo.webp':'3c87460d45b8ee3ff0a574eff7143375512fd3815b1ad6755bac340cc4c554f7',
 'inca-kola.webp':'19030c7590666c8c5f68497ef279a0c3c88d9cc0c8b34398f980a09d7207c9dd'
};
const refs=[d.anniversary.video,d.anniversary.photo,d.anniversary.cat,...Object.values(d.anniversary.foods)];
assert.equal(new Set(refs).size,6);
for(const [name,expected] of Object.entries(originals)){
 const rel='assets/sorpresas/dia-05/'+name;
 assert(refs.includes(rel),'Missing Day05 media ref: '+rel);
 for(const prefix of ['public','.deploy/prd']){
  const filename=file(prefix+'/'+rel);
  assert(fs.existsSync(filename),'Missing media in '+prefix+': '+rel);
  assert.equal(hash(fs.readFileSync(filename)),expected,'Original media modified: '+filename);
 }
}
for(const [filename,expected] of [
 ['mistera-day05.js','d9fd6f1e1afbd511cbdeef9751d255a2a0de4869649d4c87058ef86ae4a5bc41'],
 ['mistera-day05.css','89031632009245d3a40994cbe04078182efef4bca6118fda34632ec6bfc30b81']
]){
 const orig=file('public/'+filename),prod=file('.deploy/prd/'+filename);
 assert(fs.existsSync(prod),'Day05 file excluded from PRD: '+filename);
 assert.equal(hash(fs.readFileSync(orig)),expected,'Approved V50 module altered: '+filename);
 assert(fs.readFileSync(orig).equals(fs.readFileSync(prod)),'PRD changed V50 module: '+filename);
 assert.equal((html.match(new RegExp(filename.replaceAll('.','\\.')+'\\?v=50','g'))||[]).length,1,
   'Missing or repeated Day05 reference: '+filename);
}
for(let i=12;i<25;i++){
 const d=release.days[i];
 assert.equal(d.publicationStatus,'BORRADOR','A future Day escaped: '+d.day);
 assert.equal(d.specialExperience,null,'Future story escaped: '+d.day);
 assert.equal((d.blocks||[]).length,0,'Future Day blocks exposed: '+d.day);
 assert(!fs.existsSync(file('.deploy/prd/assets/sorpresas/dia-'+String(d.day).padStart(2,'0'))),
  'Future media escaped: '+d.day);
}
for(const item of ['editor','surprise-drafts.js','db','functions'])
 assert(!fs.existsSync(file('.deploy/prd/'+item)),'Private file included in PRD: '+item);
assert(html.includes('class="mistera-public mistera-prd"'));
assert(!html.includes('mistera-test-drafts'));
assert(!html.includes('surprise-drafts.js'));
assert(read('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'));
assert.equal(cfg.name,'mistera-prd');
assert.equal(cfg.assets.run_worker_first,true);
assert.equal(cfg.vars.MISTERA_AUTH_REQUIRED,'1');
assert.equal(cfg.d1_databases.length,1);
assert.equal(cfg.d1_databases[0].database_name,'mistera-prd');
assert.equal(cfg.d1_databases[0].database_id,'ec5b19c8-4b50-4c5a-b9ed-e878d9338473');
for(const name of ['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'])
 assert(cfg.secrets.required.includes(name),'Missing required secret declaration');

// Existing recipient: a stale local editable calendar cannot block publication.
// applyPublished updates runtime content, leaving the pre-existing progress untouched.
const stored=structuredClone(source);
stored.days[4].publicationStatus='BORRADOR';
const progress={'2':{'d02-hints':2},'4':{'d04-found':true}};
const memory=new Map([
 ['mistera-surprises-v23-config',JSON.stringify(stored)],
 ['mistera-surprises-v23-progress',JSON.stringify(progress)],
 ['mistera-special-days-v33-migrated','{"version":33}']
]);
const win={MISTERA_SURPRISES_SEED:release,dispatchEvent:()=>{}};
const context={window:win,document:{documentElement:{classList:{contains:()=>false}}},
 location:{search:''},URLSearchParams,Date,JSON,console,structuredClone,
 localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},
 Event:class{},CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts?.detail}}};
vm.runInNewContext(read('public/surprises-store.js'),context);
assert.equal(win.MisteraSurprises.get(5).publicationStatus,'BORRADOR','Stale config test was ineffective');
assert(win.MisteraSurprises.applyPublished(release),'PRD runtime content not refreshed');
assert.equal(win.MisteraSurprises.get(5).publicationStatus,'PUBLICADO','Day05 failed to unlock on existing device');
assert.deepEqual(win.MisteraSurprises.getProgress(2),progress['2']);
assert.deepEqual(win.MisteraSurprises.getProgress(4),progress['4']);

console.log('PASS PRD V51: Days 01-11; Day05 exact V50 assets and functionality; 12-25 hidden; D1/PIN stable; existing user progress intact.');

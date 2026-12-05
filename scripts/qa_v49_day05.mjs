#!/usr/bin/env node
/* V49: regression & integrity audit for the isolated Day05 TEST experience.
   Read-only, no remote connections, no writes to Cloudflare or D1. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const config=JSON.parse(read('public/content/sorpresas-2026.json'));
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
assert.equal(config.days.length,25);
assert.deepEqual(config.days,seed.days,'Calendar and JS seed diverged');
assert.equal(sha(JSON.stringify(config.days.filter(d=>d.day!==5))),'1df63a949d4ef984504bce371a7b8b83a5e6f4beaf0a437d0df60ea81c507d3f','A day other than 05 was changed');
assert.deepEqual(config.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),[1,2,3,4], 'Only days 01–04 may be public');
const d=config.days[4];
assert.equal(d.day,5);
assert.equal(d.publicationStatus,'BORRADOR');
assert.equal(d.specialExperience,'anniversary-day05-v49');
assert.equal(d.audioBehavior,'inherit');
assert.deepEqual(d.mediaPending,[]);
assert.deepEqual(d.anniversary.letter,[
  'Feliz mesesito, mi pollita preciosa💝🐣',
  'Hoy cumplimos un mes más juntos, ya son 19 meses de espositos. 🥹💍',
  'Y aunque el tiempo pasa, hay algo que nunca cambia: lo feliz que me hace tenerte a mi lado. 💖',
  'Gracias por cada abrazo, cada besito, cada sonrisa y cada momento bonito que compartimos. No sabes lo mucho que amo construir nuestro futuro juntos. 💖🐣🐥💝',
  'Te amo muchísimo mi pollita. ✨💞🐣'
]);
assert.deepEqual(d.anniversary.surpriseMessage,[
  'Hay una sorpresita más para ti... 💕',
  'Pero esta vez no tendrás que resolver acertijos ni buscar pistas.',
  'Solo quiero que disfrutes de este pequeño momento que preparé pensando en ti. 🥰',
  'Más tardecito tendrás tu sorpresa. ❤️'
]);
assert.deepEqual(d.anniversary.labels,{continue:'Continuar',reveal:'Descubrir sorpresa'});
const files={
 'intro.mp4':'f5826dc5309fb0879f5edcf9043d31f8d7c62745cd17cfaabce5d24b450f67a2',
 'foto-boda.webp':'26c3792b63a513154b9f54d1cbe4048c7e3c66a1bd4f267d9a8008568a1415af',
 'gatito.webp':'c3a765f1bb0627a4d922b26af56ad31101ba77ef8d224a9866a90299dbed46e3',
 'trio-marino.webp':'32ecb1cb0a2e76f34c7d77668d7d350f7d3e82359caebad72014c52e3a4418b7',
 'causa-pulpo.webp':'3c87460d45b8ee3ff0a574eff7143375512fd3815b1ad6755bac340cc4c554f7',
 'inca-kola.webp':'19030c7590666c8c5f68497ef279a0c3c88d9cc0c8b34398f980a09d7207c9dd'
};
const mediaPaths=[d.anniversary.video,d.anniversary.photo,d.anniversary.cat,...Object.values(d.anniversary.foods)];
assert.equal(new Set(mediaPaths).size,6);
for(const [name,hash] of Object.entries(files)){
  const rel='assets/sorpresas/dia-05/'+name;
  assert(mediaPaths.includes(rel),'Missing original media path '+rel);
  const bytes=fs.readFileSync(path.join(ROOT,'public',rel));
  assert.equal(sha(bytes),hash,'Original media was modified: '+name);
  if(name.endsWith('.webp')) assert.equal(bytes.toString('ascii',8,12),'WEBP');
  else assert.equal(bytes.toString('ascii',4,8),'ftyp');
}
const dayModule=read('public/mistera-day05.js');
assert(dayModule.includes("Store.complete(ctx.day, key, true)"));
assert(dayModule.includes('video.play()')&&dayModule.includes('video.pause()'));
assert(dayModule.includes("behavior: reducedMotion() ? 'auto' : 'smooth'"));
assert(dayModule.includes('function showSurprise(ctx, wrap)'));
assert(dayModule.includes("save(ctx, 'd05-revealed')"));
assert(dayModule.includes('event.stopPropagation()'));
assert(dayModule.indexOf('function showSurprise') < dayModule.indexOf('m05-food-composition'));
const css=read('public/mistera-day05.css');
assert(css.includes('rotateY(180deg)')&&css.includes('.72s cubic-bezier(.2,.8,.17,1)'));
assert(css.includes('prefers-reduced-motion:reduce')&&css.includes('m05-cat-float'));
const originals={
 'mistera-special-days.js':'7870b25b55f4ea2094287bd06d33f191f420a304b794cf783cb6bfc2b039fc42',
 'mistera-special-days.css':'202140cff23a818e58f5403a1c2a702413aa07c66d7feeb716af4b1a3b316eb7',
 'mistera-day03.js':'5549ae638bb2becddfeea244020a95da97c5ff64d42b67120c94ba3d6664f999',
 'mistera-day03.css':'9b8e55ef45d9e393577f50b94ae8aa647fc0b2a655678904cec5c5513c62d0eb',
 'mistera-day04.js':'39abe73404b761af0734434bedc7e8c9fd6bc40950fd51f2b4773d3619cb7cab',
 'mistera-day04.css':'129a441d07aa032abdc326f08b0932ab183615c18088939ec83146cd15781086'
};
for(const [file,hash] of Object.entries(originals)) assert.equal(sha(fs.readFileSync(path.join(ROOT,'public',file))),hash,`Approved ${file} was modified`);
const html=read('public/index.html');
for(const tag of ['mistera-day05.js?v=50','mistera-day05.css?v=50','day04=47&amp;day05=49']) assert(html.includes(tag),'HTML missing '+tag);
const tagOrder=['data/sorpresas-2026.js','surprises-store.js','mistera-day05.js','surprises-experience.js','app.js'];
let previous=-1;
for(const tag of tagOrder){const pos=html.indexOf('src="'+tag); assert(pos>previous,'Invalid script order: '+tag);previous=pos;}
const experience=read('public/surprises-experience.js'),app=read('public/app.js'),store=read('public/surprises-store.js'),builder=read('scripts/build_worker_release.mjs');
assert(experience.includes('privateDay05Test')&&experience.includes('window.MisteraDay05.mount(day,wrap,d')&&experience.includes('window.MisteraDay05?.stop?.()'));
assert(app.includes('privateDay05=privateDrafts')&&app.includes('!privateDay05'));
assert(store.includes("mistera-day05-v49-migrated")&&store.includes('content.days[4] = clone(seed.days[4])'));
assert(builder.includes('!privateTest && !approved.has(5)'));
assert(builder.includes("'mistera-day05.js','mistera-day05.css'"));
if(fs.existsSync(path.join(ROOT,'.deploy/prd'))){
 const dir=path.join(ROOT,'.deploy/prd');
 assert(!fs.existsSync(path.join(dir,'mistera-day05.js')));
 assert(!fs.existsSync(path.join(dir,'mistera-day05.css')));
 assert(!fs.existsSync(path.join(dir,'assets/sorpresas/dia-05')));
 const release=JSON.parse(fs.readFileSync(path.join(dir,'content/sorpresas-2026.json'),'utf8'));
 assert.equal(release.days[4].publicationStatus,'BORRADOR');
 assert.equal(release.days[4].specialExperience,null);
}
console.log('PASS V49: Día05 exacto, medios originales, giro 3D, video, revelación sin spoilers, progreso exclusivo, días 01–04 intactos y PRD aislada.');

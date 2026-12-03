#!/usr/bin/env node
/* PRD release gate: publish only D03 in addition to D01-02; no network or database writes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=rel=>path.join(root,rel);
const json=rel=>JSON.parse(fs.readFileSync(file(rel),'utf8'));
const text=rel=>fs.readFileSync(file(rel),'utf8');
const expected=[1,2,3];
const src=json('public/content/sorpresas-2026.json');
const approved=src.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day);
assert.deepEqual(approved,expected,'Only D01-D03 may be published');
assert.equal(src.days.length,25);
assert.equal(src.days[0].specialExperience,'cinema-v33');
assert.equal(src.days[1].specialExperience,'secret-v33');
assert.equal(src.days[2].specialExperience,'combo-bembos-v43');
assert.equal(src.days[2].combo.voucherMessage,'Hoy toca cita de hamburguesitas con sus papitas y su Inca Kolita, ponte muy linda para nuestra salida de hoy 💖🐣🐥💝\nTe amo mucho ✨🥰');
const html=text('.deploy/prd/index.html');
const release=json('.deploy/prd/content/sorpresas-2026.json');
const app=text('.deploy/prd/app.js');
const seed=text('.deploy/prd/data/sorpresas-2026.js');
assert.deepEqual(release.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day),expected);
assert(release.days.length===25);
for(let i=3;i<25;i++){
 const d=release.days[i];
 assert.equal(d.publicationStatus,'BORRADOR','Unpublished day must stay private');
 assert(!d.specialExperience && (!d.blocks||d.blocks.length===0),'Draft details leaked: '+d.day);
 assert(!fs.existsSync(file(`.deploy/prd/assets/sorpresas/dia-${String(d.day).padStart(2,'0')}`)),'Unpublished media leaked: '+d.day);
}
assert.deepEqual(release.days.slice(0,3).map(d=>d.specialExperience),['cinema-v33','secret-v33','combo-bembos-v43']);
assert.equal(release.days[2].combo.voucherMessage,src.days[2].combo.voucherMessage);
assert(/mistera-day03\.js\?v=45/.test(html),'V45 day 03 JS must be linked in PRD');
assert(/mistera-day03\.css\?v=45/.test(html),'V45 day 03 CSS must be linked in PRD');
for(const f of ['mistera-day03.js','mistera-day03.css'])assert(fs.existsSync(file('.deploy/prd/'+f)),'Missing game asset '+f);
for(const f of ['clasica.webp','royal.webp','parrillera.webp','papitas.webp','inca-kola.webp']){
 const buf=fs.readFileSync(file('.deploy/prd/assets/sorpresas/dia-03/'+f));
 assert(buf.length>12000,'Unexpectedly small photo '+f);
 assert.equal(buf.subarray(0,4).toString(),'RIFF');assert.equal(buf.subarray(8,12).toString(),'WEBP');
 assert(buf.equals(fs.readFileSync(file('public/assets/sorpresas/dia-03/'+f))),'Photo bytes changed: '+f);
}
assert(!fs.existsSync(file('.deploy/prd/editor')) && !fs.existsSync(file('.deploy/prd/surprise-drafts.js')),'Private editor leaked');
assert(!fs.existsSync(file('.deploy/prd/functions')) && !fs.existsSync(file('.deploy/prd/db')),'Backend files leaked');
assert(html.includes('class="mistera-public mistera-prd"'));
assert(app.includes('const MISTERA_TEST_MODE = false;'));
assert(!/mistera-test-drafts/.test(html));
assert(seed.includes('combo-bembos-v43'),'Day03 missing in embedded seed');
const wrangler=json('wrangler.prd.jsonc');
assert.equal(wrangler.name,'mistera-prd');
assert.equal(wrangler.vars.MISTERA_AUTH_REQUIRED,'1');
assert.equal(wrangler.assets.run_worker_first,true);
assert.equal(wrangler.d1_databases[0].database_name,'mistera-prd');
assert.equal(wrangler.d1_databases[0].database_id,'ec5b19c8-4b50-4c5a-b9ed-e878d9338473');
console.log('PASS PRD V46: 01-03 published; 04-25 private; 5 original photos; no editor; PIN/D1 unchanged.');

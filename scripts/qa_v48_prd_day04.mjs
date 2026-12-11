#!/usr/bin/env node
/* V48 release gate: Day 04 expressly approved; non-destructive, read-only. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=rel=>path.join(ROOT,rel);
const read=rel=>fs.readFileSync(file(rel),'utf8');
const json=rel=>JSON.parse(read(rel));
const expected=[1,2,3,4,5,6,7,8,9,10,11,12];
const source=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split('= ',2)[1].replace(/;\s*$/,''));
const release=json('.deploy/prd/content/sorpresas-2026.json');
const html=read('.deploy/prd/index.html');
const app=read('.deploy/prd/app.js');
const progressKey=json('wrangler.prd.jsonc');
const historical=json('scripts/published-history.json');
const approved=x=>x.days.filter(d=>d.publicationStatus==='PUBLICADO').map(d=>d.day);
assert.equal(source.days.length,25);
assert.deepEqual(approved(source),expected,'No extra or missing published days');
assert.deepEqual(seed.days,source.days,'HTML calendar and JS seed must have matching days');
assert.deepEqual(approved(release),expected,'Unexpected publication in PRD release');
assert.equal(release.days.length,25);
assert((historical.days||[]).every(d=>expected.includes(d)),'A previously delivered day was unpublished');
assert.equal(source.days[0].specialExperience,'cinema-v33');
assert.equal(source.days[1].specialExperience,'secret-v33');
assert.equal(source.days[2].specialExperience,'combo-bembos-v43');
const srcDay4=source.days[3];
const prdDay4=release.days[3];
assert.equal(srcDay4.specialExperience,'secret-day04-v47');
assert.equal(srcDay4.publicationStatus,'PUBLICADO');
assert.equal(srcDay4.audioBehavior,'inherit');
assert.equal(srcDay4.day04.hints.length,3);
assert.deepEqual(prdDay4.day04,srcDay4.day04,'The approved Day04 story changed in the PRD bundle');
assert.equal(prdDay4.specialExperience,'secret-day04-v47');
assert.equal(prdDay4.publicationStatus,'PUBLICADO');
assert.deepEqual(prdDay4.blocks.map(b=>b.id),['d04-intro','d04-search','d04-final']);
const originalNote='TEST exclusivamente. No publicar en PRD sin aprobacion expresa. Cancion anterior reservada para otra sorpresa sin asignar.';
const originalDay4=structuredClone(srcDay4);
originalDay4.publicationStatus='BORRADOR';originalDay4.editorNotes=originalNote;
// Hash of all properties and nested data, excluding only the two authorized metadata changes.
const canonical=x=>JSON.stringify(x,(key,value)=>value && typeof value==='object'&&!Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b))) : value);
const checkedHash=crypto.createHash('sha256').update(canonical(originalDay4)).digest('hex');
assert.equal(checkedHash,'f95f0df8e252da6bce4b6508d516bc0309f077fcb136001f0a653a8200b9c284','Day04 changed beyond publication status and editorial note');
for(const block of prdDay4.blocks)assert(!Object.hasOwn(block,'editorNotes'),'Private editorial notes leaked');
assert(!/si nos dejan|songTitle|artist|mediaLabel|disclaimer/i.test(JSON.stringify(prdDay4)),'Unused music or spoiler metadata leaked');
for(let i=12;i<25;i++) {
  const d=release.days[i];
  assert.equal(d.publicationStatus,'BORRADOR','Unpublished day escaped: '+d.day);
  assert(!d.specialExperience&&(!d.blocks||d.blocks.length===0),'Unpublished content escaped: '+d.day);
  assert(!fs.existsSync(file(`.deploy/prd/assets/sorpresas/dia-${String(d.day).padStart(2,'0')}`)),'Unpublished media: '+d.day);
}
for(const [day,js,css] of [[3,'mistera-day03.js','mistera-day03.css'],[4,'mistera-day04.js','mistera-day04.css']]){
  assert(html.includes(js+'?v='),`Published day ${day} missing JS reference`);
  assert(html.includes(css+'?v='),`Published day ${day} missing CSS reference`);
  for(const asset of [js,css]){
    assert(fs.existsSync(file('.deploy/prd/'+asset)),`Missing published asset: ${asset}`);
    assert(fs.readFileSync(file('public/'+asset)).equals(fs.readFileSync(file('.deploy/prd/'+asset))),`Published asset modified: ${asset}`);
  }
}
for(const f of ['clasica.webp','royal.webp','parrillera.webp','papitas.webp','inca-kola.webp']){
 const rel='assets/sorpresas/dia-03/'+f;
 assert(fs.readFileSync(file('public/'+rel)).equals(fs.readFileSync(file('.deploy/prd/'+rel))),'Day03 image modified: '+f);
}
for(const pathName of ['editor','surprise-drafts.js','db','functions'])
  assert(!fs.existsSync(file('.deploy/prd/'+pathName)),'Private or backend asset in PRD: '+pathName);
assert(html.includes('class="mistera-public mistera-prd"'));
assert(!html.includes('mistera-test-drafts'));
assert(!html.includes('surprise-drafts.js'));
assert(app.includes('const MISTERA_TEST_MODE = false;'));
assert.equal(progressKey.name,'mistera-prd');
assert.equal(progressKey.assets.run_worker_first,true);
assert.equal(progressKey.vars.MISTERA_AUTH_REQUIRED,'1');
assert.equal(progressKey.d1_databases[0].database_name,'mistera-prd');
assert.equal(progressKey.d1_databases[0].database_id,'ec5b19c8-4b50-4c5a-b9ed-e878d9338473');
for(const key of ['MISTERA_ACCESS_CODE','MISTERA_SESSION_KEY','MISTERA_PROGRESS_KEY'])
  assert(progressKey.secrets.required.includes(key),'Secret declaration removed: '+key);
console.log('PASS PRD V48: only Days 01-11 published; Day04 unchanged; Days 12-25 private; PIN/D1 unchanged; no spoilers/editor.');

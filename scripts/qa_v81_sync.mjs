#!/usr/bin/env node
/* MISTERA V81: fail-closed SHA-256 of approved Day18 PRD promotion.
   Read-only: never touches Cloudflare, GitHub, remote progress, or D1. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const EXPECTED={
  "public/content/sorpresas-2026.json": "24afa11061ec74f4b3359237a656a50c634394e5b1cb440a9f61e2a5cef2d446",
  "public/data/sorpresas-2026.js": "ee2d129faf0895a99c23591b055d10ef51f822ac9f705cb72a61078a34e46f6e",
  "public/index.html": "4c90d0ec4663b790fd7dbde6f62ae9af271a7e9c643960a85f0d6f9a643981ca",
  "public/app.js": "c1103a10a50bc4d706c5848ff87ec31678fc44cceaa1a8c93576064a27f241d0",
  "public/surprises-experience.js": "8e7a548fd21925cd0d65969d03caf108421960a60ed14991048e962db82521f1",
  "public/surprises-store.js": "b0df1f778e7be23bf75ef54748302954aad443be54a770eda840e26cb6cd47af",
  "public/mistera-day18.js": "8e14d7f8025ca1adf2e3557723d1c209eb1fd656e2edfc1b0e92840b3c73f536",
  "scripts/build_worker_release.mjs": "677ac8f1cc18e06b74f0eb948827ddc37edb594b147f43bb862f380ca3effa1f",
  "scripts/ci_build_prd.sh": "7bc94020e5cd7eddd866f72c3e10c0a10d269e9cf3a345be0f54e99711137787",
  "scripts/ci_build_test.sh": "7d70cf22763aeae9a114ace336a69eec692390407667f57422fca97d45f9f163",
  "scripts/qa_v77_prd_day16.mjs": "5f8a320a0a1c6a438064229111b4dce42443cda03be71e4892855e7b34777a7e",
  "scripts/qa_v77_day16_live_path.mjs": "b6897593576f4102ceae4f65730879145a5f6db7740f5e5e1f945b9973ff7f44",
  "scripts/qa_v79_prd_day17.mjs": "80b9f69a1214f70ecf088111f4ceeb5e775ae4879f367ee0566f961ab322814d",
  "scripts/qa_v81_prd_day18.mjs": "8523b170f0879839ba6e10e105d31848a38d3c259058b0dc81e099f29c5390f9",
  "scripts/record_publication.mjs": "a68659edcb3a77c7052a85a86646d325c6ace443c4a0b3e6b6ea2c396fbc9e4d",
  "wrangler.prd.jsonc": "35b9bfc10b7728cc9737ad3d82b3e40416b41f2c2c3e3fcab34c4f5cc08a5d62",
  "wrangler.test.jsonc": "d2bed0bdc1dc11a117cb55383656c9199ad06431d3c741a5809a58f41bb5795c"
};
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,p))).digest('hex');
let missing=0;
for(const [name,hash] of Object.entries(EXPECTED)){
 if(!fs.existsSync(path.join(ROOT,name)) || digest(name)!==hash){
  console.error('STOP V81: OneDrive file absent or unexpected change: '+name);missing++;
 }
}
if(missing)process.exit(1);
const source=JSON.parse(fs.readFileSync(path.join(ROOT,'public/content/sorpresas-2026.json')));
const hist=JSON.parse(fs.readFileSync(path.join(ROOT,'scripts/published-history.json'))).days;
const sequence=n=>Array.from({length:n},(_,i)=>i+1);
if(source.days.length!==25 || source.days.some((d,i)=>d.day!==i+1 || d.publicationStatus!==(i<18?'PUBLICADO':'BORRADOR')) ||
   source.days[17].specialExperience!=='secret-day18-v80' ||
   source.days[17].unlockAt!=='2026-12-18T00:00:00-05:00' ||
   ![17,18].some(n=>JSON.stringify(hist)===JSON.stringify(sequence(n)))){
 console.error('STOP V81: publication states, unlock or history invalid.'); process.exit(1);
}
console.log('PASS V81 OneDrive: '+Object.keys(EXPECTED).length+' frozen SHA-256, Day18 approved, 19-25 draft, 01-17 preserved, history safe.');

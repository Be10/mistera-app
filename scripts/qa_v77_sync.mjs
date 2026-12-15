#!/usr/bin/env node
/* MISTERA V77: strict SharePoint/OneDrive release synchronization preflight. Read-only. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hashes={
  "public/content/sorpresas-2026.json": "22906623baa6a0506c88e88312c5051a29dec46df86cf86ddc0d2266d4206a7a",
  "public/data/sorpresas-2026.js": "b364a02a2dccad2bf41305c95a2bacc8d755cb0578e72cf63d8e16d1d4f6f6d3",
  "public/app.js": "7dda02d6d5c587bf4bb221177af173e0de1f258a3367ee0c353840465f6c154b",
  "public/surprises-experience.js": "837eefd85a39837a9d8f3515153a5816f2afb2b16dfa389f4a429e09d30a4a71",
  "public/surprises-store.js": "084eb33681ea0ac9970d3ca306b13753076d2ec6d382b8908f380aebb820fea4",
  "public/index.html": "729db5c0f173f7c98c65cc30c7e794a94fe7c7236b30e926582d49fa904d34fa",
  "public/mistera-day16.js": "7c3a5d691b4b66bf16342a2b797954fe3584fa7c595ab7bd6564e61e752b2877",
  "public/mistera-day16.css": "df8d49c323b420cf150885f705d937f26eaa4fc27b8bfbde964dfe31e58fef2c",
  "scripts/ci_build_test.sh": "ed7fbe14577ea522d46391cd82d624f1cac2d8104d80e2ccf931d44e031cefdd",
  "scripts/ci_build_prd.sh": "6d8a63365e81f7a30639dee88b19f768dd6dd44b9e16192bedea5ce83966a527",
  "scripts/qa_v77_prd_day16.mjs": "8b4938f1aa5dfcbc0c971103006e088fe8a7936e05d4952221e365ad52766762",
  "scripts/qa_v77_day16_live_path.mjs": "2affe4327e6f62516b9a622f77df1486dbe347c43d8603ffb9863c3521eb322b"
};
let failures=0;
for(const [name,expected] of Object.entries(hashes)){
  const file=path.join(root,name);
  if(!fs.existsSync(file)||crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==expected){
    failures++;console.error('STOP V77: archivo local distinto o sin sincronizar: '+name);
  }
}
if(failures){console.error('No publicar PRD: '+failures+' archivos no corresponden a V77 aprobada.');process.exit(1);}
console.log('PASS V77 OneDrive: '+Object.keys(hashes).length+' archivos verificados byte por byte para PRD.');

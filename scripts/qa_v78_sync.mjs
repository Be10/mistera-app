#!/usr/bin/env node
/* MISTERA V78: strict OneDrive/SharePoint synchronisation check. Read only. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const hashes={
  "public/content/sorpresas-2026.json": "2efa43b1d5bf8e4abd0ec0dcb34c5ae3484dedc6f332f55718e3800d957f65cd",
  "public/data/sorpresas-2026.js": "62440b3b10e436217503198fe32edddeb7dcd3640ff88b807cf8bad0c184210a",
  "public/mistera-day17.js": "93f27358e2d6813369339d48e7ad99e16f6c3da41e2100b575dd67e9d7d4c7d5",
  "public/index.html": "6d64d4566758bd85c918a27a2e48c1400110e417728d4a2df8bedb4175bfe074",
  "public/app.js": "56be0ca4f8f08c586c7b15d65246135c1ae418fa811549f99f7c4feb143867a7",
  "public/surprises-experience.js": "c21e21dd8c7839c37963b03eea8f11d367b88425dbc50d3b8755c73f02bdb222",
  "public/surprises-store.js": "9feb2bb1e3483813c0406d664bc956977585c45fd927c2fe80c1b82cb2a780b0",
  "scripts/build_worker_release.mjs": "022e2c86bca0f8d5105a9a1779e37ba7f830d339ba67a085b26a426cda4c199f",
  "scripts/ci_build_test.sh": "aa8e2433c201128a124e35956d4974d5315efb60ec90800dd0934dda9f72c9fa",
  "scripts/ci_build_prd.sh": "c3985b81a567cc575cee12399e917cb42b107149496ecb45f88f16c581b70f4c",
  "scripts/qa_v77_prd_day16.mjs": "5445a7b941300e9fd0ee69a2faa508c034d575550d0baedac8bab6c8a9882afd",
  "scripts/qa_v78_day17.mjs": "f3c23a9be873378f3ebc01b2514e663101b3e7f3a0233dce1ae08b690570e61d"
};
let failures=0;
for(const [file,digest] of Object.entries(hashes)){
  const full=path.join(root,file);
  if(!fs.existsSync(full)||crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex')!==digest){
    console.error('STOP V78: archivo de OneDrive diferente al aprobado: '+file);failures++;
  }
}
if(failures){console.error('No desplegar: '+failures+' archivos no coinciden con V78.');process.exit(1);}
console.log('PASS V78 OneDrive: '+Object.keys(hashes).length+' archivos verificados por SHA-256 para TEST.');

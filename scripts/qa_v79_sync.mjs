#!/usr/bin/env node
/* MISTERA V79: strict SharePoint/OneDrive byte integrity before any PRD deploy. Read-only. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const expected={
  "public/content/sorpresas-2026.json": "3c5abcd041b08fc17a0da854f1c16521193a852f149f2b1451c98d33cb3dad00",
  "public/data/sorpresas-2026.js": "821841bc8ce33a69a00f2dcc664051b25d2bba20d094e664d2e3f16d06f12361",
  "public/index.html": "b69d89d7706a800da7d835243b3af07c96bcaa111681417fa62d5b2d93b39aba",
  "public/app.js": "c6a5880ab353d3c6a46ae53ecd8dc4582b55b37cb8280c312d3361893ff326d2",
  "public/surprises-experience.js": "ff2dc2c03b0c7cdc21a5716fbcc52bb0876bc043848cf535d6750e535d46dac4",
  "public/surprises-store.js": "accfc21b7439dd04f3793d0546f9f2896431766722c34e5f238299fd75e304f0",
  "public/mistera-day17.js": "93f27358e2d6813369339d48e7ad99e16f6c3da41e2100b575dd67e9d7d4c7d5",
  "scripts/build_worker_release.mjs": "76041ac57061b798d5d094350609d664e2e9118d72de6bedad2aa289c209b150",
  "scripts/ci_build_prd.sh": "fc3e1267d18c06583b3d10c086896bd81b997b70b0357680f7afc136a4d3037c",
  "scripts/ci_build_test.sh": "15ad265747c9e83c693583d0712d3c57d1eb40a9a2d9607001a7ae1e9255152f",
  "scripts/qa_v66_day13_baseline.json": "3e22756f524bbf57fb053e898b0892bd000b932c7f37bf00a4da0cfde527ddb1",
  "scripts/qa_v77_prd_day16.mjs": "99ed91716907251cade0f5458187301806aba70e3fbeb3edaa85ffaeae7ee47d",
  "scripts/qa_v77_day16_live_path.mjs": "414a302347ff3b569ad9acc69945de9b1b97c88996cda72e7ffbbc26faecad7e",
  "scripts/qa_v79_prd_day17.mjs": "8777af51f40fd4542535e2bcbec99bfaa473a67b7174758fe4078a72da0b077c",
  "CAMBIOS_MISTERA_V79.md": "d5b7fe689f674e8040cc9a2ca14c0fe9ba61109f4a0e2c00b14b253db8946b93"
};
let errors=0;
for(const [file,sha] of Object.entries(expected)){
 const full=path.join(ROOT,file);
 const actual=fs.existsSync(full)?crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex'):'MISSING';
 if(actual!==sha){console.error('STOP V79: OneDrive no coincide: '+file);errors++;}
}
if(errors){console.error('No desplegar: '+errors+' archivos distintos.');process.exit(1);}
const source=JSON.parse(fs.readFileSync(path.join(ROOT,'public/content/sorpresas-2026.json'),'utf8'));
if(source.days.length!==25||source.days.some((d,i)=>d.day!==i+1||d.publicationStatus!==(i<17?'PUBLICADO':'BORRADOR'))||source.days[16].unlockAt!=='2026-12-17T00:00:00-05:00'){
 console.error('STOP V79: calendario no seguro para PRD');process.exit(1);
}
const history=JSON.parse(fs.readFileSync(path.join(ROOT,'scripts/published-history.json'),'utf8')).days;
if(![16,17].some(n=>JSON.stringify(history)===JSON.stringify(Array.from({length:n},(_,i)=>i+1)))){
 console.error('STOP V79: historial PRD inesperado');process.exit(1);
}
console.log('PASS V79 OneDrive: '+Object.keys(expected).length+' archivos SHA-256, Dia17 aprobado, 18-25 borradores, historial seguro.');

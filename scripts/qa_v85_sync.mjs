#!/usr/bin/env node
/* V85 immutable source + release gate, read-only and offline. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(ROOT,f));
const str=f=>read(f).toString('utf8');
const obj=f=>JSON.parse(str(f));
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const frozen={"1": "d723c39c3533ea380c1386cae9bcdb074e6e34d153746581242a620cfc996ee7", "2": "f3e020b53ee74d491f0d15a59ab9fde0b10d04de5d49ac6471eefd9574efb2cd", "3": "7f4b3a256af7670c83f34c564d4a2abe6b7a92ae5eda34708c174de0d190dd17", "4": "170705705a893aff27af09f55c5c7a3fc0052212f17cd3604241ffb1b0cc9cc6", "5": "e1538840806977e9fb89e0ffdf57ab91a070934362eb5beaf92be4c82cdd1545", "6": "6d3f888db43d712f3b47596d927d5d896a7b2ef53a618996e49a758d52e35662", "7": "e3f5dffc95750bf1111c3768d99bfc8c69c4b3214c2f1419636c17e6fdf861cb", "8": "128567d40ba2e7634f43fcbdb4ceeb76c9204bdc3df0890601a264f3f121d992", "9": "3c7e2b313538ec1dfe71fd30d17153dbc755148df996ce18769827b2bf590069", "10": "7b274448937632600beb3cb62a71113568d061e45d515775a3e19cf1a763f9b5", "11": "a3c4014f78098002dc8d05e62cf710684c6c2a045a04698dc92afe781a9d3af0", "12": "6f123041a819f101054fffb9e6871033989e2c7eb18047d89411d2d9b60e6bd8", "13": "ca3e30c4bec81b72116f31c73d339a35350f083fd5903684aa9e77b1c34fe811", "14": "0594a76d362fc99ad2cd23fc7382d5771959c73b3c0708525ee35db07258b10e", "15": "035cbb490b231f1776e1caffcebeb771ef744eb894a9700092e0645dc6003921", "16": "c86a356b33cbc64f6f8d429c0169cda5c2fd83d601fce7bcab6bc117d8381124", "17": "7b7833330a7ddeb3590c800a5cdeb1ce23a24de4495fc0a046a4e7c646ff2200", "18": "2d5d8ef1bf328ff5a40ae25e42967ad0d28f7528f36185817c40df414d2b42f3", "19": "242b584089cceace1f30a699bbec0cc3069bf32b28d8109f77c6a4fd5de63742", "20": "45dff51fdab5d0432a6c3aca0fb709962d18a4847ad6d6b2608aba4b76d7bb62", "21": "c8e6469903efd4e86ca434570493df7679368aac86a0557705a1726bd842b0e8", "22": "bdbad22517efb8ee1c018f61683e3762a9ad5d18053b18c81bbf4df499b65ac1", "23": "bc6e1caabcb4e21699d296f83936a8906d97902b3111e77797a2fb851c1f5b60", "25": "c5cdec3fca442e28bfa6d4c9faf2612ab853ee98848c41b23378fcf3b3091978"};
const frozen24='1ea7c2c57476b25beebee9d0054a776d3ab02ae35fa9d550a2d1bc4c1b596065';
let count=0;
function check(c,msg){assert.ok(c,'V85 STOP: '+msg);count++;}
const expectedHashes={
  "public/content/sorpresas-2026.json": "eb65a49b794f5b7420f90609a50e425ec727579f876be8194c7ce16e7dd4bd31",
  "public/data/sorpresas-2026.js": "8c3819d8a659f4283f4c7d4a6f4ea9a30d31ee03f96ff1d4ceb3225e79d4a528",
  "public/index.html": "914d1bd8c7c80b30fc17c270acb1238605e97a1fbdd33b29d3535c8718a795eb",
  "public/app.js": "f0ddf6b634b88128b7e91bc118ddcb98f4ccc6bd879d2a4b438c44fec926ed62",
  "public/surprises-experience.js": "d944f6766dc90e2c37cd61d825d79de8d15bbe0b7f08401f8af54a5eb2a0311a",
  "public/surprises-store.js": "39c5f59ca131c541c19c98e6c9a13037c7e36db7abdf9076849856948be15628",
  "public/mistera-day24.js": "3827f4759796bf66c68bc843bfba3b0d1423fe5e01ad4c40a8405f3d23d3ef24",
  "public/mistera-day24.css": "56c768063e5926a2c5dbe7b6dcb772c6bedc2729a8a4fb8d386ba5ae24a5a90b",
  "public/mistera-simple-gifts-v82.js": "88258590fd0a1a0e351a12cbc19bfec5ee6115716a63dfa490f8413693d54997",
  "scripts/build_worker_release.mjs": "4602cecd7c4838af8f4d826170d211dac0c63f93c0059e791d528224676143aa",
  "scripts/ci_build_test.sh": "1706a4430aa6840220aceca57de5e77a5884bc6f808b1f5477d2337aeb557f84",
  "scripts/ci_build_prd.sh": "abefca83071fd0983d264ce4418cafb7fc0e157635cde9e9dde096e2039adb38",
  "scripts/published-history.json": "6bc5cb9332412518b0f88116e0bb58b11292fbdee58cfca6abb8898470e66357",
  "scripts/qa_v77_prd_day16.mjs": "33e3d73cb4b35e43156d5ef1ffc2e6d40dfa543521cd0e421abd0ce557820c29",
  "scripts/qa_v77_day16_live_path.mjs": "1d844c9605d4cc852c46b78905ba5da0c303c2231ed8f6055686eb9e10d286dc",
  "scripts/qa_v79_prd_day17.mjs": "d79a97523f566af7d83d02dfebbdcf14f3b06488178338ac1e11f0e369ad602b",
  "scripts/qa_v81_prd_day18.mjs": "2651ac92902705ed9c49b8bacef823187b9cef68d7e320aa7f906449262e622a",
  "scripts/qa_v83_prd_days19_23.mjs": "62b62fb74ca17f093a657090ab4386906f62af264757ca59e7b8816d05570dbd",
  "scripts/qa_v85_prd_day24.mjs": "be96ac844d38d1d190eb4464c903fde52d6443f4a3f7615080de98223e7c60e0",
  "scripts/qa_v84_approved_day24.json": "3c3e282062fe194493cd98cb1817f0a38f05e1177c8915e8df4cafc285c5a6be",
  "scripts/qa_v84_baseline.json": "d0cdce83d4d65359c22f115bfde878a578a22b0940070581f543ea7442b52e14",
  "wrangler.prd.jsonc": "35b9bfc10b7728cc9737ad3d82b3e40416b41f2c2c3e3fcab34c4f5cc08a5d62",
  "wrangler.test.jsonc": "d2bed0bdc1dc11a117cb55383656c9199ad06431d3c741a5809a58f41bb5795c",
  "CAMBIOS_MISTERA_V85.md": "41d6db58cd85e796deb102e3467d3f9a65f98b45e16ad700eedde0c345caa17c"
};
for(const [f,hash] of Object.entries(expectedHashes))check(sha(read(f))===hash,`OneDrive code differs from approved V85: ${f}`);
const cat=obj('public/content/sorpresas-2026.json');
const seed=JSON.parse(str('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
check(JSON.stringify(cat)===JSON.stringify(seed),'JSON/JS seed mismatch');
check(cat.days.length===25&&cat.days.every((d,i)=>d.day===i+1),'25 days in order');
check(cat.days.every((d,i)=>d.publicationStatus===(i<24?'PUBLICADO':'BORRADOR')),'Only Days01–24 allowed as published');
check(JSON.stringify(obj('scripts/published-history.json').days)===JSON.stringify(Array.from({length:24},(_,i)=>i+1)),'History exactly 01–24');
const sort=v=>JSON.stringify(v,(k,n)=>n&&typeof n==='object'&&!Array.isArray(n)?Object.keys(n).sort().reduce((a,k)=>(a[k]=n[k],a),{}):n);
for(let i=0;i<25;i++)if(i!==23)check(sha(sort(cat.days[i]))===frozen[String(i+1)],`Day${i+1} changed from V84 immutable baseline`);
const day24=cat.days[23];
const old=structuredClone(day24);delete old.publicationStatus;delete old.editorNotes;
check(sha(Buffer.from(JSON.stringify(old,Object.keys(old).sort())))===frozen24 || sha(Buffer.from(sort(old)))===frozen24,'Day24 changed beyond publication status and editorial note');
check(day24.unlockAt==='2026-12-24T00:00:00-05:00'&&day24.specialExperience==='night-before-christmas-day24-v84','Day24 identity/date changed');
check(JSON.stringify(day24.day24)===JSON.stringify(obj('scripts/qa_v84_approved_day24.json')),'Day24 approved punctuation, bold or emojis changed');
check(cat.days[24].publicationStatus==='BORRADOR','Day25 disclosure risk');
const test=obj('wrangler.test.jsonc'),prd=obj('wrangler.prd.jsonc');
check(test.name==='mistera-staging'&&prd.name==='mistera-prd','Worker names changed');
check(test.d1_databases?.[0]?.database_id==='4dc0b767-144a-4499-ad12-a79ec3d7c468'&&prd.d1_databases?.[0]?.database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','D1 bindings changed');
check(test.assets?.run_worker_first===true&&prd.assets?.run_worker_first===true,'PIN worker-first must remain enabled');
check(test.vars?.MISTERA_AUTH_REQUIRED==='1'&&prd.vars?.MISTERA_AUTH_REQUIRED==='1','PIN gate required');
const html=str('public/index.html');
check((html.match(/day24=85/g)||[]).length===4&&html.includes('mistera-day24.js?v=85')&&html.includes('mistera-day24.css?v=85'),'Day24 cache busting not present');
check(str('scripts/ci_build_prd.sh').includes('qa_v85_prd_day24.mjs --verify-prd-build'),'PRD must run V85 QA');
check(str('scripts/ci_build_test.sh').includes('qa_v85_prd_day24.mjs --verify-public-test-build'),'TEST must run V85 QA');
console.log(`PASS V85 OneDrive: ${count} assertions; 01–23 frozen, Day24 published, Day25 private, PRD D1 protected.`);

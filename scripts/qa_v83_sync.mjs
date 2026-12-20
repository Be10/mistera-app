#!/usr/bin/env node
/* V83 OneDrive source checksum + editorial/protection gate. Read-only. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const blob=p=>fs.readFileSync(path.join(ROOT,p));
const fileHashes={
  "public/content/sorpresas-2026.json": "cd15faa62554914dd28c0d36efc2b5299aaa48d799d7f094eb0cdb7a4de9d968",
  "public/data/sorpresas-2026.js": "6247c5523a94739cf43fb4ea3fe7711cd0deeef266f9ba3adae7b07e9f5cb2cc",
  "public/index.html": "76db52133bedb6ccfb0172d248650ca67a5b26f70cc1f5949432c8fc20c67f2b",
  "public/app.js": "d10431e1e4529d95ce7e93cdace402062e5f37813ceb5c41808b827b410cc5cb",
  "public/surprises-experience.js": "7df8399e30cdcfe6fa025e30f787133ea72f0cc7beaaea2fce359ca972554fbf",
  "public/surprises-store.js": "6f991d63cfb7e3ea012a1e65063186902e9df0b163e96f0ceb78bfebde6c73ec",
  "public/mistera-simple-gifts-v82.js": "88258590fd0a1a0e351a12cbc19bfec5ee6115716a63dfa490f8413693d54997",
  "public/mistera-day18.js": "8e14d7f8025ca1adf2e3557723d1c209eb1fd656e2edfc1b0e92840b3c73f536",
  "scripts/build_worker_release.mjs": "cd8ce2b1f0be6c106b4e5dc16b9feb720a556eb80fe654bcebd7f2a57490319c",
  "scripts/ci_build_test.sh": "d0299d30c6726a3e494eb81edfe5105d11cf4a8f729efaae44853a6ba2346dea",
  "scripts/ci_build_prd.sh": "dcffa9fced8fb508dae3fbfcf69f8c7d9a73c5ac646b6f1666c1b5d2fb1a99fa",
  "scripts/qa_v77_prd_day16.mjs": "90f964e130453169860957867f2499dd4d2158de858b9bab5b57d48df367feb9",
  "scripts/qa_v77_day16_live_path.mjs": "9887d37362e0ed40944f888d6d91bf31b71cd1537c2a32b0e3d5a04264ea89c1",
  "scripts/qa_v79_prd_day17.mjs": "8b20733ab260f7331fe4bd32780efb1578c1dfe1a152a5bc0f21314a3e774fae",
  "scripts/qa_v81_prd_day18.mjs": "a5c1b7bc9275aa089cb4a28f74cdcd5a30b8422c276971cdc4d48b39fd108db7",
  "scripts/qa_v83_prd_days19_23.mjs": "9e7be2a656f33575853f95301c1d4f82621d3dae3a489dbf42d3784ea9016f11",
  "scripts/published-history.json": "00175a8ff85d58471aa6e0f98686e2e689936bb2adecd07c8b14b48a2bc026e5",
  "wrangler.test.jsonc": "d2bed0bdc1dc11a117cb55383656c9199ad06431d3c741a5809a58f41bb5795c",
  "wrangler.prd.jsonc": "35b9bfc10b7728cc9737ad3d82b3e40416b41f2c2c3e3fcab34c4f5cc08a5d62"
};
let checks=0;
function ok(v,m){if(!v)throw Error('STOP V83: '+m);checks++;}
for(const [name,digest] of Object.entries(fileHashes)){
  ok(sha(blob(name))===digest,`sha mismatch or unsynced OneDrive file: ${name}`);
}
const cat=JSON.parse(read('public/content/sorpresas-2026.json'));
const seed=JSON.parse(read('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
ok(JSON.stringify(cat)===JSON.stringify(seed),'JSON and JS seed differ');
ok(cat.days.length===25&&cat.days.every((d,i)=>d.day===i+1),'25-day order incorrect');
ok(cat.days.every((d,i)=>d.publicationStatus===(i<23?'PUBLICADO':'BORRADOR')),'Only 01-23 may be published');
const history=JSON.parse(read('scripts/published-history.json')).days;
ok(JSON.stringify(history)===JSON.stringify(Array.from({length:23},(_,i)=>i+1)),'Published history must be contiguous 01-23');
const frozen=["45d40116413b08706538d9e1bb14d18de08abfc5c93038ce65dc81cc27d10a45", "ad1a63da6e775c7e267d7ab7d74954dbffa2ebfd4fa82981bf5d6c7cdbba54b6", "bf9a088440d207c1f6d6f11469eac2e2de01a7684f23d6ce76ee8c85ac1e1928", "27c3d0b33a8c37ca533bb5b7493f332af8418808d62f31a584a83449882aab88", "368d7e19a10a12a27bb0f2dc3b289c6f7c50982bdc697504cc7ffcc61fad8e42", "aa3fafa4e6d2ac53d5140db027ff41a2697556c3f48c7da98b1a3fc22afd2f05", "ed8f8c2a01133d932dec94171e0b59d14ca86d740446836b4b04a375b684327a", "26858c2712d2dc5d50702d09e92d6ea26b83748fd801790d8306cad8e12d7447", "aa1765f3c53360118fa9d14a9e12d946c281ae9ea99c5d1d692dc10bbf83cde4", "6291e98c6dbafe663e020b3378ba3c1e13bfed2d14604c9cc20f5a8a329a7dec", "88d5c80c848e2ece955076b4bec48a9d184d21c93bd0b87c5a96dfba6648ba03", "f7c437ca83b3df107d2710ddebb542c3d24fd87211e2eeab475aad9ceb088002", "889b752ffc33c9c47ebfa8b7a25410271ad46d542207547d3ad2d9fe5eb44dd5", "e69ebc1d86ea0d11d9f0d7f052702f79912e46d136dff06abf5edc8e00ef9f08", "73ac2e891715bf7da77f5602e4fb379cfcf05d9d133bd9431afc213ead12550f", "e6a3bddc05537797a6e86cf8c7a0f2efd10d4da911b66d8a361e85c1f3e61111", "cafe0c6c562e5fbd9d835a59bd4473f7ff91dd2df75ce09fbadaeb8081890535", "5dd8763b4b4d24fe3b008787857f754194ffb980add8ee6e19c7d6d5fe3ee190"];
for(let i=0;i<18;i++)ok(sha(JSON.stringify(cat.days[i]))===frozen[i],`immutable Day${i+1} changed`);
const texts={
  "19": "4cfc558c321e0de844f58609a709b9b4bc5b850ec40da1b7e68ecb94f0b39d0b",
  "20": "510567312258c27d8af0fc030956238f404eed3063f2701ed99abcabfb028462",
  "21": "d3276f8c34d6624e840323773655f296f3e88f9d00a39caaab621ffa218d772a",
  "22": "196b8a589380d53d7137d3b1bb01284021ab9ac3b2e181bb01b25d97c6df8895",
  "23": "5eadc917613a1daefcf0a8762c14329b27f76b052864beb38fdda9713c1b85a8"
};
for(let day=19;day<=23;day++){
  const d=cat.days[day-1];
  ok(d.specialExperience==='simple-gift-days19-23-v82',`approved Day${day} marker changed`);
  ok(sha(JSON.stringify(d.simpleGift))===texts[String(day)],`approved Day${day} paragraph changed`);
  ok(d.simpleGift.labels.found==='¡Lo encontré! 💝',`Day${day} found button changed`);
  ok(!['item','image','video','audio','riddle','hints','final'].some(x=>x in d),`Day${day} spoiler or stage field`);
  ok(d.blocks.length===1 && d.blocks[0].id===`d${day}-discovery`, `Day${day} block changed`);
  ok(d.unlockAt===`2026-12-${day}T00:00:00-05:00`, `Day${day} Peru lock changed`);
}
const future={
  "24": "93094af8a06f6e5041f1d5d953dfa0f9db6fab1c1d825dd49d8402716c296425",
  "25": "e5ffa87a68ee5dd621da166d4f0ed04a607a1f0f246fed231fdbd91fd46a2cc5"
};
for(let day=24;day<=25;day++)ok(sha(JSON.stringify(cat.days[day-1]))===future[String(day)],`Future Day${day} changed`);
const prd=JSON.parse(read('wrangler.prd.jsonc'));
const test=JSON.parse(read('wrangler.test.jsonc'));
ok(prd.name==='mistera-prd'&&prd.assets?.run_worker_first===true&&prd.vars?.MISTERA_AUTH_REQUIRED==='1', 'PRD identity or private access changed');
ok(test.name==='mistera-staging'&&test.assets?.run_worker_first===true&&test.vars?.MISTERA_AUTH_REQUIRED==='1', 'TEST identity or private access changed');
ok(prd.d1_databases?.[0]?.database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473' && test.d1_databases?.[0]?.database_id==='4dc0b767-144a-4499-ad12-a79ec3d7c468','Databases changed or environments mixed');
console.log(`PASS V83 OneDrive: ${checks} integrity/publishing assertions; 01-23 published, 24-25 private, D1 unchanged.`);

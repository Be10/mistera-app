#!/usr/bin/env node
/* V91: Day25 is now explicitly APPROVED for PRD. Offline/read-only regression.
 * PRD remote R2 object must additionally pass verify_day25_prd_media.sh.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const raw=f=>fs.readFileSync(path.join(ROOT,f));
const text=f=>raw(f).toString('utf8');
const json=f=>JSON.parse(text(f));
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const stable=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((o,n)=>(o[n]=v[n],o),{}):v);
let checks=0;const ok=(truth,why)=>{assert.ok(truth,`V91 STOP: ${why}`);checks++;};
const same=(a,b,why)=>{assert.deepEqual(a,b,`V91 STOP: ${why}`);checks++;};
const src=json('public/content/sorpresas-2026.json');
const seed=JSON.parse(text('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
const prior=json('scripts/qa_v86_baseline.json');
const approved=json('scripts/qa_v86_approved_day25.json');
same(src,seed,'Canonical JSON and JS seed');
ok(src.days.length===25&&src.days.every((d,i)=>d.day===i+1&&d.publicationStatus==='PUBLICADO'),'All 25 days approved');
for(let i=0;i<24;i++)ok(hash(stable(src.days[i]))===prior.dayHashes[String(i+1)],`Day${i+1} immutable`);
const d=src.days[24];
ok(d.date==='2026-12-25'&&d.unlockAt==='2026-12-24T23:30:00-05:00','Final Day25 unlock threshold exactly 23:30 Peru');
ok(d.specialExperience==='true-finale-day25-v86'&&d.blocks?.[0]?.id==='d25-discovery','Only approved Day25 special module');
for(const [k,v] of Object.entries(approved))same(d.day25?.[k],v,`Day25 approved text or label changed: ${k}`);
same(d.day25.video,{ready:true,src:'/api/private/day25-video',mimeType:'video/mp4'},'Private video exact endpoint');
const p=json('wrangler.prd.jsonc'),t=json('wrangler.test.jsonc');
ok(p.name==='mistera-prd'&&p.assets?.directory==='./.deploy/prd'&&p.assets?.run_worker_first===true&&p.vars?.MISTERA_AUTH_REQUIRED==='1','PRD PIN and asset gate required');
ok(p.d1_databases?.length===1&&p.d1_databases[0].database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473','Original PRD D1 unchanged');
ok(p.r2_buckets?.length===1&&p.r2_buckets[0].binding==='MISTERA_PRIVATE_MEDIA'&&p.r2_buckets[0].bucket_name==='mistera-prd-private-media','Correct PRD exclusive R2 binding');
ok(!Object.hasOwn(p.vars,'MISTERA_TEST_VIDEO_PREVIEW'),'No production QA video bypass');
ok(t.name==='mistera-staging'&&t.d1_databases?.[0]?.database_id==='4dc0b767-144a-4499-ad12-a79ec3d7c468'&&t.r2_buckets?.[0]?.bucket_name==='mistera-test-private-media','TEST D1/R2 remain independent');
const worker=text('worker/index.js'),media=text('worker/day25-video.js');
ok(worker.indexOf('!await authenticated(')<worker.indexOf("if(url.pathname==='/api/private/day25-video')"),'Authentication before video handler');
ok(media.includes("Date.parse('2026-12-24T23:30:00-05:00')")&&media.includes('now<UNLOCK'),'Server enforces same date as client');
ok(media.includes('COUNT(DISTINCT day)')&&media.includes('day BETWEEN 1 AND 24')&&media.includes('progressUserHash'),'Server enforces recipient 24 houses');
ok(media.includes("const KEY='day25/personal-finale.mp4'")&&media.includes('private, no-store')&&media.includes('Accept-Ranges'),'Video private, uncached and byte-range enabled');
ok(text('public/mistera-day25.js').includes('player.addEventListener(\'ended\'')&&text('public/mistera-day25.js').includes('FELIZ NAVIDAD'),'Video ended event and approved heading preserved');
const app=text('public/app.js');
ok(app.includes('getSeed?.(25)?.unlockAt')&&app.includes('if(!treeIsAvailable()){openDockBecauseLocked();return;}'),'Client uses canonical day25 gate');
ok(app.includes("dialog.querySelector('.m25-root .m25-final')")&&app.includes("['d25-found']"),'Fireworks require final card and explicit gift receipt');
ok(app.indexOf('if(finaleCompleted)startFinalCelebration();')>app.indexOf('if(dialog.open)dialog.close();'),'Celebration only after closing modal');
ok(!app.slice(app.indexOf('function openFinal(){'),app.indexOf('// V90: the final celebration')).includes('startFinalCelebration();'),'Opening tree never launches fireworks');
ok(app.includes('play({duration:60000})'),'Exact 60s celebration retained');
for(const f of ['scripts/prepare_day25_video_prd.sh','scripts/verify_day25_prd_media.sh'])ok(fs.existsSync(path.join(ROOT,f))&&text(f).includes('9217e8cccf3084232e16a12ef14f2cf6293994e926891c0aca45d3d876691790'),`Approved private MP4 checksum required: ${f}`);
ok(text('scripts/deploy_worker.sh').includes('bash scripts/verify_day25_prd_media.sh'),'PRD deployment fail closed if video unavailable or corrupted');
const h=json('scripts/published-history.json').days;
ok([24,25].some(n=>JSON.stringify(h)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),'Published-history monotonic around remote deployment');
if(process.argv.includes('--verify-prd-build')){
  const folder='.deploy/prd/';const built=json(folder+'content/sorpresas-2026.json');
  ok(built.days.length===25&&built.days.every(x=>x.publicationStatus==='PUBLICADO'),'PRD bundle publishes exactly 25');
  for(let i=0;i<24;i++)ok(built.days[i].specialExperience===src.days[i].specialExperience,`Existing Day${i+1} renderer unchanged in PRD`);
  same(built.days[24].day25,d.day25,'Day25 recipient bundle has approved text and video route');
  ok(text(folder+'index.html').includes('mistera-prd')&&!text(folder+'index.html').includes('mistera-test-drafts'),'No TEST/QA on PRD');
  ok(text(folder+'app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD date simulation impossible');
  ok(text(folder+'surprises-experience.js').includes('publishedDay25')&&text(folder+'app.js').includes('publishedDay25'),'Stale recipient catalog must mount shipped finale');
  for(const f of ['mistera-day25.js','mistera-day25.css'])ok(hash(raw(folder+f))===hash(raw('public/'+f)),`Exact approved Day25 asset shipped: ${f}`);
  ok(!fs.existsSync(path.join(ROOT,folder+'editor'))&&!fs.existsSync(path.join(ROOT,folder+'surprise-drafts.js')),'No editor or drafts on PRD');
  ok(!fs.existsSync(path.join(ROOT,folder+'assets/sorpresas/dia-25')),'Personal video never in public assets');
  const entries=fs.readdirSync(path.join(ROOT,folder),{recursive:true,withFileTypes:true});
  ok(!entries.some(e=>e.isFile()&&/day25.*mp4|personal-finale\.mp4|video-reproduccion-h264\.mp4/i.test(e.name)),'R2 video never bundled with website');
}
console.log(`PASS V91 PRD finale: ${checks} checks; 23:30 Lima, 24 houses, private MP4, 60s fireworks after close, 01-24 frozen.`);

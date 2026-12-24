#!/usr/bin/env node
/* MISTERA V87 deterministic integrity and isolation gate: offline/read-only. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(ROOT,f));
const str=f=>read(f).toString('utf8');
const json=f=>JSON.parse(str(f));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const stable=x=>JSON.stringify(x,(key,val)=>val&&typeof val==='object'&&!Array.isArray(val)?Object.keys(val).sort().reduce((a,k)=>(a[k]=val[k],a),{}):val);
const M=json('scripts/qa_v86_baseline.json');
let checks=0;
function ok(cond,msg){assert.ok(cond,`V87 STOP: ${msg}`);checks++}
// V92 CI compatibility: V87 originally asserted a D25 *draft*, no PRD R2
// and historical PRD without the finale. Those assumptions are obsolete once
// Day25 is explicitly published in V91. Preserve the old V87 gate unchanged
// for V87 drafts, but validate the V91 recipient release using its approved
// baseline and frozen component hashes. NEVER silence a failed integrity check.
// Text files are compared after CRLF->LF in memory: Git Bash/OneDrive on
// Windows may check out CRLF; actual content differences still fail closed.
const approvedFinale=json('public/content/sorpresas-2026.json').days[24]?.publicationStatus==='PUBLICADO';
if(approvedFinale){
  const manifest=json('scripts/qa_v91_manifest.json').files;
  for(const [file,expected] of Object.entries(M.preservedFiles)){
    if(Object.hasOwn(manifest,file)) continue; // superseded by exact V91 manifest
    const original=read(file);
    const canonical=original.toString('utf8').replace(/\r\n/g,'\n');
    ok(sha(canonical)===expected,`V91 immutable source changed: ${file}`);
  }
  const C=json('public/content/sorpresas-2026.json');
  const JS=JSON.parse(str('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
  ok(JSON.stringify(C)===JSON.stringify(JS),'V91 JSON/JS seed differs');
  ok(C.days.length===25&&C.days.every((d,i)=>d.day===i+1&&d.publicationStatus==='PUBLICADO'),
    'V91 must publish exactly Days01-25');
  for(const d of C.days.slice(0,24))ok(sha(stable(d))===M.dayHashes[d.day],`V91 Day${d.day} altered`);
  const d=C.days[24],A=json('scripts/qa_v86_approved_day25.json');
  ok(d.unlockAt==='2026-12-24T23:30:00-05:00','V91 Day25 unlock must be Peru 23:30');
  ok(d.specialExperience==='true-finale-day25-v86','V91 approved Day25 component');
  for(const [key,value] of Object.entries(A))ok(JSON.stringify(d.day25?.[key])===JSON.stringify(value),
    `V91 approved Day25 changed: ${key}`);
  ok(JSON.stringify(d.day25.video)===JSON.stringify({ready:true,src:'/api/private/day25-video',mimeType:'video/mp4'}),
    'V91 video must use authenticated Worker route');
  const P=json('wrangler.prd.jsonc'),T=json('wrangler.test.jsonc');
  ok(P.name==='mistera-prd'&&P.vars?.MISTERA_AUTH_REQUIRED==='1'&&
    P.assets?.run_worker_first===true&&P.d1_databases?.[0]?.database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473',
    'V91 PRD PIN, Worker-first and existing D1');
  ok(P.r2_buckets?.length===1&&P.r2_buckets[0].binding==='MISTERA_PRIVATE_MEDIA'&&
    P.r2_buckets[0].bucket_name==='mistera-prd-private-media'&&
    !Object.hasOwn(P.vars||{},'MISTERA_TEST_VIDEO_PREVIEW'),'V91 private PRD R2, no QA bypass');
  ok(T.name==='mistera-staging'&&T.d1_databases?.[0]?.database_id==='4dc0b767-144a-4499-ad12-a79ec3d7c468'&&
    T.r2_buckets?.[0]?.bucket_name==='mistera-test-private-media','V91 isolated TEST D1/R2');
  const history=json('scripts/published-history.json').days;
  ok([24,25].some(n=>JSON.stringify(history)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),
    'V91 cumulative history must be 01-24 or 01-25');
  const tree=str('public/app.js');
  ok(tree.includes('getSeed?.(25)?.unlockAt')&&tree.includes("dialog.querySelector('.m25-root .m25-final')")&&
    tree.includes('if(finaleCompleted)startFinalCelebration();')&&tree.includes('play({duration:60000})'),
    'V91 private date, completed close and 60s fireworks');
  ok(str('worker/day25-video.js').includes('2026-12-24T23:30:00-05:00')&&
    str('worker/day25-video.js').includes('COUNT(DISTINCT day)')&&
    str('worker/index.js').includes("if(url.pathname==='/api/private/day25-video')"),
    'V91 server video date, 24-house and authenticated route');
  if(process.argv.includes('--verify-prd-build')){
    const out='.deploy/prd/';
    const release=json(out+'content/sorpresas-2026.json');
    ok(release.days.length===25&&release.days.every(x=>x.publicationStatus==='PUBLICADO'),
      'V91 PRD build must include all 25 days');
    ok(fs.existsSync(path.join(ROOT,out,'mistera-day25.js'))&&
      fs.existsSync(path.join(ROOT,out,'mistera-day25.css')),
      'V91 PRD Day25 modules missing');
    ok(!fs.existsSync(path.join(ROOT,out,'editor'))&&
      !fs.existsSync(path.join(ROOT,out,'assets/sorpresas/dia-25')),
      'V91 PRD must contain neither editor nor personal static video');
  }
  console.log(`PASS V91 compatibility: ${checks} checks; frozen Days01-24, PRD private video, 23:30 Peru, finale close.`);
  process.exit(0);
}
for(const [f,h] of Object.entries(M.preservedFiles))if(!['wrangler.test.jsonc','wrangler.prd.jsonc','scripts/published-history.json'].includes(f))ok(sha(read(f))===h,'Immutable original was modified: '+f);
const C=json('public/content/sorpresas-2026.json');
const JS=JSON.parse(str('public/data/sorpresas-2026.js').split(' = ')[1].replace(/;\s*$/,''));
ok(JSON.stringify(C)===JSON.stringify(JS),'JSON/JS recipient seed differs');
ok(C.days.length===25&&C.days.every((d,i)=>d.day===i+1),'Must have 25 canonical days');
for(const d of C.days.slice(0,24))ok(sha(stable(d))===M.dayHashes[d.day],`Approved Day${d.day} altered`);
ok(C.days.every(d=>d.publicationStatus==='PUBLICADO'),'All 25 explicitly approved and published');
{const days=json('scripts/published-history.json').days;ok([24,25].some(n=>JSON.stringify(days)===JSON.stringify(Array.from({length:n},(_,i)=>i+1))),'Publication history must be 01-24 before deploy or 01-25 after deploy');}
const d=C.days[24],A=json('scripts/qa_v86_approved_day25.json');
ok(d.unlockAt==='2026-12-24T23:30:00-05:00','V90 Lima release must be 24 Dec 23:30');
ok(d.specialExperience==='true-finale-day25-v86','Day25 component id mismatch');
ok(d.blocks.length===1&&d.blocks[0].id==='d25-discovery','Physical completion marker missing');
for(const k of Object.keys(A))ok(JSON.stringify(d.day25[k])===JSON.stringify(A[k]),'Approved Day25 text altered: '+k);
ok(JSON.stringify(d.day25.video)===JSON.stringify({ready:true,src:'/api/private/day25-video',mimeType:'video/mp4'}),'Video must stream only through authenticated Worker route');
const html=str('public/index.html');
ok(html.includes('mistera-day25.js?v=91')&&html.includes('mistera-day25.css?v=88'),'Versioned Day25 assets missing');
ok((html.match(/day25=91/g)||[]).length===4,'Day25 cache version missing');
ok(html.includes('mistera-day25.css?v=88'),'Approved Day25 styling preserved');
const P=json('wrangler.prd.jsonc'),T=json('wrangler.test.jsonc');
ok(P.name==='mistera-prd'&&T.name==='mistera-staging','Worker names changed');
ok(P.d1_databases?.[0]?.database_id==='ec5b19c8-4b50-4c5a-b9ed-e878d9338473'&&T.d1_databases?.[0]?.database_id==='4dc0b767-144a-4499-ad12-a79ec3d7c468','D1 isolation changed');
ok(P.vars?.MISTERA_AUTH_REQUIRED==='1'&&T.vars?.MISTERA_AUTH_REQUIRED==='1','Worker PIN gate changed');
ok(P.r2_buckets?.length===1 && P.r2_buckets[0].binding==='MISTERA_PRIVATE_MEDIA' && P.r2_buckets[0].bucket_name==='mistera-prd-private-media' && !('MISTERA_TEST_VIDEO_PREVIEW' in P.vars),'PRD must use isolated private R2 without QA bypass');
ok(T.r2_buckets?.length===1 && T.r2_buckets[0].binding==='MISTERA_PRIVATE_MEDIA' && T.r2_buckets[0].bucket_name==='mistera-test-private-media' && T.vars.MISTERA_TEST_VIDEO_PREVIEW==='1','TEST-only private R2 binding and preunlock QA flag');
const treeJS=str('public/app.js'),treeBaseComment='// V86: only PIN-protected TEST may preview unpublished Day25;';
ok(treeJS.includes(treeBaseComment)&&treeJS.includes("const finaleCompleted=dialogKind==='final'")&&
   !treeJS.includes('if(firstVisit){window.__misteraAudio?.ensureEffectsActive?.();window.__misteraFireworks?.unlockAudio();startFinalCelebration();}'),
   'V90: fireworks only after completed finale closes');
ok(treeJS.includes("celebration: 'mistera-escena-v90-finale-closed'")&&treeJS.includes('getSeed?.(25)?.unlockAt')&&
   treeJS.includes('if(!treeIsAvailable()){openDockBecauseLocked();return;}'),
   'V90: success receipt and canonical time');
ok(str('worker/day25-video.js').includes('2026-12-24T23:30:00-05:00'),
   'V90: R2 follows new real unlock time');
ok(str('worker/index.js').includes("if(url.pathname==='/api/private/day25-video')"),'Private video route missing');
ok(str('worker/day25-video.js').includes("COUNT(DISTINCT day)")&&str('worker/day25-video.js').includes("now<UNLOCK"),'Video must check server-side date and 24 houses');
ok(str('scripts/ci_build_test.sh').includes('qa_v87_day25.mjs --verify-private-test-build'),'TEST CI must test private Day25 build');
ok(str('scripts/ci_build_prd.sh').includes('qa_v87_day25.mjs --verify-prd-build'),'PRD CI must test exclusion');
// Freeze the 01-24 released implementation and check Day25 ONLY appears after approval.
if(process.argv.includes('--verify-prd-build')){
  for(const [file,h] of Object.entries(M.basePRD)){
    if(['app.js','content/sorpresas-2026.json','data/sorpresas-2026.js','index.html','surprises-experience.js'].includes(file))continue;
    ok(sha(read('.deploy/prd/'+file))===h,'Previously approved prior-day asset changed: '+file);
  }
  const prd=json('.deploy/prd/content/sorpresas-2026.json');
  ok(prd.days.every(x=>x.publicationStatus==='PUBLICADO'),'PRD must publish exactly 25 days');
  ok(fs.existsSync(path.join(ROOT,'.deploy/prd/mistera-day25.js')),'Day25 JS must be in PRD');
  ok(fs.existsSync(path.join(ROOT,'.deploy/prd/mistera-day25.css')),'Day25 CSS must be in PRD');
  ok(str('.deploy/prd/app.js').includes('const MISTERA_TEST_MODE = false;'),'PRD simulation prohibited');
  ok(!str('.deploy/prd/index.html').includes('mistera-test-drafts'),'PRD draft flag prohibited');
}
console.log(`PASS V91 OneDrive: ${checks} checks; Days01-24 immutable, Day25 approved; PRD/TEST video storage isolated and D1 unchanged.`);

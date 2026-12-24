#!/usr/bin/env node
/* V96: ensure OneDrive has exactly the tested, approved PRD sources.
   Read-only, no network, secrets, or progress changes. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'scripts/qa_v96_manifest.json'),'utf8'));
let checks=0;
for(const [name,expected] of Object.entries(manifest.files)){
  const filepath=path.resolve(root,name);
  assert.ok(filepath.startsWith(root+path.sep),`Path unsafe: ${name}`);
  assert.ok(fs.existsSync(filepath),`Missing V96 file in OneDrive: ${name}`);
  // Canonical LF comparison is read-only and cross-platform. CRLF vs LF is
  // harmless; every other changed byte still mismatches the approved SHA-256.
  const bytes=fs.readFileSync(filepath);
  const canonical=Buffer.from(bytes.toString('utf8').replace(/\r\n/g,'\n'),'utf8');
  const actual=crypto.createHash('sha256').update(canonical).digest('hex');
  assert.equal(actual,expected,`OneDrive sync or version mismatch: ${name}`); checks++;
}
const c=JSON.parse(fs.readFileSync(path.join(root,'public/content/sorpresas-2026.json'),'utf8'));
assert.equal(c.days.length,25);
assert.deepEqual(c.days.map(d=>d.publicationStatus),Array(25).fill('PUBLICADO'));
assert.equal(c.days[24].unlockAt,'2026-12-24T23:30:00-05:00');
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'scripts/published-history.json'),'utf8')).days,
  Array.from({length:25},(_,i)=>i+1));
checks+=4;
console.log(`PASS V96 OneDrive synchronization: ${checks} checks, 25 days approved, video PRD private and old gifts frozen.`);

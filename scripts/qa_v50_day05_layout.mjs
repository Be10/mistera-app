#!/usr/bin/env node
/* V50: regression for three approved Day05 visual adjustments only. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const css=read('public/mistera-day05.css');
const js=read('public/mistera-day05.js');
const html=read('public/index.html');
const rx=(expr,msg)=>assert.match(css,expr,msg);
rx(/\.m05-wedding-photo\s*\{[^}]*object-fit:cover;[^}]*object-position:86% center;/,'Wedding photo must fill face with right-side facial protection');
assert(!/\.m05-wedding-photo\s*\{[^}]*object-fit:contain/.test(css),'Letterboxing must not return');
rx(/\.m05-letter-heading\s*\{[^}]*grid-template-columns:minmax\(0,1fr\)/,'Kitten and heading must share a responsive row');
assert(js.includes("heading.append(p, catSpot)"),'Kitten must be beside first paragraph');
assert(!js.includes('paper.append(catSpot)'),'No detached kitten row above letter');
assert(js.includes("if (i === 0)"),'Only first paragraph may contain kitten');
rx(/\.m05-food-composition\s*\{[^}]*aspect-ratio:2\.05 \/ 1;[^}]*margin:0 auto;/,'Lunch group must be centered, compact and maintain aspect ratio');
rx(/\.m05-food-bottle\s*\{[^}]*z-index:1;left:50%;top:0;[^}]*transform:translateX\(-50%\)/,'Drink must be centered on rear layer');
rx(/\.m05-food-trio\s*\{[^}]*z-index:2;left:0;bottom:0;width:47%;height:auto;/,'Trio must be on front left');
rx(/\.m05-food-causa\s*\{[^}]*z-index:2;right:0;bottom:0;width:47%;height:auto;/,'Causa must be on front right');
assert(html.includes('mistera-day05.css?v=50')&&html.includes('mistera-day05.js?v=50'),'Cache bust needed for TEST visuals');
assert.equal((html.match(/mistera-day05\.css/g)||[]).length,1);
assert.equal((html.match(/mistera-day05\.js/g)||[]).length,1);
console.log('PASS V50: photo edge-to-edge/right-side framing, kitten beside greeting, centered meal with bottle behind, isolated cache refresh.');

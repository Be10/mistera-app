#!/usr/bin/env node
/* Day 05 DOM interaction tests. No real browser, network or database access. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const code=fs.readFileSync(path.join(ROOT,'public/mistera-day05.js'),'utf8');
const day=JSON.parse(fs.readFileSync(path.join(ROOT,'public/content/sorpresas-2026.json'),'utf8')).days[4];
class Element {
  constructor(tag){this.tagName=tag.toLowerCase();this.className='';this.attrs={};this.events={};this.children=[];
    this._text='';this.isConnected=true;this.hidden=false;this.inert=false;this.dataset={};this.src='';this.paused=true;
    this.classList={contains:n=>this.className.split(/\s+/).includes(n),toggle:(n,set)=>{
      const a=this.className.split(/\s+/).filter(Boolean),now=set??!a.includes(n);
      this.className=(now?[...new Set([...a,n])]:a.filter(x=>x!==n)).join(' ');return now;
    }};
  }
  set textContent(x){this._text=String(x);this.children=[];}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
  append(...nodes){this.children.push(...nodes);for(const x of nodes)x.parent=this;}
  replaceChildren(...nodes){this._text='';this.children=[];this.append(...nodes);}
  setAttribute(k,v){this.attrs[k]=String(v);}
  removeAttribute(k){delete this.attrs[k];}
  addEventListener(k,fn){(this.events[k]??=[]).push(fn);}
  closest(selector){if(selector==='button')return this.tagName==='button'?this:this.parent?.closest(selector);return null;}
  querySelector(selector){return walk(this).find(x=>selector.startsWith('.')?x.classList.contains(selector.slice(1)):x.tagName===selector)||null;}
  click(){for(const f of this.events.click??[])f({target:this,stopPropagation(){this.stopped=true;}});}
  play(){this.paused=false;this.events.playing?.forEach(fn=>fn());return Promise.resolve();}
  pause(){this.paused=true;}
  load(){}
  scrollIntoView(arg){this.scrolled=arg;}
}
const walk=node=>[node,...node.children.flatMap(walk)];
const find=(host,fn)=>walk(host).find(fn);
const byClass=(host,name)=>find(host,x=>x.classList.contains(name));
const progress={2:{'d02-hints':2},4:{'d04-found':true}};
const S={getProgress:day=>progress[day]||{},complete:(day,key,val)=>{progress[day]??={};progress[day][key]=val;}};
let queue=[];const document={createElement:tag=>new Element(tag)};
const win={MisteraSurprises:S,matchMedia:()=>({matches:false})};
const ctx={window:win,document,requestAnimationFrame:fn=>(queue.push(fn),queue.length),console,Date};
vm.runInNewContext(code,ctx);
const game=win.MisteraDay05;assert(game?.mount&&game?.stop);
function flush(){const q=queue;queue=[];for(const fn of q)fn();}
const host=new Element('div');
assert(game.mount(5,host,day),'Mount failed');flush();
const video=byClass(host,'m05-intro-video');assert(video);
assert.equal(video.src,day.anniversary.video);assert.equal(video.muted,false);assert.equal(video.loop,false);assert.equal(video.controls,false);
assert(!byClass(host,'m05-food-composition'),'Food was shown before reveal');
assert(!byClass(host,'m05-surprise'),'Surprise was shown before reveal');
const continueButton=byClass(host,'m05-continue');assert.equal(continueButton.textContent,'Continuar');
continueButton.click();assert.equal(video.paused,true,'Video must stop on Continue');
assert.equal(progress[5]['d05-continued'],true);
assert(!byClass(host,'m05-intro-video'));
const card=byClass(host,'m05-card-stage');const front=byClass(host,'m05-card-front');const back=byClass(host,'m05-card-back');
assert(card&&front&&back);
assert(!card.classList.contains('is-flipped'));
assert.equal(byClass(host,'m05-letter').children.length,5);
assert.equal(byClass(host,'m05-letter').textContent,day.anniversary.letter.join(''));
assert(!byClass(host,'m05-food-composition'));
front.click();assert(card.classList.contains('is-flipped'),'Not flipped front to back');
assert.equal(progress[5]['d05-letter-read'],true);
back.click();assert(!card.classList.contains('is-flipped'),'Back did not return to front');
front.click();assert(card.classList.contains('is-flipped'),'Repeat flip failed');
const reveal=byClass(host,'m05-reveal-button');assert.equal(reveal.textContent,'Descubrir sorpresa');
assert(!reveal.parent.closest('button'));
reveal.click();flush();
assert(card.classList.contains('is-flipped'),'Reveal button flipped the card accidentally');
const surprise=byClass(host,'m05-surprise');assert(surprise?.scrolled,'Reveal did not request scroll');
assert.equal(byClass(host,'m05-reveal-letter').textContent,day.anniversary.surpriseMessage.join(''));
const composition=byClass(host,'m05-food-composition');assert(composition);
assert.equal(JSON.stringify(composition.children.map(x=>x.src)),JSON.stringify([day.anniversary.foods.incaKola,day.anniversary.foods.trio,day.anniversary.foods.causa]));
assert.equal(progress[5]['d05-revealed'],true);
assert.equal(progress[2]['d02-hints'],2);assert.equal(progress[4]['d04-found'],true);
const saves=Object.keys(progress[5]).length;reveal.click();assert.equal(Object.keys(progress[5]).length,saves,'Duplicate progress');
// Reopening always starts at video while previously revealed food stays hidden until explicit action.
game.stop();host.replaceChildren();assert(game.mount(5,host,day));flush();
assert(byClass(host,'m05-intro-video'));assert(!byClass(host,'m05-food-composition'));
byClass(host,'m05-continue').click();byClass(host,'m05-card-front').click();byClass(host,'m05-reveal-button').click();flush();
assert(byClass(host,'m05-food-composition'));
// Closing while video is still active must stop its audio.
game.stop();host.replaceChildren();assert(game.mount(5,host,day));flush();
const latestVideo=byClass(host,'m05-intro-video');assert(!latestVideo.paused);
game.stop();assert(latestVideo.paused);
console.log('PASS V49 interactions: audio/video, Continue, 3D reversible, exact letter, no spoilers, reveal, scroll, persistence, reopen, other days intact.');

#!/usr/bin/env node
/* V42 regression: audio never resolving must not prevent opening MISTERA.
 * Runs without network, browsers, external packages or private credentials.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('public/mistera-loader.js','utf8');
const html=fs.readFileSync('public/index.html','utf8');
assert.match(html,/src="mistera-loader\.js\?v=42" defer/,'cache bust for existing PRD browsers');
assert.match(source,/const essential=\[\.\.\.images,\.\.\.audio\]\.filter\(task=>task\.required\)/);
assert.match(source,/if\(essentialFailures\.length\)return;/);
assert.doesNotMatch(source,/readyTask\('Música instrumental',[^\n]*true,24000/);
assert.doesNotMatch(source,/readyTask\('Fogata',[^\n]*true,20000/);
assert.match(source,/MisteraWelcome\?\.shouldShow/,'welcome remains separate from resources');
assert.match(source,/window\.MisteraWelcome\?\.markSeen/,'receipt still marked only on close');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function element(){return {hidden:false,disabled:false,style:{},textContent:'',classList:{add(){},remove(){}},setAttribute(){},addEventListener(){},remove(){},focus(){}};}
async function scenario({failBaseOnce=false,failBaseAlways=false,failOptionalImages=false}={}){
  const nodes=new Map();for(const id of ['mistera-loader','mistera-enter','mistera-enter-label','mistera-loader-message','mistera-loader-percent','mistera-loader-track','mistera-loader-fill','mistera-loader-foot','mistera-loader-progress','mistera-welcome','mistera-welcome-message','mistera-welcome-close'])nodes.set(id,element());
  const button=nodes.get('mistera-enter');button.hidden=true;button.disabled=true;
  const label=nodes.get('mistera-enter-label');label.textContent='Vamos allá';
  const document={getElementById:id=>nodes.get(id)||null,fonts:{ready:Promise.resolve()}};
  let baseAttempts=0;
  class FakeImage {
    naturalWidth=0;
    set src(value){
      const core=value==='assets/aldea-base.png';if(core)baseAttempts++;
      const failure=(core&&(failBaseAlways||(failBaseOnce&&baseAttempts===1))) || (failOptionalImages&&!core&&value!=='assets/arbol-apagado.png');
      setTimeout(()=>{
        if(failure)this.onerror?.();
        else{this.naturalWidth=941;this.onload?.();}
      },3);
    }
    decode(){return Promise.resolve();}
  }
  const callbacks={};
  const window={__misteraAppReady:true,__misteraAudio:{_musicCachePromise:new Promise(()=>{}),music:{readyState:0},fireplace:{element:{readyState:0,addEventListener(){},removeEventListener(){}}}},MisteraCloud:{ready:Promise.resolve()},MisteraSurprises:{get(){return null;}},addEventListener(k,cb){callbacks[k]=cb;},dispatchEvent(){}};
  const fakeSetTimeout=(cb,ms)=>{const t=setTimeout(cb,ms>1500?50:ms);if(ms>1500)t.unref();return t;};
  const ctx={document,window,Image:FakeImage,fetch:()=>new Promise(()=>{}),Promise,Intl,Date,Math,localStorage:{getItem(){return null;}},matchMedia:()=>({matches:false}),location:{reload(){}},setTimeout:fakeSetTimeout,clearTimeout,setInterval:()=>1,clearInterval:()=>{},console,Event:class{constructor(type){this.type=type;}}};
  vm.runInNewContext(source,ctx,{filename:'mistera-loader.js'});
  await sleep(1100);
  assert.equal(window.MisteraLoader.ready,true,'app becomes ready without nonessential media');
  assert.equal(button.hidden,false,'button must be visible');
  assert.equal(button.disabled,false,'button must be clickable');
  assert.equal(window.__misteraLoaderDiagnostics.items,3,'only two images and app readiness gate entry');
  assert.equal(window.__misteraLoaderDiagnostics.completed,3,'core tasks completed');
  if(failBaseAlways){
    assert.equal(label.textContent,'Volver a intentar','real art failure still has recovery');
    assert.ok(window.__misteraLoaderDiagnostics.criticalFailed.some(x=>x.name.includes('aldea-base')),'true critical failure is diagnosed');
  }else{
    assert.equal(label.textContent,'Vamos allá','nonessential loading never changes button');
    assert.deepEqual(Array.from(window.__misteraLoaderDiagnostics.criticalFailed),[],'no false critical failure');
  }
  if(failBaseOnce)assert.equal(baseAttempts,2,'core artwork receives one automatic retry');
  if(failBaseAlways)assert.equal(baseAttempts,2,'core artwork retries only once, no infinite reload');
}
await scenario();
await scenario({failBaseOnce:true,failOptionalImages:true});
await scenario({failBaseAlways:true});
console.log('PASS V42: audio hung, secondary images failed, core image retried, real core failure recoverable, welcome intact, cache bust valid.');

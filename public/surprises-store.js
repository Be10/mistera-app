/* MISTERA V23 · Fuente editable de las 25 experiencias. Borradores LOCALES,
   no constituyen un sistema de publicación ni control de acceso remoto. */
(() => {
  'use strict';
  const CONFIG_KEY='mistera-surprises-v23-config';
  const PROGRESS_KEY='mistera-surprises-v23-progress'+(new URLSearchParams(location.search).get('mistera-pruebas')==='1'?'-test':'');
  const DB_NAME='mistera-surprises-v23-media';
  const seed=window.MISTERA_SURPRISES_SEED;
  if(!seed||!Array.isArray(seed.days)||seed.days.length!==25)throw new Error('Falta el calendario editorial V23.');
  const clone=x=>JSON.parse(JSON.stringify(x));
  const getJSON=(key)=>{try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
  const putJSON=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));return true;}catch(error){console.warn('[MISTERA] No se pudo guardar:',error);return false;}};
  const valid=(value)=>value&&Array.isArray(value.days)&&value.days.length===25&&value.days.every((d,i)=>d&&d.day===i+1&&Array.isArray(d.blocks));
  let content=valid(getJSON(CONFIG_KEY))?getJSON(CONFIG_KEY):clone(seed);
  // Once-only migration for existing V23-V32 browser drafts: only days 01/02
  // are replaced by the approved experiences; all other 23 days stay untouched.
  const MIGRATION_KEY='mistera-special-days-v33-migrated';
  if(!getJSON(MIGRATION_KEY)){
    for(const i of [0,1])content.days[i]=clone(seed.days[i]);
    putJSON(CONFIG_KEY,content);putJSON(MIGRATION_KEY,{at:Date.now(),version:33});
  }
  // V44: a prior editor draft in localStorage could replace the current D03
  // seed, particularly when ?mistera-pruebas=1 skips cloud refresh. Migrate
  // the old D03 once, without modifying later V43 edits or any other day.
  const DAY03_MIGRATION='mistera-day03-v44-migrated';
  if(document.documentElement.classList.contains('mistera-test-drafts') &&
     seed.days[2]?.specialExperience==='combo-bembos-v43' && !getJSON(DAY03_MIGRATION)){
    if(content.days[2]?.specialExperience!=='combo-bembos-v43'){
      content.days[2]=clone(seed.days[2]);
      putJSON(CONFIG_KEY,content);
    }
    putJSON(DAY03_MIGRATION,{version:44,at:Date.now()});
  }
  // V45: update only Day 03's approved romantic wording in existing TEST
  // drafts. Keep any completed orders and every other day's progress intact.
  const DAY03_V45_MIGRATION='mistera-day03-v45-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[2]?.specialExperience==='combo-bembos-v43' && !getJSON(DAY03_V45_MIGRATION)) {
    const day03=content.days[2];
    if (day03?.specialExperience==='combo-bembos-v43' && day03.combo) {
      day03.combo.voucherMessage=seed.days[2].combo.voucherMessage;
      day03.combo.extras=clone(seed.days[2].combo.extras);
      delete day03.combo.disclaimer;
      const voucher=day03.blocks?.find(b=>b.id==='d03-vale');
      if(voucher) voucher.body=seed.days[2].blocks.find(b=>b.id==='d03-vale').body;
      putJSON(CONFIG_KEY,content);
    }
    putJSON(DAY03_V45_MIGRATION,{version:45,at:Date.now()});
  }
  // V47: only replace a stale TEST Day04 local draft once. Preserve all other days and progress.
  const DAY04_V47_MIGRATION='mistera-day04-v47-migrated';
  if(document.documentElement.classList.contains('mistera-test-drafts') &&
     seed.days[3]?.specialExperience==='secret-day04-v47' && !getJSON(DAY04_V47_MIGRATION)){
    if(content.days[3]?.specialExperience!=='secret-day04-v47'){
      content.days[3]=clone(seed.days[3]);
      putJSON(CONFIG_KEY,content);
    }
    putJSON(DAY04_V47_MIGRATION,{version:47,at:Date.now()});
  }
  // V49: only refresh the old Day05 local draft in PIN-protected TEST.
  // Existing states and all other days are untouched.
  const DAY05_V49_MIGRATION = 'mistera-day05-v49-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[4]?.specialExperience === 'anniversary-day05-v49' &&
      !getJSON(DAY05_V49_MIGRATION)) {
    content.days[4] = clone(seed.days[4]);
    putJSON(CONFIG_KEY, content);
    putJSON(DAY05_V49_MIGRATION, {version:49, at:Date.now()});
  }
  // V52: update only the Day06 TEST draft; never touch other days or progress.
  const DAY06_V52_MIGRATION = 'mistera-day06-v52-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[5]?.specialExperience === 'three-hearts-day06-v52' &&
      !getJSON(DAY06_V52_MIGRATION)) {
    content.days[5] = clone(seed.days[5]);
    putJSON(CONFIG_KEY, content);
    putJSON(DAY06_V52_MIGRATION, {version:52, at:Date.now()});
  }
  // V54: refresh only Day07 on protected TEST; never overwrite prior days or gift progress.
  const DAY07_V54_MIGRATION = 'mistera-day07-v54-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[6]?.specialExperience === 'secret-day07-v54' &&
      !getJSON(DAY07_V54_MIGRATION)) {
    content.days[6] = clone(seed.days[6]);
    putJSON(CONFIG_KEY, content);
    putJSON(DAY07_V54_MIGRATION, {version:54, at:Date.now()});
  }
  // V56: refresh only Day08 in the protected TEST preview; no other day or progress changes.
  const DAY08_V56_MIGRATION = 'mistera-day08-v56-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[7]?.specialExperience === 'secret-day08-v56' &&
      !getJSON(DAY08_V56_MIGRATION)) {
    content.days[7] = clone(seed.days[7]);
    putJSON(CONFIG_KEY, content);
    putJSON(DAY08_V56_MIGRATION, {version:56, at:Date.now()});
  }
  // V58: refresh only Day09 in protected TEST. Do not overwrite days 01-08 or progress.
  const DAY09_V58_MIGRATION = 'mistera-day09-v58-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[8]?.specialExperience === 'secret-day09-v58' &&
      !getJSON(DAY09_V58_MIGRATION)) {
    content.days[8] = clone(seed.days[8]);
    putJSON(CONFIG_KEY, content);
    putJSON(DAY09_V58_MIGRATION, {version:58, at:Date.now()});
  }
  // V60: refresh only the Day10 draft in PIN-protected TEST; preserve all other days and progress.
  const DAY10_V60_MIGRATION = 'mistera-day10-v60-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[9]?.specialExperience === 'secret-day10-v60' &&
      !getJSON(DAY10_V60_MIGRATION)) {
    content.days[9] = clone(seed.days[9]);
    putJSON(CONFIG_KEY, content);
    putJSON(DAY10_V60_MIGRATION, {version:60, at:Date.now()});
  }
  // V62: replace only a stale Day11 editor entry in PIN-protected TEST.
  // All other days, progress receipts and published content remain untouched.
  const DAY11_V62_MIGRATION = 'mistera-day11-v62-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[10]?.specialExperience === 'secret-day11-v62' &&
      !getJSON(DAY11_V62_MIGRATION)) {
    content.days[10] = clone(seed.days[10]);
    putJSON(CONFIG_KEY, content);
    putJSON(DAY11_V62_MIGRATION, {version:62, at:Date.now()});
  }
  // V64: refresh only Day12 in PIN-protected TEST, without touching prior days or progress.
  const DAY12_V64_MIGRATION = 'mistera-day12-v64-migrated';
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[11]?.specialExperience === 'secret-day12-v64' &&
      !getJSON(DAY12_V64_MIGRATION)) {
    content.days[11] = clone(seed.days[11]);
    putJSON(CONFIG_KEY, content);
    putJSON(DAY12_V64_MIGRATION, {version:64, at:Date.now()});
  }
  // V66: refresh Day13 only in protected TEST; previous days and progress are untouched.
  const DAY13_V66_MIGRATION='mistera-day13-v66-migrated';
  if(document.documentElement.classList.contains('mistera-test-drafts') &&
     seed.days[12]?.specialExperience==='secret-day13-v66' && !getJSON(DAY13_V66_MIGRATION)){
    content.days[12]=clone(seed.days[12]);
    putJSON(CONFIG_KEY,content);
    putJSON(DAY13_V66_MIGRATION,{version:66,at:Date.now()});
  }
  // V69: refresh only the new Day14 entry in protected TEST, never any older day or progress.
  const DAY14_V69_MIGRATION='mistera-day14-v69-migrated';
  if(document.documentElement.classList.contains('mistera-test-drafts') &&
     seed.days[13]?.specialExperience==='secret-day14-v69' && !getJSON(DAY14_V69_MIGRATION)){
    content.days[13]=clone(seed.days[13]);
    putJSON(CONFIG_KEY,content);
    putJSON(DAY14_V69_MIGRATION,{version:69,at:Date.now()});
  }
  // V71: install the approved nine-scene Day15 story only in private TEST.
  // Never replace earlier-day records or any existing progress receipts.
  const DAY15_V71_MIGRATION='mistera-day15-v71-migrated';
  if(document.documentElement.classList.contains('mistera-test-drafts') &&
     seed.days[14]?.specialExperience==='nessa-birthday-day15-v71' && !getJSON(DAY15_V71_MIGRATION)){
    content.days[14]=clone(seed.days[14]);
    putJSON(CONFIG_KEY,content);
    putJSON(DAY15_V71_MIGRATION,{version:71,at:Date.now()});
  }
  // V73: one-time recipient promotion for Day15 only. Existing PRD browsers
  // may have cached a BORRADOR catalog from V70. Never reset other days or progress.
  const DAY15_V73_PROMOTION='mistera-day15-v73-published';
  if(seed.days[14]?.publicationStatus==='PUBLICADO' &&
     seed.days[14]?.specialExperience==='nessa-birthday-day15-v71' &&
     !getJSON(DAY15_V73_PROMOTION)){
    content.days[14]=clone(seed.days[14]);
    if(putJSON(CONFIG_KEY,content))
      putJSON(DAY15_V73_PROMOTION,{version:73,at:Date.now()});
  }
  // V74: install the approved Day16 riddle only in PIN-protected TEST.
  // Existing progress (including other days) is never reset or overwritten.
  const DAY16_V74_MIGRATION='mistera-day16-v74-migrated';
  // V75: older browsers may keep a stale puzzle even after the original migration receipt.
  // Repair only a missing/wrong Day16 experience; leave valid local edits and all progress alone.
  const staleDay16=content.days[15]?.specialExperience!=='secret-day16-v74' ||
    !content.days[15]?.day16 || !Array.isArray(content.days[15].day16.hints) ||
    content.days[15].day16.hints.length!==2;
  if(document.documentElement.classList.contains('mistera-test-drafts') &&
     seed.days[15]?.specialExperience==='secret-day16-v74' &&
     (!getJSON(DAY16_V74_MIGRATION) || staleDay16)){
    content.days[15]=clone(seed.days[15]);
    if(putJSON(CONFIG_KEY,content))
      putJSON(DAY16_V74_MIGRATION,{version:74,at:Date.now()});
  }
  // V77: promote exactly Day16 for recipient browsers with an older cached draft.
  // No reset of progress, no changes to any earlier/later day, and TEST's editor stays isolated.
  if(!document.documentElement.classList.contains('mistera-test-drafts') &&
     seed.days[15]?.publicationStatus==='PUBLICADO' &&
     seed.days[15]?.specialExperience==='secret-day16-v74' &&
     (content.days[15]?.publicationStatus!=='PUBLICADO' ||
      content.days[15]?.specialExperience!=='secret-day16-v74' ||
      !content.days[15]?.day16)){
    content.days[15]=clone(seed.days[15]);
    putJSON(CONFIG_KEY,content);
  }
  // V78: replace only a stale Day17 editorial record in the protected TEST browser.
  // The Day17 view also reads the seed directly, protecting against late cloud overwrites.
  if (document.documentElement.classList.contains('mistera-test-drafts') &&
      seed.days[16]?.specialExperience==='secret-day17-v78' &&
      (content.days[16]?.specialExperience!=='secret-day17-v78' ||
       !Array.isArray(content.days[16]?.day17?.hints) ||
       content.days[16]?.day17?.hints?.length!==2)) {
    content.days[16]=clone(seed.days[16]);
    putJSON(CONFIG_KEY,content);
  }
  // V79: recipient promotion for Day17 only. An older PRD browser can still hold
  // an unpublished Day17 in localStorage. Never overwrite progress or other days.
  // The actual Day17 render also reads the immutable shipped seed to survive late cloud refreshes.
  if(seed.days[16]?.publicationStatus==='PUBLICADO' &&
     seed.days[16]?.specialExperience==='secret-day17-v78' &&
     (content.days[16]?.publicationStatus!=='PUBLICADO' ||
      content.days[16]?.specialExperience!=='secret-day17-v78' ||
      JSON.stringify(content.days[16]?.day17)!==JSON.stringify(seed.days[16].day17))) {
    content.days[16]=clone(seed.days[16]);
    putJSON(CONFIG_KEY,content);
  }
  // V81: on the approved PRD or private TEST, repair only stale Day18 editorial content.
  // Never modify Day01-17 records, any progress receipt, or the D1 identity.
  if(seed.days[17]?.specialExperience==='secret-day18-v80' &&
     (seed.days[17]?.publicationStatus==='PUBLICADO' ||
       (document.documentElement.classList.contains('mistera-test-drafts') &&
        seed.days[17]?.publicationStatus==='BORRADOR')) &&
     (content.days[17]?.publicationStatus!==seed.days[17].publicationStatus ||
      content.days[17]?.specialExperience!=='secret-day18-v80' ||
      JSON.stringify(content.days[17]?.day18)!==JSON.stringify(seed.days[17].day18))){
    content.days[17]=clone(seed.days[17]);
    putJSON(CONFIG_KEY,content);
  }
  // V83: synchronize only Days19-23 with their published or PIN-protected draft seed.
  // Never alter progress, unrelated days, D1, or the owner's surprise contents.
  let updatedV83=false;
  for(let i=18;i<=22;i++){
    const reference=seed.days[i];
    const approved=reference?.publicationStatus==='PUBLICADO' ||
      (document.documentElement.classList.contains('mistera-test-drafts') &&
       reference?.publicationStatus==='BORRADOR');
    if(!approved || reference?.specialExperience!=='simple-gift-days19-23-v82')continue;
    if(content.days[i]?.specialExperience!==reference.specialExperience ||
       content.days[i]?.publicationStatus!==reference.publicationStatus ||
       JSON.stringify(content.days[i]?.simpleGift)!==JSON.stringify(reference.simpleGift)){
      content.days[i]=clone(reference);
      updatedV83=true;
    }
  }
  if(updatedV83)putJSON(CONFIG_KEY,content);
  // V85: migrate only Day24's approved editorial record from an old TEST/browser copy.
  // Never write a completion receipt or modify any other calendar day or D1.
  if(seed.days[23]?.specialExperience==='night-before-christmas-day24-v84' &&
     (seed.days[23]?.publicationStatus==='PUBLICADO' ||
       (document.documentElement.classList.contains('mistera-test-drafts') &&
        seed.days[23]?.publicationStatus==='BORRADOR')) &&
     (content.days[23]?.specialExperience!==seed.days[23].specialExperience ||
      content.days[23]?.publicationStatus!==seed.days[23].publicationStatus ||
      JSON.stringify(content.days[23]?.day24)!==JSON.stringify(seed.days[23].day24))){
    content.days[23]=clone(seed.days[23]);
    putJSON(CONFIG_KEY,content);
  }
  let progress=getJSON(PROGRESS_KEY)||{};
  if(!progress||typeof progress!=='object'||Array.isArray(progress))progress={};
  const api={
    get(day){return content.days[day-1]||null;},
    list(){return content.days;},
    getAll(){return clone(content);},
    getSeed(day){return clone(seed.days[day-1]);},
    saveDay(day,value){
      if(!Number.isInteger(day)||day<1||day>25||!value||!Array.isArray(value.blocks))throw Error('Datos de sorpresa no válidos.');
      const record=value;record.day=day;
      const ids=new Set();for(const b of record.blocks){if(!b.id||ids.has(b.id))throw Error('Cada bloque necesita un identificador único.');ids.add(b.id);}
      content.days[day-1]=record;
      if(!putJSON(CONFIG_KEY,content))throw Error('No se pudo guardar. Comprueba el almacenamiento del navegador.');
      window.dispatchEvent(new CustomEvent('mistera:surprises-saved',{detail:{day}}));
    },
    saveAll(value){if(!valid(value))throw Error('El archivo debe contener exactamente 25 sorpresas, ordenadas del 1 al 25.');
      content=clone(value);if(!putJSON(CONFIG_KEY,content))throw Error('No se pudo importar el plan.');
      window.dispatchEvent(new CustomEvent('mistera:surprises-saved',{detail:{day:0}}));
    },
    resetDay(day){api.saveDay(day,seed.days[day-1]);},
    getProgress(day){return progress[String(day)]||{};},
    getAllProgress(){return clone(progress);},
    importProgress(next){
      if(!next||typeof next!=='object'||Array.isArray(next))return;
      for(const [day,states] of Object.entries(next)){
        if(!/^([1-9]|1[0-9]|2[0-5])$/.test(day)||!states||typeof states!=='object')continue;
        progress[day]||={};
        for(const [id,value] of Object.entries(states)){
          if(id==='d02-hints'){progress[day][id]=Math.min(3,Math.max(0,Number(progress[day][id])||0,Number(value)||0));}
          else if(value && !progress[day][id])progress[day][id]=value;
        }
      }
      putJSON(PROGRESS_KEY,progress);
      window.dispatchEvent(new Event('mistera:progress-merged'));
    },
    replaceProgressFromLink(next){
      // Only for an explicit account/device pairing. Remote history is the
      // source of truth; do not mix a different local account into D1.
      if(!next||typeof next!=='object'||Array.isArray(next))return false;
      progress={};
      api.importProgress(next);
      return true;
    },
    applyPublished(next){
      if(!valid(next))return false;
      // Public content is refreshed quietly on every entry and never clears progress.
      // Local editorial overrides are kept only in the editor, not on the public villa.
      content=clone(next);
      return true;
    },
    isCompleted(day,blockId){return !!api.getProgress(day)[blockId];},
    complete(day,blockId,details=true){
      const k=String(day);if(!progress[k])progress[k]={};progress[k][blockId]=details;
      putJSON(PROGRESS_KEY,progress);
      window.dispatchEvent(new CustomEvent('mistera:surprise-progress',{detail:{day,blockId,details}}));
    },
    isOpened(day){try{const suffix=new URLSearchParams(location.search).get('mistera-pruebas')==='1'?'-test':'';return day===25?localStorage.getItem('mistera-escena-v5-final'+suffix)==='yes':JSON.parse(localStorage.getItem('mistera-escena-v5-opened'+suffix)||'[]').includes(day);}catch{return false;}},
    isRewardAvailable(day,block){return api.isOpened(day)&&(!block.requires||api.isCompleted(day,block.requires));},
    resetProgress(){progress={};try{localStorage.removeItem(PROGRESS_KEY);}catch(_){}window.dispatchEvent(new Event('mistera:surprises-progress-reset'));},
    isRedeemed(day,id){return !!api.getProgress(day)[`redeemed:${id}`];},
    redeem(day,id){api.complete(day,`redeemed:${id}`,{at:new Date().toISOString()});},
    isDraftOnly(){return true;},
    configKey:CONFIG_KEY,
    progressKey:PROGRESS_KEY
  };
  let dbPromise;
  function database(){
    if(dbPromise)return dbPromise;
    dbPromise=new Promise(resolve=>{
      try{const req=indexedDB.open(DB_NAME,1);
        req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('files'))req.result.createObjectStore('files',{keyPath:'id'});};
        req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);
      }catch{resolve(null);}
    });return dbPromise;
  }
  api.putMedia=async(file)=>{
    if(!(file instanceof Blob))throw Error('El archivo es inválido.');
    if(file.size>160*1024*1024)throw Error('El archivo supera 160 MiB. Optimiza el video antes de añadirlo.');
    const db=await database();if(!db)throw Error('El navegador no admite el almacenamiento de multimedia.');
    const id='asset:'+((crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`));
    return new Promise((resolve,reject)=>{
      try{const tx=db.transaction('files','readwrite');tx.objectStore('files').put({id,blob:file,mime:file.type,name:file.name||'archivo',at:Date.now()});
      tx.oncomplete=()=>resolve(id);tx.onerror=()=>reject(new Error('No se pudo guardar multimedia; revisa el espacio disponible.'));
      }catch(error){reject(error);}
    });
  };
  api.mediaBlob=async(id)=>{
    if(typeof id!=='string'||!id.startsWith('asset:'))return null;
    const db=await database();if(!db)return null;
    return new Promise(resolve=>{try{const tx=db.transaction('files','readonly'),req=tx.objectStore('files').get(id);
      req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null);
    }catch{resolve(null);}});
  };
  api.deleteMedia=async(id)=>{const db=await database();if(!db)return;
    await new Promise(resolve=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').delete(id);tx.oncomplete=resolve;tx.onerror=resolve;});
  };
  api.mediaURL=async(reference)=>{
    if(!reference||typeof reference!=='string')return '';
    if(reference.startsWith('asset:')){const item=await api.mediaBlob(reference);return item?.blob?URL.createObjectURL(item.blob):'';}
    // No javascript:, data:, file: or untrusted URI schemes.
    if(/^https:\/\//i.test(reference)||/^(?:assets|content)\/[\w.\-/]+$/.test(reference))return reference;
    return '';
  };
  window.MisteraSurprises=api;
})();

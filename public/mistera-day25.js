/* MISTERA V86 — The last surprise. One private, independent Day25 scene.
 * Does not change the tree, fireworks, global music settings or earlier gifts.
 * The actual personal video will be supplied later; no placeholder media exists.
 */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;
  const DAY = 25;
  const EXPERIENCE = 'true-finale-day25-v86';
  const PRIVATE_VIDEO = '/api/private/day25-video';
  const HINT_RECEIPT = 'd25-hint-v88-';
  let active = null;
  const make = (tag, cls = '', text) => {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text !== undefined) element.textContent = String(text);
    return element;
  };
  const btn = (label, handler, extra = '') => {
    const el = make('button','m33-btn m16-action m25-action ' + extra,label);
    el.type = 'button';
    el.addEventListener('click',handler);
    return el;
  };
  const live = ctx => active === ctx && ctx.host.isConnected;
  const read = (ctx, key) => ctx.preview ? ctx.previewProgress[key] : Store.getProgress(DAY)[key];
  function save(ctx, key, data = {at:Date.now()}) {
    if (!live(ctx) || read(ctx,key)) return;
    if (ctx.preview) ctx.previewProgress[key] = data;
    else Store.complete(DAY,key,data);
  }
  const videoAvailable = ctx => ctx.data.video?.ready === true && ctx.data.video?.src === PRIVATE_VIDEO;
  const testOnly = ctx => !videoAvailable(ctx) &&
    document.documentElement.classList.contains('mistera-test-drafts') &&
    new URLSearchParams(location.search).get('mistera-pruebas') === '1';
  const simulated = ctx => testOnly(ctx) && !!read(ctx,'d25-qa-simulated');
  const watched = ctx => videoAvailable(ctx) && !!read(ctx,'d25-video-watched');
  const mayContinue = ctx => watched(ctx) || simulated(ctx);
  function paragraph(line) {
    const p = make('p','m16-paragraph m25-paragraph');
    const parts=String(line).split('**');
    for(let i=0;i<parts.length;i++) {
      if(!parts[i]) continue;
      if(i%2) p.append(make('strong','',parts[i]));
      else p.append(document.createTextNode(parts[i]));
    }
    return p;
  }
  function card(name, paragraphs=[]) {
    const el=make('article','m33-riddle-letter m16-paper m25-paper m25-'+name);
    paragraphs.forEach(line=>el.append(paragraph(line)));
    return el;
  }
  function releaseAudio(ctx) {
    const state=ctx.audioHold;
    if(!state)return;
    ctx.audioHold=null;
    const a=state.manager;
    if(!a)return;
    // Restore the original enabled preference/volume: never toggle global saved settings.
    a._misteraSuspended=state.wasSuspended || document.hidden;
    if(a._v17AmbientBus && a.context && !a._misteraSuspended)
      a._v17AmbientBus.gain.value=a.ambientMusicEnabled ? a.ambientMusicVolume : 0;
    if(!a._misteraSuspended && a.ambientMusicEnabled) {
      if(state.musicWasPlaying && a.music?.paused) a._playMusicIfPossible?.(false);
      if(state.fireplaceWasPlaying) a.fireplace?.start?.();
    }
  }
  function holdAudio(ctx) {
    if(ctx.audioHold)return;
    const a=window.__misteraAudio;
    if(!a)return;
    ctx.audioHold={manager:a,wasSuspended:!!a._misteraSuspended,
      musicWasPlaying:!!a.music && !a.music.paused,
      fireplaceWasPlaying:!!a.fireplace?.element && !a.fireplace.element.paused};
    a._misteraSuspended=true;
    a._cancelFade?.();
    a.music?.pause?.();
    a.fireplace?.stop?.();
    clearTimeout(a._v17WindTimer);a._v17WindTimer=0;
    if(a._v17AmbientBus && a.context){
      a._v17AmbientBus.gain.cancelScheduledValues?.(a.context.currentTime);
      a._v17AmbientBus.gain.value=0;
    }
  }
  function stopPlayback(ctx) {
    if(ctx.player) {
      const player=ctx.player;
      ctx.player=null;
      try{player.pause();}catch(_){}
      player.removeAttribute('src');
      try{player.load();}catch(_){}
    }
    releaseAudio(ctx);
  }
  function present(ctx, stage) {
    if(!live(ctx))return;
    stopPlayback(ctx);
    const root=make('section','m25-root');root.append(stage);
    ctx.host.replaceChildren(root);
    const dialog=ctx.host.closest?.('#surprise-dialog');
    if(dialog)dialog.scrollTop=0;
  }
  function welcome(ctx) {
    const paper=card('welcome',ctx.data.welcome);
    paper.append(btn(ctx.data.labels.start,()=>{
      save(ctx,'d25-welcome-complete');
      save(ctx,'d25-video-entered');
      render(ctx);
    }));
    present(ctx,paper);
  }
  function video(ctx) {
    const paper=card('video');
    const container=make('div','m25-video-container');
    const canPlay=videoAvailable(ctx);
    let player=null;
    if(canPlay){
      player=make('video','m25-video-player');
      player.controls=true;player.preload='none';player.playsInline=true;
      player.setAttribute('playsinline','');
      player.setAttribute('webkit-playsinline','');
      player.setAttribute('controlsList','nodownload');
      player.setAttribute('aria-label','Mensaje personal');
      // V87: only the PIN-protected TEST preview can request early playback.
      // Production never carries this query unless the private test class exists.
      const videoQaPreview=document.documentElement.classList.contains('mistera-test-drafts') &&
        new URLSearchParams(location.search).get('mistera-pruebas')==='1';
      player.src=PRIVATE_VIDEO+(videoQaPreview?'?mistera-pruebas=1':'');
      player.addEventListener('playing',()=>{if(live(ctx))holdAudio(ctx);});
      player.addEventListener('pause',()=>releaseAudio(ctx));
      player.addEventListener('ended',()=>{
        releaseAudio(ctx);
        if(!live(ctx))return;
        save(ctx,'d25-video-watched',{ended:true,at:Date.now()});
        next.hidden=false;
      });
      player.addEventListener('error',()=>releaseAudio(ctx));
      container.append(player);
    }else{
      const pending=make('div','m25-video-pending','Video personal pendiente de incorporar');
      pending.setAttribute('role','status');
      container.append(pending);
    }
    paper.append(container);
    const next=btn(ctx.data.labels.gift,()=>{
      if(!live(ctx)||!mayContinue(ctx))return;
      save(ctx,'d25-search-entered');
      // V96: redisplay the approved search and saved hints on EVERY visit,
      // even when d25-found was recorded. Only the found button opens the finale.
      search(ctx);
    });
    next.hidden=!mayContinue(ctx);
    paper.append(next);
    // Explicit private QA only. Does NOT forge a video-ended receipt.
    if(testOnly(ctx)){
      const simulation=btn('Simular final de video (solo TEST)',()=>{
        if(!live(ctx))return;
        save(ctx,'d25-qa-simulated',{testOnly:true,at:Date.now()});
        next.hidden=false;
        simulation.hidden=true;
      },'m25-qa-only');
      simulation.hidden=simulated(ctx);
      paper.append(simulation);
    }
    present(ctx,paper);
    if(player)ctx.player=player;
  }
  function hintsCount(ctx) {
    let n=0;
    while(n<3&&read(ctx,HINT_RECEIPT+(n+1)))n++;
    return n;
  }
  function search(ctx) {
    if(!mayContinue(ctx))return video(ctx);
    const paper=card('search',ctx.data.search);
    const hints=make('div','m33-hint-list m16-hints m25-hints');
    hints.setAttribute('aria-live','polite');
    hints.hidden=hintsCount(ctx)===0;
    const addHint=index=>{
      const p=make('p','m33-hint-note m16-hint m25-hint',ctx.data.hints[index]);
      p.dataset.hint=String(index+1);hints.append(p);hints.hidden=false;
    };
    for(let i=0;i<hintsCount(ctx);i++)addHint(i);
    paper.append(hints);
    const actions=make('div','m33-riddle-actions m16-actions m25-actions');
    const hintButton=btn(ctx.data.labels.hint,()=>{
      if(!live(ctx))return;
      const count=hintsCount(ctx);
      if(count>=3)return;
      save(ctx,HINT_RECEIPT+(count+1));
      addHint(count);
      if(count===2)hintButton.hidden=true;
    },'m33-hint-button m25-help');
    hintButton.hidden=hintsCount(ctx)===3;
    const found=btn(ctx.data.labels.found,()=>{
      if(!live(ctx)||!mayContinue(ctx))return;
      save(ctx,'d25-found',{found:true,at:Date.now()});
      save(ctx,'d25-discovery',{found:true,at:Date.now()});
      save(ctx,'d25-final-reached');
      render(ctx);
    },'m33-found-button m25-found');
    actions.append(hintButton,found);paper.append(actions);
    present(ctx,paper);
  }
  function finale(ctx) {
    if(!mayContinue(ctx)||!read(ctx,'d25-found'))return video(ctx);
    present(ctx,card('final',ctx.data.final));
  }
  function render(ctx) {
    if(!live(ctx))return;
    if(read(ctx,'d25-found')&&mayContinue(ctx))return finale(ctx);
    if(read(ctx,'d25-search-entered')&&mayContinue(ctx))return search(ctx);
    if(read(ctx,'d25-video-entered'))return video(ctx);
    welcome(ctx);
  }
  function mount(day,host,record,options={}) {
    if(day!==DAY || !host || record?.specialExperience!==EXPERIENCE) return false;
    const d=record.day25;
    if(!d || !Array.isArray(d.welcome)||d.welcome.length!==4 ||
       !Array.isArray(d.search)||d.search.length!==3 ||
       !Array.isArray(d.hints)||d.hints.length!==3 ||
       !Array.isArray(d.final)||d.final.length!==6 ||
       !d.video || !d.labels || !['start','gift','hint','found'].every(k=>typeof d.labels[k]==='string'))return false;
    stop();
    const ctx={host,data:d,preview:!!options.preview,previewProgress:options.previewProgress||{},player:null,audioHold:null};
    ctx.visibility=()=>{if(document.hidden && ctx.player){try{ctx.player.pause();}catch(_){} releaseAudio(ctx);}};
    document.addEventListener('visibilitychange',ctx.visibility);
    active=ctx;
    // V88: the special tree scene has its own exact festive heading.
    const kicker=host.closest?.('#surprise-dialog')?.querySelector?.('#dialog-kicker');
    if(kicker) kicker.textContent='FELIZ NAVIDAD';
    // V89: opening the tree must never skip the personal video just because
    // the search or the physical gift was completed on an earlier visit.
    // Keep durable receipts untouched; they still resume search/finale AFTER
    // the visitor explicitly continues from the video screen.
    const returning=!!(read(ctx,'d25-video-entered') ||
      read(ctx,'d25-search-entered') || read(ctx,'d25-found'));
    if(returning) video(ctx);
    else welcome(ctx);
    return true;
  }
  function stop(){
    const old=active;if(!old)return;
    active=null;
    document.removeEventListener('visibilitychange',old.visibility);
    stopPlayback(old);
  }
  window.MisteraDay25={mount,stop};
})();

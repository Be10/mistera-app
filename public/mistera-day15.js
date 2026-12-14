/* MISTERA V71 — Day15 only: nine user-approved paintings and Nessita's birthday letter. */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;
  let active = null;
  const make = (tag, classes = '', text) => {
    const el = document.createElement(tag);
    if (classes) el.className = classes;
    if (text !== undefined) el.textContent = String(text);
    return el;
  };
  const action = (text, handler, secondary = false) => {
    const el = make('button', `m33-btn m15-action${secondary ? ' m15-action--secondary' : ''}`, text);
    el.type = 'button';
    el.addEventListener('click', handler);
    return el;
  };
  const alive = ctx => active === ctx && ctx.host.isConnected;
  const getProgress = ctx => ctx.preview ? ctx.previewProgress : Store.getProgress(ctx.day);
  const normalize = raw => {
    if (!raw || typeof raw !== 'object') return {phase:'welcome'};
    if (raw.phase === 'scene') {
      const scene = Number(raw.scene);
      return {phase:'scene', scene:Number.isInteger(scene) ? Math.max(1, Math.min(9, scene)) : 1};
    }
    if (['welcome','transition','letter','final'].includes(raw.phase)) return {phase:raw.phase};
    return {phase:'welcome'};
  };
  function view(ctx) { return normalize(getProgress(ctx)['d15-current-view']); }
  function saveView(ctx, state) {
    if (!alive(ctx)) return;
    const prior = view(ctx);
    if (prior.phase === state.phase && prior.scene === state.scene) return;
    const value = {...state,at:Date.now()};
    if (ctx.preview) ctx.previewProgress['d15-current-view'] = value;
    else Store.complete(ctx.day, 'd15-current-view', value);
  }
  function clearPending(ctx) {
    if (ctx.pending !== null) {
      clearTimeout(ctx.pending);
      ctx.pending = null;
    }
  }
  function navigate(ctx, state) {
    if (!alive(ctx)) return;
    clearPending(ctx);
    saveView(ctx, state);
    render(ctx);
  }
  // Reuse the existing MISTERA dialog as the sole vertical scrolling container.
  function present(ctx, card) {
    if (!alive(ctx)) return;
    const root = make('section', 'm15-root');
    root.append(card);
    ctx.host.replaceChildren(root);
    const dialog = ctx.host.closest?.('#surprise-dialog');
    if (dialog) dialog.scrollTop = 0;
  }
  function paragraph(markdown, classes = 'm15-paragraph') {
    const p = make('p', classes);
    // Only the approved letter's **bold** syntax is parsed; no innerHTML or user markup.
    const parts = String(markdown).split('**');
    parts.forEach((part, i) => {
      if (!part) return;
      if (i % 2) p.append(make('strong', '', part));
      else p.append(document.createTextNode(part));
    });
    return p;
  }
  function paper(kind = 'paper') { return make('article', `m33-riddle-letter m15-paper m15-${kind}`); }
  function welcome(ctx) {
    const card = paper('welcome');
    for (const [i, line] of ctx.data.intro.entries()) {
      card.append(paragraph((i===0 || i===3) ? `**${line}**` : line));
    }
    card.append(action(ctx.data.labels.start, () => navigate(ctx,{phase:'scene',scene:1})));
    present(ctx,card);
  }
  function scene(ctx, index) {
    const data = ctx.data.scenes[index-1];
    const card = paper('scene');
    const image = make('img', 'm15-illustration');
    image.src = data.image;
    image.alt = data.title;
    image.width = 941;
    image.height = 1672;
    image.decoding = 'async';
    image.loading = 'eager';
    image.draggable = false;
    const figure = make('figure','m15-figure');
    figure.append(image);
    card.append(figure);
    // V72: show only the full illustration and approved narration; no counters or titles.
    card.append(paragraph(data.body,'m15-scene-narration'));
    const nav = make('div','m15-actions m15-scene-actions');
    nav.append(action(`← ${ctx.data.labels.back}`, () => navigate(ctx,index===1?{phase:'welcome'}:{phase:'scene',scene:index-1}),true));
    nav.append(action(index===9?ctx.data.labels.continue:`${ctx.data.labels.next} →`,
      () => navigate(ctx,index===9?{phase:'transition'}:{phase:'scene',scene:index+1})));
    card.append(nav);
    present(ctx,card);
  }
  function envelope() {
    const wrap = make('div','m15-envelope');
    wrap.setAttribute('aria-hidden','true');
    const sheet = make('div','m15-envelope-sheet');
    sheet.append(make('span','m15-envelope-sheet-paw','🐾'));
    wrap.append(sheet,make('div','m15-envelope-back'),make('div','m15-envelope-front'),make('div','m15-envelope-flap'));
    wrap.append(make('span','m15-envelope-seal','🐾'));
    return wrap;
  }
  function transition(ctx) {
    const card = paper('transition');
    for (const [i,line] of ctx.data.transition.entries())
      card.append(paragraph((i===0 || i===2)?`**${line}**`:line));
    const graphic = envelope();
    card.append(graphic);
    const open = action(ctx.data.labels.openLetter, () => {
      if (!alive(ctx) || ctx.pending!==null) return;
      graphic.classList.add('m15-envelope--opening');
      open.disabled = true;
      // A one-off transition delay, never a reading timer or automatic scene advance.
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      ctx.pending = setTimeout(() => {
        ctx.pending = null;
        if (alive(ctx)) navigate(ctx,{phase:'letter'});
      },reduced?0:930);
    });
    card.append(open);
    const back = make('div','m15-text-nav');
    back.append(action(`← ${ctx.data.labels.back}`,()=>navigate(ctx,{phase:'scene',scene:9}),true));
    card.append(back);
    present(ctx,card);
  }
  function letter(ctx) {
    const card = paper('letter');
    const top = make('div','m15-text-nav');
    top.append(action(`← ${ctx.data.labels.return}`,()=>navigate(ctx,{phase:'transition'}),true));
    card.append(top);
    const sheet = make('div','m15-letter-sheet');
    ctx.data.letter.forEach((line,i) => {
      const p = paragraph(line,'m15-letter-paragraph');
      if (i===ctx.data.letter.length-1) p.classList.add('m15-letter-signature');
      sheet.append(p);
    });
    // This is intentionally AFTER the signature and requires reaching the letter's end.
    sheet.append(action(ctx.data.labels.lastSurprise,()=>navigate(ctx,{phase:'final'})));
    card.append(sheet);
    present(ctx,card);
  }
  function final(ctx) {
    const card = paper('final');
    card.append(paragraph(ctx.data.final));
    const nav = make('div','m15-text-nav');
    nav.append(action(`← ${ctx.data.labels.return}`,()=>navigate(ctx,{phase:'letter'}),true));
    card.append(nav);
    present(ctx,card);
  }
  function render(ctx) {
    if (!alive(ctx)) return;
    const state=view(ctx);
    if (state.phase==='scene') return scene(ctx,state.scene);
    if (state.phase==='transition') return transition(ctx);
    if (state.phase==='letter') return letter(ctx);
    if (state.phase==='final') return final(ctx);
    return welcome(ctx);
  }
  function mount(day,host,record,options={}) {
    if (day!==15 || !host || record?.specialExperience!=='nessa-birthday-day15-v71') return false;
    const data=record.day15;
    const valid = data && Array.isArray(data.intro) && data.intro.length===4 &&
      Array.isArray(data.scenes) && data.scenes.length===9 &&
      data.scenes.every((s,i)=>s && typeof s.title==='string' && typeof s.body==='string' &&
        s.image===`assets/sorpresas/dia-15/escena-${String(i+1).padStart(2,'0')}.webp`) &&
      Array.isArray(data.transition) && data.transition.length===3 &&
      Array.isArray(data.letter) && data.letter.length===14 &&
      data.letter.every(s=>typeof s==='string') && typeof data.final==='string' &&
      data.labels && ['start','next','back','continue','openLetter','lastSurprise','return']
        .every(k=>typeof data.labels[k]==='string');
    if(!valid) return false;
    stop();
    const ctx={day,host,data,preview:!!options.preview,previewProgress:options.previewProgress||{},pending:null};
    active=ctx;
    render(ctx);
    return true;
  }
  function stop() {
    if (active) clearPending(active);
    active=null;
  }
  window.MisteraDay15={mount,stop};
})();

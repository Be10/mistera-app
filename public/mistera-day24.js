/* MISTERA V84 — Day 24 exclusively. The immutable V83 experiences are untouched.
 * All prose comes from the owner's approved Night-before-Christmas text.
 * No other surprise, future day, added narrative or gift identity is rendered.
 */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;
  const EXPERIENCE = 'night-before-christmas-day24-v84';
  const DAY = 24;
  const ORDER = ['welcome','message1','message2','message3','envelope','letter','gift','final'];
  let active = null;
  const make = (tag, cls = '', text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = String(text);
    return el;
  };
  const button = (text, onClick, secondary = false) => {
    const el = make('button', 'm33-btn m15-action m24-action' + (secondary ? ' m15-action--secondary m24-secondary' : ''), text);
    el.type = 'button';
    el.addEventListener('click', onClick);
    return el;
  };
  const alive = ctx => active === ctx && ctx.host.isConnected;
  const read = (ctx, key) => ctx.preview ? ctx.previewProgress[key] : Store.getProgress(DAY)[key];
  const save = (ctx, key, value) => {
    if (!alive(ctx)) return;
    if (ctx.preview) ctx.previewProgress[key] = value;
    else Store.complete(DAY, key, value);
  };
  const found = ctx => !!read(ctx, 'd24-found');
  const state = ctx => {
    const raw = read(ctx, 'd24-current-view');
    const phase = raw && typeof raw === 'object' ? raw.phase : null;
    if (ORDER.includes(phase)) return phase;
    // Monotonic checkpoints survive cloud merging of older current-view receipts.
    for (const step of [...ORDER].reverse()) if (read(ctx, 'd24-visited-' + step)) return step;
    return 'welcome';
  };
  const saveState = (ctx, phase) => {
    if (!alive(ctx) || !ORDER.includes(phase)) return;
    if (!read(ctx, 'd24-visited-' + phase)) save(ctx, 'd24-visited-' + phase, {at:Date.now()});
    const prev = read(ctx, 'd24-current-view');
    if (!prev || prev.phase !== phase) save(ctx, 'd24-current-view', {phase, at:Date.now()});
  };
  function clearPending(ctx) {
    if (ctx.pending !== null) { clearTimeout(ctx.pending); ctx.pending = null; }
  }
  function navigate(ctx, phase) {
    if (!alive(ctx)) return;
    clearPending(ctx);
    saveState(ctx, phase);
    render(ctx);
  }
  function paragraph(markdown, cls = 'm15-paragraph m24-paragraph') {
    const p = make('p', cls);
    // Parse only the owner's **bold** delimiters: never evaluate markup or HTML.
    const tokens = String(markdown).split('**');
    for (let i = 0; i < tokens.length; i++) {
      if (!tokens[i]) continue;
      if (i % 2) p.append(make('strong', '', tokens[i]));
      else p.append(document.createTextNode(tokens[i]));
    }
    return p;
  }
  const paper = (type) => make('article', `m33-riddle-letter m15-paper m24-paper m24-${type}`);
  function present(ctx, article) {
    if (!alive(ctx)) return;
    const root = make('section', 'm24-root');
    root.append(article);
    ctx.host.replaceChildren(root);
    const dialog = ctx.host.closest?.('#surprise-dialog');
    if (dialog) dialog.scrollTop = 0;
  }
  function nav(ctx, back, forward, label, allowBack = true) {
    const actions = make('div', 'm24-navigation');
    if (allowBack && back) actions.append(button('← ' + ctx.data.labels.back, () => navigate(ctx, back), true));
    if (forward) actions.append(button(label || ctx.data.labels.next, () => navigate(ctx, forward)));
    return actions;
  }
  function welcome(ctx) {
    const card = paper('welcome');
    ctx.data.welcome.forEach(line => card.append(paragraph(line)));
    card.append(button(ctx.data.labels.start, () => navigate(ctx,'message1')));
    present(ctx, card);
  }
  function message(ctx, index) {
    const data = ctx.data.messages[index - 1];
    const card = paper('message');
    card.append(paragraph('**' + data.title + '**', 'm15-paragraph m24-paragraph m24-message-title'));
    card.append(paragraph(data.body));
    card.append(nav(ctx, index === 1 ? 'welcome' : 'message' + (index - 1),
      index === 3 ? 'envelope' : 'message' + (index + 1),
      index === 3 ? ctx.data.labels.letter : ctx.data.labels.next));
    present(ctx, card);
  }
  // Reuse the Day15 envelope's actual five-layer paper/flap animation without
  // modifying the Day15 module, its stylesheet, or any shared behavior.
  function envelopeArt() {
    const shell = make('div', 'm15-envelope m24-envelope');
    shell.setAttribute('aria-hidden', 'true');
    const page = make('div', 'm15-envelope-sheet');
    page.append(make('span','m15-envelope-sheet-paw','💌'));
    shell.append(page, make('div','m15-envelope-back'), make('div','m15-envelope-front'), make('div','m15-envelope-flap'));
    shell.append(make('span', 'm15-envelope-seal', '💝'));
    return shell;
  }
  function envelope(ctx) {
    const card = paper('envelope-stage');
    const shell = envelopeArt();
    const trigger = button(ctx.data.labels.envelope, () => {
      if (!alive(ctx) || ctx.pending !== null) return;
      shell.classList.add('m15-envelope--opening');
      trigger.disabled = true;
      // This delay shows the user's chosen animation; never advances reading.
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      ctx.pending = setTimeout(() => {
        ctx.pending = null;
        if (alive(ctx)) navigate(ctx, 'letter');
      }, reduced ? 0 : 930);
    });
    // The envelope is a full-size tactile target as well as the familiar button.
    const envelopeButton = make('button', 'm24-envelope-touch');
    envelopeButton.type = 'button';
    envelopeButton.setAttribute('aria-label',ctx.data.labels.envelope);
    envelopeButton.append(shell);
    envelopeButton.addEventListener('click', () => trigger.click());
    card.append(envelopeButton, trigger);
    card.append(nav(ctx, 'message3', null, null));
    present(ctx, card);
  }
  function letter(ctx) {
    const card = paper('letter-stage');
    const sheet = make('div', 'm15-letter-sheet m24-letter-sheet');
    ctx.data.letter.forEach((line,i) => {
      const p=paragraph(line,'m15-letter-paragraph m24-letter-paragraph');
      if (i===ctx.data.letter.length-1) p.classList.add('m15-letter-signature');
      sheet.append(p);
    });
    // AFTER the signature, never in the middle of the approved letter.
    sheet.append(button(ctx.data.labels.continue, () => navigate(ctx,'gift')));
    card.append(sheet);
    card.append(nav(ctx,'envelope',null,null));
    present(ctx,card);
  }
  function gift(ctx) {
    const card = paper('gift');
    ctx.data.gift.forEach(line => card.append(paragraph(line)));
    const actions = make('div','m24-navigation');
    actions.append(button('← '+ctx.data.labels.back, () => navigate(ctx,'letter'), true));
    if (!found(ctx)) {
      actions.append(button(ctx.data.labels.found, () => {
        if (!alive(ctx) || found(ctx)) return;
        const receipt = {found:true,at:Date.now()};
        // These are the sole completion writes. Reading the letter never finds a gift.
        save(ctx, 'd24-found', receipt);
        save(ctx, 'd24-discovery', receipt);
        navigate(ctx,'final');
      }));
    } else actions.append(button(ctx.data.labels.continue, () => navigate(ctx,'final')));
    card.append(actions);
    present(ctx,card);
  }
  function final(ctx) {
    if (!found(ctx)) return navigate(ctx,'gift');
    const card = paper('final');
    ctx.data.final.forEach(line => card.append(paragraph(line)));
    // The native MISTERA dialog close remains the normal return to the villa;
    // a familiar Back control allows deliberate rereading, without new prose.
    card.append(nav(ctx,'gift',null,null));
    present(ctx,card);
  }
  function render(ctx) {
    if (!alive(ctx)) return;
    const phase = state(ctx);
    if (phase.startsWith('message')) return message(ctx, Number(phase.slice(-1)));
    if (phase === 'envelope') return envelope(ctx);
    if (phase === 'letter') return letter(ctx);
    if (phase === 'gift') return gift(ctx);
    if (phase === 'final') return final(ctx);
    return welcome(ctx);
  }
  function mount(day, host, record, options={}) {
    if (day!==DAY || !host || record?.specialExperience!==EXPERIENCE || !Store) return false;
    const data = record.day24;
    const valid = data && Array.isArray(data.welcome) && data.welcome.length===5 &&
      Array.isArray(data.messages) && data.messages.length===3 &&
      data.messages.every(m=>typeof m.title==='string' && typeof m.body==='string') &&
      Array.isArray(data.letter) && data.letter.length===11 &&
      Array.isArray(data.gift) && data.gift.length===4 &&
      Array.isArray(data.final) && data.final.length===3 &&
      [...data.welcome,...data.letter,...data.gift,...data.final].every(s=>typeof s==='string') &&
      ['start','letter','envelope','continue','found','next','back'].every(k=>typeof data.labels?.[k]==='string');
    if (!valid) return false;
    stop();
    const ctx={day,host,data,preview:!!options.preview,
      previewProgress:options.previewProgress||{},pending:null};
    active=ctx;
    // A pre-existing found receipt must never reopen the physical gift as unfound.
    const initial = state(ctx);
    if (found(ctx) && initial==='welcome') saveState(ctx,'final');
    else saveState(ctx,initial);
    render(ctx);
    return true;
  }
  function stop() { if (active) clearPending(active); active=null; }
  window.MisteraDay24={mount,stop};
})();

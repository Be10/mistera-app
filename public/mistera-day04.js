/* Day 04: isolated experience. Day 02 remains byte-for-byte unchanged.
 * Uses its existing visual classes and the shared monotone progress store. */
(() => {
  'use strict';
  const S = window.MisteraSurprises;
  if (!S) return;

  const make = (tag, classes = '', text) => {
    const node = document.createElement(tag);
    if (classes) node.className = classes;
    if (text !== undefined) node.textContent = String(text);
    return node;
  };
  const button = (label, action, classes = 'm33-btn') => {
    const node = make('button', classes, label);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  };
  let active = null;
  const alive = ctx => active === ctx && ctx.host.isConnected;
  const read = (ctx, key) => ctx.preview ? ctx.previewProgress[key] : S.getProgress(ctx.day)[key];
  const save = (ctx, key, value = true) => {
    if (!alive(ctx)) return;
    if (ctx.preview) ctx.previewProgress[key] = value;
    else S.complete(ctx.day, key, value);
  };
  function delay(ctx, callback, ms) {
    const id = setTimeout(() => {
      ctx.timers.delete(id);
      if (alive(ctx)) callback();
    }, ms);
    ctx.timers.add(id);
  }
  function changeScene(ctx, view) {
    if (alive(ctx)) ctx.host.replaceChildren(view);
  }
  function paragraphs(text, cls) {
    const wrapper = make('div', cls);
    String(text || '').split(/\n\s*\n/).forEach(section => {
      if (section.trim()) wrapper.append(make('p', '', section.trim()));
    });
    return wrapper;
  }
  function hintCount(ctx) {
    let count = 0;
    while (count < 3 && read(ctx, 'd04-hint-' + (count + 1))) count++;
    return count;
  }

  function showIntro(ctx) {
    const data = ctx.record.day04;
    const scene = make('section', 'm33-secret-view m04-view');
    const letter = make('article', 'm33-riddle-letter m04-paper m04-intro-paper');
    const copy = make('div', 'm04-intro-copy');
    copy.append(make('p', 'm04-intro-paragraph', data.intro));
    copy.append(make('p', 'm04-intro-question', data.question));
    letter.append(copy);
    const slot = make('div', 'm04-button-slot');
    const action = button(data.labels.reveal, () => {
      save(ctx, 'd04-search-started');
      showSearch(ctx);
    }, 'm33-btn m04-reveal-button');
    const alreadyReady = !!read(ctx, 'd04-reveal-ready');
    action.hidden = !alreadyReady;
    slot.append(action);
    letter.append(slot);
    scene.append(letter);
    changeScene(ctx, scene);

    function showText() {
      if (!alive(ctx)) return;
      copy.classList.add('m04-text-visible');
      if (!read(ctx, 'd04-intro-visible')) save(ctx, 'd04-intro-visible');
      if (alreadyReady) {
        action.hidden = false;
        action.classList.add('m04-reveal-visible');
        return;
      }
      // The 3-second delay starts after the letter text becomes visible.
      delay(ctx, () => {
        save(ctx, 'd04-reveal-ready');
        action.hidden = false;
        requestAnimationFrame(() => {
          if (alive(ctx)) action.classList.add('m04-reveal-visible');
        });
      }, 3000);
    }
    const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (alreadyReady || read(ctx, 'd04-intro-visible')) showText();
    else delay(ctx, showText, reduced ? 0 : 520);
  }

  function showSearch(ctx) {
    const data = ctx.record.day04;
    const scene = make('section', 'm33-secret-view m04-view');
    const paper = make('article', 'm33-riddle-letter m04-paper m04-search-paper');
    paper.append(make('p', 'm33-riddle-text m04-search-text', data.search));
    const notes = make('div', 'm33-hint-list');
    const showHint = index => {
      const note = make('p', 'm33-hint-note', data.hints[index]);
      note.dataset.hint = String(index + 1);
      notes.append(note);
    };
    for (let index = 0; index < hintCount(ctx); index++) showHint(index);
    paper.append(notes);
    const actions = make('div', 'm33-riddle-actions m04-search-actions');
    const hint = button(data.labels.hint, () => {
      const next = hintCount(ctx);
      if (next >= 3) return;
      save(ctx, 'd04-hint-' + (next + 1));
      showHint(next);
      if (next + 1 >= 3) hint.hidden = true;
    }, 'm33-btn m33-hint-button m04-hint-button');
    hint.hidden = hintCount(ctx) >= 3;
    const found = button(data.labels.found, () => {
      save(ctx, 'd04-found', {found: true, at: Date.now()});
      showFinal(ctx);
    }, 'm33-btn m33-found-button m04-found-button');
    actions.append(hint, found);
    paper.append(actions);
    scene.append(paper);
    changeScene(ctx, scene);
  }

  function showFinal(ctx) {
    const note = make('section', 'm33-found-letter m04-final-letter');
    note.append(paragraphs(ctx.record.day04.foundNote, 'm33-found-note'));
    changeScene(ctx, note);
  }

  function mount(day, host, record, options = {}) {
    if (day !== 4 || !host || record?.specialExperience !== 'secret-day04-v47' || !record.day04) return false;
    stop();
    const ctx = {day, host, record, preview: !!options.preview, previewProgress: options.previewProgress || {}, timers: new Set()};
    active = ctx;
    if (read(ctx, 'd04-found')) showFinal(ctx);
    else if (read(ctx, 'd04-search-started')) showSearch(ctx);
    else showIntro(ctx);
    return true;
  }
  function stop() {
    if (!active) return;
    for (const timer of active.timers) clearTimeout(timer);
    active.timers.clear();
    active = null;
  }
  window.MisteraDay04 = {mount, stop};
})();

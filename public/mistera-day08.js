/* MISTERA V56 - Day08 only. Reuses Day04 progressive-hint pattern and shared progress. */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;
  let active = null;
  const make = (tag, className = '', text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = String(text);
    return element;
  };
  const button = (label, callback, className = 'm33-btn m08-action') => {
    const element = make('button', className, label);
    element.type = 'button';
    element.addEventListener('click', callback);
    return element;
  };
  const alive = ctx => active === ctx && ctx.host.isConnected;
  const read = (ctx, key) => ctx.preview
    ? ctx.previewProgress[key] : Store.getProgress(ctx.day)[key];
  const save = (ctx, key, value = true) => {
    if (!alive(ctx) || read(ctx, key)) return;
    if (ctx.preview) ctx.previewProgress[key] = value;
    else Store.complete(ctx.day, key, value);
  };
  const hintCount = ctx => {
    let count = 0;
    while (count < 2 && read(ctx, 'd08-hint-' + (count + 1))) count++;
    return count;
  };
  function paper(lines, stage, boldIndices = []) {
    const article = make('article', 'm33-riddle-letter m08-paper m08-' + stage);
    lines.forEach((line, index) => {
      const paragraph = make('p', 'm08-paragraph');
      if (boldIndices.includes(index)) paragraph.append(make('strong', '', line));
      else paragraph.textContent = line;
      article.append(paragraph);
    });
    return article;
  }
  function scene(ctx, article) {
    if (!alive(ctx)) return;
    const root = make('section', 'm08-root');
    root.append(article);
    ctx.host.replaceChildren(root);
  }
  function intro(ctx) {
    const article = paper(ctx.data.intro, 'intro', [0, 3]);
    article.append(button(ctx.data.labels.search, () => {
      save(ctx, 'd08-search-started');
      search(ctx);
    }));
    scene(ctx, article);
  }
  function search(ctx) {
    const article = paper(ctx.data.search, 'search');
    const notes = make('div', 'm33-hint-list m08-hints');
    notes.setAttribute('aria-live', 'polite');
    function showHint(index) {
      const note = make('p', 'm33-hint-note m08-hint', ctx.data.hints[index]);
      note.dataset.hint = String(index + 1);
      notes.append(note);
    }
    for (let index = 0; index < hintCount(ctx); index++) showHint(index);
    article.append(notes);
    const actions = make('div', 'm33-riddle-actions m08-actions');
    const hint = button(ctx.data.labels.hint, () => {
      const next = hintCount(ctx);
      if (next >= 2) return;
      save(ctx, 'd08-hint-' + (next + 1));
      showHint(next);
      if (next + 1 >= 2) hint.hidden = true;
    }, 'm33-btn m33-hint-button m08-action m08-help');
    hint.hidden = hintCount(ctx) >= 2;
    const found = button(ctx.data.labels.found, () => {
      save(ctx, 'd08-found', {found: true, at: Date.now()});
      final(ctx);
    }, 'm33-btn m33-found-button m08-action m08-found');
    actions.append(hint, found);
    article.append(actions);
    scene(ctx, article);
  }
  function final(ctx) {
    if (!read(ctx, 'd08-found')) return;
    scene(ctx, paper(ctx.data.final, 'final m33-found-letter', [0, 3]));
  }
  function mount(day, host, record, options = {}) {
    if (day !== 8 || !host || record?.specialExperience !== 'secret-day08-v56') return false;
    const data = record.day08;
    if (!data || !Array.isArray(data.intro) || data.intro.length !== 4 ||
        !Array.isArray(data.search) || data.search.length !== 2 ||
        !Array.isArray(data.hints) || data.hints.length !== 2 ||
        !Array.isArray(data.final) || data.final.length !== 4 ||
        !data.labels || !['search','hint','found'].every(x => typeof data.labels[x] === 'string')) return false;
    stop();
    const ctx = {day, host, data, preview: !!options.preview,
      previewProgress: options.previewProgress || {}};
    active = ctx;
    if (read(ctx, 'd08-found')) final(ctx);
    else if (read(ctx, 'd08-search-started')) search(ctx);
    else intro(ctx);
    return true;
  }
  function stop() { active = null; }
  window.MisteraDay08 = {mount, stop};
})();

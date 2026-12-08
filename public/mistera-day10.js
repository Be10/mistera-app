/* MISTERA V60: Day10 only. Local three-scene search with optional progressive rhyme hints. */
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
  const button = (label, callback, className = 'm33-btn m10-action') => {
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
    while (count < 3 && read(ctx, 'd10-hint-' + (count + 1))) count++;
    return count;
  };
  function paper(lines, stage, emphasized = []) {
    const article = make('article', 'm33-riddle-letter m10-paper m10-' + stage);
    if (stage === 'intro') {
      const stars = make('div', 'm10-stars');
      stars.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 5; i++) stars.append(make('span', 'm10-star m10-star-' + (i + 1), '\u2726'));
      article.append(stars);
    }
    lines.forEach((line, index) => {
      const paragraph = make('p', 'm10-paragraph');
      if (emphasized.includes(index)) paragraph.append(make('strong', '', line));
      else paragraph.textContent = line;
      article.append(paragraph);
    });
    return article;
  }
  function scene(ctx, article) {
    if (!alive(ctx)) return;
    const root = make('section', 'm10-root');
    root.append(article);
    ctx.host.replaceChildren(root);
  }
  function intro(ctx) {
    const article = paper(ctx.data.intro, 'intro', [0, 2]);
    article.append(button(ctx.data.labels.search, () => {
      save(ctx, 'd10-search-started');
      search(ctx);
    }));
    scene(ctx, article);
  }
  function search(ctx) {
    const article = paper(ctx.data.search, 'search');
    const notes = make('div', 'm33-hint-list m10-hints');
    notes.setAttribute('aria-live', 'polite');
    function showHint(index) {
      const note = make('p', 'm33-hint-note m10-hint', ctx.data.hints[index]);
      note.dataset.hint = String(index + 1);
      notes.append(note);
    }
    for (let index = 0; index < hintCount(ctx); index++) showHint(index);
    article.append(notes);
    const actions = make('div', 'm33-riddle-actions m10-actions');
    const help = button(ctx.data.labels.hint, () => {
      const next = hintCount(ctx);
      if (next >= 3) return;
      save(ctx, 'd10-hint-' + (next + 1));
      showHint(next);
      if (next + 1 === 3) help.hidden = true;
    }, 'm33-btn m33-hint-button m10-action m10-help');
    help.hidden = hintCount(ctx) >= 3;
    const found = button(ctx.data.labels.found, () => {
      save(ctx, 'd10-found', {found: true, at: Date.now()});
      save(ctx, 'd10-final-unlocked');
      final(ctx);
    }, 'm33-btn m33-found-button m10-action m10-found');
    actions.append(help, found);
    article.append(actions);
    scene(ctx, article);
  }
  function final(ctx) {
    if (!read(ctx, 'd10-found') || !read(ctx, 'd10-final-unlocked')) return;
    scene(ctx, paper(ctx.data.final, 'final m33-found-letter', [0, 2]));
  }
  function mount(day, host, record, options = {}) {
    if (day !== 10 || !host || record?.specialExperience !== 'secret-day10-v60') return false;
    const data = record.day10;
    if (!data || !Array.isArray(data.intro) || data.intro.length !== 3 ||
        !Array.isArray(data.search) || data.search.length !== 1 ||
        !Array.isArray(data.hints) || data.hints.length !== 3 ||
        !Array.isArray(data.final) || data.final.length !== 3 ||
        !data.labels || !['search','hint','found'].every(x => typeof data.labels[x] === 'string')) return false;
    stop();
    const ctx = {day, host, data, preview: !!options.preview,
      previewProgress: options.previewProgress || {}};
    active = ctx;
    save(ctx, 'd10-welcome-seen');
    if (read(ctx, 'd10-found')) {
      // Restore an interrupted progress sync without re-running the search.
      save(ctx, 'd10-final-unlocked');
      final(ctx);
    } else if (read(ctx, 'd10-search-started')) search(ctx);
    else intro(ctx);
    return true;
  }
  function stop() { active = null; }
  window.MisteraDay10 = {mount, stop};
})();

/* MISTERA V78: Day17 isolated; shares Day16's approved card CSS and established Store progress API. */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;
  let active = null;
  const make = (tag, classes = '', text) => {
    const element = document.createElement(tag);
    if (classes) element.className = classes;
    if (text !== undefined) element.textContent = String(text);
    return element;
  };
  const button = (label, onClick, classes = 'm33-btn m16-action m17-action') => {
    const element = make('button', classes, label);
    element.type = 'button';
    element.addEventListener('click', onClick);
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
    while (count < 2 && read(ctx, 'd17-hint-' + (count + 1))) count++;
    return count;
  };
  function paper(lines, stage, boldIndices = []) {
    const article = make('article', 'm33-riddle-letter m16-paper m17-paper m16-' + stage + ' m17-' + stage);
    lines.forEach((line, index) => {
      const paragraph = make('p', 'm16-paragraph m17-paragraph');
      if (boldIndices.includes(index)) paragraph.append(make('strong', '', line));
      else paragraph.textContent = line;
      article.append(paragraph);
    });
    return article;
  }
  function scene(ctx, article) {
    if (!alive(ctx)) return;
    const root = make('section', 'm16-root m17-root');
    root.append(article);
    ctx.host.replaceChildren(root);
  }
  function intro(ctx) {
    const article = paper(ctx.data.intro, 'intro', [0, 3]);
    article.append(button(ctx.data.labels.search, () => {
      save(ctx, 'd17-search-started');
      search(ctx);
    }));
    scene(ctx, article);
  }
  function search(ctx) {
    const article = paper(ctx.data.search, 'search');
    const notes = make('div', 'm33-hint-list m16-hints m17-hints');
    notes.setAttribute('aria-live', 'polite');
    const showHint = index => {
      const note = make('p', 'm33-hint-note m16-hint m17-hint', ctx.data.hints[index]);
      note.dataset.hint = String(index + 1);
      notes.append(note);
    };
    for (let i = 0; i < hintCount(ctx); i++) showHint(i);
    article.append(notes);
    const actions = make('div', 'm33-riddle-actions m16-actions m17-actions');
    const help = button(ctx.data.labels.hint, () => {
      const next = hintCount(ctx);
      if (next >= 2 || !alive(ctx)) return;
      save(ctx, 'd17-hint-' + (next + 1));
      showHint(next);
      if (next + 1 === 2) help.hidden = true;
    }, 'm33-btn m33-hint-button m16-action m16-help m17-action m17-help');
    help.hidden = hintCount(ctx) >= 2;
    const found = button(ctx.data.labels.found, () => {
      if (!alive(ctx)) return;
      save(ctx, 'd17-found', {found: true, at: Date.now()});
      save(ctx, 'd17-final-unlocked');
      final(ctx);
    }, 'm33-btn m33-found-button m16-action m16-found m17-action m17-found');
    actions.append(help, found);
    article.append(actions);
    scene(ctx, article);
  }
  function final(ctx) {
    if (!read(ctx, 'd17-found') || !read(ctx, 'd17-final-unlocked')) return;
    scene(ctx, paper(ctx.data.final, 'final m33-found-letter', [0, 2]));
  }
  function mount(day, host, record, options = {}) {
    if (day !== 17 || !host || record?.specialExperience !== 'secret-day17-v78') return false;
    const data = record.day17;
    if (!data || !Array.isArray(data.intro) || data.intro.length !== 4 ||
        !Array.isArray(data.search) || data.search.length !== 2 ||
        !Array.isArray(data.hints) || data.hints.length !== 2 ||
        !Array.isArray(data.final) || data.final.length !== 3 ||
        !data.labels || !['search','hint','found'].every(k => typeof data.labels[k] === 'string')) return false;
    stop();
    const ctx = {day, host, data, preview: !!options.preview,
      previewProgress: options.previewProgress || {}};
    active = ctx;
    save(ctx, 'd17-welcome-seen');
    if (read(ctx, 'd17-found')) {
      save(ctx, 'd17-final-unlocked');
      final(ctx);
    } else if (read(ctx, 'd17-search-started')) search(ctx);
    else intro(ctx);
    return true;
  }
  function stop() { active = null; }
  window.MisteraDay17 = {mount, stop};
})();

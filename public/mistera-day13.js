/* MISTERA V66: Day 13 only. Three-stage physical-gift discovery, no hints or spoilers. */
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
  const button = (label, click) => {
    const element = make('button', 'm33-btn m13-action', label);
    element.type = 'button';
    element.addEventListener('click', click);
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

  function paper(lines, stage, boldAt = []) {
    const article = make('article', 'm33-riddle-letter m13-paper m13-' + stage);
    lines.forEach((line, index) => {
      const paragraph = make('p', 'm13-paragraph');
      if (boldAt.includes(index)) paragraph.append(make('strong', '', line));
      else paragraph.textContent = line;
      article.append(paragraph);
    });
    return article;
  }
  function scene(ctx, article) {
    if (!alive(ctx)) return;
    const root = make('section', 'm13-root');
    root.append(article);
    ctx.host.replaceChildren(root);
  }
  function intro(ctx) {
    const article = paper(ctx.data.intro, 'intro', [0, 3]);
    article.append(button(ctx.data.labels.search, () => {
      save(ctx, 'd13-search-started');
      search(ctx);
    }));
    scene(ctx, article);
  }
  function search(ctx) {
    const article = paper(ctx.data.search, 'search');
    article.append(button(ctx.data.labels.found, () => {
      save(ctx, 'd13-found', {found: true, at: Date.now()});
      save(ctx, 'd13-final-unlocked');
      final(ctx);
    }));
    scene(ctx, article);
  }
  function final(ctx) {
    if (!read(ctx, 'd13-found') || !read(ctx, 'd13-final-unlocked')) return;
    scene(ctx, paper(ctx.data.final, 'final m33-found-letter', [0, 2]));
  }

  function mount(day, host, record, options = {}) {
    if (day !== 13 || !host || record?.specialExperience !== 'secret-day13-v66') return false;
    const data = record.day13;
    if (!data || !Array.isArray(data.intro) || data.intro.length !== 4 ||
        !Array.isArray(data.search) || data.search.length !== 2 ||
        !Array.isArray(data.final) || data.final.length !== 3 ||
        !data.labels || !['search', 'found'].every(k => typeof data.labels[k] === 'string')) return false;
    stop();
    const ctx = {day, host, data, preview: !!options.preview,
      previewProgress: options.previewProgress || {}};
    active = ctx;
    save(ctx, 'd13-welcome-seen');
    if (read(ctx, 'd13-found')) {
      // Recover an interrupted write without repeating the physical search.
      save(ctx, 'd13-final-unlocked');
      final(ctx);
    } else if (read(ctx, 'd13-search-started')) search(ctx);
    else intro(ctx);
    return true;
  }
  function stop() { active = null; }
  window.MisteraDay13 = {mount, stop};
})();

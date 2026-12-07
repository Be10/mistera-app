/* MISTERA V54 - Día 07 exclusivamente. El Día 04 y el motor global no se modifican.
 * Tres escenas simples; la persistencia utiliza los recibos existentes del día 7. */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;

  const make = (tag, className = '', text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  };
  const button = (label, onClick) => {
    const node = make('button', 'm33-btn m07-action', label);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  };
  let active = null;
  const alive = ctx => active === ctx && ctx.host.isConnected;
  const read = (ctx, key) => ctx.preview
    ? ctx.previewProgress[key] : Store.getProgress(ctx.day)[key];
  const save = (ctx, key, value = true) => {
    if (!alive(ctx) || read(ctx, key)) return;
    if (ctx.preview) ctx.previewProgress[key] = value;
    else Store.complete(ctx.day, key, value);
  };

  function paper(lines, className, strongIndex = -1) {
    const article = make('article', `m33-riddle-letter m07-paper ${className}`);
    lines.forEach((line, index) => {
      const paragraph = make('p', 'm07-paragraph');
      if (index === strongIndex) paragraph.append(make('strong', '', line));
      else paragraph.textContent = line;
      article.append(paragraph);
    });
    return article;
  }
  function scene(ctx, article) {
    if (!alive(ctx)) return;
    const root = make('section', 'm07-root');
    root.append(article);
    ctx.host.replaceChildren(root);
  }
  function intro(ctx) {
    const article = paper(ctx.data.intro, 'm07-intro', 0);
    article.append(button(ctx.data.labels.search, () => {
      save(ctx, 'd07-search-started');
      search(ctx);
    }));
    scene(ctx, article);
  }
  function search(ctx) {
    const article = paper(ctx.data.search, 'm07-search');
    article.append(button(ctx.data.labels.found, () => {
      save(ctx, 'd07-found', {found: true, at: Date.now()});
      final(ctx);
    }));
    scene(ctx, article);
  }
  function final(ctx) {
    // Only a confirmed find may expose the line about the gift's aroma.
    if (!read(ctx, 'd07-found')) return;
    scene(ctx, paper(ctx.data.final, 'm07-final m33-found-letter', 1));
  }

  function mount(day, host, record, options = {}) {
    if (day !== 7 || !host || record?.specialExperience !== 'secret-day07-v54') return false;
    const data = record.day07;
    if (!data || !Array.isArray(data.intro) || data.intro.length !== 3 ||
        !Array.isArray(data.search) || data.search.length !== 2 ||
        !Array.isArray(data.final) || data.final.length !== 2 ||
        typeof data.labels?.search !== 'string' ||
        typeof data.labels?.found !== 'string') return false;
    stop();
    const ctx = {day, host, data, preview: !!options.preview,
      previewProgress: options.previewProgress || {}};
    active = ctx;
    if (read(ctx, 'd07-found')) final(ctx);
    else if (read(ctx, 'd07-search-started')) search(ctx);
    else intro(ctx);
    return true;
  }
  function stop() { active = null; }
  window.MisteraDay07 = {mount, stop};
})();

/* V58: only Day09. Three romantic scenes, local welcome stars and independent progress. */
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
  const button = (text, click) => {
    const el = make('button', 'm33-btn m09-action', text);
    el.type = 'button';
    el.addEventListener('click', click);
    return el;
  };
  const alive = ctx => active === ctx && ctx.host.isConnected;
  const read = (ctx, key) => ctx.preview ? ctx.previewProgress[key] : Store.getProgress(ctx.day)[key];
  const save = (ctx, key, value = true) => {
    if (!alive(ctx) || read(ctx, key)) return;
    if (ctx.preview) ctx.previewProgress[key] = value;
    else Store.complete(ctx.day, key, value);
  };
  function paper(lines, stage, emphasis = []) {
    const article = make('article', 'm33-riddle-letter m09-paper m09-' + stage);
    if (stage === 'intro') {
      const decoration = make('div', 'm09-stars');
      decoration.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 5; i++) decoration.append(make('span', 'm09-star m09-star-' + (i + 1), '\u2726'));
      article.append(decoration);
    }
    lines.forEach((line, index) => {
      const paragraph = make('p', 'm09-paragraph');
      if (emphasis.includes(index)) paragraph.append(make('strong', '', line));
      else paragraph.textContent = line;
      article.append(paragraph);
    });
    return article;
  }
  function scene(ctx, article) {
    if (!alive(ctx)) return;
    const root = make('section', 'm09-root');
    root.append(article);
    ctx.host.replaceChildren(root);
  }
  function intro(ctx) {
    const article = paper(ctx.data.intro, 'intro', [0, 3]);
    article.append(button(ctx.data.labels.search, () => {
      save(ctx, 'd09-search-started');
      search(ctx);
    }));
    scene(ctx, article);
  }
  function search(ctx) {
    const article = paper(ctx.data.search, 'search');
    article.append(button(ctx.data.labels.found, () => {
      save(ctx, 'd09-found', {found:true, at:Date.now()});
      save(ctx, 'd09-final-unlocked');
      final(ctx);
    }));
    scene(ctx, article);
  }
  function final(ctx) {
    // Do not reveal the final note until the find is explicitly confirmed.
    if (!read(ctx, 'd09-found') || !read(ctx, 'd09-final-unlocked')) return;
    scene(ctx, paper(ctx.data.final, 'final m33-found-letter', [0, 3]));
  }
  function mount(day, host, record, options = {}) {
    if (day !== 9 || !host || record?.specialExperience !== 'secret-day09-v58') return false;
    const data = record.day09;
    if (!data || !Array.isArray(data.intro) || data.intro.length !== 4 ||
        !Array.isArray(data.search) || data.search.length !== 2 ||
        !Array.isArray(data.final) || data.final.length !== 4 ||
        !data.labels || !['search','found'].every(x => typeof data.labels[x] === 'string')) return false;
    stop();
    const ctx = {day, host, data, preview:!!options.preview,
      previewProgress:options.previewProgress || {}};
    active = ctx;
    save(ctx, 'd09-welcome-seen');
    if (read(ctx, 'd09-found')) {
      save(ctx, 'd09-final-unlocked');
      final(ctx);
    } else if (read(ctx, 'd09-search-started')) search(ctx);
    else intro(ctx);
    return true;
  }
  function stop() { active = null; }
  window.MisteraDay09 = {mount, stop};
})();

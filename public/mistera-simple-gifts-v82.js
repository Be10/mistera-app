/* MISTERA V82: Days 19–23, a single approved card and explicit find confirmation. */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;
  let active = null;
  const FIRST = 19, LAST = 23;
  const make = (tag, classes = '', text) => {
    const el = document.createElement(tag);
    if (classes) el.className = classes;
    if (text !== undefined) el.textContent = String(text);
    return el;
  };
  const alive = ctx => active === ctx && ctx.host.isConnected;
  const foundKey = day => `d${day}-found`;
  const read = ctx => ctx.preview
    ? ctx.previewProgress[foundKey(ctx.day)] : Store.getProgress(ctx.day)[foundKey(ctx.day)];
  const save = ctx => {
    if (!alive(ctx) || read(ctx)) return;
    const value = {found:true, at:Date.now()};
    if (ctx.preview) ctx.previewProgress[foundKey(ctx.day)] = value;
    else Store.complete(ctx.day, foundKey(ctx.day), value);
  };
  function mount(day, host, record, options = {}) {
    if (!Number.isInteger(day) || day < FIRST || day > LAST || !host ||
        record?.specialExperience !== 'simple-gift-days19-23-v82') return false;
    const data = record.simpleGift;
    if (!data || !Array.isArray(data.paragraphs) || ![4,5].includes(data.paragraphs.length) ||
        !data.paragraphs.every(s => typeof s === 'string' && s.trim() === s && s.length > 0) ||
        data.labels?.found !== '¡Lo encontré! 💝') return false;
    stop();
    const ctx = {day, host, preview:!!options.preview,
      previewProgress:options.previewProgress || {}};
    active = ctx;
    const root = make('section', 'm16-root m82-root');
    const card = make('article', 'm33-riddle-letter m16-paper m82-paper');
    data.paragraphs.forEach((line, index) => {
      const p = make('p', 'm16-paragraph m82-paragraph');
      if (index === 0 || index === data.paragraphs.length - 1)
        p.append(make('strong','',line));
      else p.textContent = line;
      card.append(p);
    });
    if (!read(ctx)) {
      const btn = make('button', 'm33-btn m16-action m82-action', data.labels.found);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        if (!alive(ctx) || read(ctx)) return;
        save(ctx);
        // The same card stays visible; no second scene or message is introduced.
        btn.hidden = true;
        btn.disabled = true;
      });
      card.append(btn);
    }
    root.append(card);
    host.replaceChildren(root);
    return true;
  }
  function stop() { active = null; }
  window.MisteraSimpleGiftsV82 = {mount, stop};
})();

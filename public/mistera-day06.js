/* V52 - Day 06 only. Local 3D flip behavior matches Day01/Day05 without
 * altering either module. All writes use the existing Day06 progress store. */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;

  const EXPECTED_IMAGE = 'assets/sorpresas/dia-06/corazon-navideno.webp';
  const make = (tag, className = '', value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = String(value);
    return element;
  };
  const button = (label, handler, className) => {
    const element = make('button', className, label);
    element.type = 'button';
    element.addEventListener('click', handler);
    return element;
  };
  let active = null;
  const live = ctx => active === ctx && ctx.host.isConnected;
  const read = (ctx, key) => ctx.preview
    ? ctx.previewProgress[key] : Store.getProgress(ctx.day)[key];
  const save = (ctx, key) => {
    if (!live(ctx) || read(ctx, key)) return;
    if (ctx.preview) ctx.previewProgress[key] = true;
    else Store.complete(ctx.day, key, true);
  };
  const discoveredKey = index => `d06-heart-${index + 1}-discovered`;
  const allDiscovered = ctx => ctx.data.hearts.every((_, i) => !!read(ctx, discoveredKey(i)));

  function paper(paragraphs, className, strongFirst = false) {
    const element = make('article', `m33-riddle-letter m06-paper ${className}`);
    paragraphs.forEach((line, i) => {
      const paragraph = make('p', 'm06-paragraph');
      if (strongFirst && i === 0) paragraph.append(make('strong', '', line));
      else paragraph.textContent = line;
      element.append(paragraph);
    });
    return element;
  }

  function showFinal(ctx) {
    if (!live(ctx) || ctx.finalNode) return;
    const note = paper(ctx.data.final, 'm06-final', false);
    ctx.finalNode = note;
    ctx.surpriseNode.append(note);
  }

  function showSurprise(ctx) {
    if (!live(ctx) || ctx.surpriseNode || !allDiscovered(ctx)) return;
    save(ctx, 'd06-surprise-unlocked');
    const section = make('section', 'm06-surprise-section');
    section.append(paper(ctx.data.surprise, 'm06-gift-note', true));
    section.append(button(ctx.data.confirmLabel, () => {
      if (!live(ctx)) return;
      save(ctx, 'd06-gift-opened');
      showFinal(ctx);
    }, 'm33-btn m06-confirm'));
    ctx.surpriseNode = section;
    ctx.root.append(section);
    if (read(ctx, 'd06-gift-opened')) showFinal(ctx);
  }

  function heart(ctx, index) {
    const float = make('div', 'm06-heart-float');
    const stage = make('div', 'm06-heart-stage');
    const rotor = make('div', 'm06-heart-rotor');
    const front = button('', () => turn(), 'm06-heart-face m06-heart-front');
    const image = make('img', 'm06-heart-image');
    image.src = ctx.data.heart;
    image.alt = '';
    image.decoding = 'async';
    image.draggable = false;
    front.append(image);
    const back = button('', () => turn(), 'm06-heart-face m06-heart-back');
    back.append(make('span', 'm06-heart-message', ctx.data.hearts[index]));
    front.setAttribute('aria-label', `Descubrir el corazon ${index + 1}`);
    back.setAttribute('aria-label', `Volver al corazon ${index + 1}`);
    let flipped = false;
    function update() {
      stage.classList.toggle('is-flipped', flipped);
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
      front.inert = flipped;
      back.inert = !flipped;
      front.tabIndex = flipped ? -1 : 0;
      back.tabIndex = flipped ? 0 : -1;
    }
    function turn() {
      if (!live(ctx)) return;
      flipped = !flipped;
      update();
      if (flipped) {
        save(ctx, discoveredKey(index));
        showSurprise(ctx);
      }
    }
    rotor.append(front, back);
    stage.append(rotor);
    float.append(stage);
    update();
    return float;
  }

  function mount(day, host, record, options = {}) {
    if (day !== 6 || !host || record?.specialExperience !== 'three-hearts-day06-v52') return false;
    const data = record.day06;
    if (!data || data.heart !== EXPECTED_IMAGE || !Array.isArray(data.intro) ||
        data.intro.length !== 3 || !Array.isArray(data.hearts) || data.hearts.length !== 3 ||
        !Array.isArray(data.surprise) || data.surprise.length !== 3 ||
        !Array.isArray(data.final) || data.final.length !== 3 ||
        typeof data.confirmLabel !== 'string') return false;
    stop();
    const ctx = {
      day, host, data, preview: !!options.preview,
      previewProgress: options.previewProgress || {}, root: null,
      surpriseNode: null, finalNode: null
    };
    active = ctx;
    const root = make('section', 'm06-root');
    ctx.root = root;
    root.append(paper(data.intro, 'm06-welcome', true));
    const hearts = make('div', 'm06-hearts');
    for (let i = 0; i < 3; i++) hearts.append(heart(ctx, i));
    root.append(hearts);
    host.replaceChildren(root);
    showSurprise(ctx);
    return true;
  }

  function stop() { active = null; }
  window.MisteraDay06 = {mount, stop};
})();

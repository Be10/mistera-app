/* MISTERA V45 - private Day 03 experience. Recipient-facing text is romantic only. */
(() => {
  'use strict';
  const S = window.MisteraSurprises;
  if (!S) return;

  const KEY = 'd03-combo';
  const NAMES = ['Cl\u00e1sica', 'Royal', 'Parrillera'];
  const PATH = 'assets/sorpresas/dia-03/';
  const FILES = ['clasica.webp', 'royal.webp', 'parrillera.webp'];
  const FRIES = PATH + 'papitas.webp';
  const DRINK = PATH + 'inca-kola.webp';
  const MESSAGE = 'Hoy toca cita de hamburguesitas con sus papitas y su Inca Kolita, ponte muy linda para nuestra salida de hoy \u{1F496}\u{1F423}\u{1F425}\u{1F49D}\nTe amo mucho \u2728\u{1F970}';
  let active = null;

  const make = (tag, cls = '', text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = String(text);
    return node;
  };
  const button = (label, callback, cls = 'm43-action') => {
    const node = make('button', cls, label);
    node.type = 'button';
    node.addEventListener('click', callback);
    return node;
  };
  const photo = (file, label, cls) => {
    const img = make('img', cls);
    img.src = file;
    img.alt = label;
    img.decoding = 'async';
    img.loading = 'eager';
    img.draggable = false;
    return img;
  };
  const alive = ctx => active === ctx && ctx.host.isConnected;
  const burgerIndex = name => NAMES.indexOf(name);
  const option = ctx => NAMES[((ctx.index % 3) + 3) % 3];
  const details = name => `Hamburguesa ${name} + Papas + Inca Kola`;
  function savedOrder(ctx) {
    const value = ctx.preview ? ctx.previewProgress[KEY] : S.getProgress(ctx.day)?.[KEY];
    return value && NAMES.includes(value.burger) && value.fries === true && value.drink === true ? value : null;
  }
  function scene(title, description, step) {
    const wrap = make('section', 'm43-scene');
    wrap.setAttribute('aria-label', 'Una hamburguesita para mi pollita');
    wrap.append(make('span', 'm43-kicker', step), make('h3', 'm43-heading', title));
    if (description) wrap.append(make('p', 'm43-copy', description));
    return wrap;
  }
  function bag(ctx, stage) {
    const wrap = make('div', 'm43-combo-stage');
    wrap.setAttribute('aria-label', 'Bolsa de tu sorpresa');
    const symbols = make('div', 'm43-combo-items');
    for (const [label, symbol, visible] of [
      ['Hamburguesa', '\u{1F354}', !!ctx.burger || stage === 'gift'],
      ['Papitas', '\u{1F35F}', ctx.fries || stage === 'gift'],
      ['Gaseosa', '\u{1F964}', ctx.drink || stage === 'gift']
    ]) {
      const item = make('span', 'm43-combo-item' + (visible ? ' is-added' : ''), visible ? symbol : '\u2727');
      item.setAttribute('aria-label', `${label}: ${visible ? 'agregado' : 'pendiente'}`);
      symbols.append(item);
    }
    const paper = make('div', 'm43-combo-paper');
    paper.append(make('span', 'm43-combo-seal', '\u2665'), make('span', 'm43-combo-paper-title', 'PARA MI POLLITA'));
    wrap.append(symbols, paper);
    return wrap;
  }

  function carousel(ctx) {
    const wrap = make('div', 'm45-carousel-wrap');
    const stage = make('div', 'm45-carousel');
    stage.tabIndex = 0;
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-roledescription', 'carrusel');
    stage.setAttribute('aria-label', 'Desliza para elegir tu hamburguesita');
    const name = make('p', 'm45-current-name');
    name.setAttribute('aria-live', 'polite');
    const pick = button('', () => {
      if (!alive(ctx)) return;
      ctx.burger = option(ctx);
      show(ctx, 'fries');
    });
    const arrows = make('div', 'm45-carousel-arrows');
    const previous = button('\u2039', () => turn(-1), 'm45-arrow');
    previous.setAttribute('aria-label', 'Hamburguesa anterior');
    const next = button('\u203a', () => turn(1), 'm45-arrow');
    next.setAttribute('aria-label', 'Hamburguesa siguiente');
    arrows.append(previous, next);

    function draw(direction = 0) {
      if (!alive(ctx)) return;
      const imgs = [];
      for (const offset of [-1, 1, 0]) {
        const index = ((ctx.index + offset) % 3 + 3) % 3;
        const side = offset < 0 ? 'is-before' : offset > 0 ? 'is-after' : 'is-current';
        const holder = make('div', 'm45-carousel-card ' + side);
        if (offset !== 0) holder.setAttribute('aria-hidden', 'true');
        holder.append(photo(PATH + FILES[index], 'Hamburguesa ' + NAMES[index], 'm45-carousel-photo'));
        imgs.push(holder);
      }
      stage.replaceChildren(...imgs);
      stage.setAttribute('aria-label', `Hamburguesa ${option(ctx)}. Desliza para cambiarla.`);
      stage.setAttribute('data-direction', direction < 0 ? 'left' : direction > 0 ? 'right' : 'idle');
      name.textContent = option(ctx);
      pick.textContent = 'Elegir ' + option(ctx);
      pick.setAttribute('aria-label', 'Elegir hamburguesa ' + option(ctx));
    }
    function turn(delta) {
      if (!alive(ctx)) return;
      ctx.index = ((ctx.index + delta) % 3 + 3) % 3;
      draw(delta);
    }
    let start = null;
    stage.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    stage.addEventListener('pointerup', event => {
      if (!start || event.pointerId !== start.id) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      if (Math.abs(dx) >= 34 && Math.abs(dx) > Math.abs(dy) * 1.2) turn(dx < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', () => { start = null; });
    stage.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        turn(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
    wrap.append(stage, arrows, name, pick);
    draw();
    return wrap;
  }

  function show(ctx, step) {
    if (!alive(ctx)) return;
    const saved = savedOrder(ctx);
    if (saved && !ctx.replay) {
      showVoucher(ctx, saved);
      return;
    }
    let view;
    if (step === 'intro') {
      view = scene('\u00a1Alerta de antojito! \u{1F497}', ctx.record.combo?.intro ||
        'Una pollita preciosa tiene un antojito. \u00bfMe ayudas a preparar su sorpresa?', 'UNA MISI\u00d3N MUY ESPECIAL');
      view.append(bag(ctx, 'intro'), button('Preparar mi sorpresa', () => show(ctx, 'burger')));
    } else if (step === 'burger') {
      view = scene('\u00bfQu\u00e9 hamburguesita se te antoja?',
        'Desliza a los lados y escoge tu favorita. \u{1F49D}', 'PASO 1 DE 3');
      view.append(carousel(ctx));
    } else if (step === 'fries') {
      view = scene('\u00a1Unas papitas para mi pollita!',
        'A esta hamburguesita le falta algo crujientito. \u{1F49B}', 'PASO 2 DE 3');
      view.append(photo(FRIES, 'Papitas', 'm45-step-food m45-fries-photo'),
        button('Agregar papitas \u{1F35F}', () => {
          if (!alive(ctx)) return;
          ctx.fries = true;
          show(ctx, 'drink');
        }), button('Cambiar hamburguesita', () => show(ctx, 'burger'), 'm43-text-action'));
    } else if (step === 'drink') {
      view = scene('\u00a1Una Inca Kolita para completar!',
        'Ahora s\u00ed, con su gaseosita bien rica. \u{1F49B}', 'PASO 3 DE 3');
      view.append(photo(DRINK, 'Inca Kola', 'm45-step-food m45-drink-photo'),
        button('Agregar gaseosa \u{1F964}', () => {
          if (!alive(ctx) || !ctx.burger || !ctx.fries) return;
          ctx.drink = true;
          const savedValue = {burger: ctx.burger, fries: true, drink: true, at: new Date().toISOString()};
          if (ctx.preview) ctx.previewProgress[KEY] = savedValue;
          else S.complete(ctx.day, KEY, savedValue);
          ctx.replay = false;
          showVoucher(ctx, savedValue);
        }), button('Cambiar hamburguesita', () => show(ctx, 'burger'), 'm43-text-action'));
    }
    if (view) ctx.host.replaceChildren(view);
  }

  function showVoucher(ctx, selected) {
    if (!alive(ctx)) return;
    const view = make('section', 'm43-scene m43-finished');
    view.setAttribute('aria-label', 'Nuestra cita de hamburguesitas');
    const card = make('div', 'm43-voucher m45-voucher');
    const art = make('div', 'm45-final-combo');
    art.setAttribute('aria-label', details(selected.burger));
    art.append(photo(FRIES, 'Papas', 'm45-final-fries'),
      photo(PATH + FILES[burgerIndex(selected.burger)], 'Hamburguesa ' + selected.burger, 'm45-final-burger'),
      photo(DRINK, 'Inca Kola', 'm45-final-drink'));
    card.append(make('span', 'm43-voucher-eyebrow', 'SORPRESA 03 \u00b7 PARA MI POLLITA'),
      make('h3', 'm43-voucher-title', ctx.record.combo?.voucherTitle || 'Una hamburguesita para mi pollita \u{1F354}\u2764\uFE0F'),
      art,
      make('strong', 'm43-voucher-order', details(selected.burger)),
      make('p', 'm43-voucher-message', ctx.record.combo?.voucherMessage || MESSAGE));
    view.append(card, make('p', 'm43-saved', '\u{1F49D} Guardadito en \u00abMis vales y cupones\u00bb.'));
    if (!ctx.preview && document.documentElement.classList.contains('mistera-test-drafts')) {
      view.append(button('Elegir otra hamburguesita', () => {
        if (!alive(ctx)) return;
        ctx.replay = true;
        ctx.burger = '';
        ctx.fries = false;
        ctx.drink = false;
        ctx.index = 0;
        show(ctx, 'intro');
      }, 'm43-text-action'));
    }
    ctx.host.replaceChildren(view);
  }
  function mount(day, host, record, options = {}) {
    if (day !== 3 || record?.specialExperience !== 'combo-bembos-v43' || !host) return false;
    const ctx = {day, host, record, preview: !!options.preview,
      previewProgress: options.previewProgress || {}, index: 0, burger: '', fries: false, drink: false, replay: false};
    active = ctx;
    show(ctx, 'intro');
    return true;
  }
  function stop() { active = null; }
  window.MisteraDay03 = {mount, stop};
})();

/* V49 — Día 05 únicamente. Tarjeta 3D con la curva y duración del Día 01,
   sin modificar su implementación. Estado guardado en el progreso compartido. */
(() => {
  'use strict';
  const Store = window.MisteraSurprises;
  if (!Store) return;
  const MEDIA_ROOT = 'assets/sorpresas/dia-05/';
  const make = (tag, className = '', text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = String(text);
    return el;
  };
  const button = (label, fn, className = 'm33-btn') => {
    const el = make('button', className, label);
    el.type = 'button';
    el.addEventListener('click', fn);
    return el;
  };
  const safeAsset = (ref) => typeof ref === 'string' &&
    /^assets\/sorpresas\/dia-05\/[a-z0-9-]+\.(?:mp4|webp)$/.test(ref) ? ref : '';
  const image = (src, alt, className) => {
    const el = make('img', className);
    el.alt = alt;
    el.src = safeAsset(src);
    el.decoding = 'async';
    return el;
  };
  const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let active = null;
  const live = ctx => active === ctx && ctx.host.isConnected;
  const read = (ctx, key) => ctx.preview
    ? ctx.previewProgress[key] : Store.getProgress(ctx.day)[key];
  const save = (ctx, key) => {
    if (!live(ctx) || read(ctx, key)) return;
    if (ctx.preview) ctx.previewProgress[key] = true;
    else Store.complete(ctx.day, key, true);
  };
  function stopVideo(ctx) {
    if (!ctx?.video) return;
    try { ctx.video.pause(); ctx.video.removeAttribute('src'); ctx.video.load(); } catch (_) {}
    ctx.video = null;
  }
  function change(ctx, element) {
    if (!live(ctx)) return;
    ctx.host.replaceChildren(element);
  }
  function intro(ctx) {
    const wrap = make('section', 'm05-root m05-intro');
    const frame = make('div', 'm05-video-frame');
    const video = make('video', 'm05-intro-video');
    video.src = safeAsset(ctx.data.video);
    video.preload = 'metadata';
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('aria-label', 'Video de nuestra celebración');
    video.autoplay = false;
    video.loop = false;
    video.muted = false;
    video.controls = false;
    ctx.video = video;
    frame.append(video);
    const playButton = button('Reproducir video', () => {
      if (!live(ctx) || ctx.video !== video) return;
      const result = video.play();
      if (result && typeof result.then === 'function') {
        result.then(() => { playButton.hidden = true; }).catch(() => { playButton.hidden = false; });
      } else playButton.hidden = true;
    }, 'm33-btn m05-play-button');
    playButton.hidden = true;
    video.addEventListener('playing', () => { playButton.hidden = true; });
    // Native ended state holds the last frame. The video is never looped.
    frame.append(playButton);
    wrap.append(frame);
    wrap.append(button(ctx.data.labels.continue, () => {
      stopVideo(ctx);
      save(ctx, 'd05-continued');
      card(ctx);
    }, 'm33-btn m05-continue'));
    change(ctx, wrap);
    // After the dialog is opened, attempt unmuted playback. Browsers may
    // reject it; the explicit user-gesture fallback remains available.
    requestAnimationFrame(() => {
      if (!live(ctx) || ctx.video !== video) return;
      try {
        const result = video.play();
        if (result?.catch) result.catch(() => {
          if (live(ctx) && ctx.video === video) playButton.hidden = false;
        });
      } catch (_) { playButton.hidden = false; }
    });
  }
  function card(ctx) {
    const wrap = make('section', 'm05-root m05-card-view');
    const stage = make('div', 'm05-card-stage');
    const rotor = make('div', 'm05-card-rotor');
    const front = make('div', 'm05-card-front');
    front.append(image(ctx.data.photo, 'Fotografía de nuestra boda', 'm05-wedding-photo'));
    const back = make('div', 'm05-card-back');
    const paper = make('div', 'm05-letter-paper');
    const catSpot = make('div', 'm05-cat-spot');
    catSpot.append(image(ctx.data.cat, '', 'm05-cat'));
    const letter = make('div', 'm05-letter');
    ctx.data.letter.forEach((text, i) => {
      const p = make('p', 'm05-letter-paragraph');
      if (i === 0 || i === ctx.data.letter.length - 1) p.append(make('strong', '', text));
      else p.textContent = text;
      if (i === 0) {
        // First paragraph and kitten share one row: no empty band above the letter.
        const heading = make('div', 'm05-letter-heading');
        heading.append(p, catSpot);
        letter.append(heading);
      } else letter.append(p);
    });
    paper.append(letter);
    const reveal = button(ctx.data.labels.reveal, event => {
      event.stopPropagation();
      save(ctx, 'd05-revealed');
      showSurprise(ctx, wrap);
    }, 'm33-btn m05-reveal-button');
    paper.append(reveal);
    back.append(paper);
    rotor.append(front, back);
    stage.append(rotor);
    wrap.append(stage);
    let flipped = false;
    function updateFaces() {
      stage.classList.toggle('is-flipped', flipped);
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
      front.inert = flipped;
      back.inert = !flipped;
      front.tabIndex = flipped ? -1 : 0;
      back.tabIndex = flipped ? 0 : -1;
      if (flipped) save(ctx, 'd05-letter-read');
    }
    function flip() { if (live(ctx)) { flipped = !flipped; updateFaces(); } }
    front.setAttribute('role', 'button');
    front.setAttribute('aria-label', 'Girar la fotografía para leer la carta');
    back.setAttribute('role', 'button');
    back.setAttribute('aria-label', 'Girar la carta para volver a la fotografía');
    front.addEventListener('click', flip);
    back.addEventListener('click', event => {
      if (!event.target.closest('button')) flip();
    });
    for (const face of [front, back]) face.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target === face) {
        event.preventDefault(); flip();
      }
    });
    updateFaces();
    change(ctx, wrap);
  }
  function showSurprise(ctx, wrap) {
    if (!live(ctx) || wrap.querySelector('.m05-surprise')) return;
    // No food images or their URLs exist in the DOM before this action.
    const section = make('section', 'm05-surprise');
    const text = make('div', 'm05-reveal-letter');
    ctx.data.surpriseMessage.forEach((line, i) => {
      const p = make('p', 'm05-reveal-paragraph');
      if (i === 0 || i === ctx.data.surpriseMessage.length - 1) p.append(make('strong', '', line));
      else p.textContent = line;
      text.append(p);
    });
    section.append(text);
    const composition = make('div', 'm05-food-composition');
    composition.append(
      image(ctx.data.foods.incaKola, 'Inca Kola', 'm05-food-bottle'),
      image(ctx.data.foods.trio, 'Súper Trío Marino', 'm05-food-trio'),
      image(ctx.data.foods.causa, 'Causa de Pulpo al Olivo', 'm05-food-causa')
    );
    section.append(composition);
    wrap.append(section);
    requestAnimationFrame(() => {
      if (live(ctx) && section.isConnected) section.scrollIntoView({
        behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start'
      });
    });
  }
  function mount(day, host, record, options = {}) {
    if (day !== 5 || !host || record?.specialExperience !== 'anniversary-day05-v49' || !record.anniversary) return false;
    stop();
    const data = record.anniversary;
    if (!safeAsset(data.video) || !safeAsset(data.photo) || !safeAsset(data.cat) ||
        !Object.values(data.foods || {}).every(safeAsset) || Object.keys(data.foods || {}).length !== 3 ||
        !Array.isArray(data.letter) || data.letter.length !== 5 ||
        !Array.isArray(data.surpriseMessage) || data.surpriseMessage.length !== 4) return false;
    active = {day, host, record, data, video:null, preview:!!options.preview,
      previewProgress:options.previewProgress || {}};
    intro(active);
    return true;
  }
  function stop() { if (active) { stopVideo(active); active = null; } }
  window.MisteraDay05 = {mount, stop};
})();

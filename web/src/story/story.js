// T-044 / T-045: story mode controller. Runs on page load (unless the URL has #explore), before the Explore map, through the
// keyframes K0–K27 of docs/STORY.md v5 (story/beats.js), each at its end state (strokes, counters, fills, years: T-046).
// Reading: a click on the map, a wheel or swipe gesture (one per STORY.step.lock), space, Enter, ↓ or PgDn = next; ↑ or PgUp,
// a wheel or swipe back = back. Auto keyframes (K7–K12, K15–K20) play on after the click keyframe before them; a "next"
// during a chain skips to its end, "back" from inside a chain or its end goes to the keyframe before it (K6, K14), which then
// waits. ← → step exactly one keyframe, with no auto-play (for review). Skip, #explore, and the dev aid #k=K14 (opens a keyframe).
import { WebMercatorViewport } from '@deck.gl/core';
import { BOUNDS, FIT_PAD, STORY } from '../config.js';
import { loadStoryShell, loadContext, loadCountyPop } from '../data.js';
import { SEQUENCE, byId } from './beats.js';

const n = (x) => x.toLocaleString();
const fill = (html, counts) => html.replace(/\{(\w+)\}/g, (m, k) => (k in counts ? counts[k] : m));
const FADE = 250; // ms, text fades between keyframes (style.css .s-fade)
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const narrow = window.matchMedia('(max-width: 700px)');

// Counts for the copy, from the data (not typed in).
const counts = ({ stats, last }) => ({
  journeys: n(stats.journeys.veterans),
  veterans: n(last.reduce((s, d) => s + d.n_veterans, 0)),
});

export function initStory(state, data, { render, camera, toExplore }) {
  const $ = (id) => document.getElementById(id);
  const root = $('story');
  const title = $('story-title');
  const dateline = $('story-dateline');
  const card = $('story-card');
  const text = $('story-text');
  const wide = $('story-wide');
  const stat = $('story-stat');
  const marks = $('story-marks');
  const CLICKS = SEQUENCE.filter((k) => k.advance === 'click');
  marks.innerHTML = CLICKS.map((k) => `<li data-k="${k.id}"></li>`).join('');
  let nums = {};
  let on = true;
  let cur = null; // the keyframe shown (K5a included)
  let timers = [];
  let chain = false; // an auto keyframe is scheduled
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
    chain = false;
  };
  const idx = (k) => SEQUENCE.indexOf(k.id === 'K5a' ? byId.get('K5') : k);

  // ── Camera ──
  // The map area: the whole window, less the evidence-card column on the right while the camera is on Burnham (K1–K21),
  // so a card never covers his point. The column = the card's CSS width (style.css #story-card) + its margin.
  function area(k) {
    const { innerWidth: width, innerHeight: height } = window;
    const reserve = !narrow.matches && k.camera.kind !== 'bounds';
    const col = reserve ? Math.min(420, Math.max(320, 0.28 * width)) + 32 : 0;
    return { width, height, left: 0, right: width - col, top: 0, bottom: height };
  }
  const fit = (a, [w, s, e, nn], pad, maxZoom) => {
    const f = new WebMercatorViewport({ width: a.width, height: a.height }).fitBounds([[w, s], [e, nn]], {
      padding: { left: a.left + pad, right: a.width - a.right + pad, top: a.top + pad, bottom: a.height - a.bottom + pad }, maxZoom,
    });
    return { longitude: f.longitude, latitude: f.latitude, zoom: f.zoom };
  };
  // A point at the centre of the free area, at a zoom.
  const centre = (a, [lon, lat], zoom) => {
    const v = new WebMercatorViewport({ width: a.width, height: a.height, longitude: lon, latitude: lat, zoom });
    const [longitude, latitude] = v.unproject([a.width - (a.left + a.right) / 2, a.height - (a.top + a.bottom) / 2]);
    return { longitude, latitude, zoom };
  };
  const stopAt = (nn) => state.story.burnham.stops.find((s) => s.n === nn).position;
  function target(k) {
    const c = k.camera;
    const a = area(k);
    if (c.kind === 'stop') return centre(a, stopAt(c.n), c.zoom);
    if (c.kind === 'lexington') {
      const [p, q] = [stopAt(1), STORY.lexington];
      return fit(a, [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])], 140, STORY.zoom.lexington);
    }
    if (c.kind === 'box') return fit(a, c.box, 24);
    return fit(a, BOUNDS, FIT_PAD);
  }
  const viewport = (k, t) => new WebMercatorViewport({ width: window.innerWidth, height: window.innerHeight, ...t });

  // ── Copy ──
  // Swap an element's content with a fade; `delay` = the fly time, so text by a point appears as the camera arrives.
  function swap(el, content, delay = 0, place = null) {
    const html = content || '';
    if (el.dataset.want === html && el.dataset.shown === html && !place) return; // unchanged: no flicker
    el.dataset.want = html;
    el.classList.remove('on');
    el.style.transitionDelay = '0ms';
    const put = () => {
      if (el.dataset.want !== html) return; // a later keyframe asked for something else
      el.dataset.shown = html;
      el.innerHTML = html;
      if (!html) return;
      place?.();
      void el.offsetWidth; // apply the hidden state first, so the fade-in runs (no frame wait: frames can lag behind)
      el.style.transitionDelay = `${delay}ms`;
      el.classList.add('on');
    };
    if (el.dataset.shown) setTimeout(put, FADE); // fade the old text out first
    else put();
  }
  // Keep a box inside the window (16 px margin).
  const clampBox = (el, x, y) => {
    const r = el.getBoundingClientRect();
    el.style.left = `${Math.max(16, Math.min(x, window.innerWidth - r.width - 16))}px`;
    el.style.top = `${Math.max(16, Math.min(y, window.innerHeight - r.height - 16))}px`;
  };
  function showCopy(k, t, ms) {
    const c = k.copy;
    const v = viewport(k, t);
    title.classList.toggle('on', Boolean(c.title));
    if (c.title) {
      title.querySelector('h1').textContent = c.title.title;
      title.querySelector('.sub').textContent = c.title.sub;
      title.querySelector('.cue').textContent = c.title.cue;
    }
    const d = k.dateline;
    swap(dateline, d ? `<span class="date">${d.date}</span>${d.place ? `<span class="place">${d.place}</span>` : ''}` : '', ms);
    const cardHtml = c.service ?? c.card ?? '';
    card.classList.toggle('service', Boolean(c.service));
    swap(card, cardHtml, c.service ? 0 : ms);
    // Text by a point: to its right, vertically centred, where the point will be once the camera arrives.
    const at = c.text && (c.text.at === 'lexington' ? STORY.lexington : stopAt(c.text.at));
    swap(text, c.text?.html ?? '', ms, at && (() => {
      const [x, y] = v.project(at);
      text.style.left = `${x + 18}px`;
      text.style.top = `${y}px`;
      text.style.transform = 'translateY(-50%)';
    }));
    // Wide beats: in open space (the Atlantic off Virginia), kept inside the window.
    const w = c.wide && `${c.wide.counter ? `<span class="counter">${fill(c.wide.counter, nums)}</span>` : ''}<p>${fill(c.wide.html, nums)}</p>`;
    swap(wide, w || '', ms, w && (() => {
      const [x, y] = v.project(STORY.wideText);
      clampBox(wide, x, y);
    }));
    swap(stat, c.stat ? `<p class="big">${fill(c.stat.big, nums)}</p><p class="small">${fill(c.stat.small, nums)}</p>` : '', ms);
    const on1 = CLICKS.filter((x) => idx(x) <= idx(k)).at(-1);
    [...marks.children].forEach((li) => {
      li.classList.toggle('on', idx(byId.get(li.dataset.k)) <= idx(on1));
      li.classList.toggle('now', li.dataset.k === on1.id);
    });
  }

  // ── Keyframes ──
  // fly: the camera flies (false: jumps, as for #k=); play: auto keyframes after this one play on.
  function show(k, { fly = true, play = false } = {}) {
    if (!on) return;
    clearTimers();
    if (k.id === 'K27') {
      stop();
      return;
    }
    const prev = cur;
    cur = k;
    state.story.beat = k.id;
    const ms = fly && !reduceMotion.matches ? k.camera.ms : 0;
    const t = target(k);
    camera(t, ms);
    // A hop: the new segment, its point and its label appear as the camera arrives (T-046 draws the stroke behind it).
    const hop = ms > 0 && prev?.map?.upTo && k.map?.upTo === prev.map.upTo + 1;
    state.story.map = hop ? { ...k.map, upTo: prev.map.upTo, current: null, labels: prev.map.labels } : k.map;
    render();
    if (hop) {
      later(ms, () => {
        state.story.map = k.map;
        render();
      });
    }
    showCopy(k, t, ms);
    const next = SEQUENCE[idx(k) + 1];
    if (play && next?.advance === 'auto') {
      chain = true;
      later(ms + (k.hold ?? STORY.hold), () => show(next, { play: true }));
    }
  }
  const chainEnd = (k) => {
    let i = idx(k);
    while (SEQUENCE[i + 1]?.advance === 'auto') i += 1;
    return SEQUENCE[i];
  };
  const chainStart = (k) => {
    let i = idx(k);
    while (SEQUENCE[i].advance === 'auto') i -= 1;
    return SEQUENCE[i];
  };
  function next() {
    if (chain) {
      show(chainEnd(cur)); // skip to the end of the chain
      return;
    }
    show(cur.id === 'K5a' ? byId.get('K6') : SEQUENCE[idx(cur) + 1], { play: true });
  }
  function back() {
    if (cur.id === 'K5a') show(byId.get('K5'));
    else if (cur.advance === 'auto') show(chainStart(cur));
    else if (idx(cur) > 0) show(SEQUENCE[idx(cur) - 1]);
    else clearTimers();
  }
  function stepOne(d) {
    const i = idx(cur) + d;
    if (i >= 0 && i < SEQUENCE.length) show(SEQUENCE[i]);
  }
  const go = (id, opts) => byId.has(id) && show(byId.get(id), opts);

  // Handoff: the story UI goes, Explore comes back as on a #explore load.
  function stop() {
    if (!on) return;
    clearTimers();
    on = false;
    root.hidden = true;
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('hashchange', onHash);
    mapEl.removeEventListener('click', next);
    title.removeEventListener('click', next);
    toExplore();
  }

  // ── Input. A wheel or swipe inside a card that can still scroll that way scrolls the card instead. ──
  const scrollBox = (el) => (el instanceof Element ? el.closest('.s-scroll') : null);
  const scrolls = (el, dir) => {
    const box = scrollBox(el);
    if (!box || box.scrollHeight <= box.clientHeight + 1) return false;
    return dir > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 0;
  };
  let lockUntil = 0;
  function gesture(dir) {
    const now = performance.now();
    if (now < lockUntil) {
      lockUntil = Math.max(lockUntil, now + STORY.step.tail); // the same gesture's inertia: keep ignoring it
      return;
    }
    lockUntil = now + STORY.step.lock;
    if (dir > 0) next();
    else back();
  }
  function onWheel(e) {
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(d) < STORY.step.minDelta || scrolls(e.target, Math.sign(d))) return;
    gesture(Math.sign(d));
  }
  let touch = null;
  function onTouchStart(e) {
    const t = e.changedTouches[0];
    touch = { x: t.clientX, y: t.clientY, target: e.target };
  }
  function onTouchEnd(e) {
    if (!touch) return;
    const t = e.changedTouches[0];
    const dx = touch.x - t.clientX;
    const dy = touch.y - t.clientY;
    const d = Math.abs(dy) >= Math.abs(dx) ? dy : dx; // swipe up or left = next
    const box = scrollBox(touch.target);
    touch = null;
    if (Math.abs(d) < STORY.step.swipe || (box && box.scrollHeight > box.clientHeight + 1)) return;
    gesture(Math.sign(d));
  }
  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const onControl = e.target instanceof Element && e.target.closest('button, a');
    if (onControl && (e.key === ' ' || e.key === 'Enter')) return; // the control's own click
    if (e.key === 'ArrowRight') stepOne(1);
    else if (e.key === 'ArrowLeft') stepOne(-1);
    else if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) next();
    else if (['ArrowUp', 'PageUp'].includes(e.key)) back();
    else return;
    e.preventDefault();
  }
  const onResize = () => cur && show(cur, { fly: false });
  const fromHash = () => location.hash.match(/^#k=(K\d+a?)$/)?.[1];
  const onHash = () => {
    if (location.hash === '#explore') stop();
    else if (fromHash()) go(fromHash(), { fly: false });
  };

  const mapEl = $('map');
  mapEl.addEventListener('click', next);
  title.addEventListener('click', next);
  card.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) go(b.dataset.go, { fly: false });
  });
  $('story-skip').addEventListener('click', stop);
  window.addEventListener('keydown', onKey);
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('hashchange', onHash);

  // K0 needs only the journeys; Burnham, the counts and the fonts for the map labels load first (the TextLayer's glyph atlas
  // is built once, on first draw). Settlement and Native land (K24, K25) load meanwhile.
  const ready = Promise.all([
    loadStoryShell(), document.fonts.load('15px "EB Garamond"'), document.fonts.load('500 12px Jost'),
  ]).then(([shell]) => {
    Object.assign(state.story, shell);
    nums = counts(shell);
    root.hidden = false;
    go(fromHash() ?? 'K0', { fly: false });
  }).catch(stop);
  Promise.all([loadCountyPop(), loadContext()]).then(([pop, ctx]) => {
    Object.assign(state.story, { pop, ctx });
    if (on) render();
  }).catch(() => {}); // the keyframe shows without its context layer; Explore reports the error when the view opens
  return {
    go, next, back, stepOne, stop, ready,
    get beat() { return cur?.id; },
    get chain() { return chain; },
  };
}

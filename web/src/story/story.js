import '@fontsource/im-fell-english/latin-400.css';
import '@fontsource/im-fell-english/latin-400-italic.css';
import '@fontsource/eb-garamond/latin-600.css';
import '@fontsource/eb-garamond/latin-600-italic.css';
import { WebMercatorViewport } from '@deck.gl/core';
import { BOUNDS, FIT_PAD, LIMIT, STORY, VIEW } from '../config.js';
import { formatTemplate, loadStoryShell, loadContext, loadCountyPop } from '../data.js';
import { settlementKeyHtml, nativeKeyHtml } from '../panel.js';
import { SEQUENCE, byId, endState } from './beats.js';
import { createClock, phase } from './clock.js';
import { burnhamPath, tripTimes } from '../layers/story.js';

const n = (x) => x.toLocaleString();
const TEXT = STORY.text;
const FADE = TEXT.out;
const JUMP = STORY.jump;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const narrow = window.matchMedia('(max-width: 700px)');
const PT = { x: 0.32, y: 0.27 };
const PT_NARROW = { x: 0.5, y: 0.22 };
const LABEL_ROOM = 150;
// The extent of every county with settlement data (counties_1840 `matched`), for S8–S11.
let settled = null; // { box, centres }
function bboxOf(coords) {
  let [w, s, e, nn] = [180, 90, -180, -90];
  const walk = (c) => {
    if (typeof c[0] === 'number') {
      w = Math.min(w, c[0]); e = Math.max(e, c[0]); s = Math.min(s, c[1]); nn = Math.max(nn, c[1]);
    } else c.forEach(walk);
  };
  walk(coords);
  return [w, s, e, nn];
}
function settledData(pop) {
  if (settled || !pop) return settled;
  const boxes = pop.counties.features.filter((f) => f.properties.matched).map((f) => bboxOf(f.geometry.coordinates));
  settled = {
    box: [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))],
    centres: boxes.map(([w, s, e, nn]) => [(w + e) / 2, (s + nn) / 2]), // each county's box centre, to keep out of the narration
  };
  return settled;
}
// Explore's "Revisit the story" (index.html, Skip's place): the page again without #explore, so the story plays from S0.
document.getElementById('story-revisit')?.addEventListener('click', () => {
  history.replaceState(null, '', location.pathname + location.search);
  location.reload();
});
// While the camera flies, his line stays as it was but its labels go; anything else (S0's lines) goes at once.
const inFlight = (m) => (m?.upTo ? { upTo: m.upTo, labels: m.labels } : {});

export function initStory(state, data, { render, camera, toExplore }) {
  const $ = (id) => document.getElementById(id);
  const root = $('story');
  const title = $('story-title');
  const side = $('story-side'); // Burnham scenes: the narration and its card, bottom-right half
  const narrSide = $('story-narr');
  const card = $('story-card');
  const narrWide = $('story-narr-wide'); // S7–S11: narration bottom right
  const marks = $('story-marks');
  const MARKED = SEQUENCE.filter((s) => !s.handoff); // one mark per scene (S12 is Explore)
  marks.innerHTML = MARKED.map((s) => `<li data-k="${s.id}"></li>`).join('');
  let nums = {};
  let total = 0; // the journeys, as a number (the S7 counter's end)
  let on = true;
  let cur = null; // the scene shown (S3a included)
  let playing = false; // the scene's steps are still running
  let timers = [];
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  state.story.anim = {};
  const clock = createClock(state.story.anim, () => {
    render();
    updateCount();
  });
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
    playing = false;
    clock.cancel(); // every animation lands on its end state (the scene's map)
  };
  const busy = () => playing || clock.running; // steps still to come, or an animation still running
  const idx = (s) => SEQUENCE.indexOf(s.id === 'S3a' ? byId.get('S3') : s);

  // ── Camera ──
  const W = () => window.innerWidth;
  const H = () => window.innerHeight;
  const fit = (box, pad, maxZoom, more = { left: 0, right: 0, top: 0, bottom: 0 }) => {
    const [w, s, e, nn] = box;
    const f = new WebMercatorViewport({ width: W(), height: H() }).fitBounds([[w, s], [e, nn]], {
      padding: { left: pad + (more.left ?? 0), right: pad + (more.right ?? 0), top: pad + (more.top ?? 0), bottom: pad + (more.bottom ?? 0) },
      maxZoom,
    });
    return { longitude: f.longitude, latitude: f.latitude, zoom: f.zoom };
  };
  // The view that puts lonlat at screen point (x, y), at a zoom.
  const placeAt = ([lon, lat], zoom, x, y) => {
    const v = new WebMercatorViewport({ width: W(), height: H(), longitude: lon, latitude: lat, zoom });
    const [longitude, latitude] = v.unproject([W() - x, H() - y]);
    return { longitude, latitude, zoom };
  };
  // How many of the points fall inside a screen box (+ margin) in view t.
  const under = (t, pts, [x0, y0, x1, y1], m = 10) => {
    const v = new WebMercatorViewport({ width: W(), height: H(), ...t });
    return pts.reduce((k, q) => {
      const [x, y] = v.project(q);
      return k + (x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m ? 1 : 0);
    }, 0);
  };
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left, r.top, r.right, r.bottom];
  };
  const stopAt = (nn) => state.story.burnham.stops.find((s) => s.n === nn).position;
  // A Burnham view: the point upper left of centre (PT), the narration-and-card block (#story-side) in the bottom-right half.
  // If his line so far would run under the block (S4 at Buckingham, S5 at Vigo: the moves east of him), the camera zooms out
  // half a step at a time and then moves the point further up and left, until the line clears the block; failing that, the
  // view with the least of his line under the block.
  function stopView(p, zoom, path) {
    if (narrow.matches) return placeAt(p, zoom, PT_NARROW.x * W(), PT_NARROW.y * H());
    const box = rect(side);
    const box2 = [box[0], box[1], W(), H()]; // the block can grow to the bottom: keep the line out of all of it
    const spots = [PT, { x: 0.26, y: 0.22 }, { x: 0.22, y: 0.17 }];
    const tries = [[0, 0], [-0.5, 0], [0, 1], [-1, 0], [-0.5, 1], [-1.5, 0], [-1, 1], [-2, 0], [-1.5, 1], [-1, 2], [-2, 1], [-1.5, 2], [-2, 2]];
    let best = null;
    for (const [dz, k] of tries) {
      const t = placeAt(p, zoom + dz, spots[k].x * W(), spots[k].y * H());
      const hit = under(t, path, box2);
      if (!hit) return t;
      if (!best || hit < best.hit) best = { t, hit };
    }
    return best.t;
  }
  // The wide views (S0, S6, S7: BOUNDS; S8–S11: every county with settlement data), clear of the bottom-right narration
  // (#story-narr-wide: 36 px from the right, 44 from the bottom, up to 440 wide; its height estimated, the copy loads after the
  // camera). If his line (S6, S7) or the county centres (S8–S11) would run under it, the map moves left, or up, 40 px at a time.
  function wideView(box, pts, h) {
    const w = Math.min(440, W() - 72);
    const nb = [W() - 36 - w, H() - 44 - h, W() - 36, H() - 44];
    const base = fit(box, FIT_PAD);
    if (narrow.matches || !pts.length || !under(base, pts, nb, 8)) return base;
    let best = { t: base, hit: under(base, pts, nb, 8) };
    for (let k = 40; k <= 320; k += 40) {
      for (const more of [{ right: k }, { bottom: k }, { right: k, bottom: k }]) {
        const t = fit(box, FIT_PAD, undefined, more);
        const hit = under(t, pts, nb, 8);
        if (!hit) return t;
        if (hit < best.hit) best = { t, hit };
      }
    }
    return best.t;
  }
  function target(c) {
    if (c.kind === 'stop') return stopView(stopAt(c.n), c.zoom, burnhamPath(state.story.burnham, c.n));
    // S2, S3 (one view): Hartford, the lower of the two, at the point's place; Lexington up and to the right of it, so both labels
    // sit above the narration.
    if (c.kind === 'lexington') return stopView(stopAt(1), STORY.zoom.lexington, [STORY.lexington]);
    if (c.kind === 'box') return fit(c.box, 24, undefined, narrow.matches ? {} : { right: W() - rect(side)[0] });
    if (c.kind === 'path') {
      const b = state.story.burnham;
      const pts = [stopAt(c.from), ...b.segments.filter((g) => g.from >= c.from && g.to <= c.to).flatMap((g) => g.path)];
      const box = [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))];
      return fit(box, 72, STORY.zoom.hop, narrow.matches ? {} : { left: LABEL_ROOM, right: W() - rect(side)[0] });
    }
    if (c.kind === 'settled') {
      const d = settledData(state.story.pop);
      return wideView(d?.box ?? LIMIT, d?.centres ?? [], 340);
    }
    return wideView(BOUNDS, burnhamPath(state.story.burnham, 15), 200);
  }
  const fly = (c, ms) => {
    const t = target(c);
    state.story.view = { ...t, width: W(), height: H() }; // where the camera will be: layers/story.js places the labels for it
    camera(t, reduceMotion.matches ? 0 : ms);
  };

  // ── Copy ──
  const fadeOut = (el) => el.classList.remove('on');
  const fadeIn = (el) => el.classList.add('on');
  function swap(el, content) {
    const html = content || '';
    if (el.dataset.want === html && el.dataset.shown === html) return;
    el.dataset.want = html;
    fadeOut(el);
    const put = () => {
      if (el.dataset.want !== html) return;
      el.dataset.shown = html;
      el.innerHTML = html;
      updateCount();
      if (!html) return;
      void el.offsetWidth; // flush layout so the fade-in transition triggers reliably
      fadeIn(el);
    };
    if (el.dataset.shown) setTimeout(put, FADE);
    else put();
  }
  // S7 animated counter wraps {count} in .s-count while keeping the end value as the template fallback.
  const legendHtml = (kind) => {
    if (kind === 'settlement') {
      return `<div class="s-legend"><p class="s-leg-title">People per square mile, 1840</p>${settlementKeyHtml()}</div>`;
    }
    if (kind === 'native') {
      return `<div class="s-legend key"><p class="s-leg-title">Land ceded to the United States, 1784–1840</p>${nativeKeyHtml({ showReserves: false })}</div>`;
    }
    return '';
  };

  const narrHtml = (r) => (r ? [
    r.num && `<span class="num">${formatTemplate(r.num, nums)}</span>`,
    r.head && `<p class="head">${r.count
      ? r.head.replace(`{${r.count}}`, `<span class="s-count">${n(nums[r.count])}</span>`)
      : formatTemplate(r.head, nums)}</p>`,
    r.body && `<p class="body">${formatTemplate(r.body, nums)}</p>`,
    r.legend && legendHtml(r.legend),
    r.small && `<p class="small note">${formatTemplate(r.small, nums)}</p>`,
  ].filter(Boolean).join('') : '');
  function updateCount() {
    const el = narrWide.querySelector('.s-count');
    if (!el) return;
    const t = state.story.anim.time;
    const k = t == null ? total : 1 + Math.round((tripTimes(data).started(t) / tripTimes(data).len) * (total - 1));
    const text = n(k);
    if (el.textContent !== text) el.textContent = text;
  }
  function setNarr(r) {
    swap(narrSide, r?.at === 'side' ? narrHtml(r) : '');
    swap(narrWide, r?.at === 'wide' ? narrHtml(r) : '');
  }
  const setCard = (html) => {
    if (html && narrSide.dataset.want !== narrSide.dataset.shown) later(FADE + STORY.stagger, () => swap(card, html));
    else swap(card, html);
  };
  const setMap = (m) => {
    state.story.map = m;
    render();
  };
  function frame(s) {
    cur = s;
    if (!document.body.classList.contains('story') || root.style.transition) {
      document.body.classList.add('story');
      document.body.classList.remove('s-out', 's-in');
      clearHandoffStyle();
    }
    state.story.beat = s.id;
    if (s.title && !title.classList.contains('on')) {
      void title.offsetWidth; // lay out hidden first so the title fades in on initial load
      fadeIn(title);
    } else if (!s.title) fadeOut(title);
    const r = rect(side);
    state.story.avoid = narrow.matches ? null : [r[0], r[1], W(), H()];
    if (s.title) {
      title.querySelector('h1').textContent = s.copy.title;
      title.querySelector('.sub').textContent = s.copy.sub;
      title.querySelector('.cue').innerHTML = `<kbd aria-hidden="true">←</kbd><kbd aria-hidden="true">→</kbd> ${s.copy.cue}`;
    }
    const at = MARKED.filter((x) => idx(x) <= idx(s)).at(-1);
    [...marks.children].forEach((li) => {
      li.classList.toggle('on', idx(byId.get(li.dataset.k)) <= idx(at));
      li.classList.toggle('now', li.dataset.k === at.id);
    });
  }

  const A = STORY.anim;
  const ANIMS = {
    fadeLines: (st, ms) => ({
      map: { journeys: 0 }, ms, keys: ['journeys'],
      frame: (t, v) => { v.journeys = 1 - phase(t, 0, ms, A.fadeLines.ease); },
    }),
    pulse: () => ({ ms: A.pulse.ms, keys: ['pulse'], frame: (t, v) => { v.pulse = phase(t, 0, A.pulse.ms, A.pulse.ease); } }),
    plain: (st, ms, prev) => ({
      map: { ...(prev?.upTo ? prev : { upTo: st.map.upTo }), plain: true }, ms, keys: ['plain'],
      frame: (t, v) => { v.plain = phase(t, 0, ms, A.plain.ease); },
    }),
    draw: () => {
      const T = tripTimes(data);
      return { ms: T.end, keys: ['time'], frame: (t, v) => { v.time = t; } };
    },
    fadeTo: (st, ms, prev) => ({
      map: { journeys: 'settlement', ...(prev?.plain ? { upTo: prev.upTo, plain: true } : {}) }, ms, keys: ['journeys'],
      frame: (t, v) => { v.journeys = 1 - (1 - STORY.fade.settlement) * phase(t, 0, ms, A.fadeTo.ease); },
    }),
    reveal: () => ({ ms: A.reveal.ms, keys: ['reveal'], frame: (t, v) => { v.reveal = t / A.reveal.ms; } }),
    grey: () => ({
      ms: A.grey.ms, keys: ['grey', 'settlement', 'journeys'],
      frame: (t, v) => {
        const p = phase(t, 0, A.grey.ms, A.grey.ease);
        Object.assign(v, { grey: p, settlement: 1 - p, journeys: STORY.fade.settlement * (1 - p) });
      },
    }),
    cede: () => {
      const [y0, y1] = [1784, 1840 + A.cede.fadeIn]; // run past 1840 so final cessions finish fading in
      return { ms: A.cede.ms, keys: ['asOf'], frame: (t, v) => { v.asOf = y0 + (y1 - y0) * phase(t, 0, A.cede.ms, A.cede.ease); } };
    },
    redraw: (st, ms, prev) => {
      const T = tripTimes(data);
      const { shrink, draw, ease } = A.redraw;
      const circles = Boolean(prev?.last);
      return {
        ms: draw, keys: circles ? ['time', 'last'] : ['time'],
        frame: (t, v) => {
          v.time = (t / draw) * T.end;
          if (circles) v.last = 1 - phase(t, 0, shrink, ease);
        },
      };
    },
    retire: () => ({
      ms: A.retire.ms, keys: ['native', 'last'],
      frame: (t, v) => {
        const p = phase(t, 0, A.retire.ms, A.retire.ease);
        Object.assign(v, { native: 1 - p, last: p });
      },
    }),
  };
  const start = (name, st, ms) => {
    const tw = ANIMS[name](st, ms, state.story.map);
    clock.run(tw);
    return tw;
  };

  // ── Scenes ──
  // Play a scene from its start: each step waits, flies, then shows its map, narration and card on arrival.
  function play(s) {
    if (!on) return;
    clearTimers();
    if (s.handoff) {
      handoff(s);
      return;
    }
    if (reduceMotion.matches) { // no animation: the scene's end state
      settle(s, 0);
      return;
    }
    frame(s);
    setNarr(null);
    setCard(null);
    playing = true;
    const arrive = (st) => {
      if (st.anim) start(st.anim, st, 0);
      const was = state.story.map;
      if (st.map?.current && (st.map.current !== was?.current || st.map.upTo !== was?.upTo)) {
        clock.run({ ms: TEXT.label, keys: ['labelIn'], frame: (t, v) => { v.labelIn = phase(t, 0, TEXT.label, 'out'); } });
      }
      if (st.map) setMap(st.map);
      if ('narr' in st) setNarr(st.narr);
      if ('card' in st) setCard(st.card);
    };
    const tour = (i) => {
      let k = i;
      while (k + 1 < s.steps.length && s.steps[k + 1].tour) k += 1;
      const group = s.steps.slice(i, k + 1);
      const hopMs = STORY.fly.hop;
      const lead = STORY.fly.lead;
      const ms = lead + group.length * hopMs;
      const frameView = target(group[0].fly);
      state.story.view = { ...frameView, width: W(), height: H() };
      camera(frameView, STORY.fly.pan, { ease: 'out' });
      const prev = state.story.map;
      const nodes = [Math.min(prev?.upTo ?? group[0].map.upTo - 1, group[0].map.upTo), ...group.map((g) => g.map.upTo)];
      clock.run({
        ms, keys: ['line'],
        frame: (t, v) => { // a steady pace: each move in hopMs, whatever its length, from lead on
          const u = Math.min(group.length, Math.max(0, t - lead) / hopMs);
          const j = Math.min(group.length - 1, Math.floor(u));
          v.line = nodes[j] + (nodes[j + 1] - nodes[j]) * (u - j);
        },
      });
      setMap({ ...inFlight(prev), lineTo: group.at(-1).map.upTo });
      group.forEach((g, x) => later(lead + (x + 1) * hopMs, () => {
        arrive(g);
        if (x === group.length - 1) run(k + 1);
      }));
    };
    const run = (i) => {
      if (i >= s.steps.length) {
        playing = false;
        return;
      }
      const st = s.steps[i];
      if (st.tour) {
        later(st.wait, () => tour(i));
        return;
      }
      later(st.wait, () => {
        const ms = st.fly && !reduceMotion.matches ? st.fly.ms : 0;
        if (st.fly) fly(st.fly, ms);
        if (ms > 0) {
          setMap(st.during ? start(st.during, st, ms).map : inFlight(state.story.map));
          later(ms, () => {
            arrive(st);
            run(i + 1);
          });
        } else {
          arrive(st);
          run(i + 1);
        }
      });
    };
    run(0);
  }
  // A scene at its end state: a mid-scene click, ←, #k=, resize. ms = the camera's fly there (0 = jump).
  function settle(s, ms) {
    if (!on) return;
    clearTimers();
    if (s.handoff) { // S12's end state is Explore (#k=S12, a resize during the handoff)
      stop();
      return;
    }
    frame(s);
    const end = endState(s);
    fly(end.camera, ms);
    setMap(end.map);
    setNarr(end.narr);
    setCard(end.card);
    updateCount(); // a counter mid-count shows its end value
  }
  function next() {
    if (cur.handoff) {
      stop(); // during S12's handoff: straight to Explore
      return;
    }
    if (busy()) settle(cur, JUMP);
    else play(cur.id === 'S3a' ? byId.get('S4') : SEQUENCE[idx(cur) + 1]);
  }
  function back() {
    const prev = cur.id === 'S3a' ? byId.get('S3') : SEQUENCE[idx(cur) - 1];
    if (prev) settle(prev, JUMP);
    else settle(cur, 0);
  }
  const go = (id, ms = 0) => byId.has(id) && settle(byId.get(id), ms);

  // S12: the camera eases to the Explore view (main.js fitted(): BOUNDS, clear of the sidebar) while the story UI fades out and
  // the Explore UI fades in (style.css body.s-out / .s-in); then Explore takes over (stop → toExplore, the same view: no jump).
  function exploreView() {
    const [w, h] = [W(), H()];
    const b = document.body;
    const hidden = b.classList.contains('story'); // body.story hides the sidebar: show it (no paint) to measure it
    if (hidden) b.classList.remove('story');
    let a = { left: 0, right: w, top: 0, bottom: h };
    if (!$('panel').classList.contains('collapsed')) {
      const p = $('panel-body').getBoundingClientRect();
      const wide = p.top < h / 2 && p.right < w / 2;
      a = wide ? { left: p.right, right: w, top: 0, bottom: h } : { left: 0, right: w, top: 0, bottom: p.top };
    }
    const padding = { left: a.left + FIT_PAD, right: w - a.right + FIT_PAD, top: FIT_PAD, bottom: Math.min(h - a.bottom + FIT_PAD, h / 2) };
    const f = new WebMercatorViewport({ width: w, height: h }).fitBounds([[BOUNDS[0], BOUNDS[1]], [BOUNDS[2], BOUNDS[3]]], { padding });
    if (hidden) b.classList.add('story');
    return { longitude: f.longitude, latitude: f.latitude, zoom: Math.max(VIEW.minZoom, f.zoom), pitch: 0, bearing: 0 };
  }
  function handoff(s) {
    clearTimers();
    cur = s;
    state.story.beat = s.id;
    title.classList.remove('on');
    if (reduceMotion.matches) {
      stop();
      return;
    }
    const H = A.handoff;
    const view = exploreView();
    setMap({ journeys: 1 });
    playing = true;
    camera(view, H.camera);
    const b = document.body;
    root.style.transition = `opacity ${H.out}ms ease`;
    b.style.setProperty('--s-handoff', `${H.out}ms`);
    b.classList.add('s-out');
    b.classList.remove('story');
    void b.offsetWidth; // flush opacity:0 layout before applying s-in transition
    b.classList.add('s-in');
    later(Math.max(H.camera, H.out), stop);
  }
  function clearHandoffStyle() {
    document.body.style.removeProperty('--s-handoff');
    root.style.transition = '';
    for (const el of [document.body, root]) if (!el.getAttribute('style')) el.removeAttribute('style');
  }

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
    document.body.classList.remove('s-out', 's-in');
    clearHandoffStyle();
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
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) next();
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) back();
    else return;
    e.preventDefault();
  }
  const onResize = () => cur && settle(cur, 0);
  const fromHash = () => location.hash.match(/^#k=(S\d+a?)$/)?.[1];
  const onHash = () => {
    if (location.hash === '#explore') stop();
    else if (fromHash()) go(fromHash());
  };

  const mapEl = $('map');
  mapEl.addEventListener('click', next);
  title.addEventListener('click', next);
  side.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) go(b.dataset.go);
  });
  $('story-skip').addEventListener('click', stop);
  window.addEventListener('keydown', onKey);
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('hashchange', onHash);

  // S0 needs only the journeys; Burnham, the counts and the fonts load first (the TextLayer's glyph atlas is built once, on
  // first draw). Settlement and Native land (S8, S9) load meanwhile.
  const ready = Promise.all([
    loadStoryShell(), document.fonts.load('15px "EB Garamond"'), document.fonts.load('500 12px Jost'),
    document.fonts.load('italic 24px "IM Fell English"'),
  ]).then(([shell]) => {
    Object.assign(state.story, shell);
    nums = shell.stats;
    total = shell.stats.journeys;
    root.hidden = false;
    go(fromHash() ?? 'S0');
  }).catch(stop);
  Promise.all([loadCountyPop(), loadContext()]).then(([pop, ctx]) => {
    Object.assign(state.story, { pop, ctx });
    if (!on) return;
    const c = cur && endState(cur).camera;
    if (c?.kind === 'settled' && !busy()) fly(c, JUMP); // S8–S11 opened before the counties: fit them now
    render();
  }).catch(() => {}); // the scene shows without its context layer; Explore reports the error when the view opens
  return {
    go, next, back, stop, ready,
    get beat() { return cur?.id; },
    get playing() { return busy(); },
  };
}

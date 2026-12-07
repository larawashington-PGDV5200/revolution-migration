import { WebMercatorViewport } from '@deck.gl/core';
import { ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { TripsLayer } from '@deck.gl/geo-layers';
import { COLORS, LINE, STORY, TIERS } from '../config.js';
import { LAST_STYLE } from './residence.js';
import { countyPopLayers } from './settlements.js';
import { nativeLayers } from './native.js';
import { journeyLayers } from './journeys.js';
import { adsLayers } from './ads.js';
import { countyLines } from './base.js';

const PAPER = [252, 249, 242, 235];
const INK = [42, 29, 20, 255];
const MUTED = [125, 109, 93, 255]; // --ink-3
const SERIF = '"EB Garamond", Garamond, Georgia, serif';
const CAPS = 'Jost, system-ui, sans-serif';
// Spaced caps on the map: TextLayer has no letter spacing, so a hair space goes between the letters.
export const spaced = (s) => [...s.toUpperCase()].join(' ');

// Burnham's line from stop 1 to stop upTo: the first position, then each move's curve (data.js loadStoryShell).
export function burnhamPath(b, upTo) {
  return [b.stops[0].position, ...b.segments.filter((g) => g.to <= upTo).flatMap((g) => g.path)];
}
const keyOf = (s) => s.county ?? s.label; // North Carolina has no county

// Encode each vertex timestamp as its stop index so TripsLayer can draw up to a given stop.
const lines = new WeakMap();
function burnhamLine(b) {
  if (!lines.has(b)) {
    const path = [b.stops[0].position];
    const times = [b.stops[0].n];
    for (const g of b.segments) {
      path.push(...g.path);
      times.push(...g.path.map((_, k) => g.from + ((k + 1) / g.path.length) * (g.to - g.from)));
    }
    lines.set(b, { path, times });
  }
  return lines.get(b);
}

// Deterministic seeded draw schedule for S7/S11, leading with multi-stop (4+) journeys.
let drawTimes = null;
export function tripTimes(data) {
  if (drawTimes) return drawTimes;
  const { span, move, lead, seed } = STORY.anim.draw;
  const len = data.journeys.length;
  let a = seed; // mulberry32
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const shuffled = Array.from({ length: len }, (_, i) => i);
  for (let i = len - 1; i > 0; i -= 1) {
    const k = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[k]] = [shuffled[k], shuffled[i]];
  }
  const leaders = shuffled.filter((i) => data.journeys[i].n >= 4).slice(0, lead);
  const isLeader = new Set(leaders);
  const order = [...leaders, ...shuffled.filter((i) => !isLeader.has(i))];
  const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2); // clock.js EASE.inOut
  const inv = (y) => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2);
  const startOf = (r) => span * inv(r / len);
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
  const times = new Array(len);
  let end = 0;
  order.forEach((i, r) => {
    const start = startOf(r);
    const j = data.journeys[i];
    const last = Math.max(1e-6, j.timestamps.at(-1));
    times[i] = j.timestamps.map((x) => start + move * ease(x / last));
    end = Math.max(end, times[i].at(-1));
  });
  const started = (t) => (t < 0 ? 0 : Math.min(len, Math.ceil(len * inOut(Math.min(1, t / span)) - 1e-9)));
  drawTimes = { times, end, len, started, order };
  return drawTimes;
}

// Every journey as one TripsLayer (the Explore base tier's look: colour, alpha, width). Drawn: currentTime = time (S7, S11),
// or everything.
function journeyTrips(data, a, visible, opacity) {
  const T = tripTimes(data);
  return new TripsLayer({
    id: 'story-trips',
    data: data.journeys,
    visible,
    opacity,
    getPath: (j) => j.path,
    getTimestamps: (j, { index }) => T.times[index],
    getColor: [...COLORS.line, LINE.alpha],
    getWidth: TIERS.base.width,
    widthUnits: 'pixels',
    capRounded: true,
    jointRounded: true,
    fadeTrail: false,
    currentTime: a.time ?? T.end + 1,
    pickable: false,
  });
}
// Wide glyph buffer/radius in the 64px SDF atlas prevents borders from cutting through map labels.
const HALO = { fontSettings: { sdf: true, fontSize: 64, buffer: 24, radius: 24 }, outlineColor: [252, 249, 242, 255] };
const haloWidth = (size, px) => Math.min(24, (px * 64) / size / 0.75); // outlineWidth for a halo of px at a text size
const CAPS_SIZE = 12;
const YEAR_SIZE = 21;
const MUTED_SIZE = 13;
const LABEL_GAP = 11; // px from the point's centre to its label
const RING_GAP = STORY.ad.radius + 7; // … or from the ad ring's centre (S4, Buckingham)

// Text widths for placing labels (the same fonts as the TextLayers; loaded before the story starts, story.js).
const ctx2d = document.createElement('canvas').getContext('2d');
function textWidth(text, font) {
  ctx2d.font = font;
  return ctx2d.measureText(text).width;
}

// Place labels without overlapping points, the ad ring, the avoid box, or prior labels.
const sides = new WeakMap(); // view → Map(place → side)
function placeLabels(view, items, obstacles, avoid) {
  if (!view) return items.map((it) => ({ ...it, side: it.sides[0] }));
  if (!sides.has(view)) sides.set(view, new Map());
  const memo = sides.get(view);
  const v = new WebMercatorViewport(view);
  const boxes = obstacles.map(({ at, r }) => {
    const [x, y] = v.project(at);
    return [x - r, y - r, x + r, y + r];
  });
  if (avoid) boxes.push(avoid);
  const offWin = (q) => q[0] < 4 || q[2] > view.width - 4;
  const hits = (q) => boxes.some((o) => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] && q[3] > o[1]);
  const out = [];
  const has = (it) => memo.has(it.at.join());
  const fixedFirst = [...items.filter((it) => it.keep), ...items.filter((it) => !it.keep && has(it)), ...items.filter((it) => !it.keep && !has(it))];
  for (const it of fixedFirst) {
    const [x, y] = v.project(it.at);
    let placed = null;
    const inside = x > 0 && x < view.width; // labels of points off screen: no window test
    const key = it.at.join();
    const kept = memo.get(key);
    const order = kept ? [[kept, false]] : [...it.sides.map((s) => [s, true]), ...it.sides.map((s) => [s, false])];
    for (const [side, strict] of order) {
      const x0 = side > 0 ? x + it.gap : x - it.gap - it.w;
      const q = [x0, y + it.dy, x0 + it.w, y + it.dy + it.h];
      if (!hits(q) && !(strict && inside && offWin(q))) {
        placed = { ...it, side };
        boxes.push(q);
        break;
      }
    }
    if (!placed && it.keep) placed = { ...it, side: kept ?? it.sides[0] };
    if (placed) {
      out.push(placed);
      memo.set(key, placed.side);
    }
  }
  return out;
}

function burnhamLayers(b, m, view, a, lines, avoid) {
  const upTo = m.upTo;
  const plain = a.plain ?? (m.plain ? 1 : 0);
  const marks = 1 - plain;
  const lineFade = m.plain ? lines : 1;
  const stops = b.stops.filter((s) => s.n <= upTo);
  const current = stops.at(-1);
  const places = [...new Map(stops.map((s) => [keyOf(s), s])).values()];
  const earlier = m.labels ? places.filter((s) => keyOf(s) !== keyOf(current)) : [];
  const layers = [];
  const line = burnhamLine(b);
  layers.push(new TripsLayer({
    id: 'story-burnham-path',
    data: [line],
    getPath: (d) => d.path,
    getTimestamps: (d) => d.times,
    getColor: [...COLORS.line, 255],
    getWidth: STORY.line.width,
    widthUnits: 'pixels',
    widthScale: 1 + (TIERS.base.width / STORY.line.width - 1) * plain, // uniforms only: no buffers rebuilt per frame
    opacity: (1 + (LINE.alpha / 255 - 1) * plain) * lineFade,
    capRounded: true,
    jointRounded: true,
    fadeTrail: false,
    currentTime: a.line ?? m.lineTo ?? upTo,
  }));
  if (marks <= 0) return layers;
  const extra = m.lexington ? [{ position: STORY.lexington, label: 'Lexington' }] : [];
  const points = [...places, ...extra];
  layers.push(new ScatterplotLayer({
    id: 'story-burnham-points',
    data: points,
    getPosition: (s) => s.position,
    getRadius: STORY.line.point,
    radiusUnits: 'pixels',
    getFillColor: [...COLORS.end, 255],
    stroked: true,
    getLineColor: PAPER,
    getLineWidth: 1,
    lineWidthUnits: 'pixels',
    opacity: marks,
  }));
  const lexCurrent = m.lexington === true;
  const muted = lexCurrent || m.mute ? [current, ...earlier] : earlier;
  const at = lexCurrent ? STORY.lexington : current.position;
  const side = m.side ?? labelSide(b, current, m);
  const fadeIn = marks * (a.labelIn ?? 1);
  const ring = m.ad && current.county === 'Buckingham Co., VA';
  const obstacles = [
    ...points.map((s) => ({ at: s.position, r: STORY.line.point + 2 })),
    ...(m.ad ? [{ at: adStop(b).position, r: STORY.ad.radius + 2 }] : []),
  ];
  const items = [];
  const full = (pos, name, year, gap, sides) => {
    const text = spaced(name);
    const w = Math.max(textWidth(text, `500 ${CAPS_SIZE}px Jost`), year ? textWidth(year, `${YEAR_SIZE}px "EB Garamond"`) : 0);
    return {
      at: pos, text, year, w, h: year ? 9 + YEAR_SIZE * 1.15 + CAPS_SIZE / 2 : CAPS_SIZE, dy: -CAPS_SIZE / 2,
      gap, sides, keep: true, current: true,
    };
  };
  if (m.lexington && !lexCurrent) items.push(full(STORY.lexington, m.lexington.place, m.lexington.date, LABEL_GAP, [1, -1]));
  if (m.current && !m.mute) items.push(full(at, m.current, m.year, ring ? RING_GAP : LABEL_GAP, [side, -side]));
  for (const s of muted) {
    items.push({
      at: s.position, text: s.label, w: textWidth(s.label, `${MUTED_SIZE}px "EB Garamond"`), h: MUTED_SIZE, dy: -MUTED_SIZE / 2,
      gap: m.ad && s.county === 'Buckingham Co., VA' ? RING_GAP : 7, sides: [labelSide(b, s, {}), -labelSide(b, s, {})],
    });
  }
  if (a.pulse != null && m.current) {
    layers.push(new ScatterplotLayer({
      id: 'story-pulse',
      data: [at],
      getPosition: (p) => p,
      getRadius: STORY.line.point + STORY.anim.pulse.grow * a.pulse,
      radiusUnits: 'pixels',
      filled: false,
      stroked: true,
      getLineColor: [...COLORS.end, Math.round(220 * (1 - a.pulse))],
      getLineWidth: 1.5,
      lineWidthUnits: 'pixels',
      updateTriggers: { getRadius: a.pulse, getLineColor: a.pulse },
    }));
  }
  const placed = placeLabels(view, items, obstacles, avoid);
  const mutedLabels = placed.filter((it) => !it.current);
  const placeLabel = placed.filter((it) => it.current);
  const anchor = (it) => (it.side > 0 ? 'start' : 'end');
  const key = placed.map((it) => it.side).join();
  if (mutedLabels.length) {
    layers.push(new TextLayer({
      id: 'story-labels-earlier',
      data: mutedLabels,
      getPosition: (it) => it.at,
      getText: (it) => it.text,
      getSize: MUTED_SIZE,
      getColor: MUTED,
      getTextAnchor: anchor,
      getAlignmentBaseline: 'center',
      getPixelOffset: (it) => [it.side * it.gap, 0],
      fontFamily: SERIF,
      characterSet: 'auto',
      ...HALO,
      outlineWidth: haloWidth(MUTED_SIZE, 2.5),
      opacity: marks,
      updateTriggers: { getTextAnchor: key, getPixelOffset: key },
    }));
  }
  if (placeLabel.length) {
    layers.push(new TextLayer({
      id: 'story-label-current',
      data: placeLabel,
      getPosition: (it) => it.at,
      getText: (it) => it.text,
      getSize: CAPS_SIZE,
      getColor: INK,
      getTextAnchor: anchor,
      getAlignmentBaseline: 'center',
      getPixelOffset: (it) => [it.side * it.gap, 0],
      fontFamily: CAPS,
      fontWeight: 500,
      characterSet: 'auto',
      ...HALO,
      outlineWidth: haloWidth(CAPS_SIZE, 3),
      opacity: fadeIn,
      updateTriggers: { getTextAnchor: key, getPixelOffset: key },
    }));
    if (placeLabel.some((it) => it.year)) {
      layers.push(new TextLayer({
        id: 'story-label-year',
        data: placeLabel.filter((it) => it.year),
        getPosition: (it) => it.at,
        getText: (it) => it.year,
        getSize: YEAR_SIZE,
        getColor: INK,
        getTextAnchor: anchor,
        getAlignmentBaseline: 'top',
        getPixelOffset: (it) => [it.side * it.gap, 9],
        fontFamily: SERIF,
        characterSet: 'auto',
        ...HALO,
        outlineWidth: haloWidth(YEAR_SIZE, 3),
        opacity: fadeIn,
        updateTriggers: { getTextAnchor: key, getPixelOffset: key },
      }));
    }
  }
  return layers;
}

// Which side of the point the place label prefers (1 = right, −1 = left): away from the line head, i.e. not the side the last
// move came from. Lexington and his first stop (no line yet) go right.
export function labelSide(b, current, m) {
  if (m.lexington) return 1;
  const before = b.stops.filter((s) => s.n < current.n && (s.position[0] !== current.position[0] || s.position[1] !== current.position[1])).at(-1);
  if (!before) return 1;
  return current.position[0] >= before.position[0] ? 1 : -1;
}

const adStop = (b) => b.stops.find((x) => x.county === 'Buckingham Co., VA');
// S4: the 1777 Buckingham land ad, a ring in the land-ad blue around his Buckingham point.
function adPin(b) {
  const s = adStop(b);
  return new ScatterplotLayer({
    id: 'story-ad-pin',
    data: [s],
    getPosition: (x) => x.position,
    getRadius: STORY.ad.radius,
    radiusUnits: 'pixels',
    getFillColor: [...COLORS.ads, 45],
    stroked: true,
    getLineColor: [...COLORS.ads, 230],
    getLineWidth: 2,
    lineWidthUnits: 'pixels',
  });
}

const bigFirst = new WeakMap(); // sort once so animation frames don't rebuild buffers
const sortedLast = (last) => {
  if (!bigFirst.has(last)) bigFirst.set(last, [...last].sort((a, b) => b.n_veterans - a.n_veterans));
  return bigFirst.get(last);
};
const lastLayer = (last, grow = 1) => new ScatterplotLayer({
  id: 'story-last',
  data: sortedLast(last),
  ...LAST_STYLE,
  radiusScale: grow,
});

// Pre-warm Burnham glyph atlases and shaders hidden under S0 before S1 animates.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 (),.’';
const WARM = { upTo: 15, labels: true, current: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ (),.', year: ALPHABET };
const warmed = new WeakMap();
function warmBurnham(b) {
  if (!warmed.has(b)) warmed.set(b, burnhamLayers(b, WARM, null, {}, 1).map((l) => l.clone({ visible: false })));
  return warmed.get(b);
}
let warm = true;

const unpicked = (layers) => layers.map((l) => l.clone({ pickable: false }));

// Pre-build Explore layers hidden under the story so the S12 handoff doesn't stall rebuilding WebGL buffers.
function explorePrebuilt(data, state) {
  const { under, over } = journeyLayers(data, state);
  return [...countyLines(data, state.zoomedIn), ...under, ...adsLayers(data, state), ...over].map((l) => l.clone({ visible: false }));
}

export function storyLayers(data, state, m) {
  const s = state.story;
  const a = s.anim ?? {};
  const out = explorePrebuilt(data, state);
  if (!m) return out;
  if (s.pop) {
    const shown = Boolean(m.settlement) || a.settlement != null;
    out.push(...unpicked(countyPopLayers(s.pop, { view: shown ? 'settlement' : null }, data.states, { reveal: a.reveal ?? 1 }))
      .map((l) => (a.settlement != null ? l.clone({ opacity: l.props.opacity * a.settlement }) : l)));
  }
  if (s.ctx) {
    const fading = a.native != null;
    const grey = Boolean(m.before1784) || a.grey != null || fading;
    const cesVis = Boolean(m.cessions) || fading;
    const all = unpicked(nativeLayers(s.ctx, { view: 'native' }, data.states, { asOf: a.asOf, fadeIn: STORY.anim.cede.fadeIn }));
    for (const l of all) {
      if (l.id === 'before-1784' || l.id === 'open-1784') out.push(l.clone({ visible: grey, opacity: a.native ?? a.grey ?? 1 }));
    }
    const ces = all.find((l) => l.id === 'cessions');
    out.push(ces.clone({ visible: cesVis, opacity: a.native ?? 1 }));
    const st = all.find((l) => l.id === 'native-states');
    out.push(st.clone({ visible: grey || cesVis, opacity: a.native ?? a.grey ?? 1 }));
  }
  const shown = m.journeys != null || a.journeys != null;
  const opacity = a.journeys ?? (typeof m.journeys === 'string' ? STORY.fade[m.journeys] : m.journeys ?? 0);
  out.push(journeyTrips(data, a, shown && opacity > 0, opacity));
  if (s.last) out.push(lastLayer(s.last, a.last ?? 1).clone({ visible: Boolean(m.last) || a.last != null }));
  if (s.burnham && m.upTo) {
    if (m.ad) out.push(adPin(s.burnham));
    out.push(...burnhamLayers(s.burnham, m, s.view, a, m.journeys == null && a.journeys == null ? 1 : opacity, s.avoid));
    warm = false;
  } else if (s.burnham && warm) out.push(...warmBurnham(s.burnham));
  return out;
}

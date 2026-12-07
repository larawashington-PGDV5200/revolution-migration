// T-044 / T-045 / B-062c: story-only layers. A scene's `map` (story/beats.js) says what shows at its end state: all the
// journeys (the Explore base tier, at an opacity), the settlement fill, the cessions, the last-residence circles, and
// Burnham's line up to a stop. Nothing is pickable.
// T-046: the animation values in state.story.anim (story/clock.js) run them in: his stroke (line), the journeys drawing in
// (time), the S3 pulse, the settlement reveal, the cessions asOf, and opacities. A missing value = the end state.
// T-047: his line easing to a plain line (plain, S7), the Native land fading out (native, S10), the circles growing and
// shrinking (last, S10 / S11). The journeys, the settlement and the Native land stay in the layer list once loaded (hidden when not shown), so
// their buffers are built once, not at the start of an animation.
// T-045 documentary style: his line is one plain rust line with small dark points (no keyline, numbered discs or active
// styling); the current stop's name sits above its point in spaced caps (Jost), earlier stops keep a small muted roman label.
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

// T-046: his whole line as one TripsLayer path; each vertex's timestamp is its place in the stops (stop k at k, the move to
// stop n from n − 1 to n), so currentTime = upTo draws the line to stop upTo, and a hop's stroke runs upTo − 1 → upTo.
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

// S7 (T-047 rev 6): when each journey draws. Journeys get a seeded random order (the same every load), the first `lead` of
// them journeys of 4+ stops; the starts follow an ease-in-out curve over span (slow, ramping up, slowing at the end): line r
// starts at span × inOut⁻¹(r / N). Each line draws in `move` ms, eased in and out along its stops (data.js timestamps = the
// stop index along the path), and stays drawn. end = when the last line is complete; started(t) = how many have started by t
// (the headline's count).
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
// B-062c labels: a stronger paper halo, so state and county borders don't cut through the text. deck.gl's SDF outline is
// measured in atlas pixels (fontSize 64): a wider glyph buffer and SDF radius leave room for a halo of about 3 px on screen.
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

// Place labels so that none covers a point, the ad ring or another label, in the view the camera is flying to
// (state.story.view). Each label tries its sides in order; a muted label with no free side is dropped.
//   items: { at (lonlat), w, h (box size), dy (box top from the point), gap, sides, keep? }
// T-047 rev 5: avoid = a screen box to keep labels out of (the narration-and-card block); each place keeps the side it first
// got for a view (sides), so a label never flips when it turns from the current place into an earlier one.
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
  const offWin = (q) => q[0] < 4 || q[2] > view.width - 4; // a side that would run off the window is the last resort
  const hits = (q) => boxes.some((o) => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] && q[3] > o[1]);
  const out = [];
  // rev 6: the current place labels first (always shown), then the labels that already have their side, then new ones
  // placed around them. An earlier label whose kept side is taken is left out (it keeps its side for later), never stacked.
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

// T-047 S7: plain (0 → 1, a.plain over the pull-back; m.plain = 1) eases his line to the base tier (width, alpha) and fades
// his points and labels; lines = the journeys' opacity, which a plain line follows (S8: it fades out with them).
function burnhamLayers(b, m, view, a, lines, avoid) {
  const upTo = m.upTo;
  const plain = a.plain ?? (m.plain ? 1 : 0);
  const marks = 1 - plain; // the points' and labels' opacity
  const lineFade = m.plain ? lines : 1;
  const stops = b.stops.filter((s) => s.n <= upTo);
  const current = stops.at(-1);
  // One point per place; earlier places (not the current one) get a muted label once (labels: false = none, as in S6).
  const places = [...new Map(stops.map((s) => [keyOf(s), s])).values()];
  const earlier = m.labels ? places.filter((s) => keyOf(s) !== keyOf(current)) : [];
  const layers = [];
  // T-046: the line to stop upTo; during a hop's fly (S4, S5) it runs on to a.line as the camera moves (m.lineTo = where the
  // stroke ends, the new stop, whose point and label come on arrival).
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
  if (marks <= 0) return layers; // a plain line: no points, no labels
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
  // B-062a: the current place is read at its point: its name in spaced caps beside the point, its year under it in EB Garamond
  // numerals (only where the file gives one). S2: Lexington is the current place; East Hartford drops to a muted label. S4
  // (mute): his point keeps only a small roman label. B-062c: no label over a point or the ad ring (placeLabels).
  // S3: Lexington keeps its full label (m.lexington = { place, date }) while Hartford is the current place.
  const lexCurrent = m.lexington === true;
  const muted = lexCurrent || m.mute ? [current, ...earlier] : earlier;
  const at = lexCurrent ? STORY.lexington : current.position;
  const side = m.side ?? labelSide(b, current, m); // rev 6: a stop can fix its side (Vigo, right)
  const fadeIn = marks * (a.labelIn ?? 1); // rev 5: a new place label fades in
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
      // rev 6: an earlier place prefers the side it had as the current place (Edgar: left)
      gap: m.ad && s.county === 'Buckingham Co., VA' ? RING_GAP : 7, sides: [labelSide(b, s, {}), -labelSide(b, s, {})],
    });
  }
  // T-046 S3: the current point pulses once (a ring grows and fades).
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

// S10: one circle per county of last known residence (last_residence.json), radius ∝ √veterans, in the style Explore's
// Last known residence layer shares (LAST_STYLE, B-071a).
const bigFirst = new WeakMap(); // sorted once (a new array per render would rebuild the layer every animation frame)
const sortedLast = (last) => {
  if (!bigFirst.has(last)) bigFirst.set(last, [...last].sort((a, b) => b.n_veterans - a.n_veterans));
  return bigFirst.get(last);
};
const lastLayer = (last, grow = 1) => new ScatterplotLayer({
  id: 'story-last',
  data: sortedLast(last), // big first, small on top
  ...LAST_STYLE,
  radiusScale: grow, // S10: the circles grow; T-047 S11: they shrink away
});

// T-047: his line, points and label layers, hidden while no scene shows them (S0, S8–S11), with every letter and figure the
// labels use, so their shaders and glyph atlases (built once per font) exist before S1 (before: a 150–180 ms frame as S1's
// first label came in). The same layer instances every render (nothing to update), and only until a scene with his line has
// drawn: by then the atlases and shaders are cached, and a layer instance can't be reused once its state has moved on.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 (),.’';
const WARM = { upTo: 15, labels: true, current: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ (),.', year: ALPHABET };
const warmed = new WeakMap();
function warmBurnham(b) {
  if (!warmed.has(b)) warmed.set(b, burnhamLayers(b, WARM, null, {}, 1).map((l) => l.clone({ visible: false })));
  return warmed.get(b);
}
let warm = true; // until his line has drawn once

const unpicked = (layers) => layers.map((l) => l.clone({ pickable: false }));

// T-047: Explore's own layers, as main.js buildLayers draws them on a fresh #explore (same ids, data and props), hidden
// under the story from its first frame. Their buffers are built while the page loads, so at the end of the handoff (S12)
// toExplore only shows them (before: a 300 ms frame rebuilding 12k lines, their stops and the county borders).
function explorePrebuilt(data, state) {
  const { under, over } = journeyLayers(data, state);
  return [...countyLines(data, state.zoomedIn), ...under, ...adsLayers(data, state), ...over].map((l) => l.clone({ visible: false }));
}

// All the layers for the scene's map state m (and the animation values in state.story.anim), on top of the base map.
export function storyLayers(data, state, m) {
  const s = state.story;
  const a = s.anim ?? {};
  const out = explorePrebuilt(data, state);
  if (!m) return out;
  // S8: the settlement fill (a.reveal: filling in); S9: fading out (a.settlement).
  if (s.pop) {
    const shown = Boolean(m.settlement) || a.settlement != null;
    out.push(...unpicked(countyPopLayers(s.pop, { view: shown ? 'settlement' : null }, data.states, { reveal: a.reveal ?? 1 }))
      .map((l) => (a.settlement != null ? l.clone({ opacity: l.props.opacity * a.settlement }) : l)));
  }
  // S9: the grey east taken before 1784 (and the areas left open there, as Explore draws them), fading in (a.grey), then the
  // cessions in treaty order (a.asOf; none = their 1840 colours). T-047 S10: both fade out (a.native) as the circles grow.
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
  // The journeys: shown at an opacity (m.journeys, or a.journeys while fading), drawing in (a.time).
  const shown = m.journeys != null || a.journeys != null;
  const opacity = a.journeys ?? (typeof m.journeys === 'string' ? STORY.fade[m.journeys] : m.journeys ?? 0);
  out.push(journeyTrips(data, a, shown && opacity > 0, opacity));
  // The circles: S10 (growing, a.last 0 → 1), and while they shrink away in the handoff (S11, a.last 1 → 0).
  if (s.last) out.push(lastLayer(s.last, a.last ?? 1).clone({ visible: Boolean(m.last) || a.last != null }));
  if (s.burnham && m.upTo) {
    if (m.ad) out.push(adPin(s.burnham));
    out.push(...burnhamLayers(s.burnham, m, s.view, a, m.journeys == null && a.journeys == null ? 1 : opacity, s.avoid));
    warm = false;
  } else if (s.burnham && warm) out.push(...warmBurnham(s.burnham));
  return out;
}

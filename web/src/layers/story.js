// T-044 / T-045 / B-062c: story-only layers, each scene at its end state (T-046 animates the strokes, fills and years).
// A keyframe's `map` (story/beats.js) says what shows: all the journeys (the Explore base tier, at an opacity), the
// settlement fill, the cessions, the last-residence circles, and Burnham's line up to a stop. Nothing is pickable.
// T-045 documentary style: his line is one plain rust line with small dark points (no keyline, numbered discs or active
// styling); the current stop's name sits above its point in spaced caps (Jost), earlier stops keep a small muted roman label.
import { WebMercatorViewport } from '@deck.gl/core';
import { PathLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { COLORS, STORY } from '../config.js';
import { journeyLayers } from './journeys.js';
import { countyPopLayers } from './settlements.js';
import { nativeLayers } from './native.js';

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
function placeLabels(view, items, obstacles) {
  if (!view) return items.map((it) => ({ ...it, side: it.sides[0] }));
  const v = new WebMercatorViewport(view);
  const boxes = obstacles.map(({ at, r }) => {
    const [x, y] = v.project(at);
    return [x - r, y - r, x + r, y + r];
  });
  const offWin = (q) => q[0] < 4 || q[2] > view.width - 4; // a side that would run off the window is the last resort
  const hits = (q) => boxes.some((o) => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] && q[3] > o[1]);
  const out = [];
  for (const it of items) {
    const [x, y] = v.project(it.at);
    let placed = null;
    const inside = x > 0 && x < view.width; // labels of points off screen: no window test
    const order = [...it.sides.map((s) => [s, true]), ...it.sides.map((s) => [s, false])];
    for (const [side, strict] of order) {
      const x0 = side > 0 ? x + it.gap : x - it.gap - it.w;
      const q = [x0, y + it.dy, x0 + it.w, y + it.dy + it.h];
      if (!hits(q) && !(strict && inside && offWin(q))) {
        placed = { ...it, side };
        boxes.push(q);
        break;
      }
    }
    if (placed) out.push(placed);
    else if (it.keep) out.push({ ...it, side: it.sides[0] });
  }
  return out;
}

function burnhamLayers(b, m, view) {
  const upTo = m.upTo;
  const path = burnhamPath(b, upTo);
  const stops = b.stops.filter((s) => s.n <= upTo);
  const current = stops.at(-1);
  // One point per place; earlier places (not the current one) get a muted label once (labels: false = none, as in S6).
  const places = [...new Map(stops.map((s) => [keyOf(s), s])).values()];
  const earlier = m.labels ? places.filter((s) => keyOf(s) !== keyOf(current)) : [];
  const layers = [];
  if (path.length > 1) {
    layers.push(new PathLayer({
      id: 'story-burnham-path',
      data: [path],
      getPath: (p) => p,
      getColor: [...COLORS.line, 255],
      getWidth: STORY.line.width,
      widthUnits: 'pixels',
      capRounded: true,
      jointRounded: true,
    }));
  }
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
  }));
  // B-062a: the current place is read at its point: its name in spaced caps beside the point, its year under it in EB Garamond
  // numerals (only where the file gives one). S2: Lexington is the current place; East Hartford drops to a muted label. S4
  // (mute): his point keeps only a small roman label. B-062c: no label over a point or the ad ring (placeLabels).
  // S3: Lexington keeps its full label (m.lexington = { place, date }) while Hartford is the current place.
  const lexCurrent = m.lexington === true;
  const muted = lexCurrent || m.mute ? [current, ...earlier] : earlier;
  const at = lexCurrent ? STORY.lexington : current.position;
  const side = labelSide(b, current, m);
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
      gap: m.ad && s.county === 'Buckingham Co., VA' ? RING_GAP : 7, sides: [1, -1],
    });
  }
  const placed = placeLabels(view, items, obstacles);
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

// S10: one circle per county of last known residence (last_residence.json), radius ∝ √veterans, as Explore's end circles look.
// S11 (soft): the same circles, lighter, under the closing text.
const lastR = (d) => STORY.last.min + STORY.last.per * Math.sqrt(d.n_veterans);
const lastLayer = (last, soft) => new ScatterplotLayer({
  id: 'story-last',
  data: [...last].sort((a, b) => b.n_veterans - a.n_veterans), // big first, small on top
  getPosition: (d) => [d.lon, d.lat],
  getRadius: lastR,
  radiusUnits: 'pixels',
  getFillColor: [...COLORS.end, 30],
  stroked: true,
  getLineColor: [...COLORS.end, 150],
  getLineWidth: 0.6,
  lineWidthUnits: 'pixels',
  opacity: soft ? SOFT : 1,
});
const SOFT = 0.4; // S11: the circles softened
const FADED = 0.3; // S10–S11: the Native land faded under the circles

const unpicked = (layers) => layers.map((l) => l.clone({ pickable: false }));

// All the layers for the keyframe map state m, drawn on top of the base map.
export function storyLayers(data, state, m) {
  const s = state.story;
  const out = [];
  if (!m) return out;
  if (m.settlement && s.pop) out.push(...unpicked(countyPopLayers(s.pop, { view: 'settlement' }, data.states)));
  // S9: the grey east taken before 1784 (and the areas left open there, as Explore draws them), then the cessions in their
  // 1840 colours (T-046 runs them in year by year). S10–S11: both faded.
  const native = (ids, how) => (s.ctx && how ? unpicked(nativeLayers(s.ctx, { view: 'native' }).filter((l) => ids.includes(l.id)))
    .map((l) => (how === 'fade' ? l.clone({ opacity: FADED }) : l)) : []);
  out.push(...native(['before-1784', 'open-1784'], m.before1784), ...native(['cessions'], m.cessions));
  // The Explore base tier as it is (same layer id, so its buffers carry over to Explore), not pickable.
  if (m.journeys != null) {
    const opacity = typeof m.journeys === 'string' ? STORY.fade[m.journeys] : m.journeys; // 'settlement' = faded
    out.push(journeyLayers(data, state).under[0].clone({ pickable: false, opacity }));
  }
  if (m.last && s.last) out.push(lastLayer(s.last, m.last === 'soft'));
  if (s.burnham && m.upTo) {
    if (m.ad) out.push(adPin(s.burnham));
    out.push(...burnhamLayers(s.burnham, m, s.view));
  }
  return out;
}

// T-044 / T-045: story-only layers, each keyframe at its end state (T-046 animates the strokes, fills and years).
// A keyframe's `map` (story/beats.js) says what shows: all the journeys (the Explore base tier, at an opacity), the
// settlement fill, the cessions, the last-residence circles, and Burnham's line up to a stop. Nothing is pickable.
// T-045 documentary style: his line is one plain rust line with small dark points (no keyline, numbered discs or active
// styling); the current stop's name sits above its point in spaced caps (Jost), earlier stops keep a small muted roman label.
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

function burnhamLayers(b, m) {
  const upTo = m.upTo;
  const path = burnhamPath(b, upTo);
  const stops = b.stops.filter((s) => s.n <= upTo);
  const current = stops.at(-1);
  // One point per place; earlier places (not the current one) get a muted label once (labels: false = none, as in K22).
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
  layers.push(new ScatterplotLayer({
    id: 'story-burnham-points',
    data: [...places, ...extra],
    getPosition: (s) => s.position,
    getRadius: STORY.line.point,
    radiusUnits: 'pixels',
    getFillColor: [...COLORS.end, 255],
    stroked: true,
    getLineColor: PAPER,
    getLineWidth: 1,
    lineWidthUnits: 'pixels',
  }));
  // K3: Lexington is the current label; East Hartford drops to a muted one.
  const muted = m.lexington ? [current] : earlier;
  const caps = m.lexington ? [{ position: STORY.lexington, text: m.current }] : m.current ? [{ position: current.position, text: m.current }] : [];
  if (muted.length) {
    layers.push(new TextLayer({
      id: 'story-labels-earlier',
      data: muted,
      getPosition: (s) => s.position,
      getText: (s) => s.label,
      getSize: 13,
      getColor: MUTED,
      getTextAnchor: 'start',
      getAlignmentBaseline: 'center',
      getPixelOffset: [7, 0],
      fontFamily: SERIF,
      characterSet: 'auto',
      fontSettings: { sdf: true },
      outlineWidth: 4,
      outlineColor: PAPER,
    }));
  }
  if (caps.length) {
    layers.push(new TextLayer({
      id: 'story-label-current',
      data: caps,
      getPosition: (s) => s.position,
      getText: (s) => spaced(s.text),
      getSize: 12,
      getColor: INK,
      getTextAnchor: 'middle',
      getAlignmentBaseline: 'bottom',
      getPixelOffset: [0, -9],
      fontFamily: CAPS,
      fontWeight: 500,
      characterSet: 'auto',
      fontSettings: { sdf: true },
      outlineWidth: 4,
      outlineColor: PAPER,
    }));
  }
  return layers;
}

// K13: the 1777 Buckingham land ad, a ring in the land-ad blue around his Buckingham point.
function adPin(b) {
  const s = b.stops.find((x) => x.county === 'Buckingham Co., VA');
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

// K26: one circle per county of last known residence (last_residence.json), radius ∝ √veterans, as Explore's end circles look.
const lastR = (d) => STORY.last.min + STORY.last.per * Math.sqrt(d.n_veterans);
const lastLayer = (last) => new ScatterplotLayer({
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
});

const unpicked = (layers) => layers.map((l) => l.clone({ pickable: false }));

// All the layers for the keyframe map state m, drawn on top of the base map.
export function storyLayers(data, state, m) {
  const s = state.story;
  const out = [];
  if (!m) return out;
  if (m.settlement && s.pop) out.push(...unpicked(countyPopLayers(s.pop, { view: 'settlement' }, data.states)));
  // K25: the cessions only, in their 1840 colours (T-046 runs them in year by year).
  if (m.cessions && s.ctx) out.push(...unpicked(nativeLayers(s.ctx, { view: 'native' }).filter((l) => l.id === 'cessions')));
  // The Explore base tier as it is (same layer id, so its buffers carry over to Explore), not pickable.
  if (m.journeys != null) {
    const opacity = typeof m.journeys === 'string' ? STORY.fade[m.journeys] : m.journeys; // 'settlement' = faded
    out.push(journeyLayers(data, state).under[0].clone({ pickable: false, opacity }));
  }
  if (m.last && s.last) out.push(lastLayer(s.last));
  if (s.burnham && m.upTo) {
    if (m.ad) out.push(adPin(s.burnham));
    out.push(...burnhamLayers(s.burnham, m));
  }
  return out;
}

// T-024: state → layers → deck.setProps. Hover a line or a name = highlight; click a circle = county list;
// click a line or a name = lock + veteran card (right-hand panel, T-036); click an ad circle = that place's ads;
// Esc steps back: viewer → right-hand panel → county list.
// T-041: a county click flies in to its journeys, hides every other journey and folds the legend into the title box.
// Native land and Settlement are views of their own (state.view), shown instead of the journeys and ads.
// Type (T-038 rules in style.css): Caslon Display for the title only; EB Garamond for names and places (roman) and
// quotes from the files (italic); Jost for spaced-caps section labels; system-ui for interface text. Self-hosted.
// T-044: story mode (state.mode) runs first, unless the URL has #explore: no picking or tooltips, the Explore UI hidden, no
// view clamp, a scripted camera; its last beat hands over to Explore (toExplore), which then looks and behaves as before.
// T-048: Last known residence (state.residence), a third map layer instead of the journeys: a circle click opens the county
// panel in residence mode (state.home); a journey row there switches back to the journeys, a one-place row opens his card.
// B-071a: a journey card opened from a residence list keeps that list under it (state.home stays set, residence off); when
// the card closes (its ×, the list's header, Esc) the residence layer comes back on that county (settle).
import '@fontsource/libre-caslon-display/latin-400.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/eb-garamond/latin-400-italic.css';
import '@fontsource/jost/latin-500.css';
import { Deck, WebMercatorViewport, FlyToInterpolator } from '@deck.gl/core';
import { BOUNDS, VIEW, FIT_PAD, LIMIT, LIMIT_SLACK, ZOOM_OUT, FOCUS, COUNTY_LINES } from './config.js';
import { loadAll, loadContext, loadCountyPop, loadResidents, placeLabel } from './data.js';
import { baseLayers, countyLines } from './layers/base.js';
import { adsLayers, adsTooltip, adPlaceRing } from './layers/ads.js';
import { journeyLayers, endpoints, shownJourneys } from './layers/journeys.js';
import { nativeLayers, nativeTooltip } from './layers/native.js';
import { countyPopLayers, countyPopTooltip } from './layers/settlements.js';
import { residenceLayers } from './layers/residence.js';
import { initPanel, route } from './panel.js';
import { initDrawer } from './drawer.js';
import { initCounty } from './county.js';
import { viewerOpen } from './viewer.js';
import { storyLayers } from './layers/story.js';
import { initStory } from './story/story.js';

const state = {
  mode: location.hash === '#explore' ? 'explore' : 'story', // T-044: 'story' | 'explore'
  story: { beat: null, map: null }, // T-045: current keyframe id and its map state, plus the story data once loaded (story.js)
  stops: null, // stops filter (story only; T-038: no UI): null = all, else 2 | 3 | 4 | 5 (5+)
  journeys: true, // journey layers on / off (legend entry)
  residence: false, // T-048: Last known residence on / off (legend entry); on = journeys off, and the other way round
  // T-024a filters for the story beats (no UI yet; GPU-filtered in layers/journeys.js):
  outcome: null, // null | 0 successful | 1 rejected | 2 bounty
  hasBorn: null, // null | 0 | 1
  theme: null, // null | 'family' | 'age_health' | 'poverty' | 'land_work'

  ads: true, // land-ad circles on / off (legend entry)
  view: 'journeys', // T-041: 'journeys' | 'native' (cessions + reserves) | 'settlement' (1840 county population)
  county: null, // selected county (index into data.counties)
  home: null, // T-048: selected Last known residence circle (a place_id of data.last); one of county / home at a time
  countyTab: 'vets', // T-041: county panel tab, 'vets' | 'ads'
  zoomedIn: false, // T-042: past COUNTY_LINES.minZoom, county borders drawn
  hover: null, // NAID under the pointer (map line or a name in the panel)
  locked: null, // NAID whose card is open
  place: null, // land-ad place_id whose gallery is open (T-036; one of locked / place at a time)
};
// T-041: the legend box folds into the title box while a county or a journey is open (autoFolded), and comes back when it closes,
// unless the reader used the fold button meanwhile.
const panelEl = document.getElementById('panel');
let autoFolded = false;
function setLegend(show) {
  panelEl.classList.toggle('collapsed', !show);
  const b = document.getElementById('collapse');
  b.setAttribute('aria-expanded', String(show));
  b.setAttribute('aria-label', show ? 'Hide legend' : 'Show legend');
  b.title = b.getAttribute('aria-label');
}
let wasOpen = false; // a county or a journey was open at the last render
function foldLegend() {
  const open = state.county != null || state.home != null || state.locked != null; // T-042: a journey click folds it too
  if (open && !wasOpen && !panelEl.classList.contains('collapsed')) {
    autoFolded = true;
    setLegend(false);
  } else if (!open && wasOpen && autoFolded) {
    autoFolded = false;
    setLegend(true);
  }
  wasOpen = open;
}

// Context data, loaded the first time its view opens.
let ctx = null;
let countyPop = null;

const hint = document.getElementById('hint');
hint.textContent = 'Loading data…';
hint.hidden = false;
const data = await loadAll();
hint.hidden = true;

const base = baseLayers(data); // never changes
function buildLayers() {
  if (state.mode === 'story') return [...base, ...storyLayers(data, state, state.story.map)];
  const context = [...countyPopLayers(countyPop, state, data.states), ...nativeLayers(ctx, state, data.states)];
  if (state.view !== 'journeys') return [...base, ...context];
  context.push(...countyLines(data, state.zoomedIn)); // T-042
  // Journeys off: no lines, stops or end circles, so the land-ad circles under them can be clicked.
  const { under, over } = state.journeys ? journeyLayers(data, state) : { under: [], over: [] };
  // T-048: the residence circles under the land ads (ads can stay on over them); its selection and active point on top.
  const home = state.residence ? residenceLayers(data, state) : { under: [], over: [] };
  return [
    ...base, ...context, ...under, ...home.under, ...adsLayers(data, state), ...over, ...home.over, ...adPlaceRing(data, state),
  ];
}

const n = (x) => x.toLocaleString();
// A journey line: the base layer, or the tier-2 lines through the selected county (T-040).
const isLine = (id) => id === 'journeys' || id === 'county-lines';
const TOOLTIP_STYLE = {
  background: 'rgba(255, 252, 245, 0.97)', color: '#2a1d14', border: '1px solid #d8ccb8',
  font: '12px/1.45 system-ui, sans-serif', padding: '6px 8px', maxWidth: '300px',
  // Just below and right of the pointer, click-through (a tooltip under the cursor swallows the click).
  // Offset with margin, not transform: deck.gl positions the tooltip by setting transform to the pointer.
  pointerEvents: 'none', margin: '16px 0 0 12px',
};

function countyLine(c) {
  const stopped = data.byCounty.get(c)?.size ?? 0;
  const ended = endpoints(data, state).find((d) => d.county === c)?.ended ?? 0;
  return `<span class="t-name">${data.counties[c].label}</span><br>${n(ended)} journeys end here<br>${n(stopped)} veterans stopped here`;
}

// T-048: a Last known residence circle.
const residenceLine = (p) =>
  `<span class="t-name">${p.label}</span><br>${n(p.n_veterans)} ${p.n_veterans === 1 ? 'veteran' : 'veterans'} last lived here`;

function getTooltip({ object, layer }) {
  if (!object || !layer || state.mode === 'story') return null;
  let html = null;
  if (layer.id === 'ends') html = countyLine(object.county);
  else if (layer.id === 'residence') html = residenceLine(object);
  else if (layer.id === 'ads') html = adsTooltip(object);
  else if (['cessions', 'reserves', 'before-1784', 'open-1784'].includes(layer.id)) html = nativeTooltip(layer.id, object);
  else if (layer.id === 'county-pop') html = countyPopTooltip(object);
  else if (isLine(layer.id)) html = `<span class="t-name">${object.name}</span><br>${route(data, object)}`;
  else if (layer.id === 'stops') html = `<span class="t-name">${object.j.name}</span><br>${placeLabel(data, object)}`;
  return html && { html, style: TOOLTIP_STYLE };
}

let panel;
let drawer;
let county;
let residentsLoading = false;
// B-071a: back to the residence list once nothing is open over it. True when it switched the layer back.
function settle() {
  if (state.mode === 'story' || state.home == null || state.residence || state.locked || state.place) return false;
  state.residence = true;
  state.journeys = false;
  state.hover = null;
  return true;
}
function render() {
  if (settle()) {
    panel.update();
    fitHome(state.home);
  }
  if (state.view === 'native' && !ctx) {
    loadContext().then((c) => {
      ctx = c;
      render();
    }).catch(() => {
      hint.textContent = 'Could not load the context layers.';
      hint.hidden = false;
    });
  }
  if (state.view === 'settlement' && !countyPop) {
    loadCountyPop().then((c) => {
      countyPop = c;
      render();
    }).catch(() => {
      hint.textContent = 'Could not load the county population layer.';
      hint.hidden = false;
    });
  }
  // T-048: the circles draw from data.last at once; the lists behind them load the first time the layer is on.
  if (state.residence && !data.residents && !residentsLoading) {
    residentsLoading = true;
    loadResidents().then((r) => {
      data.residents = r;
      render();
    }).catch(() => {
      hint.textContent = 'Could not load the residence lists.';
      hint.hidden = false;
    });
  }
  deck.setProps({ layers: buildLayers() });
  foldLegend();
  county?.sync();
  // T-039: a card opened while the county panel is open stacks over it, below the county header.
  document.getElementById('drawer').classList.toggle('stacked', state.county != null || state.home != null);
  drawer?.sync();
}

function onHover({ layer, object }) {
  if (state.mode === 'story') return;
  const id = object && (isLine(layer?.id) ? object.id : layer?.id === 'stops' ? object.j.id : null);
  if ((id ?? null) !== state.hover && !state.locked) {
    state.hover = id ?? null;
    render();
  }
}

function onClick({ layer, object }) {
  if (state.mode === 'story') return;
  // T-039: a click on open map closes every panel (card, county list).
  if (!object || !layer) {
    if (state.locked == null && state.place == null && state.county == null && state.home == null) return;
    state.locked = null;
    state.place = null;
    state.county = null;
    state.home = null;
    state.hover = null;
    panel.update();
    render();
    return;
  }
  if (layer.id === 'ends' || layer.id === 'stops') {
    const same = state.county === object.county;
    state.county = object.county;
    state.home = null; // B-071a: no longer the residence list under a journey card
    state.locked = null;
    state.place = null;
    state.hover = null;
    panel.update();
    render();
    if (!same) fitCounty(object.county);
    return;
  } else if (layer.id === 'residence') {
    // T-048: its list, in the county panel. B-071a: flies in to fit the county, as a journeys county click does.
    const same = state.home === object.place_id;
    state.home = object.place_id;
    state.locked = null;
    state.place = null;
    state.hover = null;
    panel.update();
    render();
    if (!same) fitHome(object.place_id);
    return;
  } else if (isLine(layer.id)) {
    state.home = null; // B-071a: another veteran's line; the residence list he came from no longer applies
    state.locked = object.id;
    state.place = null;
  } else if (layer.id === 'ads') {
    state.place = object.place_id;
    state.locked = null;
  } else return;
  state.hover = null;
  panel.update();
  render();
}

// The map area not covered by the legend box (left on wide screens, a bottom sheet on narrow ones). The title box alone
// (legend folded) is small enough to float over the map, so it doesn't count.
function mapArea() {
  const { innerWidth: width, innerHeight: height } = window;
  const el = document.getElementById('panel');
  if (el.classList.contains('collapsed')) return { left: 0, right: width, top: 0, bottom: height };
  // (the right-hand panels open and close; the clamp and the opening fit ignore them)
  const p = document.getElementById('panel-body').getBoundingClientRect();
  const wide = p.top < height / 2 && p.right < width / 2;
  return wide ? { left: p.right, right: width, top: 0, bottom: height } : { left: 0, right: width, top: 0, bottom: p.top };
}

// Opening view: BOUNDS, clear of the panel. minZoom: a little below this fit (T-037 freeze).
function fitted() {
  const { innerWidth: width, innerHeight: height } = window;
  const a = mapArea();
  const padding = {
    left: a.left + FIT_PAD, right: width - a.right + FIT_PAD, top: FIT_PAD, bottom: Math.min(height - a.bottom + FIT_PAD, height / 2),
  };
  const [w, s, e, nn] = BOUNDS;
  const fit = new WebMercatorViewport({ width, height }).fitBounds([[w, s], [e, nn]], { padding });
  const zoom = Math.max(VIEW.minZoom, fit.zoom);
  return { longitude: fit.longitude, latitude: fit.latitude, zoom, pitch: 0, bearing: 0, ...VIEW, minZoom: Math.max(VIEW.minZoom, zoom - ZOOM_OUT) };
}

// T-037 freeze: keep the drawn extent (LIMIT) in view. On each axis, when LIMIT is larger than the visible map area it
// must cover the area (up to LIMIT_SLACK px of paper at an edge); when smaller, it must stay inside the area.
function clampView(vs) {
  if (!vs.width || !vs.height) return vs;
  // On load deck reports one view state at the canvas default (300 × 150) before it sizes to the window; clamping that
  // against the window-sized map area shifted the opening view ~12° west. Clamp only at the real map size.
  const m = document.getElementById('map');
  if (Math.abs(vs.width - m.clientWidth) > 1 || Math.abs(vs.height - m.clientHeight) > 1) return vs;
  const v = new WebMercatorViewport(vs);
  const a = mapArea();
  const [x0, y0] = v.project([LIMIT[0], LIMIT[3]]);
  const [x1, y1] = v.project([LIMIT[2], LIMIT[1]]);
  const shift = (lo, hi, aLo, aHi) => {
    if (hi - lo >= aHi - aLo - 2 * LIMIT_SLACK) {
      if (lo > aLo + LIMIT_SLACK) return lo - (aLo + LIMIT_SLACK);
      if (hi < aHi - LIMIT_SLACK) return hi - (aHi - LIMIT_SLACK);
    } else {
      if (lo < aLo) return lo - aLo;
      if (hi > aHi) return hi - aHi;
    }
    return 0;
  };
  const dx = shift(x0, x1, a.left, a.right);
  const dy = shift(y0, y1, a.top, a.bottom);
  if (!dx && !dy) return vs;
  const [longitude, latitude] = v.unproject([vs.width / 2 + dx, vs.height / 2 + dy]);
  return { ...vs, longitude, latitude };
}

// T-036 / T-039: opening a journey flies the map to it, centred in the map area left between the sidebar and the
// right-hand panels (as before T-037, every time, not only when it is partly hidden). Not on narrow screens.
const narrow = window.matchMedia('(max-width: 700px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let view = fitted(); // current view state, kept by onViewStateChange
function flyTo(target, fly = { speed: 1.8, maxDuration: 1200 }, duration = 'auto') {
  const next = { ...view, ...target, width: window.innerWidth, height: window.innerHeight };
  view = state.mode === 'story' ? next : clampView(next); // T-044: the story's camera is not clamped
  deck.setProps({
    initialViewState: {
      ...view,
      transitionDuration: reduceMotion.matches ? 0 : duration, // T-045: the story times its flies (ms)
      transitionInterpolator: new FlyToInterpolator(fly),
    },
  });
}
// T-042: one fit rule for a journey (fitJourney) and a county (fitCounty): the whole of the paths, in the free map area:
// below the title box, right of the legend box when it shows, left of the right-hand panel when one is open. Called after
// render(), so the legend has already folded and the panels are in place.
function fitPaths(paths, also = []) {
  if (narrow.matches) return;
  const { innerWidth: width, innerHeight: height } = window;
  const left = mapArea().left;
  const rightOpen = state.county != null || state.home != null || state.locked != null || state.place != null;
  const right = width - (rightOpen ? document.getElementById('county').offsetWidth : 0);
  const top = document.querySelector('#panel .title-box').getBoundingClientRect().bottom;
  if (right - left < 200) return; // no room between the panels
  const pts = [...paths.flat(), ...also];
  const lons = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const pad = FOCUS.pad;
  const fit = new WebMercatorViewport({ width, height }).fitBounds(
    [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]],
    { padding: { left: left + pad, right: width - right + pad, top: Math.min(top + pad, height / 3), bottom: pad }, maxZoom: FOCUS.maxZoom },
  );
  flyTo({ longitude: fit.longitude, latitude: fit.latitude, zoom: Math.max(view.minZoom ?? VIEW.minZoom, fit.zoom) });
}
const fitJourney = (j) => requestAnimationFrame(() => fitPaths([j.path]));
// B-071a: a Last known residence county: a box of ±FOCUS.county degrees around its circle (wider in longitude, so it
// reads square on the map).
function fitHome(place) {
  const p = data.lastById.get(place);
  const dy = FOCUS.county;
  const dx = dy / Math.cos((p.lat * Math.PI) / 180);
  requestAnimationFrame(() => fitPaths([], [[p.lon - dx, p.lat - dy], [p.lon + dx, p.lat + dy]]));
}
function fitCounty(c) {
  const shown = new Set(shownJourneys(data, state).map((j) => j.id));
  const paths = [...(data.byCounty.get(c)?.keys() ?? [])].filter((id) => shown.has(id)).map((id) => data.byId.get(id).path);
  requestAnimationFrame(() => fitPaths(paths, [data.counties[c].position]));
}

// T-044: in story mode the reader steps, the camera is scripted: the controller stays (it runs the flies) but takes no input.
const CONTROLLER = { dragRotate: false, touchRotate: false, keyboard: true, doubleClickZoom: true, inertia: 250 };
const STORY_CONTROLLER = {
  dragPan: false, dragRotate: false, scrollZoom: false, touchZoom: false, touchRotate: false, doubleClickZoom: false, keyboard: false,
};
const deck = new Deck({
  parent: document.getElementById('map'),
  initialViewState: view,
  // T-042: no clamping while a fly is running: deck.gl cancels a transition when the view state it sets is changed, which
  // stopped every fly after its first frame (zoom "not enough" on the first click). flyTo clamps its destination instead.
  onViewStateChange: ({ viewState, interactionState }) => {
    view = interactionState?.inTransition || state.mode === 'story' ? viewState : clampView(viewState);
    const zoomedIn = view.zoom >= COUNTY_LINES.minZoom;
    if (zoomedIn !== state.zoomedIn) {
      state.zoomedIn = zoomedIn;
      requestAnimationFrame(render);
    }
    return view;
  },
  // deck.gl map UX: no rotation (a flat archival map), default wheel zoom (T-040: the smoothed zoom lagged behind the
  // wheel), short inertia after a drag, keyboard pan/zoom.
  controller: state.mode === 'story' ? STORY_CONTROLLER : CONTROLLER,
  getCursor: ({ isDragging, isHovering }) => (state.mode === 'story' ? 'default' : isDragging ? 'grabbing' : isHovering ? 'pointer' : 'grab'),
  pickingRadius: 4,
  getTooltip,
  onHover,
  onClick,
  layers: buildLayers(),
});

// T-041: switch view (journeys | native | settlement). A context view closes the county and any card.
// T-042: a context view chosen while zoomed in eases back out to the opening view.
function toView(v) {
  state.view = v;
  if (v !== 'journeys') {
    state.county = null;
    state.home = null;
    state.locked = null;
    state.place = null;
    state.hover = null;
  }
  panel.update();
  render();
  if (v !== 'journeys') {
    const home = fitted();
    if (view.zoom > home.zoom + 0.05) flyTo({ longitude: home.longitude, latitude: home.latitude, zoom: home.zoom });
  }
}
panel = initPanel(state, data, { render, toView });
const refresh = () => {
  panel.update();
  render();
};
county = initCounty(state, data, { refresh, render });
drawer = initDrawer(state, data, { refresh, onJourney: fitJourney });
render();

// T-044 handoff (K27, Skip, or #explore during the story): Explore as on a #explore load: its UI back, input on,
// the opening fit.
function toExplore() {
  if (state.mode === 'explore') return;
  state.mode = 'explore';
  document.body.classList.remove('story');
  view = fitted();
  state.zoomedIn = view.zoom >= COUNTY_LINES.minZoom;
  deck.setProps({ controller: CONTROLLER, initialViewState: view });
  panel.update();
  render();
}
// The story camera: a move of ms between scenes, or a jump (ms 0: #k=, resize, a held camera). Zoom limits are the map's,
// not the Explore fit's. T-047 rev 3 / rev 4: smooth, not jumpy. The camera runs its own frame loop (no deck transition),
// in Web Mercator world units and zoom, from where the camera is, at the speed it is moving, to the target at rest.
// - ease 'inOut' (a move): a cubic Hermite curve; from rest, an ease-in-out (no velocity jump at the start).
// - ease 'out' (rev 4, the S4/S5 pan-out while his line draws): speeds up over the first PAN_UP of the time, then slows
//   steadily to rest (a decelerating pan); position and zoom follow the same curve.
// A move that interrupts another carries the speed on (a term that fades out over the move), so nothing snaps.
// Rev 7: while the zoom changes, the centre moves as an anchored zoom does (its share of the way = (1 − 2^−(z − z0)) /
// (1 − 2^−(z1 − z0))), so the screen moves evenly (a plain linear centre swings the target in late on a push-in).
const PAN_UP = 0.08;
const TILE = 512;
const toWorld = (lon, lat) => [((lon + 180) / 360) * TILE, TILE / 2 - (TILE / (2 * Math.PI)) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))];
const fromWorld = (x, y) => [(x / TILE) * 360 - 180, (360 / Math.PI) * Math.atan(Math.exp(((TILE / 2 - y) * 2 * Math.PI) / TILE)) - 90];
const camPoint = (v) => [...toWorld(v.longitude, v.latitude), v.zoom];
const CAM_EASE = {
  inOut: (p) => 3 * p * p - 2 * p ** 3,
  out: (p, a = PAN_UP) => (p < a ? (p * p) / a : a + 2 * (p - a) - (p - a) ** 2 / (1 - a)), // speed: 0 → peak at a → 0
};
function camCurve(p0, v0, p1, ms, ease) { // p(t), v0 in units per ms
  return (t) => {
    const s = Math.min(1, Math.max(0, t / ms));
    const e = CAM_EASE[ease](s);
    const carry = s * (1 - s) ** 2 * ms; // starts at the old speed, gone by the end
    const dz = p1[2] - p0[2];
    const z = p0[2] + dz * e;
    const w = Math.abs(dz) < 1e-3 ? e : (1 - 2 ** -(z - p0[2])) / (1 - 2 ** -dz); // the centre's share, anchored
    return [p0[0] + (p1[0] - p0[0]) * w + v0[0] * carry, p0[1] + (p1[1] - p0[1]) * w + v0[1] * carry, z + v0[2] * carry];
  };
}
let cam = null; // the move in progress: { at(t), t0, ms }
let camLast = null; // the frame time last drawn by the loop (null: the loop is idle)
// One loop, never cancelled while a move runs: a new move replaces the old one in place, so the camera keeps its slot in the
// frame (re-requesting the frame would put it behind deck's draw for a frame: a one-frame hold).
const camNow = (now) => {
  if (!cam) return { p: camPoint(view), v: [0, 0, 0] };
  const t = Math.min(cam.ms, now - cam.t0);
  const p = cam.at(t);
  const q = cam.at(Math.max(0, t - 8)); // its speed over the last 8 ms
  return { p, v: t >= cam.ms ? [0, 0, 0] : p.map((x, k) => (x - q[k]) / Math.max(1, Math.min(8, t))) };
};
function camFrame(now) {
  if (!cam || state.mode !== 'story') { // done, a jump, or Explore has taken over (toExplore sets its own view)
    cam = null;
    camLast = null;
    return;
  }
  camLast = now;
  const t = Math.min(cam.ms, Math.max(0, now - cam.t0));
  const [x, y, zoom] = cam.at(t);
  const [longitude, latitude] = fromWorld(x, y);
  view = { ...view, longitude, latitude, zoom, width: window.innerWidth, height: window.innerHeight };
  deck.setProps({ initialViewState: { ...view } });
  if (t >= cam.ms) cam = null;
  requestAnimationFrame(camFrame); // one more frame: the loop ends on the frame after the move (or keeps a new one going)
}
function storyCamera(target, ms, { ease = 'inOut' } = {}) {
  // An interrupting move starts at the last frame drawn (rAF times can run behind performance.now()), so its first frame
  // follows on from what is on screen, at the same speed.
  const now = cam && camLast != null ? camLast : performance.now();
  const from = camNow(now);
  cam = null;
  const t = { ...target, minZoom: VIEW.minZoom, maxZoom: VIEW.maxZoom };
  if (!(ms > 0) || reduceMotion.matches) {
    view = { ...view, ...t, width: window.innerWidth, height: window.innerHeight };
    deck.setProps({ initialViewState: { ...view } });
    return;
  }
  const { longitude, latitude, zoom, ...rest } = t; // pitch, bearing, zoom limits: at once (the story keeps them flat)
  view = { ...view, ...rest };
  cam = { at: camCurve(from.p, from.v, camPoint(t), ms, ease), t0: now, ms };
  if (camLast == null) {
    camLast = now;
    requestAnimationFrame(camFrame);
  }
}
const story = state.mode === 'story' ? initStory(state, data, { render, camera: storyCamera, toExplore }) : null;
if (import.meta.env.DEV) window.__rx = { state, getView: () => view, flyTo, story, deck }; // dev-only hook for headless checks

document.getElementById('map').addEventListener('pointerleave', () => onHover({}));
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || viewerOpen()) return; // the viewer's <dialog> closes itself first
  if (state.locked || state.place) {
    state.locked = null;
    state.place = null;
  } else if (state.county != null || state.home != null) {
    state.county = null;
    state.home = null;
  } else return;
  state.hover = null;
  panel.update();
  render();
});
// T-041: the legend folds into the title box (its button, or a county click); the title box always stays.
const collapseB = document.getElementById('collapse');
collapseB.addEventListener('click', () => {
  autoFolded = false; // the reader decides from here on
  setLegend(panelEl.classList.contains('collapsed'));
  deck.setProps({ initialViewState: (view = clampView({ ...view, width: window.innerWidth, height: window.innerHeight })) });
});
document.getElementById('reset').addEventListener('click', () => {
  view = fitted();
  deck.setProps({ initialViewState: view });
});
// The minimum zoom follows the window size (the opening fit).
window.addEventListener('resize', () => {
  if (state.mode === 'story') return; // the story re-fits its own camera
  const { minZoom } = fitted();
  if (minZoom !== view.minZoom) {
    view = { ...view, minZoom, zoom: Math.max(view.zoom, minZoom) };
    deck.setProps({ initialViewState: view });
  }
});



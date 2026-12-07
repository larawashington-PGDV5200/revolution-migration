import '@fontsource/libre-caslon-display/latin-400.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/eb-garamond/latin-400-italic.css';
import '@fontsource/jost/latin-500.css';
import { Deck, WebMercatorViewport, FlyToInterpolator } from '@deck.gl/core';
import { BOUNDS, VIEW, FIT_PAD, LIMIT, LIMIT_SLACK, ZOOM_OUT, FOCUS, COUNTY_LINES } from './config.js';
import { loadAll, loadContext, loadCountyPop, loadResidents, placeLabel } from './data.js';
import { baseLayers, countyLines } from './layers/base.js';
import { adsLayers, adsTooltip, adPlaceRing } from './layers/ads.js';
import { journeyLayers, endpoints } from './layers/journeys.js';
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
  mode: location.hash === '#explore' ? 'explore' : 'story',
  story: { beat: null, map: null },
  journeys: true,
  residence: false,
  ads: true,
  view: 'journeys',
  county: null,
  home: null,
  countyTab: 'vets',
  zoomedIn: false,
  hover: null,
  locked: null,
  place: null,
};
const panelEl = document.getElementById('panel');
let autoFolded = false;
function setLegend(show) {
  panelEl.classList.toggle('collapsed', !show);
  const b = document.getElementById('collapse');
  b.setAttribute('aria-expanded', String(show));
  b.setAttribute('aria-label', show ? 'Hide legend' : 'Show legend');
  b.title = b.getAttribute('aria-label');
}
let wasOpen = false;
function foldLegend() {
  const open = state.county != null || state.home != null || state.locked != null;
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
  context.push(...countyLines(data, state.zoomedIn));
  const { under, over } = state.journeys ? journeyLayers(data, state) : { under: [], over: [] };
  const home = state.residence ? residenceLayers(data, state) : { under: [], over: [] };
  return [
    ...base, ...context, ...under, ...home.under, ...adsLayers(data, state), ...over, ...home.over, ...adPlaceRing(data, state),
  ];
}

const n = (x) => x.toLocaleString();
const isLine = (id) => id === 'journeys' || id === 'county-lines';
const TOOLTIP_STYLE = {
  background: 'rgba(255, 252, 245, 0.97)', color: '#2a1d14', border: '1px solid #d8ccb8',
  font: '12px/1.45 system-ui, sans-serif', padding: '6px 8px', maxWidth: '300px',
  // Offset with margin rather than transform because deck.gl positions tooltips via transform.
  pointerEvents: 'none', margin: '16px 0 0 12px',
};

function countyLine(c) {
  const stopped = data.byCounty.get(c)?.size ?? 0;
  const ended = endpoints(data).find((d) => d.county === c)?.ended ?? 0;
  return `<span class="t-name">${data.counties[c].label}</span><br>${n(ended)} journeys end here<br>${n(stopped)} veterans stopped here`;
}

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
// Return to the residence list once no detail card or ad gallery is open over it.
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
    state.home = null;
    state.locked = null;
    state.place = null;
    state.hover = null;
    panel.update();
    render();
    if (!same) fitCounty(object.county);
    return;
  } else if (layer.id === 'residence') {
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
    state.home = null;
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

// Keep LIMIT inside the viewport while permitting LIMIT_SLACK px of margin.
function clampView(vs) {
  if (!vs.width || !vs.height) return vs;
  // Ignore deck.gl's initial 300x150 viewState before the canvas resizes to the window.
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

const narrow = window.matchMedia('(max-width: 700px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let view = fitted();
function flyTo(target, fly = { speed: 1.8, maxDuration: 1200 }, duration = 'auto') {
  const next = { ...view, ...target, width: window.innerWidth, height: window.innerHeight };
  view = state.mode === 'story' ? next : clampView(next);
  deck.setProps({
    initialViewState: {
      ...view,
      transitionDuration: reduceMotion.matches ? 0 : duration,
      transitionInterpolator: new FlyToInterpolator(fly),
    },
  });
}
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
function fitHome(place) {
  const p = data.lastById.get(place);
  const dy = FOCUS.county;
  const dx = dy / Math.cos((p.lat * Math.PI) / 180);
  requestAnimationFrame(() => fitPaths([], [[p.lon - dx, p.lat - dy], [p.lon + dx, p.lat + dy]]));
}
function fitCounty(c) {
  const paths = [...(data.byCounty.get(c)?.keys() ?? [])].map((id) => data.byId.get(id).path);
  requestAnimationFrame(() => fitPaths(paths, [data.counties[c].position]));
}

const CONTROLLER = { dragRotate: false, touchRotate: false, keyboard: true, doubleClickZoom: true, inertia: 250 };
const STORY_CONTROLLER = {
  dragPan: false, dragRotate: false, scrollZoom: false, touchZoom: false, touchRotate: false, doubleClickZoom: false, keyboard: false,
};
const deck = new Deck({
  parent: document.getElementById('map'),
  initialViewState: view,
  // Skip clamping during active transitions because mutating viewState cancels deck.gl transitions; flyTo clamps destination instead.
  onViewStateChange: ({ viewState, interactionState }) => {
    view = interactionState?.inTransition || state.mode === 'story' ? viewState : clampView(viewState);
    const zoomedIn = view.zoom >= COUNTY_LINES.minZoom;
    if (zoomedIn !== state.zoomedIn) {
      state.zoomedIn = zoomedIn;
      requestAnimationFrame(render);
    }
    return view;
  },
  controller: state.mode === 'story' ? STORY_CONTROLLER : CONTROLLER,
  getCursor: ({ isDragging, isHovering }) => (state.mode === 'story' ? 'default' : isDragging ? 'grabbing' : isHovering ? 'pointer' : 'grab'),
  pickingRadius: 4,
  getTooltip,
  onHover,
  onClick,
  layers: buildLayers(),
});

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
// Story camera loop: cubic Hermite and decelerating pan curves with anchored-zoom centre interpolation.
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
collapseB.addEventListener('click', () => {
  autoFolded = false;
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



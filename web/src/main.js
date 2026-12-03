// T-024: state → layers → deck.setProps. Hover a line or a name = highlight; click a circle = county list;
// click a line or a name = lock + veteran card (right-hand panel, T-036); click an ad circle = that place's ads;
// Esc steps back: viewer → right-hand panel → county list.
// Type (T-038 rules in style.css): Caslon Display for the title only; EB Garamond for names and places (roman) and
// quotes from the files (italic); Jost for spaced-caps section labels; system-ui for interface text. Self-hosted.
import '@fontsource/libre-caslon-display/latin-400.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/eb-garamond/latin-400-italic.css';
import '@fontsource/jost/latin-500.css';
import { Deck, WebMercatorViewport, FlyToInterpolator } from '@deck.gl/core';
import { BOUNDS, VIEW, FIT_PAD, LIMIT, LIMIT_SLACK, ZOOM_OUT } from './config.js';
import { loadAll, loadContext, loadCountyPop, placeLabel } from './data.js';
import { baseLayers } from './layers/base.js';
import { adsLayers, adsTooltip, adPlaceRing } from './layers/ads.js';
import { journeyLayers, endpoints } from './layers/journeys.js';
import { nativeLayers, nativeTooltip } from './layers/native.js';
import { urbanLayers, urbanTooltip, countyPopLayers, countyPopTooltip } from './layers/settlements.js';
import { initPanel, route } from './panel.js';
import { initDrawer } from './drawer.js';
import { initCounty } from './county.js';
import { viewerOpen } from './viewer.js';

const state = {
  stops: null, // stops filter (story only; T-038: no UI): null = all, else 2 | 3 | 4 | 5 (5+)
  journeys: true, // journey layers on / off (legend entry)
  // T-024a filters for the story beats (no UI yet; GPU-filtered in layers/journeys.js):
  outcome: null, // null | 0 successful | 1 rejected | 2 bounty
  hasBorn: null, // null | 0 | 1
  theme: null, // null | 'family' | 'age_health' | 'poverty' | 'land_work'

  ads: true, // land-ad circles on / off (legend entry)
  county: null, // selected county (index into data.counties)
  hover: null, // NAID under the pointer (map line or a name in the panel)
  locked: null, // NAID whose card is open
  place: null, // land-ad place_id whose gallery is open (T-036; one of locked / place at a time)

  // T-027 context layers, off by default; data loaded on the first toggle.
  cessions: false,
  reserves: false,
  urban: false,
  countyPop: false, // T-028: 1840 county density, its own file (loaded on first toggle)
};
let ctx = null;
let countyPop = null;
const wantsContext = () => state.cessions || state.reserves || state.urban;

const hint = document.getElementById('hint');
hint.textContent = 'Loading data…';
hint.hidden = false;
const data = await loadAll();
hint.hidden = true;

const base = baseLayers(data); // never changes
function buildLayers() {
  // Journeys off: no lines, stops or end circles, so the land-ad circles under them can be clicked.
  const { under, over } = state.journeys ? journeyLayers(data, state) : { under: [], over: [] };
  // Context layers sit under journeys and ads; county population (T-028) under every other layer.
  const context = [...countyPopLayers(countyPop, state, data.states), ...nativeLayers(ctx, state), ...urbanLayers(ctx, state)];
  return [...base, ...context, ...under, ...adsLayers(data, state), ...over, ...adPlaceRing(data, state)];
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

function getTooltip({ object, layer }) {
  if (!object || !layer) return null;
  let html = null;
  if (layer.id === 'ends') html = countyLine(object.county);
  else if (layer.id === 'ads') html = adsTooltip(object);
  else if (layer.id === 'cessions' || layer.id === 'reserves') html = nativeTooltip(layer.id, object);
  else if (layer.id === 'urban') html = urbanTooltip(object);
  else if (layer.id === 'county-pop') html = countyPopTooltip(object);
  else if (isLine(layer.id)) html = `<span class="t-name">${object.name}</span><br>${route(data, object)}`;
  else if (layer.id === 'stops') html = `<span class="t-name">${object.j.name}</span><br>${placeLabel(data, object)}`;
  return html && { html, style: TOOLTIP_STYLE };
}

let panel;
let drawer;
let county;
function render() {
  if (wantsContext() && !ctx) {
    loadContext().then((c) => {
      ctx = c;
      render();
    }).catch(() => {
      hint.textContent = 'Could not load the context layers.';
      hint.hidden = false;
    });
  }
  if (state.countyPop && !countyPop) {
    loadCountyPop().then((c) => {
      countyPop = c;
      render();
    }).catch(() => {
      hint.textContent = 'Could not load the county population layer.';
      hint.hidden = false;
    });
  }
  deck.setProps({ layers: buildLayers() });
  county?.sync();
  // T-039: a card opened while the county panel is open stacks over it, below the county header.
  document.getElementById('drawer').classList.toggle('stacked', state.county != null);
  drawer?.sync();
}

function onHover({ layer, object }) {
  const id = object && (isLine(layer?.id) ? object.id : layer?.id === 'stops' ? object.j.id : null);
  if ((id ?? null) !== state.hover && !state.locked) {
    state.hover = id ?? null;
    render();
  }
}

function onClick({ layer, object }) {
  // T-039: a click on open map closes every panel (card, county list).
  if (!object || !layer) {
    if (state.locked == null && state.place == null && state.county == null) return;
    state.locked = null;
    state.place = null;
    state.county = null;
    state.hover = null;
    panel.update();
    render();
    return;
  }
  if (layer.id === 'ends' || layer.id === 'stops') {
    state.county = object.county;
    state.locked = null;
  } else if (isLine(layer.id)) {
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

// The map area not covered by the left panel (left on wide screens, a bottom sheet on narrow ones).
function mapArea() {
  const { innerWidth: width, innerHeight: height } = window;
  const el = document.getElementById('panel');
  if (el.classList.contains('collapsed')) return { left: 0, right: width, top: 0, bottom: height };
  // (the right-hand panels open and close; the clamp and the opening fit ignore them)
  const p = el.getBoundingClientRect();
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
function flyTo(target) {
  view = { ...view, ...target };
  deck.setProps({
    initialViewState: {
      ...view,
      transitionDuration: reduceMotion.matches ? 0 : 'auto',
      transitionInterpolator: new FlyToInterpolator({ speed: 1.8, maxDuration: 1200 }),
    },
  });
}
function fitJourney(j) {
  if (narrow.matches) return;
  const { innerWidth: width, innerHeight: height } = window;
  const left = mapArea().left;
  const right = width - document.getElementById('drawer').offsetWidth;
  if (right - left < 200) return; // no room between the panels
  const lons = j.path.map((p) => p[0]);
  const lats = j.path.map((p) => p[1]);
  const pad = Math.min(80, (right - left) / 6);
  const fit = new WebMercatorViewport({ width, height }).fitBounds(
    [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]],
    { padding: { left: left + pad, right: width - right + pad, top: pad, bottom: pad }, maxZoom: 7 },
  );
  flyTo({ longitude: fit.longitude, latitude: fit.latitude, zoom: Math.max(view.minZoom ?? VIEW.minZoom, fit.zoom) });
}

const deck = new Deck({
  parent: document.getElementById('map'),
  initialViewState: view,
  onViewStateChange: ({ viewState }) => {
    view = clampView(viewState);
    return view;
  },
  // deck.gl map UX: no rotation (a flat archival map), default wheel zoom (T-040: the smoothed zoom lagged behind the
  // wheel), short inertia after a drag, keyboard pan/zoom.
  controller: { dragRotate: false, touchRotate: false, keyboard: true, doubleClickZoom: true, inertia: 250 },
  getCursor: ({ isDragging, isHovering }) => (isDragging ? 'grabbing' : isHovering ? 'pointer' : 'grab'),
  pickingRadius: 4,
  getTooltip,
  onHover,
  onClick,
  layers: buildLayers(),
});

panel = initPanel(state, data, render);
const refresh = () => {
  panel.update();
  render();
};
county = initCounty(state, data, { refresh, render });
drawer = initDrawer(state, data, { refresh, onJourney: fitJourney });
render();

document.getElementById('map').addEventListener('pointerleave', () => onHover({}));
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || viewerOpen()) return; // the viewer's <dialog> closes itself first
  if (state.locked || state.place) {
    state.locked = null;
    state.place = null;
  } else if (state.county != null) state.county = null;
  else return;
  state.hover = null;
  panel.update();
  render();
});
// T-039: hide the sidebar to see the whole map; a small button at the top left brings it back.
const panelEl = document.getElementById('panel');
const collapseB = document.getElementById('collapse');
const expandB = document.getElementById('expand');
function setSidebar(show) {
  panelEl.classList.toggle('collapsed', !show);
  collapseB.setAttribute('aria-expanded', String(show));
  expandB.hidden = show;
  (show ? collapseB : expandB).focus({ preventScroll: true });
  deck.setProps({ initialViewState: (view = clampView({ ...view, width: window.innerWidth, height: window.innerHeight })) });
}
collapseB.addEventListener('click', () => setSidebar(false));
expandB.addEventListener('click', () => setSidebar(true));
document.getElementById('reset').addEventListener('click', () => {
  view = fitted();
  deck.setProps({ initialViewState: view });
});
// The minimum zoom follows the window size (the opening fit).
window.addEventListener('resize', () => {
  const { minZoom } = fitted();
  if (minZoom !== view.minZoom) {
    view = { ...view, minZoom, zoom: Math.max(view.zoom, minZoom) };
    deck.setProps({ initialViewState: view });
  }
});



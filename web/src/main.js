// T-024: state → layers → deck.setProps. Hover a line or a name = highlight; click a circle = county list;
// click a line or a name = lock + veteran card (right-hand panel, T-036); click an ad circle = that place's ads;
// Esc steps back: viewer → right-hand panel → county list.
import { Deck, WebMercatorViewport, LinearInterpolator } from '@deck.gl/core';
import { BOUNDS, VIEW, FIT_PAD, DRAWER } from './config.js';
import { loadAll, loadContext, loadCountyPop, placeLabel } from './data.js';
import { baseLayers } from './layers/base.js';
import { adsLayers, adsTooltip, adPlaceRing } from './layers/ads.js';
import { journeyLayers, endpoints } from './layers/journeys.js';
import { nativeLayers, nativeTooltip } from './layers/native.js';
import { urbanLayers, urbanTooltip, countyPopLayers, countyPopTooltip } from './layers/settlements.js';
import { initPanel, route } from './panel.js';
import { initDrawer } from './drawer.js';
import { viewerOpen } from './viewer.js';

const state = {
  stops: null, // stops filter: null = all, else 2 | 3 | 4 | 5 (5+)
  journeys: true, // false = journey layers off (the "Off" chip in the Journeys row)
  // T-024a filters for the story beats (no UI yet; GPU-filtered in layers/journeys.js):
  outcome: null, // null | 0 successful | 1 rejected | 2 bounty
  hasBorn: null, // null | 0 | 1
  theme: null, // null | 'family' | 'age_health' | 'poverty' | 'land_work'

  ads: 'both', // 'both' | 'in' | 'out' | 'off'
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
  return `<strong>${data.counties[c].label}</strong><br>${n(ended)} journeys end here · ${n(stopped)} veterans stopped here`;
}

function getTooltip({ object, layer }) {
  if (!object || !layer) return null;
  let html = null;
  if (layer.id === 'ends') html = `${countyLine(object.county)}<br><em>Click for the list</em>`;
  else if (layer.id.startsWith('ads-')) html = `${adsTooltip(object)}<br><em>Click for the original ads</em>`;
  else if (layer.id === 'cessions' || layer.id === 'reserves') html = nativeTooltip(layer.id, object);
  else if (layer.id === 'urban') html = urbanTooltip(object);
  else if (layer.id === 'county-pop') html = countyPopTooltip(object);
  else if (layer.id === 'journeys') html = `<strong>${object.name}</strong><br>${route(data, object)} · ${object.n} stops<br><em>Click for his card</em>`;
  else if (layer.id === 'stops') {
    html = `<strong>${object.j.name}</strong>: ${placeLabel(data, object)}<br><em>Click for everyone who stopped in ${data.counties[object.county].label}</em>`;
  }
  return html && { html, style: TOOLTIP_STYLE };
}

let panel;
let drawer;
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
  drawer?.sync();
}

function onHover({ layer, object }) {
  const id = object && (layer?.id === 'journeys' ? object.id : layer?.id === 'stops' ? object.j.id : null);
  if ((id ?? null) !== state.hover && !state.locked) {
    state.hover = id ?? null;
    render();
  }
}

function onClick({ layer, object }) {
  if (!object || !layer) return;
  if (layer.id === 'ends' || layer.id === 'stops') {
    state.county = object.county;
    state.locked = null;
  } else if (layer.id === 'journeys') {
    state.locked = object.id;
    state.place = null;
  } else if (layer.id === 'ads-in' || layer.id === 'ads-out') {
    state.place = object.place_id;
    state.locked = null;
  } else return;
  state.hover = null;
  panel.update();
  render();
}

// Opening view: BOUNDS, clear of the panel (left on wide screens, a bottom sheet on narrow ones).
function fitted() {
  const { innerWidth: width, innerHeight: height } = window;
  const p = document.getElementById('panel').getBoundingClientRect();
  const wide = p.top < height / 2 && p.right < width / 2;
  const padding = wide
    ? { left: p.right + FIT_PAD, right: FIT_PAD, top: FIT_PAD, bottom: FIT_PAD }
    : { left: FIT_PAD, right: FIT_PAD, top: FIT_PAD, bottom: Math.min(height - p.top + FIT_PAD, height / 2) };
  const [w, s, e, nn] = BOUNDS;
  const fit = new WebMercatorViewport({ width, height }).fitBounds([[w, s], [e, nn]], { padding });
  return { longitude: fit.longitude, latitude: fit.latitude, zoom: Math.max(VIEW.minZoom, fit.zoom), pitch: 0, bearing: 0, ...VIEW };
}

// T-036: when a journey opens and part of it sits under a panel, ease the view to fit it, clear of both panels.
// The camera stays put when the journey is already in view. Not on narrow screens (the drawer covers the map).
const narrow = window.matchMedia('(max-width: 700px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let view = fitted(); // current view state, kept by onViewStateChange
function fitJourney(j) {
  if (narrow.matches) return;
  const { innerWidth: width, innerHeight: height } = window;
  const left = document.getElementById('panel').getBoundingClientRect().right;
  const right = width - DRAWER.width - DRAWER.margin;
  if (right - left < 200) return; // no room between the panels
  const now = new WebMercatorViewport({ ...view, width, height });
  const inView = j.path.every((pt) => {
    const [x, y] = now.project(pt);
    return x >= left && x <= right && y >= 0 && y <= height;
  });
  if (inView) return;
  const lons = j.path.map((p) => p[0]);
  const lats = j.path.map((p) => p[1]);
  const fit = new WebMercatorViewport({ width, height }).fitBounds(
    [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]],
    { padding: { left: left + FIT_PAD, right: width - right + FIT_PAD, top: FIT_PAD, bottom: FIT_PAD }, maxZoom: Math.max(view.zoom, 6) },
  );
  view = { ...view, longitude: fit.longitude, latitude: fit.latitude, zoom: Math.max(VIEW.minZoom, fit.zoom) };
  deck.setProps({
    initialViewState: {
      ...view,
      transitionDuration: reduceMotion.matches ? 0 : 700,
      transitionInterpolator: new LinearInterpolator(['longitude', 'latitude', 'zoom']),
      transitionEasing: (t) => 1 - (1 - t) ** 3,
    },
  });
}

const deck = new Deck({
  parent: document.getElementById('map'),
  initialViewState: view,
  onViewStateChange: ({ viewState }) => { view = viewState; },
  controller: { dragRotate: false, touchRotate: false, keyboard: true, doubleClickZoom: true },
  getCursor: ({ isDragging, isHovering }) => (isDragging ? 'grabbing' : isHovering ? 'pointer' : 'grab'),
  pickingRadius: 4,
  getTooltip,
  onHover,
  onClick,
  layers: buildLayers(),
});

document.documentElement.style.setProperty('--drawer-w', `${DRAWER.width}px`);
panel = initPanel(state, data, render);
drawer = initDrawer(state, data, {
  refresh: () => {
    panel.update();
    render();
  },
  onJourney: fitJourney,
});

document.getElementById('map').addEventListener('pointerleave', () => onHover({}));
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || viewerOpen()) return; // the viewer's <dialog> closes itself first
  if (state.locked || state.place) {
    state.locked = null;
    state.place = null;
  } else if (state.county != null) state.county = null;
  else return;
  panel.update();
  render();
});
document.getElementById('reset').addEventListener('click', () => {
  view = fitted();
  deck.setProps({ initialViewState: view });
});



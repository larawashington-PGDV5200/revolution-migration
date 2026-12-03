// T-024: state → layers → deck.setProps. Hover a line or a name = highlight; click a circle = county list;
// click a line or a name = lock + veteran card; Esc steps back.
import { Deck, WebMercatorViewport } from '@deck.gl/core';
import { BOUNDS, VIEW, FIT_PAD } from './config.js';
import { loadAll, loadContext, loadCountyPop, placeLabel } from './data.js';
import { baseLayers } from './layers/base.js';
import { adsLayers, adsTooltip } from './layers/ads.js';
import { journeyLayers, endpoints } from './layers/journeys.js';
import { nativeLayers, nativeTooltip } from './layers/native.js';
import { urbanLayers, urbanTooltip, countyPopLayers, countyPopTooltip } from './layers/settlements.js';
import { initPanel, route } from './panel.js';

const state = {
  stops: null, // stops filter: null = all, else 2 | 3 | 4 | 5 (5+)
  // T-024a filters for the story beats (no UI yet; GPU-filtered in layers/journeys.js):
  outcome: null, // null | 0 successful | 1 rejected | 2 bounty
  hasBorn: null, // null | 0 | 1
  theme: null, // null | 'family' | 'age_health' | 'poverty' | 'land_work'

  ads: 'both', // 'both' | 'in' | 'out' | 'off'
  county: null, // selected county (index into data.counties)
  hover: null, // NAID under the pointer (map line or a name in the panel)
  locked: null, // NAID whose card is open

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
  const { under, over } = journeyLayers(data, state);
  // Context layers sit under journeys and ads; county population (T-028) under every other layer.
  const context = [...countyPopLayers(countyPop, state, data.states), ...nativeLayers(ctx, state), ...urbanLayers(ctx, state)];
  return [...base, ...context, ...under, ...adsLayers(data, state), ...over];
}

const n = (x) => x.toLocaleString();
const TOOLTIP_STYLE = {
  background: 'rgba(255, 252, 245, 0.97)', color: '#2a1d14', border: '1px solid #d8ccb8',
  font: '12px/1.45 system-ui, sans-serif', padding: '6px 8px', maxWidth: '300px',
  // Off the pointer and click-through: a tooltip under the cursor swallows the click (deck.gl 9.4).
  pointerEvents: 'none', transform: 'translate(12px, 12px)',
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
  else if (layer.id.startsWith('ads-')) html = adsTooltip(object);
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

const deck = new Deck({
  parent: document.getElementById('map'),
  initialViewState: fitted(),
  controller: { dragRotate: false, touchRotate: false, keyboard: true, doubleClickZoom: true },
  getCursor: ({ isDragging, isHovering }) => (isDragging ? 'grabbing' : isHovering ? 'pointer' : 'grab'),
  pickingRadius: 4,
  getTooltip,
  onHover,
  onClick,
  layers: buildLayers(),
});

panel = initPanel(state, data, render);

document.getElementById('map').addEventListener('pointerleave', () => onHover({}));
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (state.locked) state.locked = null;
  else if (state.county != null) state.county = null;
  else return;
  panel.update();
  render();
});
document.getElementById('reset').addEventListener('click', () => deck.setProps({ initialViewState: fitted() }));



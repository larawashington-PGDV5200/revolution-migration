import { GeoJsonLayer } from '@deck.gl/layers';
import { COUNTY_POP, COLORS, STORY } from '../config.js';

const n = (x) => x.toLocaleString();

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const POP_RAMP = COUNTY_POP.ramp.map(rgb);
export const densityClass = (d) => COUNTY_POP.breaks.filter((b) => d >= b).length;
export const densityColor = (d) => (d == null ? COUNTY_POP.none : [...POP_RAMP[densityClass(d)], 255]);

// Story S8 reveal: counties transition to paper, then each density class fades in sequentially.
const byClass = new WeakMap();
function classes(cp) {
  if (!byClass.has(cp)) {
    const out = POP_RAMP.map(() => []);
    for (const f of cp.counties.features) if (f.properties.density != null) out[densityClass(f.properties.density)].push(f);
    byClass.set(cp, out);
  }
  return byClass.get(cp);
}
const clamp = (p) => Math.min(1, Math.max(0, p));
function revealLayers(cp, visible, reveal) {
  const { paper, each } = STORY.anim.reveal;
  const gap = (1 - paper - each) / (POP_RAMP.length - 1);
  const county = (id, data, color, opacity) => new GeoJsonLayer({
    id, data, visible, opacity, filled: true, stroked: true, getFillColor: color,
    getLineColor: COUNTY_POP.edge, getLineWidth: 0.5, lineWidthUnits: 'pixels',
  });
  return [
    county('county-pop-paper', cp.counties, (f) => (f.properties.matched ? [252, 249, 242, 255] : COUNTY_POP.none), clamp(reveal / paper)),
    ...classes(cp).map((fs, c) => county(`county-pop-${c}`, fs, [...POP_RAMP[c], 255], clamp((reveal - paper - c * gap) / each))),
  ];
}

export function countyPopLayers(cp, state, states, { reveal } = {}) {
  if (!cp) return [];
  const visible = state.view === 'settlement';
  if (reveal != null) {
    return [...revealLayers(cp, visible, reveal), new GeoJsonLayer({
      id: 'county-pop-states', data: states, visible, filled: false, getLineColor: COLORS.state, getLineWidth: 1, lineWidthUnits: 'pixels',
    })];
  }
  return [
    new GeoJsonLayer({
      id: 'county-pop',
      data: cp.counties,
      visible,
      filled: true,
      stroked: true,
      getFillColor: (f) => densityColor(f.properties.density),
      getLineColor: COUNTY_POP.edge,
      getLineWidth: 0.5,
      lineWidthUnits: 'pixels',
      pickable: true,
    }),
    new GeoJsonLayer({
      id: 'county-pop-states',
      data: states,
      visible,
      filled: false,
      getLineColor: COLORS.state,
      getLineWidth: 1,
      lineWidthUnits: 'pixels',
    }),
  ];
}

const perSqMi = (d) => (d < 0.1 ? 'under 0.1' : d < 10 ? d.toFixed(1) : n(Math.round(d)));
export function countyPopTooltip(f) {
  const p = f.properties;
  const title = `<span class="t-name">${p.type ? `${p.name} ${p.type}` : p.name}, ${p.state}</span>`;
  if (!p.matched) return `${title}<br><span class="muted">No 1840 census figure</span>`;
  const rows = Object.entries(p.pop).map(([y, v]) => `<tr><td>${y}</td><td>${n(v)}</td></tr>`).join('');
  const changed = p.changed ? '<div class="muted t-foot">Borders changed between censuses, so earlier totals cover a different area.</div>' : '';
  return `${title}<div class="t-fig">${perSqMi(p.density)} people per sq mi, 1840</div>` +
    `<div class="muted">${n(p.pop['1840'])} people on ${n(p.area)} sq mi</div>` +
    `<table class="t-rows"><caption>Population by census</caption>${rows}</table>${changed}`;
}

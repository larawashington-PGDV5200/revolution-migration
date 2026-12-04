// T-028: county population, 1840 density choropleth: the Settlement view (T-041; largest towns removed).
import { GeoJsonLayer } from '@deck.gl/layers';
import { COUNTY_POP, COLORS } from '../config.js';

const n = (x) => x.toLocaleString();

// 1840 counties shaded by people per sq mi (classed, COUNTY_POP.ramp on the log-spaced COUNTY_POP.breaks); no census
// match = blank paper. The state lines are redrawn on top, since the fill covers the base map's.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const POP_RAMP = COUNTY_POP.ramp.map(rgb);
export const densityClass = (d) => COUNTY_POP.breaks.filter((b) => d >= b).length;
export const densityColor = (d) => (d == null ? COUNTY_POP.none : [...POP_RAMP[densityClass(d)], 255]);

export function countyPopLayers(cp, state, states) {
  if (!cp) return [];
  const visible = state.view === 'settlement';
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
  const title = p.type ? `${p.name} ${p.type}` : p.name;
  if (!p.matched) return `<span class="t-name">${title}</span>, ${p.state}<br><span class="muted">No census match for 1840</span>`;
  const series = Object.entries(p.pop).map(([y, v]) => `${y} ${n(v)}`).join(' · ');
  const changed = p.changed
    ? '<br><span class="muted">Borders changed between censuses: earlier totals are for a different area.</span>' : '';
  return `<span class="t-name">${title}</span>, ${p.state}<br>${perSqMi(p.density)} people per sq mi in 1840 (${n(p.pop['1840'])} people, ${n(p.area)} sq mi)` +
    `<br><span class="muted">${series}</span>${changed}`;
}

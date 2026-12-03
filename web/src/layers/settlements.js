// T-027: largest towns (B-050b; Gibson 1998: the 1840 top 100, plus 11 places listed only in an earlier census) as
// solid labelled points under journeys and ads, sized by the last census listed; labels thin out by population where
// they collide. T-028: county population, 1840 density choropleth.
import { GeoJsonLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { CollisionFilterExtension } from '@deck.gl/extensions';
import { URBAN, COUNTY_POP, COLORS } from '../config.js';

export const urbanRadius = (pop) => URBAN.min + URBAN.per * Math.sqrt(pop);
const COLLIDE = new CollisionFilterExtension();

export function urbanLayers(ctx, state) {
  if (!ctx) return [];
  return [
    new ScatterplotLayer({
      id: 'urban',
      data: ctx.urban,
      visible: state.urban,
      getPosition: (d) => [d.lon, d.lat],
      getRadius: (d) => urbanRadius(d.lastPop),
      radiusUnits: 'pixels',
      getFillColor: [...URBAN.ink, 255], // solid (B-050a): apart from the translucent stop dots and endpoint circles
      stroked: true,
      getLineColor: [252, 249, 242, 255], // paper edge, so touching circles stay apart
      getLineWidth: 1,
      lineWidthUnits: 'pixels',
      pickable: true,
    }),
    new TextLayer({
      id: 'urban-labels',
      data: ctx.urban,
      visible: state.urban,
      getPosition: (d) => [d.lon, d.lat],
      getText: (d) => d.name,
      getSize: 10,
      getColor: [...URBAN.ink, 230],
      getPixelOffset: (d) => [urbanRadius(d.lastPop) + 3, 0],
      getTextAnchor: 'start',
      getAlignmentBaseline: 'center',
      fontFamily: 'system-ui, sans-serif',
      outlineWidth: 2,
      outlineColor: [252, 249, 242, 220],
      fontSettings: { sdf: true },
      characterSet: 'auto',
      extensions: [COLLIDE],
      collisionGroup: 'urban',
      getCollisionPriority: (d) => d.lastPop,
    }),
  ];
}

const n = (x) => x.toLocaleString();
export function urbanTooltip(d) {
  const series = Object.entries(d.pop).map(([y, p]) => `${y} ${n(p)}`).join(' · ');
  // The 10 carried from 1830, and Raleigh (listed for 1820 only).
  const note = d.lastYear !== '1840' ? '<br><span class="muted">Not in the 1840 list (top 100 places, ≥ 4,226)</span>' : '';
  return `<span class="t-name">${d.name}, ${d.state}</span><br>${d.lastYear}: ${n(d.lastPop)} people${note}` +
    `<br><span class="muted">${series}</span>`;
}

// T-028: county population. 1840 counties shaded by people per sq mi (classed, COUNTY_POP.ramp; breaks from the
// file), no census match = blank paper. The state lines are redrawn on top, since the fill covers the base map's.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const POP_RAMP = COUNTY_POP.ramp.map(rgb);
export const densityClass = (d, breaks) => breaks.filter((b) => d >= b).length;
export const densityColor = (d, breaks) => (d == null ? COUNTY_POP.none : [...POP_RAMP[densityClass(d, breaks)], 255]);

export function countyPopLayers(cp, state, states) {
  if (!cp) return [];
  return [
    new GeoJsonLayer({
      id: 'county-pop',
      data: cp.counties,
      visible: state.countyPop,
      filled: true,
      stroked: true,
      getFillColor: (f) => densityColor(f.properties.density, cp.breaks),
      getLineColor: COUNTY_POP.edge,
      getLineWidth: 0.5,
      lineWidthUnits: 'pixels',
      pickable: true,
    }),
    new GeoJsonLayer({
      id: 'county-pop-states',
      data: states,
      visible: state.countyPop,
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

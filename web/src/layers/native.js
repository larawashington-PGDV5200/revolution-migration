// T-027: Native land ceded to the United States 1784–1840 (Royce 1899 areas, via USFS), shaded by cession
// year; reserves (R4) as points. Shown together with the journeys, not as their cause.
import { GeoJsonLayer, ScatterplotLayer } from '@deck.gl/layers';
import { CESSION, RESERVE } from '../config.js';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const RAMP = CESSION.ramp.map(rgb);

// Year → colour on the sequential ramp (linear between the ramp stops). T-041: earliest = darkest, latest = lightest.
export function cessionColor(year) {
  const [y0, y1] = CESSION.years;
  const t = Math.min(1, Math.max(0, (y1 - year) / (y1 - y0))) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(t));
  const f = t - i;
  return RAMP[i].map((c, k) => Math.round(c + (RAMP[i + 1][k] - c) * f));
}

// T-041: one Native land view (state.view), cessions and reserves together.
export function nativeLayers(ctx, state) {
  if (!ctx) return [];
  const visible = state.view === 'native';
  return [
    new GeoJsonLayer({
      id: 'cessions',
      data: ctx.cessions,
      visible,
      filled: true,
      stroked: true,
      getFillColor: (f) => [...cessionColor(f.properties.year), CESSION.alpha],
      getLineColor: CESSION.edge,
      getLineWidth: 0.5,
      lineWidthUnits: 'pixels',
      pickable: true,
    }),
    new ScatterplotLayer({
      id: 'reserves',
      data: ctx.reserves,
      visible,
      getPosition: (d) => [d.lon, d.lat],
      getRadius: RESERVE.radius,
      radiusUnits: 'pixels',
      getFillColor: [...RESERVE.fill, 235],
      stroked: true,
      getLineColor: [252, 249, 242, 230],
      getLineWidth: 1,
      lineWidthUnits: 'pixels',
      pickable: true,
    }),
  ];
}

// Nation as the treaty names it (Royce schedule); "ceded" + year.
export function nativeTooltip(layerId, object) {
  if (layerId === 'cessions') {
    const p = object.properties;
    return `<span class="t-name">${p.nation}</span><br>ceded ${p.year}<br><span class="muted">Royce area ${p.royce}</span>`;
  }
  if (layerId === 'reserves') {
    const est = object.established ? `established ${object.established}` : 'date established not found';
    const end = object.ended ? `ended ${object.ended}` : 'no end date';
    return `<span class="t-name">${object.name}</span><br>${object.nation}<br>${est}; ${end}`;
  }
  return null;
}

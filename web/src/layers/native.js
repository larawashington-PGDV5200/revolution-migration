// T-027: Native land ceded to the United States 1784–1840 (Royce 1899 areas, via USFS), shaded by cession
// year; reserves (R4) as points. Shown together with the journeys, not as their cause.
import { GeoJsonLayer, ScatterplotLayer } from '@deck.gl/layers';
import { CESSION, RESERVE, PRE1784 } from '../config.js';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const RAMP = CESSION.ramp.map(rgb);

// Year → colour on the sequential ramp (linear between the ramp stops). T-041: earliest = darkest, latest = lightest.
// T-046: as of a year (the story's S9 runs asOf 1784 → 1840), a cession darkens with the years since it was made; asOf = 1840
// (the default) gives the Explore colours.
export function cessionColor(year, asOf = CESSION.years[1]) {
  const [y0, y1] = CESSION.years;
  const t = Math.min(1, Math.max(0, (asOf - year) / (y1 - y0))) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(t));
  const f = t - i;
  return RAMP[i].map((c, k) => Math.round(c + (RAMP[i + 1][k] - c) * f));
}

// T-041: one Native land view (state.view), cessions and reserves together.
// T-046 (story S9): with asOf, only the cessions made by then show, each fading in over fadeIn years (Explore: no asOf). The
// story runs asOf a little past 1840, so the 1840 cessions have faded in when it ends on the Explore colours.
export function nativeLayers(ctx, state, { asOf, fadeIn = 1 } = {}) {
  if (!ctx) return [];
  const visible = state.view === 'native';
  return [
    // T-043: under the cessions; the zone already excludes every Royce area.
    new GeoJsonLayer({
      id: 'before-1784',
      data: ctx.before1784,
      visible,
      stroked: false,
      getFillColor: PRE1784.fill,
      pickable: true,
    }),
    new GeoJsonLayer({
      id: 'open-1784',
      data: ctx.open1784,
      visible,
      stroked: false,
      getFillColor: PRE1784.fill,
      pickable: true,
    }),
    new GeoJsonLayer({
      id: 'cessions',
      data: ctx.cessions,
      visible,
      filled: true,
      stroked: true,
      getFillColor: asOf == null ? (f) => [...cessionColor(f.properties.year), CESSION.alpha]
        : (f) => [...cessionColor(f.properties.year, Math.min(asOf, CESSION.years[1])), CESSION.alpha * Math.min(1, Math.max(0, (asOf - f.properties.year) / fadeIn))],
      getLineColor: asOf == null ? CESSION.edge : (f) => (f.properties.year <= asOf ? CESSION.edge : [0, 0, 0, 0]),
      getLineWidth: 0.5,
      lineWidthUnits: 'pixels',
      pickable: true,
      updateTriggers: { getFillColor: asOf, getLineColor: asOf == null ? null : Math.floor(asOf) },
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

// Nation as the treaty names it (Royce schedule). T-042: same layout as the Settlement tooltip: name, main fact, detail.
export function nativeTooltip(layerId, object) {
  if (layerId === 'cessions') {
    const p = object.properties;
    return `<span class="t-name">${p.nation}</span><div class="t-fig">Ceded to the United States, ${p.year}</div>` +
      `<div class="muted">Royce area ${p.royce}</div>`;
  }
  if (layerId === 'before-1784') {
    const p = object.properties;
    const line = p.treaty ? `Edge: ${p.treaty}; position uncertain by about ${p.km} km`
      : p.closure ? 'Edge assumed: no treaty describes this stretch'
        : 'Inside the colonial treaty lines of 1763–1777';
    return `<span class="t-name">Taken before 1784</span><div class="t-fig">Colonial treaties and purchases, not mapped by Royce</div>` +
      `<div class="muted">${line}</div>`;
  }
  if (layerId === 'open-1784') {
    const [name, rest] = object.properties.label.split(/: (.+)/);
    return `<span class="t-name">${name}</span><div class="t-fig">${rest[0].toUpperCase()}${rest.slice(1).replace(' (unverified)', '')}</div>` +
      (object.properties.unverified ? '<div class="muted">Not yet researched</div>' : '');
  }
  if (layerId === 'reserves') {
    const est = object.established ? `Established ${object.established}` : 'Date established not found';
    const end = object.ended ? `ended ${object.ended}` : 'no end date found';
    return `<span class="t-name">${object.name}</span><div class="t-fig">Reserve of the ${object.nation}</div>` +
      `<div class="muted">${est}; ${end}</div>`;
  }
  return null;
}

// T-024: land ads by county (1770–1810). Filled = land in the paper's own state, ring = out of state.
import { ScatterplotLayer } from '@deck.gl/layers';
import { DataFilterExtension } from '@deck.gl/extensions';
import { COLORS, AD_RADIUS } from '../config.js';

const radius = (n) => Math.max(AD_RADIUS.min, AD_RADIUS.per * Math.sqrt(n));

export function adsLayers(data, state) {
  const show = state.ads; // 'both' | 'in' | 'out' | 'off'
  return [
    new ScatterplotLayer({
      id: 'ads-in',
      data: data.ads.filter((d) => d.n_in_state > 0),
      visible: show === 'both' || show === 'in',
      getPosition: (d) => [d.lon, d.lat],
      getRadius: (d) => radius(d.n_in_state),
      radiusUnits: 'pixels',
      getFillColor: [...COLORS.ads, 120],
      stroked: false,
      pickable: true,
    }),
    new ScatterplotLayer({
      id: 'ads-out',
      data: data.ads.filter((d) => d.n_out_state > 0),
      visible: show === 'both' || show === 'out',
      getPosition: (d) => [d.lon, d.lat],
      getRadius: (d) => radius(d.n_out_state),
      radiusUnits: 'pixels',
      filled: false,
      stroked: true,
      getLineColor: [...COLORS.ads, 230],
      getLineWidth: 1.25,
      lineWidthUnits: 'pixels',
      pickable: true,
    }),
  ];
}

export function adsTooltip(d) {
  const top = d.papers.slice(0, 3).map(([t, n]) => `${t} (${n})`).join('<br>');
  const years = d.first_year === d.last_year ? d.first_year : `${d.first_year}–${d.last_year}`;
  return `<strong>${d.label}</strong>: land ads, ${years}<br>` +
    `${d.n_in_state} in a paper of the same state · ${d.n_out_state} in a paper of another state<br>` +
    `<span class="muted">${top}</span>`;
}

// T-024a, for the ads beat (not on the explore map yet): one dot per ad run from ads.json (columnar, loaded
// by loadStory), filtered on the GPU by scope (0 = in-state, 1 = out-of-state) and year.
const RUN_FILTER = new DataFilterExtension({ filterSize: 2 });
export function adRunsLayer(ads, { scope = null, years = [1770, 1810] } = {}) {
  const n = ads.year.length;
  return new ScatterplotLayer({
    id: 'ad-runs',
    data: { length: n },
    getPosition: (_, { index }) => [ads.lon[index], ads.lat[index]],
    getRadius: 2,
    radiusUnits: 'pixels',
    getFillColor: (_, { index }) => [...COLORS.ads, ads.scope[index] ? 220 : 90],
    extensions: [RUN_FILTER],
    getFilterValue: (_, { index }) => [ads.scope[index], ads.year[index]],
    filterRange: [scope == null ? [0, 1] : [scope, scope], years],
  });
}

// The ad place open in the right panel: a light halo and a dark ring just outside its circle, drawn on top
// of every layer so it stays findable under journeys. Not pickable (clicks go to the circle below).
export function adPlaceRing(data, state) {
  const d = state.place && data.ads.find((a) => a.place_id === state.place);
  if (!d) return [];
  const r = radius(Math.max(d.n_in_state, d.n_out_state)) + 3;
  const ring = (id, color, width) => new ScatterplotLayer({
    id,
    data: [d],
    getPosition: (a) => [a.lon, a.lat],
    getRadius: r,
    radiusUnits: 'pixels',
    filled: false,
    stroked: true,
    getLineColor: color,
    getLineWidth: width,
    lineWidthUnits: 'pixels',
  });
  return [ring('ad-place-halo', [255, 252, 245, 230], 5), ring('ad-place-ring', COLORS.selected, 2)];
}

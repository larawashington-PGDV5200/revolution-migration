// T-024: land ads by county (1770–1810). T-038: one circle per county, sized by every ad naming it (the in-state /
// out-of-state split is left to the methodology: most "out-of-state" ads are Maryland land in DC and Alexandria papers).
import { ScatterplotLayer } from '@deck.gl/layers';
import { DataFilterExtension } from '@deck.gl/extensions';
import { COLORS, AD_RADIUS } from '../config.js';

const radius = (n) => Math.max(AD_RADIUS.min, AD_RADIUS.per * Math.sqrt(n));
export const adTotal = (d) => d.n_in_state + d.n_out_state;

export function adsLayers(data, state) {
  return [
    new ScatterplotLayer({
      id: 'ads',
      data: data.ads,
      visible: state.ads,
      getPosition: (d) => [d.lon, d.lat],
      getRadius: (d) => radius(adTotal(d)),
      radiusUnits: 'pixels',
      getFillColor: [...COLORS.ads, 110],
      stroked: true,
      getLineColor: [...COLORS.ads, 200],
      getLineWidth: 0.75,
      lineWidthUnits: 'pixels',
      pickable: true,
    }),
  ];
}

const plural = (k, one) => `${k.toLocaleString()} ${one}${k === 1 ? '' : 's'}`;
export function adsTooltip(d) {
  const years = d.first_year === d.last_year ? d.first_year : `${d.first_year}–${d.last_year}`;
  return `<span class="t-name">${d.label}</span><br>${plural(adTotal(d), 'land ad')}, ${years}`;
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
  const r = radius(adTotal(d)) + 3;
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

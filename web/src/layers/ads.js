import { ScatterplotLayer } from '@deck.gl/layers';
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

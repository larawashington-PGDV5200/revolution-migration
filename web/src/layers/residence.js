import { ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { COLORS, LAST, KEYLINE, TIERS } from '../config.js';

export const residenceRadius = (n) => LAST.min + LAST.per * Math.sqrt(n);
export const LAST_STYLE = {
  getPosition: (d) => [d.lon, d.lat],
  getRadius: (d) => residenceRadius(d.n_veterans),
  radiusUnits: 'pixels',
  getFillColor: [...COLORS.end, LAST.fill],
  stroked: true,
  getLineColor: [...COLORS.end, LAST.line],
  getLineWidth: LAST.width,
  lineWidthUnits: 'pixels',
};

const onePlace = (data, state) => (state.locked && !data.byId.has(state.locked) ? data.residents?.home.get(state.locked) : null);

export function residenceLayers(data, state) {
  const under = [
    new ScatterplotLayer({
      id: 'residence',
      data: data.last,
      ...LAST_STYLE,
      pickable: true,
    }),
  ];
  const over = [];
  const sel = state.home != null ? data.lastById.get(state.home) : null;
  if (sel) {
    over.push(new ScatterplotLayer({
      id: 'residence-ring',
      data: [sel],
      getPosition: (d) => [d.lon, d.lat],
      getRadius: (d) => residenceRadius(d.n_veterans),
      radiusUnits: 'pixels',
      filled: false,
      stroked: true,
      getLineColor: COLORS.selected,
      getLineWidth: 2.5,
      lineWidthUnits: 'pixels',
    }));
  }
  const at = data.lastById.get(onePlace(data, state));
  if (at) {
    const point = [{ position: [at.lon, at.lat], label: '1' }];
    over.push(
      new ScatterplotLayer({
        id: 'residence-active',
        data: point,
        getPosition: (s) => s.position,
        getRadius: 7,
        radiusUnits: 'pixels',
        getFillColor: COLORS.active,
        stroked: true,
        getLineColor: KEYLINE,
        getLineWidth: TIERS.active.keyline,
        lineWidthUnits: 'pixels',
      }),
      new TextLayer({
        id: 'residence-active-number',
        data: point,
        getPosition: (s) => s.position,
        getText: (s) => s.label,
        getSize: 10,
        getColor: [255, 252, 245, 255],
        fontFamily: 'system-ui, sans-serif',
        fontWeight: 700,
        characterSet: 'auto',
      }),
    );
  }
  return { under, over };
}

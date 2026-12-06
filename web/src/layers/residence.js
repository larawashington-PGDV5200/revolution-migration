// T-048: Last known residence (Explore). One circle per county where the veterans last lived (last_residence.json, the S10
// circles, LAST_STYLE), no journey lines. A click opens the county panel in residence mode
// (state.home, county.js). Over the land ads: the selected circle's ring, and a one-place veteran's one active point while
// his card is open (journey veterans switch back to the journeys instead).
import { ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { COLORS, LAST, KEYLINE, TIERS } from '../config.js';

export const residenceRadius = (n) => LAST.min + LAST.per * Math.sqrt(n);
// B-069a: one circle style for the story's S10–S11 (layers/story.js lastLayer) and this layer. Rows of last_residence.json.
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

// A one-place veteran's card is open: his residence county (the place he is listed under in residents.json).
const onePlace = (data, state) => (state.locked && !data.byId.has(state.locked) ? data.residents?.home.get(state.locked) : null);

// under: the circles (the land ads go on top); over: the selected ring and the active point.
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
  // His one stop, marked as a journey's numbered stops are (layers/journeys.js active-stops).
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

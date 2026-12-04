// T-024: one line per veteran (one curve per move, bent left of travel); a dot at each stop; endpoint circles per county,
// sized by veterans whose journey ends there. T-041: one line colour; with a county selected, every journey not through
// it fades to nothing and can't be picked, and the other end circles fade but stay clickable.
import { PathLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { DataFilterExtension } from '@deck.gl/extensions';
import { COLORS, LINE, END_RADIUS, TIERS, KEYLINE } from '../config.js';

// Every journey and every stop stays in the layer data (built once); filters run on the GPU through
// DataFilterExtension (T-024a), so story beats can fade and filter without rebuilding attributes.
// Filter value per journey: [stops class 2–5, outcome 0–2, has_born 0/1, has the selected reason theme 0/1].
const FILTER = new DataFilterExtension({ filterSize: 4 });
const themeIdx = (data, state) => (state.theme == null ? -1 : data.themes.indexOf(state.theme));
const filterValue = (j, t) => [j.cls, j.outcome, j.hasBorn, t < 0 || j.themes.includes(t) ? 1 : 0];
export const filterRange = (state) => [
  state.stops == null ? [2, 5] : [state.stops, state.stops],
  state.outcome == null ? [0, 2] : [state.outcome, state.outcome],
  state.hasBorn == null ? [0, 1] : [state.hasBorn, state.hasBorn],
  [1, 1],
];
const passes = (j, range, t) => filterValue(j, t).every((v, k) => v >= range[k][0] && v <= range[k][1]);

let allStops = null;
const stopsOf = (data) => (allStops ??= data.journeys.flatMap((j) => j.stops.map((s) => ({ ...s, j }))));

// The journeys passing the filters, and their endpoint circles (CPU: the list and the circle sizes need
// them). Memoised per filter state.
const cache = new Map();
function filtered(data, state) {
  const t = themeIdx(data, state);
  const key = [state.stops, state.outcome, state.hasBorn, t].join();
  if (!cache.has(key)) {
    const range = filterRange(state);
    const journeys = data.journeys.filter((j) => passes(j, range, t));
    const n = new Map();
    for (const j of journeys) {
      const c = j.stops[j.n - 1].county;
      n.set(c, (n.get(c) ?? 0) + 1);
    }
    const ends = [...n].map(([c, ended]) => ({ county: c, ended, position: data.counties[c].position }))
      .sort((a, b) => b.ended - a.ended); // big circles first, so small ones stay on top and clickable
    cache.set(key, { journeys, ends });
  }
  return cache.get(key);
}
export const shownJourneys = (data, state) => filtered(data, state).journeys;
export const endpoints = (data, state) => filtered(data, state).ends;
export const endRadius = (n) => END_RADIUS.min + END_RADIUS.per * Math.sqrt(n);

export const activeId = (state) => state.locked ?? state.hover;

export function journeyLayers(data, state) {
  const { ends } = filtered(data, state);
  const journeys = data.journeys;
  const stops = stopsOf(data);
  const t = themeIdx(data, state);
  const through = state.county == null ? null : data.byCounty.get(state.county);
  const alpha = (j) => (through && !through.has(j.id) ? 0 : LINE.alpha);
  const active = data.byId.get(activeId(state));
  const fade = active ? 0.25 : 1;
  const trigger = state.county;

  // under: lines and stop dots (ads go on top of these); over: endpoint circles, selection, active journey.
  const under = [
    new PathLayer({
      id: 'journeys',
      data: journeys,
      getPath: (j) => j.path,
      getColor: (j) => [...COLORS.line, alpha(j)],
      getWidth: TIERS.base.width,
      widthUnits: 'pixels',
      capRounded: true,
      jointRounded: true,
      opacity: fade,
      // With a county selected its journeys are picked on the county tier above; the rest are hidden, so none here.
      pickable: !through,
      transitions: { getColor: LINE.fade },
      // Drawing stop by stop later (TripsLayer): j.timestamps holds the stop index along j.path.
      extensions: [FILTER],
      getFilterValue: (j) => filterValue(j, t),
      filterRange: filterRange(state),
      updateTriggers: { getColor: trigger, getFilterValue: t },
    }),
    new ScatterplotLayer({
      id: 'stops',
      data: stops,
      getPosition: (s) => s.position,
      getRadius: 1.3,
      radiusUnits: 'pixels',
      getFillColor: (s) => [...COLORS.line, through && !through.has(s.j.id) ? 0 : 150],
      opacity: fade,
      pickable: !through,
      transitions: { getFillColor: LINE.fade },
      extensions: [FILTER],
      getFilterValue: (st) => filterValue(st.j, t),
      filterRange: filterRange(state),
      updateTriggers: { getFillColor: trigger, getFilterValue: t },
    }),
  ];
  // Tier 2 (T-040): journeys through the selected county, on top of the base lines and the ad circles, with a keyline.
  const layers = [];
  if (through) {
    const shown = new Set(filtered(data, state).journeys.map((j) => j.id));
    const sel = [...through.keys()].filter((id) => shown.has(id)).map((id) => data.byId.get(id))
      .sort((a, b) => a.n - b.n); // many-stop journeys on top, as in the base layer
    const tier = (id, color, width) => new PathLayer({
      id,
      data: sel,
      getPath: (j) => j.path,
      getColor: color,
      getWidth: width,
      widthUnits: 'pixels',
      capRounded: true,
      jointRounded: true,
      opacity: active ? 0.45 : 1, // a tier below the hovered / open veteran
      pickable: id === 'county-lines',
      updateTriggers: { getColor: state.county },
    });
    layers.push(
      tier('county-keyline', KEYLINE, TIERS.county.width + 2 * TIERS.county.keyline),
      tier('county-lines', [...COLORS.line, 255], TIERS.county.width),
    );
  }
  layers.push(
    new ScatterplotLayer({
      id: 'ends',
      data: ends,
      getPosition: (d) => d.position,
      getRadius: (d) => endRadius(d.ended),
      radiusUnits: 'pixels',
      // Other counties' circles fade while one is selected, but stay clickable (jump county to county).
      getFillColor: (d) => [...COLORS.end, through && d.county !== state.county ? 12 : 30],
      stroked: true,
      getLineColor: (d) => (d.county === state.county ? COLORS.selected : [...COLORS.end, through ? 60 : 150]),
      getLineWidth: (d) => (d.county === state.county ? 2.5 : 0.6),
      lineWidthUnits: 'pixels',
      opacity: active ? 0.5 : 1,
      pickable: true,
      updateTriggers: { getFillColor: state.county, getLineColor: state.county, getLineWidth: state.county },
    }),
  );

  // The selected county, also when no journey ends there.
  if (state.county != null && !ends.some((d) => d.county === state.county)) {
    layers.push(new ScatterplotLayer({
      id: 'county-ring',
      data: [data.counties[state.county]],
      getPosition: (c) => c.position,
      getRadius: 6,
      radiusUnits: 'pixels',
      filled: false,
      stroked: true,
      getLineColor: COLORS.selected,
      getLineWidth: 2,
      lineWidthUnits: 'pixels',
    }));
  }

  // The hovered or locked veteran: darkest rust, on top, stops numbered in the order told. A county told twice (A → B → A)
  // gets one marker with both numbers ("1·3"), widened to fit them (T-037).
  if (active) {
    const at = new Map();
    active.stops.forEach((s, i) => {
      const key = s.county;
      if (!at.has(key)) at.set(key, { ...s, nums: [] });
      at.get(key).nums.push(i + 1);
    });
    const numbered = [...at.values()].map((s) => ({ ...s, label: s.nums.join('·') }));
    const markerR = (s) => 7 + 2.8 * Math.max(0, s.label.length - 1);
    layers.push(
      new PathLayer({
        id: 'active-halo',
        data: [active],
        getPath: (j) => j.path,
        getColor: KEYLINE,
        getWidth: TIERS.active.width + 2 * TIERS.active.keyline,
        widthUnits: 'pixels',
        capRounded: true,
        jointRounded: true,
      }),
      new PathLayer({
        id: 'active-path',
        data: [active],
        getPath: (j) => j.path,
        getColor: COLORS.active,
        getWidth: TIERS.active.width,
        widthUnits: 'pixels',
        capRounded: true,
        jointRounded: true,
      }),
      new ScatterplotLayer({
        id: 'active-stops',
        data: numbered,
        getPosition: (s) => s.position,
        getRadius: markerR,
        radiusUnits: 'pixels',
        getFillColor: COLORS.active,
        stroked: true,
        getLineColor: KEYLINE,
        getLineWidth: TIERS.active.keyline,
        lineWidthUnits: 'pixels',
      }),
      new TextLayer({
        id: 'active-numbers',
        data: numbered,
        getPosition: (s) => s.position,
        getText: (s) => s.label,
        getSize: (s) => (s.label.length > 3 ? 9 : 10),
        getColor: [255, 252, 245, 255],
        fontFamily: 'system-ui, sans-serif',
        fontWeight: 700,
        characterSet: 'auto',
      }),
    );
  }
  return { under, over: layers };
}

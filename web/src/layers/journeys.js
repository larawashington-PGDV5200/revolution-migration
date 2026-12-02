// T-024: one line per veteran (one curve per move, bent left of travel), coloured by number of stops;
// a dot at each stop; endpoint circles per county, sized by veterans whose journey ends there.
import { PathLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { DataFilterExtension } from '@deck.gl/extensions';
import { COLORS, LINE, STOP_CLASSES, END_RADIUS } from '../config.js';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const CLASS_RGB = new Map(STOP_CLASSES.map((c) => [c.id, rgb(c.hex)]));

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
const passes = (j, state, t) => filterValue(j, t).every((v, k) => v >= filterRange(state)[k][0] && v <= filterRange(state)[k][1]);

let allStops = null;
const stopsOf = (data) => (allStops ??= data.journeys.flatMap((j) => j.stops.map((s) => ({ ...s, j }))));

// The journeys passing the filters, and their endpoint circles (CPU: the list and the circle sizes need
// them). Memoised per filter state.
const cache = new Map();
function filtered(data, state) {
  const t = themeIdx(data, state);
  const key = [state.stops, state.outcome, state.hasBorn, t].join();
  if (!cache.has(key)) {
    const journeys = data.journeys.filter((j) => passes(j, state, t));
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
  const alpha = (j) => (through && !through.has(j.id) ? LINE.dimAlpha : LINE.alpha);
  const active = data.byId.get(activeId(state));
  const fade = active ? 0.25 : 1;
  const trigger = state.county;

  // under: lines and stop dots (ads go on top of these); over: endpoint circles, selection, active journey.
  const under = [
    new PathLayer({
      id: 'journeys',
      data: journeys,
      getPath: (j) => j.path,
      getColor: (j) => [...CLASS_RGB.get(j.cls), alpha(j)],
      getWidth: LINE.width,
      widthUnits: 'pixels',
      capRounded: true,
      jointRounded: true,
      opacity: fade,
      pickable: true,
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
      getFillColor: (s) => [...CLASS_RGB.get(s.j.cls), through && !through.has(s.j.id) ? 20 : 150],
      opacity: fade,
      pickable: true,
      extensions: [FILTER],
      getFilterValue: (st) => filterValue(st.j, t),
      filterRange: filterRange(state),
      updateTriggers: { getFillColor: trigger, getFilterValue: t },
    }),
  ];
  const layers = [
    new ScatterplotLayer({
      id: 'ends',
      data: ends,
      getPosition: (d) => d.position,
      getRadius: (d) => endRadius(d.ended),
      radiusUnits: 'pixels',
      getFillColor: [...COLORS.end, 30],
      stroked: true,
      getLineColor: (d) => (d.county === state.county ? COLORS.selected : [...COLORS.end, 150]),
      getLineWidth: (d) => (d.county === state.county ? 2.5 : 0.6),
      lineWidthUnits: 'pixels',
      opacity: active ? 0.5 : 1,
      pickable: true,
      updateTriggers: { getLineColor: state.county, getLineWidth: state.county },
    }),
  ];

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

  // The hovered or locked veteran: ink, on top, stops numbered in the order told.
  if (active) {
    const numbered = active.stops.map((s, i) => ({ ...s, i }));
    layers.push(
      new PathLayer({
        id: 'active-halo',
        data: [active],
        getPath: (j) => j.path,
        getColor: [255, 252, 245, 220],
        getWidth: 6,
        widthUnits: 'pixels',
        capRounded: true,
        jointRounded: true,
      }),
      new PathLayer({
        id: 'active-path',
        data: [active],
        getPath: (j) => j.path,
        getColor: COLORS.ink,
        getWidth: 2.5,
        widthUnits: 'pixels',
        capRounded: true,
        jointRounded: true,
      }),
      new ScatterplotLayer({
        id: 'active-stops',
        data: numbered,
        getPosition: (s) => s.position,
        getRadius: 7,
        radiusUnits: 'pixels',
        getFillColor: COLORS.ink,
        stroked: true,
        getLineColor: [255, 252, 245, 255],
        getLineWidth: 1.5,
        lineWidthUnits: 'pixels',
      }),
      new TextLayer({
        id: 'active-numbers',
        data: numbered,
        getPosition: (s) => s.position,
        // A stop told twice at one place (A → B → A) gets both numbers.
        getText: (s) => numbered.filter((t) => t.position[0] === s.position[0] && t.position[1] === s.position[1])
          .map((t) => t.i + 1).join('·'),
        getSize: 10,
        getColor: [255, 252, 245, 255],
        fontFamily: 'system-ui, sans-serif',
        fontWeight: 700,
        characterSet: 'auto',
      }),
    );
  }
  return { under, over: layers };
}

import { PathLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { COLORS, LINE, END_RADIUS, TIERS, KEYLINE } from '../config.js';

let allStops = null;
const stopsOf = (data) => (allStops ??= data.journeys.flatMap((j) => j.stops.map((s) => ({ ...s, j }))));

const endCache = new WeakMap();
export function endpoints(data) {
  if (!endCache.has(data)) {
    const n = new Map();
    for (const j of data.journeys) {
      const c = j.stops[j.n - 1].county;
      n.set(c, (n.get(c) ?? 0) + 1);
    }
    const ends = [...n]
      .map(([c, ended]) => ({ county: c, ended, position: data.counties[c].position }))
      .sort((a, b) => b.ended - a.ended); // large circles first so small ones stay clickable
    endCache.set(data, ends);
  }
  return endCache.get(data);
}

export const endRadius = (n) => END_RADIUS.min + END_RADIUS.per * Math.sqrt(n);
export const activeId = (state) => state.locked ?? state.hover;

export function journeyLayers(data, state) {
  const ends = endpoints(data);
  const stops = stopsOf(data);
  const through = state.county == null ? null : data.byCounty.get(state.county);
  const alpha = (j) => (through && !through.has(j.id) ? 0 : LINE.alpha);
  const active = data.byId.get(activeId(state));
  const fade = active ? 0.25 : 1;
  const trigger = state.county;

  const under = [
    new PathLayer({
      id: 'journeys',
      data: data.journeys,
      getPath: (j) => j.path,
      getColor: (j) => [...COLORS.line, alpha(j)],
      getWidth: TIERS.base.width,
      widthUnits: 'pixels',
      capRounded: true,
      jointRounded: true,
      opacity: fade,
      pickable: !through,
      transitions: { getColor: LINE.fade },
      updateTriggers: { getColor: trigger },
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
      updateTriggers: { getFillColor: trigger },
    }),
  ];

  const layers = [];
  if (through) {
    const sel = [...through.keys()].map((id) => data.byId.get(id)).sort((a, b) => a.n - b.n);
    const tier = (id, color, width) => new PathLayer({
      id,
      data: sel,
      getPath: (j) => j.path,
      getColor: color,
      getWidth: width,
      widthUnits: 'pixels',
      capRounded: true,
      jointRounded: true,
      opacity: active ? 0.45 : 1,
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

  if (active) {
    // Merge repeated stops in the same county into one numbered marker (e.g. "1·3").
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

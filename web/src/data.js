import { feature } from 'topojson-client';
import { BORDER_YEAR, LINE } from './config.js';

const getJSON = async (file) => {
  const res = await fetch(`data/${file}`);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  return res.json();
};

const toGeo = (topo, name, keep = () => true) => {
  const fc = feature(topo, topo.objects[name]);
  fc.features = fc.features.filter((f) => f.geometry && keep(f));
  return fc;
};

// Quadratic Bézier bent left of travel in local cos(lat)-scaled coordinates.
export function curve(a, b) {
  const k = Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180);
  const dx = (b[0] - a[0]) * k;
  const dy = b[1] - a[1];
  const c = [(a[0] + b[0]) / 2 - (LINE.bend * dy) / k, (a[1] + b[1]) / 2 + LINE.bend * dx];
  const pts = [];
  for (let i = 1; i <= LINE.samples; i += 1) {
    const t = i / LINE.samples;
    const u = 1 - t;
    pts.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return pts;
}

export const stateOf = (county) => county.label.slice(-2);
export const adCount = (a) => a.n_in_state + a.n_out_state;
// Great-circle distance in miles between two [lon, lat] points.
export function miles([lon1, lat1], [lon2, lat2]) {
  const r = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(a));
}

let statsPromise = null;
const getStats = () => (statsPromise ??= getJSON('story/stats.json'));

export function buildStats(raw) {
  const j = raw.journeys;
  const lr = raw.last_residence;
  const a = raw.ads;
  const c = raw.context;
  const sc = raw.state_comparison;
  return {
    files: raw.files.total,
    claimFiles: raw.files.claim_files,
    journeys: j.veterans,
    stops: j.stops,
    journeyCounties: j.counties,
    datedRemovals: raw.dated_removals.dated,
    resVeterans: lr.veterans,
    resCounties: lr.veterans_counties,
    resOne: lr.veterans_single_place,
    resStateOnly: lr.not_placed_state_only.veteran,
    resWidows: lr.widow_files,
    totalWidowFiles: lr.total_widow_claim_files,
    countyAds: a.county_ads,
    adCounties: a.county_count,
    stateOnlyAds: a.state_only,
    inStatePct: Math.round((a.county_in_state / a.county_ads) * 100),
    cessions: c.cessions,
    reserves: c.reserves,
    settledCounties: c.settled_counties,
    unmatchedCounties: c.unmatched_counties,
    maxDensity: c.max_density,
    cmpAllMoves: sc.all_moves,
    cmpAllVets: sc.all_vets,
    cmpMapMoves: sc.mapped_moves,
    cmpMapVets: sc.mapped_vets,
    cmpMatchedExact: sc.matched_exact,
    cmpDroppedMoves: sc.dropped_moves,
    cmpBridgedMoves: sc.bridged_moves,
    cmpPctExact: sc.pct_exact_match,
    cmpPctDropped: sc.pct_dropped,
    cmpPctMapped: sc.pct_mapped_of_all,
    cmpTop10Match: sc.top10_match,
    cmpTop10SameRank: sc.top10_same_rank,
    cmpOverlapPct: sc.dist_overlap_pct,
    cmpPearsonR: sc.pearson_r,
    stateComparison: sc,
  };
}

export const formatTemplate = (text, stats) =>
  text.replace(/\{(\w+)\}/g, (m, k) => {
    if (!(k in stats)) return m;
    const v = stats[k];
    return typeof v === 'number' ? v.toLocaleString() : String(v);
  });

export async function loadAll() {
  const [borders, J, ads, last, rawStats] = await Promise.all([
    getJSON('context/borders.topojson'),
    getJSON('veterans/journeys_county.json'),
    getJSON('ads/ads_counties.json'),
    getJSON('veterans/last_residence.json'),
    getStats(),
  ]);
  const inYear = (f) => f.properties.years?.includes(BORDER_YEAR);
  const lastPlaces = last.filter((d) => d.n_veterans > 0).map((d) => ({
    ...d,
    position: [d.lon, d.lat],
  }));

  const counties = J.counties.map(([id, lon, lat, label], i) => ({ id, i, position: [lon, lat], label }));
  // Stop = [lon, lat, county index, kind index, year | null, town | null, stop index].
  const journeys = J.journeys.map((j) => {
    const stops = j.stops.map(([lon, lat, c, k, year, town, index]) => ({
      position: [lon, lat], county: c, kind: J.kinds[k], year, town, index,
    }));
    // timestamps = stop index along the path so TripsLayer can animate draw-in cleanly.
    const path = [stops[0].position];
    const timestamps = [0];
    for (let i = 1; i < stops.length; i += 1) {
      const pts = curve(stops[i - 1].position, stops[i].position);
      path.push(...pts);
      timestamps.push(...pts.map((_, k) => i - 1 + (k + 1) / pts.length));
    }
    return {
      id: j.id, name: j.name ?? 'Name not read', claim: j.claim,
      n: j.n_stops, stops, path, timestamps,
    };
  });

  // County index → [{ journey, tags }]: every veteran who stopped there, tagged born / enlisted / moved / ended.
  const byCounty = new Map();
  for (const j of journeys) {
    j.stops.forEach((s, i) => {
      const tag = i === j.n - 1 ? 'ended' : s.kind === 'born' ? 'born' : s.kind === 'enlisted' ? 'enlisted' : 'moved';
      if (!byCounty.has(s.county)) byCounty.set(s.county, new Map());
      const m = byCounty.get(s.county);
      if (!m.has(j.id)) m.set(j.id, { journey: j, tags: new Set() });
      m.get(j.id).tags.add(tag);
    });
  }

  // Unmatched ad counties (e.g. extinct colonial counties) map to the nearest journey county centroid.
  const countyIdx = new Map(counties.map((c) => [c.id, c.i]));
  const adsByCounty = new Map();
  for (const a of ads) {
    const at = [a.lon, a.lat];
    a.county = countyIdx.get(a.place_id) ?? counties.reduce((best, c) => (miles(at, c.position) < miles(at, best.position) ? c : best)).i;
    a.direct = countyIdx.has(a.place_id);
    if (!adsByCounty.has(a.county)) adsByCounty.set(a.county, []);
    adsByCounty.get(a.county).push(a);
  }
  for (const list of adsByCounty.values()) list.sort((x, y) => adCount(y) - adCount(x));

  return {
    states: toGeo(borders, 'states', inYear),
    countyBorders: toGeo(borders, 'counties', inYear),
    counties,
    journeys,
    byId: new Map(journeys.map((j) => [j.id, j])),
    byCounty,
    countyIdx,
    ads,
    adsByCounty,
    last: lastPlaces.sort((a, b) => b.n_veterans - a.n_veterans), // large circles first so small ones remain clickable
    lastById: new Map(lastPlaces.map((d) => [d.place_id, d])),
    stats: buildStats(rawStats),
    residents: null,
  };
}

let index = null;
const parts = new Map();
export async function loadVeteran(id) {
  index ??= getJSON('veterans/index.json');
  const v = await index;
  if (!v.parts) return v[id];
  const d = id.slice(-1);
  if (!parts.has(d)) parts.set(d, getJSON(`veterans/cards/${d}.json`));
  return (await parts.get(d))[id];
}

let residents = null;
export function loadResidents() {
  residents ??= getJSON('veterans/residents.json').then((r) => {
    const byPlace = new Map();
    const home = new Map();
    const who = new Map();
    for (const [place, rows] of Object.entries(r)) {
      byPlace.set(place, rows.map(([naid, name, j]) => {
        const row = { id: String(naid), name: name ?? 'Name not read', j: j === 1 };
        home.set(row.id, place);
        who.set(row.id, row);
        return row;
      }));
    }
    return { byPlace, home, who };
  });
  return residents;
}

export const SCAN_PREFIX = 'https://catalog.archives.gov/';
export const scanURL = (path) => SCAN_PREFIX + path;
const scanParts = new Map();
export function loadScans(id) {
  const d = id.slice(-1);
  if (!scanParts.has(d)) scanParts.set(d, getJSON(`veterans/scans/${d}.json`).catch(() => null));
  return scanParts.get(d).then((part) => part?.[id] ?? null);
}

let gallery = null;
export function loadAdGallery() {
  gallery ??= getJSON('ads/ad_gallery.json').catch(() => null);
  return gallery;
}
export function adImageURL(ad, width) {
  const w = Number(ad.region.split(',')[2]) || width;
  return `${ad.iiif}/${ad.region}/${Math.min(width, w)},/0/default.jpg`;
}

let storyShell = null;
export function loadStoryShell() {
  storyShell ??= Promise.all(['story/burnham.json', 'veterans/last_residence.json', getStats()].map((x) => (typeof x === 'string' ? getJSON(x) : x)))
    .then(([burnham, last, rawStats]) => {
      const placed = burnham.stops.filter((s) => s.position);
      const segments = placed.slice(1).map((s, i) => ({ from: placed[i].n, to: s.n, path: curve(placed[i].position, s.position) }));
      const onLine = burnham.stops.filter((s) => !s.position).map((s) => {
        const seg = segments.find((g) => g.from < s.n && g.to > s.n);
        return { ...s, position: seg.path[Math.floor(seg.path.length / 2) - 1] };
      });
      return { burnham: { ...burnham, segments, onLine }, last, stats: buildStats(rawStats) };
    });
  return storyShell;
}

let context = null;
export function loadContext() {
  context ??= Promise.all(['context/cessions.topojson', 'context/reserves.json', 'context/before_1784.topojson'].map(getJSON))
    .then(([topo, reserves, pre]) => {
      const cessions = toGeo(topo, 'cessions');
      cessions.features.sort((a, b) => a.properties.year - b.properties.year); // later cessions draw on top
      return { cessions, reserves, before1784: toGeo(pre, 'before_1784'), open1784: toGeo(pre, 'before_1784_open') };
    });
  return context;
}

let countyPop = null;
export function loadCountyPop() {
  countyPop ??= getJSON('context/counties_1840.topojson').then((topo) => ({ counties: toGeo(topo, 'counties') }));
  return countyPop;
}

export const placeLabel = (data, stop) => {
  const c = data.counties[stop.county].label;
  return stop.town ? `${stop.town}, ${c}` : c;
};

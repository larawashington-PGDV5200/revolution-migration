// T-024: loads web/data (written by rx-pipeline/notebooks/V01_journeys.ipynb), TopoJSON → GeoJSON,
// one curve per move, and the county → veterans index for the side panel.
import { feature } from 'topojson-client';
import { BORDER_YEAR, LINE, STATE_NAMES, stopClass } from './config.js';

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

// Quadratic Bézier from a to b, bent to the left of travel. Local frame x = lon × cos(lat), so the bend
// looks the same on screen in every direction (as the V00 flows did, mirrored).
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
const getStats = () => (statsPromise ??= getJSON('story_stats.json'));

export function buildStats(raw) {
  const j = raw.journeys;
  const lr = raw.last_residence;
  const a = raw.ads;
  const c = raw.context;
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
  };
}

export const formatTemplate = (text, stats) =>
  text.replace(/\{(\w+)\}/g, (m, k) => (k in stats ? stats[k].toLocaleString() : m));

export async function loadAll() {
  const [borders, J, ads, last, rawStats] = await Promise.all([
    getJSON('borders.topojson'),
    getJSON('journeys_county.json'),
    getJSON('ads_counties.json'),
    getJSON('last_residence.json'),
    getStats(),
  ]);
  const inYear = (f) => f.properties.years?.includes(BORDER_YEAR);
  const lastPlaces = last.filter((d) => d.n_veterans > 0).map((d) => ({
    ...d,
    position: [d.lon, d.lat],
  }));

  const counties = J.counties.map(([id, lon, lat, label], i) => ({ id, i, position: [lon, lat], label }));
  // Already sorted by number of stops in V01, so many-stop journeys draw last (on top).
  // Stop = [lon, lat, county index, kind index, year | null, town | null, stop index from 0].
  const journeys = J.journeys.map((j) => {
    const stops = j.stops.map(([lon, lat, c, k, year, town, index]) => ({
      position: [lon, lat], county: c, kind: J.kinds[k], year, town, index,
    }));
    // path = one curve per move; timestamps = the stop index along it (0 at stop 1, 1 at stop 2, …), so a
    // TripsLayer can draw a journey stop by stop with currentTime = stops drawn (T-024a).
    const path = [stops[0].position];
    const timestamps = [0];
    for (let i = 1; i < stops.length; i += 1) {
      const pts = curve(stops[i - 1].position, stops[i].position);
      path.push(...pts);
      timestamps.push(...pts.map((_, k) => i - 1 + (k + 1) / pts.length));
    }
    return {
      id: j.id, name: j.name ?? 'Name not read', claim: j.claim, outcome: j.outcome, hasBorn: j.has_born, themes: j.themes,
      n: j.n_stops, cls: stopClass(j.n_stops), stops, path, timestamps,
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

  // T-041: county index → the land-ad places listed in its Land ads tab. A place whose id is a journey county goes there
  // (245 of 255); the rest (counties no journey stops in, mostly pre-1790 ones such as Bute or Tryon, NC) go to the nearest
  // journey county by centroid.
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
    countyBorders: toGeo(borders, 'counties', inYear), // T-042: drawn once zoomed in
    counties,
    journeys,
    byId: new Map(journeys.map((j) => [j.id, j])),
    byCounty,
    countyIdx,
    ads,
    adsByCounty,
    // T-048: one circle per county of last known residence; big first, so small ones stay on top and clickable. Veterans
    // only: the places with widow files alone (n_veterans 0) are left out. Its place_ids are not all journey counties
    // (234 of 1,252), so a circle carries its own label and position.
    last: lastPlaces.sort((a, b) => b.n_veterans - a.n_veterans),
    lastById: new Map(lastPlaces.map((d) => [d.place_id, d])),
    stats: buildStats(rawStats),
    residents: null,
    kinds: J.kinds,
    outcomes: J.outcomes, // ['successful', 'rejected', 'bounty']
    themes: J.themes, // ['family', 'age_health', 'poverty', 'land_work']
  };
}

// Card data (snippets, pages, reasons, award): split by the last digit of the NAID when over 5 MB, so a card
// loads only its part (~0.55 MB), once.
let index = null;
const parts = new Map();
export async function loadVeteran(id) {
  index ??= getJSON('veterans.json');
  const v = await index;
  if (!v.parts) return v[id];
  const d = id.slice(-1);
  if (!parts.has(d)) parts.set(d, getJSON(`veterans/${d}.json`));
  return (await parts.get(d))[id];
}

// T-048: the veterans behind each Last known residence circle (residents.json, written by V01): place_id →
// [[naid, name, j]], j = 1 when he has a journey. Loaded the first time the layer is turned on.
// byPlace: place_id → [{ id, name, j }]; home: NAID → place_id (a one-place veteran's county); who: NAID → row.
let residents = null;
export function loadResidents() {
  residents ??= getJSON('residents.json').then((r) => {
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

// T-036 declaration scans (written by rx-pipeline/scripts/W01_scans.py): page images hotlinked from NARA, split by the
// last digit of the NAID like the card data. { decl, top, pages: { "4": "medialive/…jpg" } }; null when the part or
// the entry is missing, so the card shows its text as before.
export const SCAN_PREFIX = 'https://catalog.archives.gov/';
export const scanURL = (path) => SCAN_PREFIX + path;
const scanParts = new Map();
export function loadScans(id) {
  const d = id.slice(-1);
  if (!scanParts.has(d)) scanParts.set(d, getJSON(`scans/${d}.json`).catch(() => null));
  return scanParts.get(d).then((part) => part?.[id] ?? null);
}

// T-036 land-ad gallery (written by rx-pipeline/scripts/W02_ad_gallery.py): place_id → up to 6 ads with a LoC IIIF crop.
// null when the file is missing. Image width = at most the crop's own width (no upscaling).
let gallery = null;
export function loadAdGallery() {
  gallery ??= getJSON('ad_gallery.json').catch(() => null);
  return gallery;
}
export function adImageURL(ad, width) {
  const w = Number(ad.region.split(',')[2]) || width;
  return `${ad.iiif}/${ad.region}/${Math.min(width, w)},/0/default.jpg`;
}

// Story data (T-024a), for the beats in docs/STORY.md; not drawn by the explore map yet. Loaded on demand.
let story = null;
export function loadStory() {
  story ??= Promise.all(['applied.json', 'ads.json', 'reasons_index.json', 'story_stats.json'].map(getJSON))
    .then(([applied, ads, reasonsIndex, stats]) => ({ applied, ads, reasonsIndex, stats }));
  return story;
}

// T-044 story mode: Gurdin Burnham's 15 hand-checked stops (web/data/story/burnham.json, from docs/STORY.md), the
// last-residence circles (beat 8) and the counts for the card text. Loaded on demand, once.
// Burnham's line: one curve per move between stops that have a position, bent as the journeys are. A stop with no
// position (3, North Carolina) is a label at the middle of the move that passes it (Charleston → Powhatan).
// segments[k] = { to: stop n, path }; a beat draws the segments up to its last stop.
let storyShell = null;
export function loadStoryShell() {
  storyShell ??= Promise.all(['story/burnham.json', 'last_residence.json', getStats()].map((x) => (typeof x === 'string' ? getJSON(x) : x)))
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

// Native land (T-027, written by rx-pipeline/notebooks/V02_context.ipynb), loaded the first time its view opens.
// Cessions sorted by year, so later cessions draw on top where Royce areas overlap. (T-041: largest towns removed.)
let context = null;
export function loadContext() {
  context ??= Promise.all(['cessions.topojson', 'reserves.json', 'before_1784.topojson'].map(getJSON))
    .then(([topo, reserves, pre]) => {
      const cessions = toGeo(topo, 'cessions');
      cessions.features.sort((a, b) => a.properties.year - b.properties.year);
      // T-043: the east, taken before 1784 under colonial treaty lines (T-022 zone, traced from R11), and the areas
      // left open there (northern New York, Maine, Vermont).
      return { cessions, reserves, before1784: toGeo(pre, 'before_1784'), open1784: toGeo(pre, 'before_1784_open') };
    });
  return context;
}

// County population (T-028, written by rx-pipeline/notebooks/S02_county_pop.ipynb), loaded the first time its
// view opens. 1840 counties with density (people per sq mi) and pop by census year. T-041: class breaks from config
// (log-spaced), not the file's census classes.
let countyPop = null;
export function loadCountyPop() {
  countyPop ??= getJSON('counties_1840.topojson').then((topo) => ({ counties: toGeo(topo, 'counties') }));
  return countyPop;
}

export const placeLabel = (data, stop) => {
  const c = data.counties[stop.county].label;
  return stop.town ? `${stop.town}, ${c}` : c;
};

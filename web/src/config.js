// T-024: flat map of veteran journeys (county grain) and land ads. Top-down, pan and zoom only.

// Opening view: fitted to these bounds (west, south, east, north), clear of the side panel.
// T-039: the opening view fits where the journeys are: 99% of stops lie within 89.7–70.1°W, 33.3–44.7°N (plus a margin
// and Maine). The map can still be panned to LIMIT (the frontier counties in MO, AR, TX).
export const BOUNDS = [-90.5, 32.3, -67.5, 45.6];
export const VIEW = { minZoom: 3, maxZoom: 10 };
export const FIT_PAD = 24; // px around the bounds
// T-037: the map is frozen to the drawn extent (the 1840 borders are cut at 100°W): it can't be panned past these
// bounds, and can't zoom out further than ZOOM_OUT below the opening view.
// T-038: capped close to BOUNDS, so at the opening zoom the map can't slide sideways at all.
export const LIMIT = [-97.5, 24.5, -66.6, 48.2];
export const LIMIT_SLACK = 16; // px of paper allowed beyond the limit at the edge of the view
export const ZOOM_OUT = 0.4;

// Borders: one snapshot (the latest), since the map shows every journey at once.
export const BORDER_YEAR = 1840;

// Rust lines on warm paper. Number of stops: light = 2 → darkest = 5+. T-037: re-stepped so the lightest class clears
// the land colour (2.0:1; was 1.6:1) and every step reads apart (dataviz validate_palette.js --ordinal: all pass).
export const PAPER = '#f4efe4';
export const STOP_CLASSES = [
  { id: 2, label: '2', hex: '#d39468' },
  { id: 3, label: '3', hex: '#bf6a3a' },
  { id: 4, label: '4', hex: '#9a431e' },
  { id: 5, label: '5+', hex: '#5e220c' },
];
export const stopClass = (n) => Math.min(n, 5);

export const LINE = {
  alpha: 96, // low opacity, so dense corridors read as darker
  width: 1, // px, no width encoding
  bend: 0.2, // share of the chord; every curve bends left of travel
  samples: 16, // points per move
  dimAlpha: 14, // journeys outside the selected county
};
// T-040 line weights, three tiers, each heavier tier with a paper keyline (a halo either side) so it lifts off the lines below:
// base = every journey; county = journeys through the selected county (their stop colour, opaque); active = the hovered or
// open veteran (ink, numbered stops).
export const TIERS = {
  base: { width: 1 },
  county: { width: 2, keyline: 1.25 },
  active: { width: 3, keyline: 1.75 },
};
export const KEYLINE = [252, 249, 242, 235];

export const COLORS = {
  land: [236, 228, 212, 255], // flat US land on the paper background
  state: [150, 136, 118, 220],
  ink: [40, 28, 20, 255],
  end: [52, 36, 26], // endpoint circles (journeys end here)
  ads: [38, 104, 128], // teal-slate, apart from the rust lines
  selected: [20, 14, 10, 255],
};

// Endpoint circles: radius px = min + per × √veterans ending there.
export const END_RADIUS = { min: 1.5, per: 1.3 };
// Ad circles: radius px = per × √ads (Fairfax Co., VA, 192 in-state → ~15 px).
export const AD_RADIUS = { per: 1.1, min: 1.5 };

export const KIND_LABELS = {
  born: 'born',
  enlisted: 'lived here when he enlisted',
  removed_to: 'moved to',
  now_resides: 'lived here when he applied',
};

// Claim type as the file is filed (NARA prefix in brackets).
export const CLAIMS = {
  S: 'Survivor’s pension, allowed (S)',
  R: 'Pension claim rejected (R)',
  W: 'Widow’s pension (W)',
  BLWT: 'Bounty-land warrant (BLWT)',
};

// T-036: right-hand source panel (veteran card, land-ad gallery) and the page viewer.
export const VIEWER = { zoom: 2.5, maxUpscale: 1.5 }; // zoom = × the fitted size
export const AD_IMAGE = { card: 800, viewer: 1600 }; // IIIF request width in px, at most the crop's own width

export const INTRO =
  'Each line is one Revolutionary War veteran’s journey, stop by stop, as he told it in his pension declaration.';

// T-038: About → Methodology (what goes on the map and why) and Sources (Chicago author-date). {n} = journeys drawn.
export const METHOD = [
  ['Who is on the map', 'Veterans (and widows) who applied for a pension or bounty land, mostly 1818–1850s: survivor (S), widow (W), rejected (R) and bounty-land (BLWT) files. They are the people who applied, not the whole population.'],
  ['Stops', 'Places are read from the declaration text by pattern matching, not checked by hand: places told in other words are missed, and spelling, OCR errors and same-named places can put a stop in the wrong county.'],
  ['County grain', 'Every stop is drawn at the centre of its county; the town, when named, is on the card. Stops named only by state are left out, and two stops in a row in one county count as one, so a line can skip a place the veteran named. {n} veterans name 2 or more counties.'],
  ['Order, not dates', 'The order of stops is the order told in the declaration; most moves have no year. Line colour is the number of places named, which depends on how much the declaration says.'],
  ['Land ads', 'One circle per county named in a land-sale ad, 1770–1810 (first printing of each ad; ads naming only a state are left out). Surviving papers skew to Virginia, Pennsylvania and Washington, DC, so the circles show where papers survive as much as where land was sold. The ad dates mostly fall before the moves, which are rarely dated, so the map shows the two together, not one causing the other.'],
  ['Native land', 'Land ceded to the United States by treaty, 1784–1840, shaded by the year of cession (Royce areas). New York state purchases (1785–89) and New England are not Royce areas and stay blank; four areas whose date may be an assignment, not a cession, are left out. Reserves are a selection of 66, with dates from treaty texts. Shown at the same time as the journeys, not as their cause.'],
  ['Settlement', 'Largest towns: the 1840 census’s 100 largest places, plus 11 places listed only in an earlier census; size is the population at the last census listed. County population: people per square mile of land in 1840, as reported for the county as it then was.'],
];

export const SOURCES = [
  'National Archives and Records Administration. Revolutionary War Pension and Bounty-Land Warrant Application Files. Via Revolution Crossroads, Hugging Face (CC0).',
  'Library of Congress. Chronicling America, 1770–1810, with Revolution Crossroads OCR. Via Revolution Crossroads, Hugging Face (CC0).',
  'Blevins, Cameron, and Richard W. Helbock. 2021. US Post Offices. Harvard Dataverse. https://doi.org/10.7910/DVN/NUKCNA. (Town → county.)',
  'Royce, Charles C. 1899. Indian Land Cessions in the United States. Via USDA Forest Service, Tribal Ceded Lands (CC BY 4.0).',
  'Kappler, Charles J., ed. 1904. Indian Affairs: Laws and Treaties, vol. 2. Oklahoma State University digital edition. (Reserves, with state and colonial treaty texts.)',
  'Gibson, Campbell. 1998. Population of the 100 Largest Cities and Other Urban Places in the United States: 1790 to 1990. Population Division Working Paper 27. US Census Bureau.',
  'Forstall, Richard L., comp. 1996. Population of States and Counties of the United States: 1790 to 1990. US Bureau of the Census.',
  'Newberry Library. Atlas of Historical County Boundaries. (County and state borders, 1840.)',
];

export const STATE_NAMES = {
  AL: 'Alabama', AR: 'Arkansas', CT: 'Connecticut', DC: 'District of Columbia', DE: 'Delaware', FL: 'Florida',
  GA: 'Georgia', IA: 'Iowa', IL: 'Illinois', IN: 'Indiana', KY: 'Kentucky', LA: 'Louisiana', MA: 'Massachusetts',
  MD: 'Maryland', ME: 'Maine', MI: 'Michigan', MO: 'Missouri', MS: 'Mississippi', NC: 'North Carolina',
  NH: 'New Hampshire', NJ: 'New Jersey', NY: 'New York', OH: 'Ohio', PA: 'Pennsylvania', RI: 'Rhode Island',
  SC: 'South Carolina', TN: 'Tennessee', TX: 'Texas', VA: 'Virginia', VT: 'Vermont', WI: 'Wisconsin',
};

// T-027: context layers (Native land, settlement), under journeys and ads; off by default.
// Cessions: time as colour, light = 1784 → dark = 1840, a plum ramp apart from the rust lines and the
// teal ads. Fill is translucent so the paper and the lines above still read.
export const CESSION = {
  years: [1784, 1840],
  ramp: ['#efe6ec', '#d6bccf', '#b58cac', '#8a5e84', '#5a3352'],
  alpha: 150,
  edge: [252, 249, 242, 140], // thin paper line between polygons
  ticks: [1784, 1800, 1820, 1840],
};
export const RESERVE = { fill: [58, 31, 54], radius: 3.5 };
// Largest towns (B-050b): Gibson (1998) 1840 top 100 (≥ 4,226) + an earlier census for 11 places (10 carried from 1830,
// Raleigh 1820). Solid fill,
// so they read apart from the stop dots and endpoint circles. Radius px = min + per × √pop of the last census listed
// (New York 1840, 312,710 → ~16 px).
export const URBAN = { min: 2, per: 0.025, ink: [74, 64, 56] };

// T-028: 1840 counties shaded by people per square mile (Forstall 1996; AHCB borders on census day, 1840-06-01).
// Classed, light sand → ochre, opaque and drawn under every other layer, so it reads as ground and stays lighter
// than the plum cessions, teal ads and rust journeys. Breaks come from the file (meta.breaks: the census's own
// 19th-century classes, < 2, 2–6, 6–18, 18–45, 45–90, 90+); one colour per class.
export const COUNTY_POP = {
  // T-037: even lightness steps (OKLCH ΔL 0.062; the two lightest were too close) and a warmer lightest class, apart from
  // the land colour. Light end stays under 2:1 on purpose: this is ground, under every other layer.
  ramp: ['#f0ddbf', '#e0c8a2', '#d1b386', '#c29d6a', '#b3894d', '#a5742e'],
  none: [252, 249, 242, 255], // no census match: blank paper
  edge: [252, 249, 242, 150],
};

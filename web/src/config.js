// T-024: flat map of veteran journeys (county grain) and land ads. Top-down, pan and zoom only.

// Opening view: fitted to these bounds (west, south, east, north), clear of the side panel.
export const BOUNDS = [-94, 29.5, -66.9, 47.6];
export const VIEW = { minZoom: 3, maxZoom: 10 };
export const FIT_PAD = 24; // px around the bounds

// Borders: one snapshot (the latest), since the map shows every journey at once.
export const BORDER_YEAR = 1840;

// Rust lines on warm paper. Number of stops: light = 2 → darkest = 5+.
export const PAPER = '#f4efe4';
export const STOP_CLASSES = [
  { id: 2, label: '2', hex: '#e2a982' },
  { id: 3, label: '3', hex: '#c97543' },
  { id: 4, label: '4', hex: '#a24620' },
  { id: 5, label: '5+', hex: '#5e220c' },
];
export const stopClass = (n) => Math.min(n, 5);

export const LINE = {
  alpha: 80, // low opacity, so dense corridors read as darker
  width: 1, // px, no width encoding
  bend: 0.2, // share of the chord; every curve bends left of travel
  samples: 16, // points per move
  dimAlpha: 14, // journeys outside the selected county
};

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

export const CLAIMS = {
  S: 'S · survivor, pension allowed',
  R: 'R · claim rejected',
  W: 'W · widow’s file',
  BLWT: 'BLWT · bounty-land warrant',
};

// Featured in the empty side panel (checked in V01 §1.2: every stop reads right on the page, in order).
export const FEATURED = [
  { id: '111753435', note: 'From Goshen west to Ohio and Indiana, then back to New York at 81; claim rejected.' },
  { id: '144222899', note: 'Five moves in twelve years: Virginia, North Carolina, back to Virginia, then Ohio.' },
  { id: '54226180', note: 'Connecticut to the New York frontier and back east to the Berkshires.' },
  { id: '196101173', note: 'Cape Cod to Norton, then to Maine in 1803.' },
  { id: '54410312', note: 'Hartford to the Berkshires; later moved again to live near his daughter.' },
];

export const INTRO =
  'Each line is one Revolutionary War veteran’s journey, stop by stop, as he told it in his pension declaration.';

export const CAVEATS = [
  'Pension files describe veterans who applied (mostly 1818–1850s), not the whole population.',
  'Only town- and county-level stops are drawn; stops named only by state are left out, so a line can skip a place the veteran named ({n} veterans with 2 or more stops).',
  'Stops are read from the declaration text by pattern matching, not checked by hand: places told in other words are missed, and spelling, OCR errors and same-named places can put a stop in the wrong place.',
  'The order of moves is the order told in the declaration; most moves have no year.',
  'Land ads 1770–1810 mostly advertise land in the paper’s own state; surviving papers skew to Virginia, Pennsylvania and DC.',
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
export const CONTEXT_TOGGLES = [
  { id: 'cessions', label: 'Native land ceded' },
  { id: 'reserves', label: 'Reserves' },
  { id: 'urban', label: 'Largest towns' },
  { id: 'countyPop', label: 'County population' }, // T-028
];

// T-028: 1840 counties shaded by people per square mile (Forstall 1996; AHCB borders on census day, 1840-06-01).
// Classed, light sand → ochre, opaque and drawn under every other layer, so it reads as ground and stays lighter
// than the plum cessions, teal ads and rust journeys. Breaks come from the file (meta.breaks: the census's own
// 19th-century classes, < 2, 2–6, 6–18, 18–45, 45–90, 90+); one colour per class.
export const COUNTY_POP = {
  ramp: ['#efe3c0', '#e8d39f', '#dfbf7c', '#d3a85b', '#c38f3f', '#ad7629'],
  none: [252, 249, 242, 255], // no census match: blank paper
  edge: [252, 249, 242, 150],
};

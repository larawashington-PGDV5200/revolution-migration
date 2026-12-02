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
  'Only journeys whose every stop is a town or county are drawn ({n} veterans).',
  'Stops are read from the declaration text by pattern matching: about 90–95% right for birth and enlistment places, about 85% for moves.',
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

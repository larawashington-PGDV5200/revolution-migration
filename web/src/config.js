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

// Rust lines on warm paper. T-041: one colour for every journey (the number of stops is not the story, and depends on
// how much a declaration says); the hovered / open veteran and the selected county in the darkest rust, not black.
export const PAPER = '#f4efe4';
export const LINE_HEX = '#9a431e';
export const ACTIVE_HEX = '#5e220c';
// Stops class (2 … 5+) is kept only for the story filters (state.stops), not drawn.
export const stopClass = (n) => Math.min(n, 5);

export const LINE = {
  alpha: 64, // T-042: low opacity, so dense corridors read darker without going opaque
  bend: 0.2, // share of the chord; every curve bends left of travel
  samples: 16, // points per move
  fade: 250, // ms: journeys outside the selected county fade to nothing (T-041)
};
// T-040 line weights, three tiers, each heavier tier with a paper keyline (a halo either side) so it lifts off the lines below:
// base = every journey; county = journeys through the selected county (opaque; T-041: every other journey is hidden);
// active = the hovered or open veteran (darkest rust, numbered stops).
export const TIERS = {
  base: { width: 0.75 }, // T-042: thinner tiers
  county: { width: 1.5, keyline: 1 },
  active: { width: 2.5, keyline: 1.5 },
};
export const KEYLINE = [252, 249, 242, 235];

export const COLORS = {
  land: [236, 228, 212, 255], // flat US land on the paper background
  state: [150, 136, 118, 220],
  line: [154, 67, 30], // LINE_HEX
  active: [94, 34, 12, 255], // ACTIVE_HEX: hovered / open veteran
  end: [52, 36, 26], // endpoint circles (journeys end here)
  ads: [38, 104, 128], // teal-slate, apart from the rust lines
  selected: [94, 34, 12, 255], // selected county ring, open ad place ring
};

// Endpoint circles: radius px = min + per × √veterans ending there.
export const END_RADIUS = { min: 1.5, per: 1.3 };
// T-048: Last known residence circles, one style for the story (S10–S11, layers/story.js) and Explore (layers/residence.js):
// radius px = min + per × √veterans; fill and stroke alpha (of COLORS.end) and stroke width px.
export const LAST = { min: 1.5, per: 1.0, fill: 30, line: 150, width: 0.6 };
// Ad circles: radius px = per × √ads (Fairfax Co., VA, 192 in-state → ~15 px).
export const AD_RADIUS = { per: 1.1, min: 1.5 };

export const KIND_LABELS = {
  born: 'born',
  enlisted: 'lived here when he enlisted',
  removed_to: 'moved to',
  now_resides: 'lived here when he applied',
  residence: 'last known residence', // T-048: the one stop of a one-place veteran's card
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

// T-041 / T-042: a county or journey click flies in to fit the whole of its journeys (no trimming) in the map area left
// between the title box and the right-hand panel, at most FOCUS.maxZoom; pad = px of paper around them.
// T-048: a Last known residence click fits a box of ±county degrees around the circle (a county's rough size; the 1840
// county shapes carry no place_id to fit exactly).
export const FOCUS = { maxZoom: 8, pad: 48, county: 0.3 };
// T-042: 1840 county borders, thin and unfilled, once zoomed in past minZoom (so the circles read as separate counties).
export const COUNTY_LINES = { minZoom: 5.5, color: [150, 136, 118, 110], width: 0.5 };
// T-042: a county no land ad names shows the nearest ad place only within this distance.
export const AD_NEAR_MILES = 100;

// T-038: About → Methodology (what goes on the map and why) and Sources (Chicago author-date). {n} = journeys drawn;
// T-048: {res…} = last-residence counts from story_stats.json (panel.js).
export const METHOD = [
  ['Who is on the map', 'Veterans (and widows) who applied for a pension or bounty land, mostly 1818–1850s: survivor (S), widow (W), rejected (R) and bounty-land (BLWT) files. They are the people who applied, not the whole population.'],
  ['Stops', 'Places are read from the declaration text by pattern matching, not checked by hand: places told in other words are missed, and spelling, OCR errors and same-named places can put a stop in the wrong county.'],
  ['County grain', 'Every stop is drawn at the centre of its county; the town, when named, is on the card. Stops named only by state are left out, and two stops in a row in one county count as one, so a line can skip a place the veteran named. {n} veterans name 2 or more counties.'],
  ['Order, not dates', 'The order of stops is the order told in the declaration; most moves have no year.'],
  ['Land ads', 'One circle per county named in a land-sale ad, 1770–1810 (first printing of each ad; ads naming only a state are left out). In a county’s Land ads tab, ads for a county with no journey stop (old counties such as Bute or Tryon, NC) are listed under the nearest county that has one. Surviving papers skew to Virginia, Pennsylvania and Washington, DC, so the circles show where papers survive as much as where land was sold. The ad dates mostly fall before the moves, which are rarely dated, so the map shows the two together, not one causing the other.'],
  ['Last known residence', 'Each veteran’s latest residence in his file: where he says he now lives, on the latest dated page (a transfer of his pension counts), or, when that names only a state, the last place he says he moved to in that state. A town is drawn at its county’s centre, one circle per county, {resVeterans} veterans in all; {resOne} of them name no other place, so they have no journey. Veterans only: {resWidows} widow files are not mapped, nor {resStateOnly} veterans placed only to a state.'],
  ['Native land', 'Land ceded to the United States by treaty, 1784–1840, shaded by the year of cession (Royce areas). Land east of the colonial treaty lines of 1763–1777 was taken before 1784 and is shaded light grey (traced from the treaty texts, not Royce; the tooltip gives each line’s uncertainty). Central, western and northern New York, Maine and Vermont (later state treaties and private purchases, or never ceded by treaty) are not mapped by Royce or the treaty lines; they share the grey, and the tooltip says which is which. Unshaded land was not yet ceded by 1840 or lay outside the United States; four areas whose date may be an assignment, not a cession, are left out. Reserves are a selection of 66, with dates from treaty texts. The darkest shade is the earliest cession. A separate view from the journeys, not their cause.'],
  ['Settlement', 'People per square mile of land in 1840, by county as it then was. Classes are log-spaced (1, 3, 10, 30, 100), since density runs from under 1 to about 15,900 (New York): most counties sit between 3 and 100, and a few cities are far above.'],
];

export const SOURCES = [
  'National Archives and Records Administration. Revolutionary War Pension and Bounty-Land Warrant Application Files. Via Revolution Crossroads, Hugging Face (CC0).',
  'Library of Congress. Chronicling America, 1770–1810, with Revolution Crossroads OCR. Via Revolution Crossroads, Hugging Face (CC0).',
  'Blevins, Cameron, and Richard W. Helbock. 2021. US Post Offices. Harvard Dataverse. https://doi.org/10.7910/DVN/NUKCNA. (Town → county.)',
  'Royce, Charles C. 1899. Indian Land Cessions in the United States. Via USDA Forest Service, Tribal Ceded Lands (CC BY 4.0).',
  'Kappler, Charles J., ed. 1904. Indian Affairs: Laws and Treaties, vol. 2. Oklahoma State University digital edition. (Reserves, with state and colonial treaty texts.)',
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

// T-027: context layers (Native land, settlement). T-041: each is its own view (state.view), shown instead of the
// journeys and ads. Cessions: time as colour, a plum ramp; T-041 flipped: dark = 1784 → light = 1840, so an animation
// over time reads as the ceded land darkening westward. Ramp listed light → dark.
export const CESSION = {
  years: [1784, 1840],
  ramp: ['#efe6ec', '#d6bccf', '#b58cac', '#8a5e84', '#5a3352'],
  alpha: 150,
  edge: [252, 249, 242, 140], // thin paper line between polygons
  ticks: [1784, 1800, 1820, 1840],
};
export const RESERVE = { fill: [58, 31, 54], radius: 3.5 };
// T-043: land taken before 1784 (T-022 zone: colonial treaty lines 1763–1777) in a light warm grey, apart from the
// madder ramp. The areas left open there (northern NY, Maine, Vermont: later state treaties, not Royce) share the fill
// (Lara, to simplify); their tooltips tell them apart.
export const PRE1784 = { fill: [62, 52, 46, 55] };

// T-028: 1840 counties shaded by people per square mile (Forstall 1996; AHCB borders on census day, 1840-06-01).
// T-041: log-spaced classes (< 1, 1–3, 3–10, 10–30, 30–100, 100+; counties 37 · 101 · 296 · 511 · 305 · 26) instead of
// the census's own (2, 6, 18, 45, 90): density runs 0 → 15,857 (New York), median 16, 99th percentile 182, so it is
// log-shaped. The view shows nothing else, so the ramp runs the full range, sand → deep ochre (OKLCH L 0.92 → 0.42).
export const COUNTY_POP = {
  breaks: [1, 3, 10, 30, 100],
  ramp: ['#f3e4c6', '#e3c895', '#d0a865', '#b8863d', '#966424', '#6b4414'],
  none: [252, 249, 242, 255], // no census match: blank paper (its own legend swatch)
  edge: [252, 249, 242, 150],
};

// T-044 / T-045 story mode (before Explore): the scenes of docs/STORY.md (v5.3 pacing, T-047). Times in ms.
// step: one click keyframe per wheel or swipe gesture, then a lock of step.lock (extended by step.tail while the gesture's
// inertia keeps firing), so one flick never skips two. fly: camera times (push = S1 push-in from the title card (rev 7: 1.8 s, ease-in-out), nudge = a short move,
// hop = time per move of his line in S4/S5, pull = pull-back from Vigo, S7). T-047 rev 3 (smooth, not jumpy): moves are
// 600–900 ms, ease-in-out (main.js storyCamera). Rev 4: in S4 and S5 the camera doesn't follow his stops: it pans out,
// slowing, to a frame that holds the scene's whole path while his line draws a move every hop ms; each label comes in as
// the stroke reaches its stop. Rev 5: the pan-out takes `pan` ms (decelerating) and the line starts `lead` ms into it, so
// every label comes in inside the final frame (none clipped by the window). hold: grey = S9, after the grey east is in, before the
// cessions. stagger: label → narration → card after the camera arrives (rev 5: 280 ms, still overlapping the landing).
// text (rev 5 / 6): the narration, cards and title fade in over `in` and out over `out` ms (set in style.css .s-fade; keep the
// two in step); a new place label fades in over `label`. zoom: close views. line: his line, a little heavier than the Explore lines
// (TIERS.base 0.75). fade: the journeys under the settlement (S8; T-047: 0 = gone before the counties fill).
export const STORY = {
  step: { lock: 700, tail: 250, minDelta: 4, swipe: 40 },
  fly: { push: 1800, nudge: 650, hop: 750, pull: 800, pan: 1400, lead: 350 },
  hold: { grey: 100 },
  stagger: 280,
  text: { in: 650, out: 400, label: 550 },
  jump: 600, // ← flies to the scene's end state in this time
  zoom: { home: 7.2, lexington: 6.7, hop: 6, settle: 7 },
  lexington: [-71.23, 42.45], // S2
  line: { width: 1.75, point: 2.5 },
  fade: { settlement: 0 },
  ad: { radius: 13 }, // S4: the 1777 ad's ring around Buckingham
  // T-046 animations (story/clock.js; ms; ease = a name in clock.js EASE). Under prefers-reduced-motion every scene opens at
  // its end state, and a click mid-animation jumps there.
  anim: {
    fadeLines: { ease: 'inOut' }, // S1: every line fades out over the push-in (fly.push)
    pulse: { ms: 1100, ease: 'out', grow: 16 }, // S3: Hartford's point pulses once (a ring grows by `grow` px and fades)
    // T-047 S7: over the pull-back (fly.pull) his line eases to a plain base-tier line, his points and labels fade.
    plain: { ease: 'inOut' },
    // S7: every line draws in (rev 6): the rate of starts eases in and out over `span` (slow, ramping up, slowing again at the
    // end): line r of N starts at span × inOut⁻¹(r / N). Each line draws in `move` ms, its stroke eased in and out, at the
    // base colour, and stays drawn. The first `lead` lines are journeys of 4+ stops (readable). The headline counts from 1
    // (Burnham's line) to every journey. Total ≈ span + move. Order seeded (the same every time).
    draw: { span: 6500, move: 900, lead: 12, seed: 1775 },
    fadeTo: { ease: 'inOut' }, // S8: the lines fade out over the camera's move (fly.nudge), before the fill
    reveal: { ms: 2000, paper: 0.15, each: 0.3 }, // S8: counties go paper (first 15%), then each class fills, light first
    grey: { ms: 300, ease: 'inOut' }, // S9: the settlement fades out, the grey east fades in
    cede: { ms: 3000, ease: 'inOut', fadeIn: 1.5 }, // S9: asOf runs 1784 → 1840; a cession fades in over fadeIn years
    retire: { ms: 1200, ease: 'inOut' }, // S10: the Native land fades out as the last-residence circles grow
    // T-047 rev 3 S11: the text shows; the circles shrink (shrink) while every line draws back in (draw) at the S10 view;
    // then it holds for the reader.
    redraw: { shrink: 1000, draw: 3600, ease: 'inOut' }, // rev 5: the S7 beats, played faster (draw = their length here)
    // S12 (its own click): the camera eases to the Explore view (camera) while the story UI fades out and the Explore UI fades
    // in (out); Explore takes over when both are done.
    handoff: { camera: 900, out: 900 },
  },
};

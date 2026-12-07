// T-045 / B-062c: the story script as data: the scenes S0–S12 (+ S3a) of docs/STORY.md "Scenes v5.2" (Lara, 2026-12-06).
// T-047 (v5.3 pacing): S6 + S7 are one click (S7: the pull-back, then every line draws in); the id S6 stays as an alias
// (#k=S6 = S7's end). Rev 3: S11 (text, lines back) and S12 (the handoff to Explore) are separate clicks again.
// One click per scene; inside a scene the steps play on their own. Each scene's `copy` holds its on-screen words, VERBATIM from
// STORY.md (S4 and S5 narration are marked placeholder there): edit them there first, then here (or here directly). Quotes and
// transcriptions: docs/storyboard/burnham/TRANSCRIPTS.md (his spelling kept). {name} placeholders are counts filled from the data
// in story.js: journeys = 11,905 (story_stats.json), veterans = 39,134 (the sum of last_residence.json), files = 78,745 and
// stateOnly = 6,809 and widowFiles = 18,894 (story_stats.json files.total, last_residence.not_placed_state_only.veteran and
// last_residence.widow_files).
// Type rules: titles of ships and papers set roman (italic is only for quotes and the narration face); spaced caps only for place
// labels; heavier weight only on the title card and the ad's selling phrases (Lara's exception, v5.2).
//   scene:  { id, copy, title? (S0: the title card from copy), steps: (copy) => [...], optional? (S3a), handoff? (S12) }
//   step:   { wait (ms after the step before has arrived), fly? (camera, below), map?, narr?, card?, during?, anim?, tour? }.
//           T-047 rev 4: consecutive tour steps (his stops in S4/S5) play as one: the camera pans out to their frame while his
//           line draws a move every fly.hop ms (story.js); each one's map comes in as the stroke reaches its stop; only the
//           first one's wait counts. A step with
//           a fly applies its map, narration and card when the camera arrives. A scene starts with no narration and no card.
//           T-046: during = an animation over the camera's fly; anim = an animation that starts on arrival (story.js ANIMS;
//           timings in config.js STORY.anim). A scene's end state is its last map, without the animations.
//   camera: { kind: 'bounds' | 'stop' | 'box' | 'lexington' | 'settled' | 'path', n?, zoom?, box?, from?, to?, ms }
//           ('settled' = every county with settlement data, S8–S11; 'path' = his line from stop `from` to stop `to`, S4/S5)
//   map:    what layers/story.js draws: journeys (opacity | 'settlement'), upTo (his stops so far), side (rev 6: the current
//           label's side, 1 = right), plain (T-047: his line as a
//           plain base-tier line, no points or labels, S7–S8), labels (earlier stops), current
//           (the place label at the current stop, spaced caps) and year (its date under it), lexington (true: Lexington is the
//           current place; { place, date }: it keeps its full label beside his, S3), mute, ad, settlement,
//           before1784 (the grey east, as Explore), cessions (true), last (true)
//   narr:   our narration in the narration face: { at: 'side' (Burnham scenes: under the place label, bottom-right half, its card
//           under it) | 'wide' (S7–S11: bottom right), head?, body?, small? (a footnote), num?, count? (the {name} in the head
//           that counts up with the lines, S7) }
//   card:   evidence (crops, the ad, the service card), under the side narration
import { STORY } from '../config.js';

const { fly, zoom, hold } = STORY;
export const STAGGER = STORY.stagger; // ms between label → narration → card, after the camera arrives

const SCAN = 'data/scans/story/';

// An evidence card's figure: the crop on top (trim = [the scan's width / the kept band's height, the band's position] shows only
// the lines of the quoted passage; style.css .s-crop.trim), the quoted passage under it as running text.
const fig = (src, alt, text, caption, { cls = '', trim } = {}) => `<figure class="s-fig ${cls}">
  <div class="s-crop${trim ? ' trim' : ''}"${trim ? ` style="--ar: ${trim[0]}; --y: ${trim[1]}"` : ''}><img src="${SCAN}${src}" alt="${alt}"></div>
  <blockquote class="q${cls === 'reason' ? ' big' : ''}">${text}</blockquote>
  <figcaption class="note">${caption}</figcaption></figure>`;

// Bands read from the scans' ink rows (lines 3–5 of 6; 2–3 of 3; 3–8 of 8).
const BIRTH = fig('54114332_p6_birth.jpg', 'Handwritten lines from his declaration, page 6',
  'He states that he was born in East Hartford in the State of Connecticut on the 13. day of February 1756. this his age he gives from the family register kept by his father.',
  'From his declaration, p. 6', { trim: ['1719 / 232', '71%'] });

const FIRESHIP = fig('54114332_p7_fireship.jpg', 'Handwritten lines from his declaration, page 7',
  'severely &amp; powerfully burnt by the flash of powder in the explosion to swim to shore a distance of two miles.',
  'From his declaration, p. 7', { trim: ['1688 / 178', '100%'] });

// The ad's excerpt skips lines, so its crop stays the top of the ad. Selling phrases: .sell (heavier weight).
const AD = fig('sn84024742_1777-08-08_ed1_p6_54114332_ad.jpg', 'The printed land ad',
  'FOR sale, on very reasonable terms, <span class="sell">about 1200 acres of very rich TOBACCO LAND</span>, on each side Great Ducker’s creek, in the lower end of Buckingham county, near Appomattox river. … <span class="sell">I believe no place in Virginia is healthier than hereabouts.</span>',
  'Land for sale in Buckingham County. Virginia Gazette, 1777.', { cls: 'ad-fig' });

const REASON = fig('54114332_p4_reason.jpg', 'Handwritten lines from his 1835 transfer, page 4',
  '“Having three sons and one daughter living in Indiana, only five miles from his former residence in Illinois he moved with his wife, (both being old and infirm) so as to have the comfort and assistance of their Children”',
  'From his 1835 transfer, p. 4', { cls: 'reason', trim: ['1630 / 356', '100%'] });

// One move of his line in S4/S5 (T-047 rev 4): the stroke draws to stop n in fly.hop ms under the scene's pan-out (frame =
// the camera holding the scene's whole path); the stop's point and label (no date unless given) come in as it arrives.
const hop = (frame, n, current, extra = {}) => ({
  wait: 0, fly: frame, map: { upTo: n, labels: true, current, ...extra }, tour: true,
});
const S4_FRAME = { kind: 'path', from: 1, to: 7, ms: 6 * fly.hop }; // Hartford → Buckingham
const S5_FRAME = { kind: 'path', from: 1, to: 15, ms: 8 * fly.hop }; // rev 5: his whole line, so it clears the narration

// S3, S3a: Lexington's label stays (full size) while Hartford is the current place.
const LEXINGTON = { place: 'LEXINGTON AND CONCORD, MASSACHUSETTS', date: '19 April 1775' };
const SERVICE = {
  place: 'HARTFORD (NOW EAST HARTFORD)', date: 'May 1775',
  narr: 'At nineteen, Burnham enlists as a drummer in Captain George Pitkin’s company.',
};
const serviceCard = (c) => `<p>${c.card}</p>
  <p class="note s-cap">${c.caption}</p>
  <button type="button" class="s-more" data-go="S3a">${c.button}</button>`;

const RAW = [
  {
    id: 'S0', title: true,
    copy: {
      title: 'Revolution Migration',
      sub: 'Mapping Revolutionary War veterans’ journeys as told from their pension declarations, revealing the westward expansion of the 19th century.',
      cue: 'Use arrow keys to navigate', // set after ← → key icons (story.js)
    },
    steps: () => [{ wait: 0, fly: { kind: 'bounds', ms: 0 }, map: { journeys: 1 } }],
  },
  {
    id: 'S1', // the title fades and the lines fade out as the camera pushes in; then the point, the narration, the birth card
    copy: { place: 'HARTFORD (NOW EAST HARTFORD), CONNECTICUT', date: '13 February 1756', narr: 'Gurdin Burnham was born.' },
    steps: (c) => [
      { wait: 0, fly: { kind: 'stop', n: 1, zoom: zoom.home, ms: fly.push }, map: { upTo: 1, current: c.place, year: c.date }, during: 'fadeLines' },
      { wait: STAGGER, narr: { at: 'side', body: c.narr } },
      { wait: STAGGER, card: BIRTH },
    ],
  },
  {
    id: 'S2',
    copy: { ...LEXINGTON, narr: 'The Revolutionary War begins.' },
    steps: (c) => [
      { wait: 0, fly: { kind: 'lexington', ms: fly.nudge }, map: { upTo: 1, lexington: true, current: c.place, year: c.date } },
      { wait: STAGGER, narr: { at: 'side', body: c.narr } },
    ],
  },
  {
    id: 'S3', // no camera move: the S2 view; Lexington keeps its label, Hartford's grows to full size and its point pulses once
    copy: {
      ...SERVICE,
      card: 'He served until 1779, on land and at sea. He was burned when his fireship attacked British warships, and swam two miles to shore. Then, he was captured twice at sea, imprisoned, and exchanged.',
      caption: 'From his declaration',
      button: 'Read more about his service',
    },
    steps: (c) => [
      { wait: 0, fly: { kind: 'lexington', ms: 0 }, map: { upTo: 1, current: c.place, year: c.date, lexington: LEXINGTON }, anim: 'pulse' },
      { wait: STAGGER, narr: { at: 'side', body: c.narr } },
      { wait: STAGGER, card: serviceCard(c) },
    ],
  },
  {
    // Optional, from S3's button: the service view in the card's place, under S3's narration. "Back to the story" = S3; next = S4.
    id: 'S3a', optional: true,
    copy: { ...SERVICE, head: 'From his declaration', back: 'Back to the story' },
    steps: (c) => [
      { wait: 0, fly: { kind: 'lexington', ms: 0 }, map: { upTo: 1, current: c.place, year: c.date, lexington: LEXINGTON },
        narr: { at: 'side', body: c.narr },
        card: `<h3 class="label s-head">${c.head}</h3>
      <ol class="s-timeline">
        <li><span class="yr">1775</span><p>drummer, Roxbury and Cohasset</p></li>
        <li><span class="yr">1776</span><p>New York, the fireship against the Phoenix and Rose</p>${FIRESHIP}</li>
        <li><span class="yr">1777–78</span><p>the Alfred: France, Africa, captured off Barbados, jailed, exchanged at Martinique</p></li>
        <li><span class="yr">1779</span><p>the Nancy, captured, a New York prison ship, exchanged at Boston.</p></li>
      </ol>
      <button type="button" class="s-more" data-go="S3">${c.back}</button>` },
    ],
  },
  {
    id: 'S4', // the narration; the camera pans out over his path to Buckingham as it draws; there the narration swaps, the ad card comes in
    copy: {
      head: 'After the war, 1783', // placeholder (STORY.md)
      narr: 'Burnham went to sea, then south to Charleston, and kept on moving.', // placeholder
      buckingham: 'Here he married. Years before, a Virginia newspaper had advertised land in the same county:', // placeholder
    },
    steps: (c) => [
      { wait: 0, narr: { at: 'side', head: c.head, body: c.narr } },
      hop(S4_FRAME, 2, 'CHARLESTON, SOUTH CAROLINA'),
      hop(S4_FRAME, 3, 'NORTH CAROLINA'),
      hop(S4_FRAME, 4, 'POWHATAN COUNTY, VIRGINIA'),
      hop(S4_FRAME, 5, 'EAST HARTFORD, CONNECTICUT'),
      hop(S4_FRAME, 6, 'POWHATAN COUNTY, VIRGINIA'),
      hop(S4_FRAME, 7, 'BUCKINGHAM COUNTY, VIRGINIA', { ad: true }),
      { wait: STAGGER, narr: { at: 'side', body: c.buckingham } },
      { wait: STAGGER, card: AD },
    ],
  },
  {
    id: 'S5', // the narration; the camera pans out over his path west as it draws; back at Vigo the narration swaps, the reason card comes in
    copy: {
      narr: 'Then Burnham continued moving west.',
      vigo: 'His final move brought him and his wife back to Indiana, to be near their children in their elderly years.',
    },
    steps: (c) => [
      { wait: 0, narr: { at: 'side', body: c.narr } },
      hop(S5_FRAME, 8, 'CAMPBELL COURTHOUSE, VIRGINIA'),
      hop(S5_FRAME, 9, 'FINCASTLE, VIRGINIA'),
      hop(S5_FRAME, 10, 'CRIPPLE CREEK, VIRGINIA'),
      hop(S5_FRAME, 11, 'WAYNE COUNTY, KENTUCKY'),
      hop(S5_FRAME, 12, 'KNOX COUNTY, TENNESSEE'),
      hop(S5_FRAME, 13, 'VIGO COUNTY, INDIANA', { side: 1 }), // rev 6: right, so Edgar's (left) doesn't stack on it
      hop(S5_FRAME, 14, 'EDGAR COUNTY, ILLINOIS', { year: 'May 1832' }),
      hop(S5_FRAME, 15, 'VIGO COUNTY, INDIANA', { year: 'By 1835', side: 1 }),
      { wait: STAGGER, narr: { at: 'side', body: c.vigo } },
      { wait: STAGGER, card: REASON },
    ],
  },
  {
    // T-047 (S6 + S7): the quick pull-back from Vigo, his line easing into a plain line like every other as his points and
    // labels fade; on arrival the headline and text, and every line draws in (about 4 s), the headline counting up with them.
    id: 'S7',
    copy: { head: '{journeys} journeys', narr: 'Burnham is one of {journeys} veterans whose journeys are mapped from their pension files.' },
    steps: (c) => [
      { wait: 0, fly: { kind: 'bounds', ms: fly.pull }, map: { journeys: 1, upTo: 15, plain: true }, during: 'plain', anim: 'draw',
        narr: { at: 'wide', head: c.head, body: c.narr, count: 'journeys' } },
    ],
  },
  {
    id: 'S8', // the camera zooms out to every county with settlement data as the lines fade out; then the counties fill, light first
    copy: { head: 'The Westward Expansion', narr: 'During this time, populations were growing and settlements were expanding westward.' },
    steps: (c) => [
      { wait: 0, fly: { kind: 'settled', ms: fly.nudge }, map: { settlement: true, journeys: 'settlement' }, during: 'fadeTo', anim: 'reveal' },
      { wait: STAGGER, narr: { at: 'wide', head: c.head, body: c.narr } },
    ],
  },
  {
    id: 'S9', // the settlement fades and the grey east taken before 1784 comes in (quickly), then the cessions in treaty order (no year)
    copy: {
      head: 'Native land cessions',
      narr: 'Meanwhile, the United States took more and more land through treaties, broke them, and forced Native Americans out of their ancestral homes.',
    },
    steps: (c) => [
      { wait: 0, fly: { kind: 'settled', ms: 0 }, map: { before1784: true }, anim: 'grey' },
      { wait: STORY.anim.grey.ms + hold.grey, map: { before1784: true, cessions: true }, anim: 'cede' }, // after the grey is in
      { wait: STAGGER, narr: { at: 'wide', head: c.head, body: c.narr } },
    ],
  },
  {
    id: 'S10', // T-047: the Native land fades out completely as the last-residence circles grow (the lines don't come back)
    copy: {
      narr: 'Through the pension files, we have records of where {veterans} veterans lived.¹',
      note: '¹ Of {files} files in the collection, the circles show the {veterans} veterans whose last home can be placed in a town or county. Another {stateOnly} veterans placed only to a state, and {widowFiles} widow files, are not mapped.',
    },
    steps: (c) => [
      { wait: 0, fly: { kind: 'settled', ms: 0 }, map: { last: true }, anim: 'retire' },
      { wait: STAGGER, narr: { at: 'wide', body: c.narr, small: c.note } },
    ],
  },
  {
    // T-047 rev 3: the text shows; the circles shrink away while every line draws back in at the same view; then it holds.
    id: 'S11',
    copy: {
      narr: 'As we explore their journeys, we must also consider the unmapped journeys of the settlers who came before them, where their children continued on to, and the Native Americans displaced as a consequence of the Westward Expansion.',
    },
    steps: (c) => [{ wait: 0, fly: { kind: 'settled', ms: 0 }, map: { journeys: 1 }, anim: 'redraw', narr: { at: 'wide', body: c.narr } }],
  },
  // S12 (rev 3: its own click again): the camera eases to the Explore view as the story UI fades out and Explore fades in
  // (story.js handoff, then main.js toExplore).
  { id: 'S12', copy: {}, handoff: true, steps: () => [] },
];
export const SCENES = RAW.map((s) => ({ ...s, steps: s.steps(s.copy) }));

// The end state of a scene: its last camera, map, narration and card (what a mid-scene click, ← and #k= show).
export function endState(scene) {
  const end = { camera: null, map: null, narr: null, card: null };
  for (const st of scene.steps) {
    if (st.fly) end.camera = st.fly;
    if (st.map) end.map = st.map;
    if ('narr' in st) end.narr = st.narr;
    if ('card' in st) end.card = st.card;
  }
  return end;
}
export const SEQUENCE = SCENES.filter((s) => !s.optional); // S0 … S5, S7 … S12, in order (no S3a)
export const byId = new Map(SCENES.map((s) => [s.id, s]));
// T-047: the merged scene's old id (#k=S6) opens the scene it joined.
byId.set('S6', byId.get('S7'));

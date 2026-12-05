// T-045: the story script as data: keyframes K0–K27 (+ K5a) of docs/STORY.md "Keyframes v5". On-screen copy is VERBATIM from
// STORY.md (K5 and K26 as changed after the historian check; K1, K4, K5a, K21 as Lara chose, 2026-12-04); change it there first, then here. Quotes and
// transcriptions: docs/storyboard/burnham/TRANSCRIPTS.md (line for line, his spelling kept; <mark> = highlighted words).
// {name} placeholders are counts filled from the data in story.js (journeys = 11,905 from story_stats.json; veterans = 39,134,
// the sum of last_residence.json).
// Type rules (style.css, T-038) win over the markdown: titles of ships and papers set roman, since italic is only for quotes.
//   advance: 'click' (waits for the reader) | 'auto' (plays on from the step before) | 'optional' (K5a, by its button)
//   hold:    ms an auto keyframe (or a chain's first, click keyframe) stays before the next plays
//   camera:  { kind: 'bounds' | 'stop' | 'box' | 'lexington', n?, zoom?, box?, ms } | 'hold' (the keyframe before's camera)
//   map:     what layers/story.js draws: journeys (opacity | 'settlement'), upTo (his stops so far), labels (earlier stops),
//            current (the spaced-caps label above the current stop), lexington, ad, settlement, cessions, last
//   copy:    title (K0) | dateline { date, place? } (undefined = keep the one before, null = none) | text { at, html } (on the
//            map, by a point: at = a stop n or 'lexington') | card (evidence, right) | wide { html, counter? } (K23–K25,
//            on the map in open space) | stat { big, small } (K26, centred)
import { STORY } from '../config.js';

const { fly, zoom, hold } = STORY;
const SCAN = 'data/scans/story/';

// An evidence card's figure: the crop on top, the typed transcription under it (one quotation for the reason).
const fig = (src, alt, text, caption, cls = '') => `<figure class="s-fig ${cls}">
  <div class="s-crop"><img src="${SCAN}${src}" alt="${alt}"></div>
  <blockquote class="q${cls === 'reason' ? ' big' : ''}">${text}</blockquote>
  <figcaption class="note">${caption}</figcaption></figure>`;

const BIRTH = fig('54114332_p6_birth.jpg', 'Handwritten lines from his declaration, page 6', [
  'aged 77 years on the 13th day of February last who being first duly sworn according to',
  'law. doth on his oath make the following declaration in order to obtain the benefit of the',
  'provision made by the act of Congress passed June 7. 1832. <mark>He states that he was born in East</mark>',
  '<mark>Hartford in the State of Connecticut on the 13. day of February 1756. this his age he gives from</mark>',
  '<mark>the family register kept by his father.</mark> That in the last mentioned town &amp; State about the 12th or',
  '15th of May 1775. he enlisted for 8 months as a Drummer under Captain George Pitkin &amp; was',
].join('<br>'), 'From his declaration, p. 6');

const FIRESHIP = fig('54114332_p7_fireship.jpg', 'Handwritten lines from his declaration, page 7', [
  'firing the ships this applicant was so situated that the boat, provided to take the men',
  'to shore left him naked &amp; <mark>severely &amp; powerfully burnt</mark> by the flash of powder in the explosion',
  '<mark>to swim to shore a distance of two miles.</mark> that he was taken up in his awfully burnt',
].join('<br>'), 'From his declaration, p. 7');

const AD = fig('sn84024742_1777-08-08_ed1_p6_54114332_ad.jpg', 'The printed land ad', [
  'FOR sale, on very reasonable terms,',
  '<mark>about 1200 acres of very rich TOBAC-</mark>',
  '<mark>CO LAND</mark>, on each side Great Ducker’s',
  'creek, in the lower end of Buckingham',
  'county, near Appomattox river. …',
  '… <mark>I believe no place in Virginia</mark>',
  '<mark>is healthier than hereabouts.</mark>',
].join('<br>'), 'Land for sale in Buckingham County. Virginia Gazette, 1777.', 'ad-fig');

const REASON = fig('54114332_p4_reason.jpg', 'Handwritten lines from his 1835 transfer, page 4',
  '“Having three sons and one daughter living in Indiana, only five miles from his former residence in Illinois he moved with his wife, (both being old and infirm) so as to have the comfort and assistance of their Children”',
  'From his 1835 transfer, p. 4', 'reason');

const hop = (id, n, current, extra = {}) => ({
  id, advance: 'auto', hold, camera: { kind: 'stop', n, zoom: zoom.hop, ms: fly.hop }, map: { upTo: n, labels: true, current }, copy: {}, ...extra,
});

export const KEYFRAMES = [
  {
    id: 'K0', advance: 'click', camera: { kind: 'bounds', ms: 0 }, map: { journeys: 1 },
    copy: {
      dateline: null,
      title: {
        title: 'Revolution Migration',
        sub: 'Mapping Revolutionary War veterans’ journeys as told from their pension declarations, revealing the westward expansion of the 19th century.',
        cue: 'Scroll to begin',
      },
    },
  },
  {
    id: 'K1', advance: 'click', camera: { kind: 'stop', n: 1, zoom: zoom.home, ms: fly.push }, map: { upTo: 1 },
    copy: { dateline: { date: '1756', place: 'HARTFORD (NOW EAST HARTFORD), CONNECTICUT' } },
  },
  {
    id: 'K2', advance: 'click', camera: 'hold', map: { upTo: 1 },
    copy: { card: `<p>Gurdin Burnham was born on 13 February 1756.</p>${BIRTH}` },
  },
  {
    id: 'K3', advance: 'click', camera: { kind: 'lexington', ms: fly.nudge }, map: { upTo: 1, lexington: true, current: 'Lexington' },
    copy: {
      dateline: { date: '19 April 1775', place: 'LEXINGTON AND CONCORD, MASSACHUSETTS' },
      text: { at: 'lexington', html: 'The Revolutionary War begins.' },
    },
  },
  {
    id: 'K4', advance: 'click', camera: { kind: 'stop', n: 1, zoom: zoom.home, ms: fly.nudge }, map: { upTo: 1, pulse: true },
    copy: {
      dateline: { date: 'May 1775', place: 'HARTFORD (NOW EAST HARTFORD)' },
      text: { at: 1, html: 'Burnham enlists as a drummer. He is nineteen.' },
    },
  },
  {
    id: 'K5', advance: 'click', camera: 'hold', map: { upTo: 1 },
    copy: {
      card: `<p>He served until 1779, on land and at sea. He said he was burned when his fireship attacked British warships, and swam two miles to shore. He said he was twice captured at sea, imprisoned, and exchanged.</p>
        <button type="button" class="s-more" data-go="K5a">Read more about his service</button>`,
    },
  },
  {
    // Optional, from K5's button. Back to the story = K5; Next = K6. Rows verbatim from the STORY.md K5a cell.
    id: 'K5a', advance: 'optional', camera: 'hold', map: { upTo: 1 },
    copy: {
      service: `<h3 class="label s-head">From his declaration</h3>
      <ol class="s-timeline">
        <li><span class="yr">1775</span><p>drummer, Roxbury and Cohasset</p></li>
        <li><span class="yr">1776</span><p>New York, the fireship against the Phoenix and Rose</p>${FIRESHIP}</li>
        <li><span class="yr">1777–78</span><p>the Alfred: France, Africa, captured off Barbados, jailed, exchanged at Martinique</p></li>
        <li><span class="yr">1779</span><p>the Nancy, captured, a New York prison ship, exchanged at Boston.</p></li>
      </ol>
      <button type="button" class="s-more" data-go="K5">Back to the story</button>`,
    },
  },
  {
    // First of the chain K6 → K12: holds, then K7 plays on.
    id: 'K6', advance: 'click', hold, camera: { kind: 'box', box: STORY.seaboard, ms: fly.seaboard }, map: { upTo: 1 },
    copy: { dateline: { date: 'After the war' } },
  },
  hop('K7', 2, 'CHARLESTON, SOUTH CAROLINA'),
  hop('K8', 3, 'NORTH CAROLINA'),
  hop('K9', 4, 'POWHATAN COUNTY, VIRGINIA'),
  hop('K10', 5, 'EAST HARTFORD, CONNECTICUT'),
  hop('K11', 6, 'POWHATAN COUNTY, VIRGINIA'),
  hop('K12', 7, 'BUCKINGHAM COUNTY, VIRGINIA', { camera: { kind: 'stop', n: 7, zoom: zoom.settle, ms: fly.hop } }), // then holds
  {
    id: 'K13', advance: 'click', camera: 'hold', map: { upTo: 7, labels: true, current: 'BUCKINGHAM COUNTY, VIRGINIA', ad: true },
    copy: { text: { at: 7, html: 'Here he married.' }, card: AD },
  },
  {
    // First of the chain K14 → K20.
    id: 'K14', advance: 'click', hold, camera: { kind: 'stop', n: 8, zoom: zoom.hop, ms: fly.hop },
    map: { upTo: 8, labels: true, current: 'CAMPBELL COURTHOUSE, VIRGINIA' },
    copy: { dateline: { date: 'West' } },
  },
  hop('K15', 9, 'FINCASTLE, VIRGINIA'),
  hop('K16', 10, 'CRIPPLE CREEK, VIRGINIA'),
  hop('K17', 11, 'WAYNE COUNTY, KENTUCKY'),
  hop('K18', 12, 'KNOX COUNTY, TENNESSEE'),
  hop('K19', 13, 'VIGO COUNTY, INDIANA'),
  hop('K20', 14, null, { copy: { dateline: { date: 'May 1832', place: 'EDGAR COUNTY, ILLINOIS' } } }), // then holds
  {
    id: 'K21', advance: 'click', camera: { kind: 'stop', n: 15, zoom: zoom.settle, ms: fly.hop }, map: { upTo: 15, labels: true },
    copy: {
      dateline: { date: 'By 1835', place: 'VIGO COUNTY, INDIANA' },
      text: { at: 15, html: 'Old and infirm, he and his wife moved back to Indiana, to be near their children.' },
      card: REASON,
    },
  },
  // K22: no text, a beat to see the whole of one life on the map.
  { id: 'K22', advance: 'click', camera: { kind: 'bounds', ms: fly.pull }, map: { upTo: 15 }, copy: { dateline: null } },
  {
    id: 'K23', advance: 'click', camera: 'hold', map: { journeys: 1, upTo: 15 },
    // Counter: its final value for now (T-046 counts it up from 1).
    copy: { wide: { html: 'Burnham was one of {journeys} veterans whose journeys we can map from their pension files.', counter: '{journeys}' } },
  },
  {
    id: 'K24', advance: 'click', camera: 'hold', map: { settlement: true, journeys: 'settlement' },
    copy: { wide: { html: 'At the same time, settlement was growing and moving west.' } },
  },
  {
    // The year on the map: 1840, the cessions' final colours, for now (T-046 runs it 1784 → 1840).
    id: 'K25', advance: 'click', camera: 'hold', map: { cessions: true },
    copy: { dateline: { date: '1840' }, wide: { html: 'And as it expanded west, the United States took more and more Native land.' } },
  },
  {
    id: 'K26', advance: 'click', camera: 'hold', map: { last: true },
    copy: {
      dateline: null,
      stat: { big: 'In their pension files, {veterans} veterans told where they lived.', small: 'Each circle is where they last lived, as their files tell it.' },
    },
  },
  // K27: the handoff to Explore (main.js toExplore), Explore unchanged.
  { id: 'K27', advance: 'click', camera: null, map: null, copy: {} },
];

// Resolve 'hold' cameras and inherited datelines once, so any keyframe can be opened directly (#k=K14).
// The datelines carry on through the steps without one, as a documentary title stays up; K5a sits beside K5.
const order = KEYFRAMES.filter((k) => k.id !== 'K5a');
let cam = null;
let date = null;
for (const k of order) {
  if (k.camera === 'hold') k.camera = { ...cam, ms: 0 };
  else if (k.camera) cam = k.camera;
  if (k.copy.dateline !== undefined) date = k.copy.dateline;
  k.dateline = date;
}
const k5a = KEYFRAMES.find((k) => k.id === 'K5a');
const k5 = KEYFRAMES.find((k) => k.id === 'K5');
k5a.camera = k5.camera;
k5a.dateline = k5.dateline;

export const SEQUENCE = order; // K0 … K27, in order (no K5a)
export const byId = new Map(KEYFRAMES.map((k) => [k.id, k]));

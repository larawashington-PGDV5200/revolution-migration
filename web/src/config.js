// Map bounds, palette, line weights, and story/methodology copy.

export const BOUNDS = [-90.5, 32.3, -67.5, 45.6];
export const VIEW = { minZoom: 3, maxZoom: 10 };
export const FIT_PAD = 24;
export const LIMIT = [-97.5, 24.5, -66.6, 48.2];
export const LIMIT_SLACK = 16;
export const ZOOM_OUT = 0.4;

export const BORDER_YEAR = 1840;

export const PAPER = '#f4efe4';
export const LINE_HEX = '#9a431e';
export const ACTIVE_HEX = '#5e220c';

export const LINE = {
  alpha: 64,
  bend: 0.2,
  samples: 16,
  fade: 250,
};

export const TIERS = {
  base: { width: 0.75 },
  county: { width: 1.5, keyline: 1 },
  active: { width: 2.5, keyline: 1.5 },
};
export const KEYLINE = [252, 249, 242, 235];

export const COLORS = {
  land: [236, 228, 212, 255],
  state: [150, 136, 118, 220],
  line: [154, 67, 30],
  active: [94, 34, 12, 255],
  end: [52, 36, 26],
  ads: [38, 104, 128],
  selected: [94, 34, 12, 255],
};

export const END_RADIUS = { min: 1.5, per: 1.3 };
export const LAST = { min: 1.5, per: 1.0, fill: 30, line: 150, width: 0.6 };
export const AD_RADIUS = { per: 1.1, min: 1.5 };

export const KIND_LABELS = {
  born: 'born',
  enlisted: 'lived here when he enlisted',
  removed_to: 'moved to',
  now_resides: 'lived here when he applied',
  residence: 'last known residence',
};

export const CLAIMS = {
  S: 'Survivor’s pension, allowed (S)',
  R: 'Pension claim rejected (R)',
  W: 'Widow’s pension (W)',
  BLWT: 'Bounty-land warrant (BLWT)',
};

export const VIEWER = { zoom: 2.5, maxUpscale: 1.5 };
export const AD_IMAGE = { card: 800, viewer: 1600 };

export const FOCUS = { maxZoom: 8, pad: 48, county: 0.3 };
export const COUNTY_LINES = { minZoom: 5.5, color: [150, 136, 118, 110], width: 0.5 };
export const AD_NEAR_MILES = 100;

const ext = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

export const METHOD = [
  ['Pension files', `Data come from {files} National Archives Revolutionary War pension and bounty-land files ({claimFiles} claim files: survivor S, widow W, rejected R, and bounty-land BLWT), mostly filed between 1818 and the 1850s, accessed via ${ext('https://huggingface.co/RevolutionCrossroads', 'Revolution Crossroads')} (${ext('https://huggingface.co/datasets/RevolutionCrossroads/nara_revolutionary_war_pension_files', 'pension files dataset')}). They represent veterans and widows who applied, not the whole Revolutionary population.`],
  ['Journeys', '{journeys} veterans with two or more county-level stops ({stops} stops across {journeyCounties} counties). Places are extracted from declaration text using rule-based matching against historical county boundaries and pre-1850 US post offices. Because declarations vary in phrasing, OCR quality, and period spelling, some stops are missed or misassigned. Each stop is drawn at its county centre (town names appear on the veteran’s card), state-only mentions are omitted, and consecutive stops in the same county are merged. Stops follow the sequence told in the declaration; {datedRemovals} moves carry a stated year.'],
  ['Last known residence', '{resVeterans} veterans across {resCounties} counties, using each veteran’s latest dated declaration or pension transfer (or, where that names only a state, his last county-level move in that state). {resOne} of these veterans name only one county and therefore have no journey line. {resStateOnly} veterans placed only to a state, and {resWidows} widow residences (out of {totalWidowFiles} widow claim files), are not mapped here.'],
  ['State-level comparison', 'Comparing all claim files with both an origin and a final state ({cmpAllInter} interstate moves across {cmpAllFiles} files, alongside {cmpDeclInter} multi-stop declaration chains including state-only stops) against the first-to-last state of our mapped county-level journeys ({cmpMapInter} interstate moves across {journeys} journeys) measures what omitting state-only records leaves out. Mapped journeys retain {cmpPctAll}% of all interstate movers and {cmpPctDecl}% of multi-stop declaration chains, yet preserve {cmpOverlapPct}% of the overall state-to-state flow distribution ({cmpDeclOverlapPct}% across declaration chains; Pearson r = {cmpPearsonR}) and {cmpTop10Match} of the top 10 corridors. Omitting state-only stops lowers headcount rather than skewing the main migration routes; the largest gap is Massachusetts to Maine ({cmpMaMeAllPct}% vs. {cmpMaMeMapPct}%), because Maine belonged to Massachusetts until 1820, so file-level records count Maine residents who served under Massachusetts as interstate movers whereas declarations place both stops in Maine (r = {cmpPearsonRNoMe} excluding that corridor).{stateCompareTable}'],
  ['Land for sale', `{countyAds} newspaper land-sale ads across {adCounties} counties, 1770–1810, from the Library of Congress ${ext('https://www.loc.gov/collections/chronicling-america/', 'Chronicling America')} collection via ${ext('https://huggingface.co/RevolutionCrossroads', 'Revolution Crossroads')} (${ext('https://huggingface.co/datasets/RevolutionCrossroads/loc_chronicling_america_1770-1810', 'newspaper dataset')}; first printing of each ad; {stateOnlyAds} state-only ads are omitted). Ads for historical counties with no veteran stop (such as Bute or Tryon, NC) appear under the nearest mapped county in the county panel. Surviving newspapers skew toward Virginia, Pennsylvania, and Washington, DC, so circle sizes reflect paper survival as much as land sales. Most ads predate the undated moves and are shown alongside them for context, not as a direct cause.`],
  ['Settlement', '1840 US Census people per square mile across {settledCounties} matched historical counties ({unmatchedCounties} without a census match are unshaded). Classes are log-spaced (1, 3, 10, 30, 100) to show density ranging from under 1 to {maxDensity} people per square mile (New York County).'],
  ['Native land', '{cessions} treaty cessions to the United States, 1784–1840 (Royce areas), shaded darkest for the earliest cessions, alongside {reserves} mapped reserves with dates from treaty texts. Light grey marks land taken before 1784 under colonial treaty lines (1763–1777, traced from treaty texts; hover for line uncertainty) as well as parts of New York, Maine, and Vermont not covered by Royce. Unshaded areas were unceded by 1840 or lay outside the United States; four areas whose dates may reflect assignments rather than cessions are excluded.'],
];

export const SOURCES = [
  `Blevins, Cameron, and Richard W. Helbock. 2021. <em>US Post Offices</em>. Harvard Dataverse. ${ext('https://doi.org/10.7910/DVN/NUKCNA', 'https://doi.org/10.7910/DVN/NUKCNA')}.`,
  `Forstall, Richard L., comp. 1996. <em>Population of States and Counties of the United States: 1790 to 1990</em>. Washington, DC: US Bureau of the Census. Part III county table (archived): ${ext('https://web.archive.org/web/2013/http://www.census.gov/population/www/censusdata/Population_PartIII.txt', 'https://web.archive.org/web/2013/http://www.census.gov/population/www/censusdata/Population_PartIII.txt')}.`,
  `Kappler, Charles J., comp. 1904. <em>Indian Affairs: Laws and Treaties</em>. Vol. 2, <em>Treaties</em>. Washington, DC: Government Printing Office. Oklahoma State University Library digital edition. ${ext('https://treaties.okstate.edu/', 'https://treaties.okstate.edu/')}.`,
  `Library of Congress. n.d. <em>Chronicling America: Historic American Newspapers</em>, 1770–1810. ${ext('https://www.loc.gov/collections/chronicling-america/', 'https://www.loc.gov/collections/chronicling-america/')}. Digitized corpus and OCR via Revolution Crossroads (CC0): ${ext('https://huggingface.co/datasets/RevolutionCrossroads/loc_chronicling_america_1770-1810', 'https://huggingface.co/datasets/RevolutionCrossroads/loc_chronicling_america_1770-1810')} and ${ext('https://huggingface.co/datasets/RevolutionCrossroads/RevX_OCR_results', 'https://huggingface.co/datasets/RevolutionCrossroads/RevX_OCR_results')}.`,
  `National Archives and Records Administration (NARA). n.d. <em>Revolutionary War Pension and Bounty-Land Warrant Application Files</em> (M804). National Archives Catalog. ${ext('https://catalog.archives.gov/', 'https://catalog.archives.gov/')}. Transcriptions and scans via Revolution Crossroads (CC0): ${ext('https://huggingface.co/datasets/RevolutionCrossroads/nara_revolutionary_war_pension_files', 'https://huggingface.co/datasets/RevolutionCrossroads/nara_revolutionary_war_pension_files')}.`,
  `Newberry Library. 2010. <em>Atlas of Historical County Boundaries</em>. Chicago: Dr. William M. Scholl Center for American History and Culture. ${ext('https://digital.newberry.org/ahcb/downloads/united_states.html', 'https://digital.newberry.org/ahcb/downloads/united_states.html')}.`,
  `Revolution Crossroads. n.d. <em>Revolutionary War Datasets</em>. Hugging Face. ${ext('https://huggingface.co/RevolutionCrossroads', 'https://huggingface.co/RevolutionCrossroads')}.`,
  `Royce, Charles C., comp. 1899. <em>Indian Land Cessions in the United States</em>. Eighteenth Annual Report of the Bureau of American Ethnology, pt. 2. Washington, DC: Government Printing Office. Digitized by USDA Forest Service, <em>Tribal Lands Ceded to the United States</em> (CC BY 4.0): ${ext('https://catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer', 'https://catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer')}.`,
];

export const STATE_NAMES = {
  AL: 'Alabama', AR: 'Arkansas', CT: 'Connecticut', DC: 'District of Columbia', DE: 'Delaware', FL: 'Florida',
  GA: 'Georgia', IA: 'Iowa', IL: 'Illinois', IN: 'Indiana', KY: 'Kentucky', LA: 'Louisiana', MA: 'Massachusetts',
  MD: 'Maryland', ME: 'Maine', MI: 'Michigan', MO: 'Missouri', MS: 'Mississippi', NC: 'North Carolina',
  NH: 'New Hampshire', NJ: 'New Jersey', NY: 'New York', OH: 'Ohio', PA: 'Pennsylvania', RI: 'Rhode Island',
  SC: 'South Carolina', TN: 'Tennessee', TX: 'Texas', VA: 'Virginia', VT: 'Vermont', WI: 'Wisconsin',
};

export const CESSION = {
  years: [1784, 1840],
  ramp: ['#efe6ec', '#d6bccf', '#b58cac', '#8a5e84', '#5a3352'],
  alpha: 150,
  edge: [252, 249, 242, 140],
  ticks: [1784, 1800, 1820, 1840],
};
export const RESERVE = { fill: [58, 31, 54], radius: 3.5 };
export const PRE1784 = { fill: [198, 190, 176, 255] };

export const COUNTY_POP = {
  breaks: [1, 3, 10, 30, 100],
  ramp: ['#f3e4c6', '#e3c895', '#d0a865', '#b8863d', '#966424', '#6b4414'],
  none: [228, 221, 208, 255],
  edge: [252, 249, 242, 150],
};

// Story mode timing and camera configuration (ms). Keep text.in / text.out in sync with .s-fade in style.css.
export const STORY = {
  step: { lock: 700, tail: 250, minDelta: 4, swipe: 40 },
  fly: { push: 1800, nudge: 650, hop: 750, pull: 800, pan: 1400, lead: 350 },
  hold: { grey: 100 },
  stagger: 280,
  text: { in: 650, out: 400, label: 550 },
  jump: 600,
  zoom: { home: 7.2, lexington: 6.7, hop: 6, settle: 7 },
  lexington: [-71.23, 42.45],
  line: { width: 1.75, point: 2.5 },
  fade: { settlement: 0 },
  ad: { radius: 13 },
  anim: {
    fadeLines: { ease: 'inOut' },
    pulse: { ms: 1100, ease: 'out', grow: 16 },
    plain: { ease: 'inOut' },
    draw: { span: 6500, move: 900, lead: 12, seed: 1775 },
    fadeTo: { ease: 'inOut' },
    reveal: { ms: 2000, paper: 0.15, each: 0.3 },
    grey: { ms: 300, ease: 'inOut' },
    cede: { ms: 3000, ease: 'inOut', fadeIn: 1.5 },
    retire: { ms: 1200, ease: 'inOut' },
    redraw: { shrink: 1000, draw: 3600, ease: 'inOut' },
    handoff: { camera: 900, out: 900 },
  },
};

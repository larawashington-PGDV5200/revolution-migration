// T-024 / T-038 / T-041: the left panel's legend box. Two parts:
// - the map itself: Journeys, Last known residence (T-047) and Land for sale, each entry toggling its layer, with its key
//   beneath; Journeys and Last known residence take turns (one on = the other off), the land ads go over either;
// - "Explore the wider historical context": Native land and Settlement, each its own view (state.view) shown instead of
//   the journeys and ads; a second click, or a click on Journeys or Land for sale, returns to the journeys.
// Then Methodology and Sources: an open one fills the box (T-041). The county list (county.js) and the cards
// (drawer.js) are on the right (T-039).
import {
  METHOD, SOURCES, COLORS, CESSION, RESERVE, PRE1784, COUNTY_POP, LINE_HEX,
} from './config.js';
import { stateOf } from './data.js';
import { cessionColor } from './layers/native.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n = (x) => x.toLocaleString();
const css = (rgb, a = 1) => `rgba(${rgb.join(',')},${a})`;

// "NY → OH → IN → NY": the states in the order told, repeats in a row merged.
export const route = (data, j) =>
  j.stops.map((s) => stateOf(data.counties[s.county])).filter((s, i, a) => i === 0 || s !== a[i - 1]).join(' → ');

// Cession ramp as a CSS gradient, with year ticks (left = 1784, darkest).
const [Y0, Y1] = CESSION.years;
const cessionGradient = CESSION.ramp.map((_, i) => {
  const y = Y0 + ((Y1 - Y0) * i) / (CESSION.ramp.length - 1);
  return `${css(cessionColor(y), CESSION.alpha / 255)} ${(100 * i) / (CESSION.ramp.length - 1)}%`;
}).join(', ');
const cessionTicks = CESSION.ticks.map((y) => `<span style="left:${(100 * (y - Y0)) / (Y1 - Y0)}%">${y}</span>`).join('');

// One legend entry: a toggle (box + name), an optional one-line description, and its key. swatch = the box fill when the
// entry is on. T-042: a context entry (view) shows its key only while its view is on.
const entry = (id, name, swatch, key, desc = '') => `<div class="entry${desc ? ' view' : ''}" data-layer="${id}">
  <button type="button" class="toggle" data-v="${id}" aria-pressed="false"><span class="box" style="--fill:${swatch}"></span>${name}</button>
  ${desc ? `<p class="desc note">${desc}</p>` : ''}<div class="key">${key}</div></div>`;
const swatches = (items) => `<span class="swatches">${items.map(([fill, label, cls = '']) =>
  `<span class="sw ${cls}"><i style="background:${fill}"></i>${label}</span>`).join('')}</span>`;

const VIEWS = { native: 'native', settlement: 'settlement' };
// Is this legend entry on?
const isOn = (state, id) => (id in VIEWS ? state.view === id : state.view === 'journeys' && Boolean(state[id]));

// T-047: turn a map layer on or off. Last known residence on hides the journeys (and closes their county and card); off
// brings them back. Journeys on turns the residence layer off (and closes its list, and a one-place card).
function setLayer(state, data, id, on) {
  state[id] = on;
  if (id === 'residence') {
    state.journeys = !on;
    state.county = null;
    state.home = null;
    state.locked = null;
    state.hover = null;
  } else if (id === 'journeys' && on && state.residence) {
    state.residence = false;
    state.home = null;
    if (state.locked && !data.byId.has(state.locked)) state.locked = null;
  }
}

export function initPanel(state, data, { render, toView }) {
  const legend = document.getElementById('legend');
  const body = document.getElementById('panel-body');

  const b = COUNTY_POP.breaks;
  const popLabels = [`under ${b[0]}`, ...b.slice(1).map((v, i) => `${b[i]}–${v}`), `${b.at(-1)}+`];
  const residents = data.last.reduce((k, d) => k + d.n_veterans, 0);
  legend.innerHTML = `
    <div class="group">
      ${entry('journeys', 'Journeys', LINE_HEX, `${swatches([[LINE_HEX, `one line per veteran journey (total: ${n(data.journeys.length)})`, 'line']])}
        <p class="note">Circles: where journeys end, sized by number of veterans per county.</p>`)}
      ${entry('residence', 'Last known residence', css(COLORS.end, 0.5),
        `<p class="note">Circles: last known residence of ${n(residents)} veterans, sized by number of veterans per county.</p>`)}
      ${entry('ads', 'Land for sale', css(COLORS.ads, 0.6), '<p class="note">Circles: counties named in newspaper land ads, 1770–1810, sized by number of ads.</p>')}
    </div>
    <div class="group context">
      <p class="lead">Explore the wider historical context</p>
      ${entry('settlement', 'Settlement', COUNTY_POP.ramp[3], swatches([
        ...COUNTY_POP.ramp.map((hex, i) => [hex, popLabels[i], 'block']),
        [css(COUNTY_POP.none), 'no data', 'block none'],
      ]), 'County populations by 1840, showing people per square mile.')}
      ${entry('native', 'Native land', css(cessionColor(1800), 0.8), `<i class="bar" style="background:linear-gradient(to right, ${cessionGradient})"></i>
        <span class="ticks">${cessionTicks}</span>
        ${swatches([
          [css(RESERVE.fill), 'reserves', 'dot'],
          [css(PRE1784.fill.slice(0, 3), PRE1784.fill[3] / 255), 'taken before 1784, or not mapped', 'block'],
        ])}
        <p class="note">Unshaded: not yet ceded by 1840, or outside the United States.</p>`,
      'Land ceded by Native nations to the United States, 1784–1840, showing the year of each treaty.')}
    </div>`;

  legend.addEventListener('click', (e) => {
    const t = e.target.closest('button.toggle');
    if (!t) return;
    const id = t.dataset.v;
    if (id in VIEWS) toView(state.view === id ? 'journeys' : id);
    else if (state.view !== 'journeys') {
      setLayer(state, data, id, true); // back from a context view: that layer on
      toView('journeys');
    } else {
      setLayer(state, data, id, !state[id]);
      update();
      render();
    }
  });

  // Methodology and Sources. T-041: opening one fills the box (the legend steps aside) instead of opening below the
  // fold; its heading closes it again.
  const L = data.lastStats;
  const counts = {
    n: data.journeys.length,
    resVeterans: residents, resOne: L.veterans_single_place, resWidows: L.widow_files, resStateOnly: L.not_placed_state_only.veteran,
  };
  document.querySelector('#method dl').innerHTML = METHOD
    .map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d.replace(/\{(\w+)\}/g, (m, k) => (k in counts ? n(counts[k]) : m)))}</dd>`).join('');
  document.querySelector('#sources ul').innerHTML = SOURCES.map((t) => `<li>${esc(t)}</li>`).join('');
  const abouts = [...body.querySelectorAll('details.about')];
  for (const d of abouts) {
    d.addEventListener('toggle', () => {
      if (d.open) abouts.filter((o) => o !== d).forEach((o) => { o.open = false; });
      body.classList.toggle('reading', abouts.some((o) => o.open));
      body.scrollTop = 0;
    });
  }

  function update() {
    for (const t of legend.querySelectorAll('button.toggle')) {
      const on = isOn(state, t.dataset.v);
      t.setAttribute('aria-pressed', String(on));
      t.closest('.entry').classList.toggle('off', !on);
    }
  }

  update();
  return { update };
}

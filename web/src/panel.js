import {
  METHOD, SOURCES, COLORS, CESSION, RESERVE, PRE1784, COUNTY_POP, LINE_HEX,
} from './config.js';
import { formatTemplate, stateOf } from './data.js';
import { cessionColor } from './layers/native.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n = (x) => x.toLocaleString();
const css = (rgb, a = rgb.length > 3 ? rgb[3] / 255 : 1) => `rgba(${rgb.slice(0, 3).join(',')},${a})`;

// "NY → OH → IN → NY": the states in the order told, repeats in a row merged.
export const route = (data, j) =>
  j.stops.map((s) => stateOf(data.counties[s.county])).filter((s, i, a) => i === 0 || s !== a[i - 1]).join(' → ');

// Cession ramp as a CSS gradient, with year ticks (left = 1784, darkest).
const [Y0, Y1] = CESSION.years;
const cessionGradient = CESSION.ramp.map((_, i) => {
  const y = Y0 + ((Y1 - Y0) * i) / (CESSION.ramp.length - 1);
  return `${css(cessionColor(y))} ${(100 * i) / (CESSION.ramp.length - 1)}%`;
}).join(', ');
const cessionTicks = CESSION.ticks.map((y) => `<span style="left:${(100 * (y - Y0)) / (Y1 - Y0)}%">${y}</span>`).join('');

// One legend entry: toggle button, optional one-line description, and key (hidden for inactive context views).
const entry = (id, name, swatch, key, desc = '') => `<div class="entry${desc ? ' view' : ''}" data-layer="${id}">
  <button type="button" class="toggle" data-v="${id}" aria-pressed="false"><span class="box" style="--fill:${swatch}"></span>${name}</button>
  ${desc ? `<p class="desc note">${desc}</p>` : ''}<div class="key">${key}</div></div>`;
const swatches = (items) => `<span class="swatches">${items.map(([fill, label, cls = '']) =>
  `<span class="sw ${cls}"><i style="background:${fill}"></i>${label}</span>`).join('')}</span>`;

const b = COUNTY_POP.breaks;
const popLabels = [`under ${b[0]}`, ...b.slice(1).map((v, i) => `${b[i]}–${v}`), `${b.at(-1)}+`];

export function settlementKeyHtml() {
  return swatches([
    ...COUNTY_POP.ramp.map((hex, i) => [hex, popLabels[i], 'block']),
    [css(COUNTY_POP.none), 'no data', 'block'],
  ]);
}

export function nativeKeyHtml({ showReserves = true } = {}) {
  const items = [
    ...(showReserves ? [[css(RESERVE.fill), 'reserves', 'dot']] : []),
    [css(PRE1784.fill), 'taken before 1784, or not mapped', 'block'],
  ];
  return `<i class="bar" style="background:linear-gradient(to right, ${cessionGradient})"></i>
    <span class="ticks">${cessionTicks}</span>
    ${swatches(items)}
    <p class="note">Unshaded: not yet ceded by 1840, or outside the United States.</p>`;
}

const VIEWS = { native: 'native', settlement: 'settlement' };
// Is this legend entry on?
const isOn = (state, id) => (id in VIEWS ? state.view === id : state.view === 'journeys' && Boolean(state[id]));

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

function stateCompareHtml(sc) {
  const stateKeys = new Set(sc.top10_state.map(([a, b]) => `${a}-${b}`));
  const mapKeys = new Set(sc.top10_mapped.map(([a, b]) => `${a}-${b}`));
  const cell = (row, otherKeys, cls = '') => {
    const [a, b, cnt, pct] = row;
    const diff = !otherKeys.has(`${a}-${b}`) ? ' diff' : '';
    return `<td class="${cls}${diff}">${esc(a)}→${esc(b)} <span class="cnt">${n(cnt)}</span></td><td class="num${diff}">${pct.toFixed(1)}%</td>`;
  };
  const rows = sc.top10_state.map((r, i) =>
    `<tr><td class="rk">${i + 1}</td>${cell(r, mapKeys)}${cell(sc.top10_mapped[i], stateKeys, 'split')}</tr>`).join('');
  return `<details class="compare">
    <summary>Compare top 10 state-to-state moves</summary>
    <table class="compare-tbl">
      <thead><tr><th>#</th><th colspan="2">All state-level</th><th colspan="2" class="split">Mapped county</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="note">${sc.top10_match} of 10 corridors match (${sc.top10_same_rank} in the exact same rank). Counts show individual interstate moves (${n(sc.all_moves)} state-level vs. ${n(sc.mapped_moves)} mapped).</p>
  </details>`;
}

export function initPanel(state, data, { render, toView }) {
  const legend = document.getElementById('legend');
  const body = document.getElementById('panel-body');

  legend.innerHTML = `
    <div class="group">
      ${entry('journeys', 'Journeys', LINE_HEX, `${swatches([[LINE_HEX, `one line per veteran journey (total: ${n(data.stats.journeys)})`, 'line']])}
        <p class="note">Circles: where journeys end, sized by number of veterans per county.</p>`)}
      ${entry('residence', 'Last known residence', css(COLORS.end, 0.5),
        `<p class="note">Circles: last known residence of ${n(data.stats.resVeterans)} veterans, sized by number of veterans per county.</p>`)}
      ${entry('ads', 'Land for sale', css(COLORS.ads, 0.6), '<p class="note">Circles: counties named in newspaper land ads, 1770–1810, sized by number of ads.</p>')}
    </div>
    <div class="group context">
      <p class="lead">Explore the wider historical context</p>
      ${entry('settlement', 'Settlement', COUNTY_POP.ramp[3], settlementKeyHtml(),
        'County populations by 1840, showing people per square mile.')}
      ${entry('native', 'Native land', css(cessionColor(1800)), nativeKeyHtml(),
        'Land ceded by Native nations to the United States, 1784–1840, showing the year of each treaty.')}
    </div>`;

  legend.addEventListener('click', (e) => {
    const t = e.target.closest('button.toggle');
    if (!t) return;
    const id = t.dataset.v;
    if (id in VIEWS) toView(state.view === id ? 'journeys' : id);
    else if (state.view !== 'journeys') {
      setLayer(state, data, id, true);
      toView('journeys');
    } else {
      setLayer(state, data, id, !state[id]);
      update();
      render();
    }
  });

  const methodStats = { ...data.stats, stateCompareTable: stateCompareHtml(data.stats.stateComparison) };
  document.querySelector('#method dl').innerHTML = METHOD
    .map(([t, d]) => `<dt>${esc(t)}</dt><dd>${formatTemplate(d, methodStats)}</dd>`).join('');
  document.querySelector('#sources ul').innerHTML = SOURCES.map((t) => `<li>${t}</li>`).join('');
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

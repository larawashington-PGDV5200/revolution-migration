// T-024 / T-038: the left sidebar. The legend is the layer switch, in four sections (veterans, land ads, Native land,
// settlement): each entry toggles its layer (click again to turn it off) and carries its own key, dimmed while off.
// Then Methodology and Sources. The county list (county.js) and the cards (drawer.js) are on the right (T-039).
import {
  STOP_CLASSES, INTRO, METHOD, SOURCES, COLORS, CESSION, RESERVE, URBAN, COUNTY_POP,
} from './config.js';
import { loadCountyPop, stateOf } from './data.js';
import { cessionColor } from './layers/native.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n = (x) => x.toLocaleString();
const css = (rgb, a = 1) => `rgba(${rgb.join(',')},${a})`;

// "NY → OH → IN → NY": the states in the order told, repeats in a row merged.
export const route = (data, j) =>
  j.stops.map((s) => stateOf(data.counties[s.county])).filter((s, i, a) => i === 0 || s !== a[i - 1]).join(' → ');

// Cession ramp as a CSS gradient, with year ticks.
const [Y0, Y1] = CESSION.years;
const cessionGradient = CESSION.ramp.map((_, i) => {
  const y = Y0 + ((Y1 - Y0) * i) / (CESSION.ramp.length - 1);
  return `${css(cessionColor(y), CESSION.alpha / 255)} ${(100 * i) / (CESSION.ramp.length - 1)}%`;
}).join(', ');
const cessionTicks = CESSION.ticks.map((y) => `<span style="left:${(100 * (y - Y0)) / (Y1 - Y0)}%">${y}</span>`).join('');

// One legend entry: a toggle (box + name) and its key. swatch = the box fill when the layer is on.
const entry = (id, name, swatch, key) => `<div class="entry" data-layer="${id}">
  <button type="button" class="toggle" data-v="${id}" aria-pressed="false"><span class="box" style="--fill:${swatch}"></span>${name}</button>
  <div class="key">${key}</div></div>`;
const swatches = (items) => `<span class="swatches">${items.map(([fill, label, cls = '']) =>
  `<span class="sw ${cls}"><i style="background:${fill}"></i>${label}</span>`).join('')}</span>`;

export function initPanel(state, data, render) {
  const legend = document.getElementById('legend');

  document.querySelector('#panel .intro').textContent = INTRO;

  const ramp = `linear-gradient(to right, ${STOP_CLASSES.map((c) => c.hex).join(', ')})`;
  const popKey = (breaks) => {
    if (!breaks) return '<p class="note">Loading…</p>';
    const labels = [`under ${breaks[0]}`, ...breaks.slice(1).map((v, i) => `${breaks[i]}–${v}`), `${breaks.at(-1)}+`];
    return `${swatches(COUNTY_POP.ramp.map((hex, i) => [hex, labels[i], 'block']))}
      <p class="note">People per square mile. Blank: no census match.</p>`;
  };
  legend.innerHTML = `
    <div class="group"><h2 class="label">Veterans</h2>
      ${entry('journeys', 'Journeys', ramp, `${swatches(STOP_CLASSES.map((c) => [c.hex, c.label, 'line']))}
        <p class="note">Line colour: number of places named. Circles: where journeys end, sized by veterans.</p>`)}
    </div>
    <div class="group"><h2 class="label">Land ads</h2>
      ${entry('ads', 'Land for sale', css(COLORS.ads, 0.6), '<p class="note">Circles: counties named in newspaper land ads, 1770–1810, sized by number of ads.</p>')}
    </div>
    <div class="group"><h2 class="label">Native land</h2>
      ${entry('cessions', 'Land ceded to the United States', css(cessionColor(1812), 0.8), `<i class="bar" style="background:linear-gradient(to right, ${cessionGradient})"></i>
        <span class="ticks">${cessionTicks}</span><p class="note">Shade: year of the treaty cession.</p>`)}
      ${entry('reserves', 'Reserves', css(RESERVE.fill), '<p class="note">Points; dates on hover.</p>')}
    </div>
    <div class="group"><h2 class="label">Settlement</h2>
      ${entry('urban', 'Largest towns', css(URBAN.ink), '<p class="note">Sized by population at the last census listed.</p>')}
      ${entry('countyPop', 'County population, 1840', COUNTY_POP.ramp[3], `<div class="pop-key">${popKey(null)}</div>`)}
    </div>`;

  // County population breaks come with its data file: fill the key once loaded (first toggle).
  let popBreaks = null;
  const fillPopKey = () => {
    if (popBreaks || !state.countyPop) return;
    loadCountyPop().then((c) => {
      popBreaks = c.breaks;
      legend.querySelector('.pop-key').innerHTML = popKey(popBreaks);
    }).catch(() => {});
  };

  legend.addEventListener('click', (e) => {
    const b = e.target.closest('button.toggle');
    if (!b) return;
    state[b.dataset.v] = !state[b.dataset.v];
    update();
    render();
  });

  // Methodology (what goes on the map and why) and Sources.
  document.querySelector('#method dl').innerHTML = METHOD
    .map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d.replace('{n}', n(data.journeys.length)))}</dd>`).join('');
  document.querySelector('#sources ul').innerHTML = SOURCES.map((t) => `<li>${esc(t)}</li>`).join('');

  function update() {
    for (const b of legend.querySelectorAll('button.toggle')) {
      const on = Boolean(state[b.dataset.v]);
      b.setAttribute('aria-pressed', String(on));
      b.closest('.entry').classList.toggle('off', !on);
    }
    fillPopKey();
  }

  update();
  return { update };
}

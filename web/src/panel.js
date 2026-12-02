// T-024: the side panel. Filters and key on top; below, one of three views:
// empty (intro + featured veterans) → county list (who stopped there) → veteran card.
import { STOP_CLASSES, FEATURED, INTRO, CAVEATS, KIND_LABELS, CLAIMS, COLORS, STATE_NAMES } from './config.js';
import { loadVeteran, placeLabel, stateOf } from './data.js';
import { shownJourneys } from './layers/journeys.js';

const THEME_LABELS = { family: 'family', age_health: 'age and health', poverty: 'poverty', land_work: 'land and work' };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n = (x) => x.toLocaleString();
const css = (rgb, a = 1) => `rgba(${rgb.join(',')},${a})`;
const classHex = (cls) => STOP_CLASSES.find((c) => c.id === cls).hex;
const plural = (k, one, many = `${one}s`) => `${n(k)} ${k === 1 ? one : many}`;

// "NY → OH → IN → NY": the states in the order told, repeats in a row merged.
export const route = (data, j) =>
  j.stops.map((s) => stateOf(data.counties[s.county])).filter((s, i, a) => i === 0 || s !== a[i - 1]).join(' → ');

export function initPanel(state, data, render) {
  const content = document.getElementById('content');
  const hoverName = (id) => {
    if (state.hover === id) return;
    state.hover = id;
    render();
  };

  // Stops chips: All · 2 · 3 · 4 · 5+ (the chips are also the colour key).
  const stopChips = document.getElementById('stop-chips');
  const chip = (value, label, swatch) =>
    `<button type="button" data-v="${value}" aria-pressed="false">${swatch ? `<i style="background:${swatch}"></i>` : ''}${label}</button>`;
  stopChips.innerHTML = chip('', 'All') + STOP_CLASSES.map((c) => chip(c.id, c.label, c.hex)).join('');
  stopChips.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.stops = b.dataset.v === '' ? null : Number(b.dataset.v);
    update();
    render();
  });

  const adChips = document.getElementById('ad-chips');
  adChips.innerHTML = [['both', 'Both'], ['in', 'In-state'], ['out', 'Out-of-state'], ['off', 'Off']]
    .map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="false">${l}</button>`).join('');
  adChips.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.ads = b.dataset.v;
    update();
    render();
  });

  document.getElementById('key').innerHTML = `
    <span class="k"><i class="ring end" style="border-color:${css(COLORS.end, 0.75)};background:${css(COLORS.end, 0.18)}"></i>journeys end here (size = veterans)</span>
    <span class="k"><i class="ring" style="background:${css(COLORS.ads, 0.47)};border-color:transparent"></i>land ads, paper in the same state</span>
    <span class="k"><i class="ring" style="border-color:${css(COLORS.ads, 0.9)}"></i>land ads, paper in another state</span>`;

  document.querySelector('#about ul').innerHTML =
    CAVEATS.map((t) => `<li>${esc(t.replace('{n}', n(data.journeys.length)))}</li>`).join('');

  const press = (box, v) => {
    for (const b of box.children) b.setAttribute('aria-pressed', String(b.dataset.v === v));
  };

  // Hover a name = highlight; click = lock + card. Shared by the featured list and the county list.
  function wireNames(list) {
    list.addEventListener('mouseover', (e) => hoverName(e.target.closest('[data-id]')?.dataset.id ?? null));
    list.addEventListener('mouseleave', () => hoverName(null));
    list.addEventListener('focusin', (e) => hoverName(e.target.closest('[data-id]')?.dataset.id ?? null));
    list.addEventListener('click', (e) => {
      const li = e.target.closest('[data-id]');
      if (!li) return;
      state.locked = li.dataset.id;
      state.hover = null;
      update();
      render();
    });
  }

  function emptyView() {
    const items = FEATURED.map(({ id, note }) => {
      const j = data.byId.get(id);
      if (!j) return '';
      return `<li><button type="button" data-id="${id}"><span class="name">${esc(j.name)}</span>
        <span class="route"><i style="background:${classHex(j.cls)}"></i>${route(data, j)} · ${j.n} stops</span>
        <span class="note">${esc(note)}</span></button></li>`;
    }).join('');
    content.innerHTML = `<p class="intro">${esc(INTRO)}</p>
      <h2 class="small">Start with one of these</h2>
      <ul class="featured">${items}</ul>
      <p class="muted">Or click a circle on the map to see every veteran who stopped in that county. Hover a line to see whose it is.</p>`;
    wireNames(content.querySelector('.featured'));
  }

  function countyView() {
    const c = data.counties[state.county];
    const shown = new Set(shownJourneys(data, state).map((j) => j.id));
    const rows = [...(data.byCounty.get(state.county)?.values() ?? [])]
      .filter((r) => shown.has(r.journey.id))
      .sort((a, b) => b.journey.n - a.journey.n || a.journey.name.localeCompare(b.journey.name));
    const ended = rows.filter((r) => r.tags.has('ended')).length;
    const filterNote = state.stops == null ? '' : ` (journeys of ${STOP_CLASSES.find((s) => s.id === state.stops).label} stops only)`;
    const order = ['born', 'enlisted', 'moved', 'ended'];
    content.innerHTML = `<div class="bar"><span class="crumb">County</span><button type="button" class="close" aria-label="Close">×</button></div>
      <h2>${esc(c.label.replace(/ (\w\w)$/, ` ${STATE_NAMES[stateOf(c)] ?? stateOf(c)}`))}</h2>
      <p class="meta">${plural(rows.length, 'veteran')} stopped here · ${plural(ended, 'journey')} ended here${filterNote}</p>
      <ul class="vets">${rows.map(({ journey: j, tags }) => `<li><button type="button" data-id="${j.id}">
        <i style="background:${classHex(j.cls)}"></i><span class="name">${esc(j.name)}</span>
        <span class="n">${j.n}</span><span class="tags">${order.filter((t) => tags.has(t)).join(' · ')}</span></button></li>`).join('')}</ul>
      ${rows.length ? '' : '<p class="muted">No journey in this filter stops here.</p>'}`;
    content.querySelector('.close').addEventListener('click', () => {
      state.county = null;
      update();
      render();
    });
    wireNames(content.querySelector('.vets'));
  }

  let cardToken = 0;
  function cardView() {
    const j = data.byId.get(state.locked);
    const back = state.county != null ? `← ${esc(data.counties[state.county].label)}` : '← Featured';
    const token = (cardToken += 1);
    content.innerHTML = `<div class="bar"><button type="button" class="back">${back}</button>
        <button type="button" class="close" aria-label="Close">×</button></div>
      <h2>${esc(j.name)}</h2>
      <p class="meta" id="card-meta">${esc(CLAIMS[j.claim] ?? j.claim)} · ${j.n} stops · ${route(data, j)}</p>
      <ol class="stops">${j.stops.map((s, i) => `<li>
        <span class="num">${i + 1}</span>
        <div><strong>${esc(placeLabel(data, s))}</strong>
        <span class="kind">${KIND_LABELS[s.kind]}${s.year != null ? ` · ${s.year}` : ''}</span>
        <blockquote data-i="${i}" class="pending">…</blockquote></div></li>`).join('')}</ol>
      <div id="reasons"></div>
      <p class="muted">Quotes are the declaration text as transcribed or OCR'd, around the place found; years as stated there.
        <a href="https://catalog.archives.gov/id/${encodeURIComponent(j.id)}" target="_blank" rel="noopener">Pension file ${esc(j.id)} at the National Archives</a></p>`;
    content.querySelector('.back').addEventListener('click', () => {
      state.locked = null;
      update();
      render();
    });
    content.querySelector('.close').addEventListener('click', () => {
      state.locked = null;
      state.county = null;
      update();
      render();
    });
    content.scrollTop = 0;

    loadVeteran(j.id).then((v) => {
      if (token !== cardToken) return; // another card opened meanwhile
      if (!v) return;
      const service = v.service.filter((y) => y != null);
      const served = v.served && v.served !== 'Cont' ? `served ${STATE_NAMES[v.served] ?? v.served}` : v.served === 'Cont' ? 'served Continental line' : '';
      const years = service.length ? (service[0] === service[1] || service.length === 1 ? `${service[0]}` : `${service[0]}–${service[1]}`) : '';
      document.getElementById('card-meta').textContent =
        [CLAIMS[j.claim] ?? j.claim, [served, years].filter(Boolean).join(', '), `${j.n} stops`].filter(Boolean).join(' · ');
      content.querySelectorAll('blockquote[data-i]').forEach((q) => {
        const [page, snippet] = v.stops[Number(q.dataset.i)] ?? [];
        q.classList.remove('pending');
        q.innerHTML = snippet ? `“…${esc(snippet.trim())}…” <cite>p. ${page ?? '?'}</cite>` : '';
      });
      // One quote per statement; its themes (family, age and health, poverty, land and work) as a tag.
      const quotes = new Map();
      for (const r of v.reasons) {
        const key = `${r.page}|${r.quote}`;
        if (!quotes.has(key)) quotes.set(key, { ...r, themes: [] });
        quotes.get(key).themes.push(THEME_LABELS[r.theme] ?? r.theme);
      }
      if (quotes.size) {
        document.getElementById('reasons').innerHTML = `<h3>Reasons for moving, in his file</h3>${[...quotes.values()]
          .map((r) => `<blockquote>“${esc(r.quote.trim())}…” <cite>p. ${r.page} · ${r.themes.join(', ')}</cite></blockquote>`).join('')}`;
      }
    }).catch(() => {
      content.querySelectorAll('blockquote.pending').forEach((q) => { q.textContent = 'Could not load the declaration text.'; });
    });
  }

  function update() {
    press(stopChips, state.stops == null ? '' : String(state.stops));
    press(adChips, state.ads);
    if (state.locked) cardView();
    else if (state.county != null) countyView();
    else emptyView();
  }

  update();
  return { update };
}

// T-039: the county panel, on the right like the veteran and land-ad cards. Opened by a click on an end circle or a stop
// (state.county). When a veteran or a land-ad place opens on top (drawer.js), this panel stays underneath: its header
// stays readable above the card, the list below is covered, and a click on the header goes back to the list (closes the
// card). main.js calls sync() on every render.
// T-041: two tabs under the county name: Veterans (default; everyone who stopped there) and Land ads (the ad places listed
// under this county, data.adsByCounty; for a county no ad names, the nearest ad place, with its distance). A land-ad row
// opens the ad gallery card, so ads can be reached while the journeys cover their circles. Under a card, the header
// shrinks to the county name (counts and tabs hidden).
// T-048: residence mode (state.home, a Last known residence circle): the veterans who last lived there (residents.json),
// sorted as the journeys list, tagged "journey" when they have one. A journey row switches back to the journeys with his
// line open, this list under his card; a one-place row opens his card over this list. The circle's county may not be a journey county, so its name,
// position and land ads come from the place itself.
import { STATE_NAMES, AD_NEAR_MILES } from './config.js';
import { adCount, miles } from './data.js';
import { shownJourneys } from './layers/journeys.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n = (x) => x.toLocaleString();
const plural = (k, one, many = `${one}s`) => `${n(k)} ${k === 1 ? one : many}`;
const fullName = (label) => label.replace(/ (\w\w)$/, (m, st) => ` ${STATE_NAMES[st] ?? st}`);
const years = (a) => (a.first_year === a.last_year ? `${a.first_year}` : `${a.first_year}–${a.last_year}`);
const ORDER = ['born', 'enlisted', 'moved', 'ended'];
// T-042: a chevron on every row, so the list reads as things to open (same stroke as the panel's other icons).
const CHEV = '<svg class="chev" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

export function initCounty(state, data, { refresh, render }) {
  const homeOpen = () => state.home != null;
  const el = document.getElementById('county');
  const head = el.querySelector('.c-head');
  const body = el.querySelector('.c-body');
  const tabList = head.querySelector('.tabs');
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  let shownKey = null;
  let shownCounty = null;
  let opener = null;

  // Hover a name = highlight its journey. One render per frame at most, and none while the list is scrolling (rows sliding
  // under a still pointer would otherwise redraw the map on every row and make the scroll stutter).
  let scrolling = 0;
  let frame = 0;
  const hoverName = (id) => {
    if (scrolling || state.hover === id || state.locked || homeOpen()) return; // residence mode: no lines to highlight
    state.hover = id;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  };
  body.addEventListener('scroll', () => {
    clearTimeout(scrolling);
    scrolling = setTimeout(() => { scrolling = 0; }, 150);
  }, { passive: true });

  el.querySelector('.close').addEventListener('click', (e) => {
    e.stopPropagation();
    state.county = null;
    state.home = null;
    state.locked = null;
    state.place = null;
    refresh();
  });
  // Under a card: the header is the way back to the list (click, or Enter when focused).
  head.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && el.classList.contains('under') && e.target === head) {
      e.preventDefault();
      head.click();
    }
  });
  head.addEventListener('click', () => {
    if (!el.classList.contains('under')) return;
    state.locked = null;
    state.place = null;
    refresh();
  });

  tabList.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (!t || state.countyTab === t.dataset.tab) return;
    state.countyTab = t.dataset.tab;
    state.hover = null;
    refresh();
  });
  // Arrow keys move between the two tabs (ARIA tabs pattern).
  tabList.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = tabs.find((t) => t.dataset.tab !== state.countyTab);
    next.focus();
    next.click();
  });

  body.addEventListener('mouseover', (e) => hoverName(e.target.closest('[data-id]')?.dataset.id ?? null));
  body.addEventListener('mouseleave', () => hoverName(null));
  body.addEventListener('focusin', (e) => hoverName(e.target.closest('[data-id]')?.dataset.id ?? null));
  body.addEventListener('click', (e) => {
    const li = e.target.closest('[data-id], [data-place]');
    if (!li) return;
    li.focus(); // Safari doesn't focus a clicked button; the drawer returns focus here on close
    if (homeOpen() && li.dataset.journey) {
      // T-048: his journey: the journeys back on (residence off), his line open and flown to (drawer.js onJourney).
      // B-071a: this list stays under his card (state.home kept); its header brings the residence layer back (main.js settle).
      state.residence = false;
      state.journeys = true;
    }
    state.locked = li.dataset.id ?? null;
    state.place = li.dataset.place ?? null;
    state.hover = null;
    refresh();
  });

  const veteranRows = () => {
    const shown = new Set(shownJourneys(data, state).map((j) => j.id));
    return [...(data.byCounty.get(state.county)?.values() ?? [])]
      .filter((r) => shown.has(r.journey.id))
      .sort((a, b) => b.journey.n - a.journey.n || a.journey.name.localeCompare(b.journey.name));
  };

  // Land-ad rows: place, number of ads and years; a place listed here from an old county says so.
  const adRow = (a, note = '') => `<li><button type="button" data-place="${esc(a.place_id)}"><span class="row">
    <span class="name">${esc(fullName(a.label))}</span>
    <span class="tags">${plural(adCount(a), 'land ad')}, ${years(a)}${note}</span></span>${CHEV}</button></li>`;
  function adsList(position, here) {
    if (here.length) {
      return `<ul class="places">${here.map((a) => adRow(a, a.direct ? '' : '; an old county, listed under the nearest')).join('')}</ul>`;
    }
    const near = data.ads.reduce((best, a) => {
      const d = miles(position, [a.lon, a.lat]);
      return d < best.d ? { a, d } : best;
    }, { a: null, d: Infinity });
    if (!near.a || near.d > AD_NEAR_MILES) return `<p class="note empty">No land ads within ${AD_NEAR_MILES} miles of this county.</p>`;
    return `<p class="note empty">No land ads for this county. The nearest is ${n(Math.round(near.d))} miles away:</p>
      <ul class="places">${adRow(near.a)}</ul>`;
  }

  // T-048 residence mode: the veterans listed under the circle, most stops first (one-place veterans count 1), then by name.
  const residentRows = () => (data.residents?.byPlace.get(state.home) ?? [])
    .map((r) => {
      const j = r.j ? data.byId.get(r.id) : null;
      return { ...r, journey: Boolean(j), n: j?.n ?? 1 };
    })
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  // Its land ads: the journey county's tab when the place is one; else the ad place of the same id, if any.
  function homeAds(p) {
    const c = data.countyIdx.get(p.place_id);
    return c != null ? data.adsByCounty.get(c) ?? [] : data.ads.filter((a) => a.place_id === p.place_id);
  }
  const tabText = (vets, ads) => {
    tabs[0].textContent = `Veterans ${n(vets)}`;
    tabs[1].textContent = `Land ads ${n(ads)}`;
    for (const t of tabs) {
      const on = t.dataset.tab === state.countyTab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    }
    body.setAttribute('aria-labelledby', `tab-${state.countyTab}`);
  };

  function drawHome() {
    const p = data.lastById.get(state.home);
    const rows = residentRows();
    const ads = homeAds(p);
    head.querySelector('.crumb').textContent = p.place_id.includes('_') ? 'County' : 'State'; // vts: Vermont, no county named
    head.querySelector('h2').textContent = fullName(p.label);
    head.querySelector('.meta').textContent = `${plural(p.n_veterans, 'veteran')} last lived here.`;
    tabText(p.n_veterans, ads.reduce((k, a) => k + adCount(a), 0));
    if (state.countyTab === 'ads') body.innerHTML = adsList([p.lon, p.lat], ads);
    else if (!data.residents) body.innerHTML = '<p class="note empty">Loading the list…</p>';
    else {
      body.innerHTML = `<ul class="vets">${rows.map((r) => `<li><button type="button" data-id="${esc(r.id)}"${r.journey ? ' data-journey="1"' : ''}><span class="row">
      <span class="name">${esc(r.name)}</span>
      <span class="tags">${r.journey ? 'journey' : ''}</span></span>${CHEV}</button></li>`).join('')}</ul>`;
    }
    body.scrollTop = 0;
  }

  function draw() {
    if (homeOpen()) {
      drawHome();
      return;
    }
    const c = data.counties[state.county];
    const rows = veteranRows();
    head.querySelector('.crumb').textContent = 'County';
    const ended = rows.filter((r) => r.tags.has('ended')).length;
    const ads = (data.adsByCounty.get(state.county) ?? []).reduce((k, a) => k + adCount(a), 0);
    head.querySelector('h2').textContent = fullName(c.label);
    head.querySelector('.meta').textContent = `${plural(rows.length, 'veteran')} stopped here; ${plural(ended, 'journey')} ended here.`;
    tabText(rows.length, ads);
    body.innerHTML = state.countyTab === 'ads' ? adsList(c.position, data.adsByCounty.get(state.county) ?? [])
      : `<ul class="vets">${rows.map(({ journey: j, tags }) => `<li><button type="button" data-id="${j.id}"><span class="row">
      <span class="name">${esc(j.name)}</span>
      <span class="tags">${ORDER.filter((t) => tags.has(t)).join(', ')}</span></span>${CHEV}</button></li>`).join('')}</ul>`;
    body.scrollTop = 0;
  }

  function sync() {
    const open = state.county != null || homeOpen();
    const sel = homeOpen() ? `home:${state.home}` : state.county; // T-048: a residence circle, or a journey county
    if (open && sel !== shownCounty) state.countyTab = 'vets'; // a new county opens on its veterans
    shownCounty = open ? sel : null;
    const key = open
      ? [sel, state.countyTab, state.stops, state.outcome, state.hasBorn, state.theme, Boolean(data.residents)].join('|') : null;
    if (open && key !== shownKey) {
      if (shownKey == null) {
        const a = document.activeElement;
        opener = a && a !== document.body && !el.contains(a) ? a : null;
      }
      draw();
    }
    if (!open && shownKey != null && el.contains(document.activeElement)) {
      (opener?.isConnected ? opener : document.querySelector('#map canvas'))?.focus({ preventScroll: true });
    }
    shownKey = key;
    el.classList.toggle('open', open);
    // A card on top: the header shrinks to the county name; the list is covered and faded.
    const under = open && Boolean(state.locked || state.place);
    el.classList.toggle('under', under);
    body.inert = under;
    tabList.inert = under;
    if (under) {
      head.tabIndex = 0;
      head.setAttribute('role', 'button');
      head.setAttribute('aria-label', `${head.querySelector('h2').textContent}: back to the list`);
    } else {
      head.removeAttribute('tabindex');
      head.removeAttribute('role');
      head.removeAttribute('aria-label');
    }
    document.documentElement.style.setProperty('--county-head', `${open ? head.offsetHeight : 0}px`);
    for (const b of body.querySelectorAll('[data-id], [data-place]')) {
      if ((b.dataset.id ?? b.dataset.place) === (state.locked ?? state.place)) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    }
  }

  return { sync, isOpen: () => state.county != null || homeOpen(), element: el };
}

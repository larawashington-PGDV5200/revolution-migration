// T-039: the county panel, on the right like the veteran and land-ad cards. Opened by a click on an end circle or a stop
// (state.county). When a veteran or a land-ad place opens on top (drawer.js), this panel stays underneath: its header
// (county name and counts) stays readable above the card, the list below is covered, and a click on the header goes
// back to the list (closes the card). main.js calls sync() on every render.
import { STOP_CLASSES, STATE_NAMES } from './config.js';
import { stateOf } from './data.js';
import { shownJourneys } from './layers/journeys.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n = (x) => x.toLocaleString();
const plural = (k, one, many = `${one}s`) => `${n(k)} ${k === 1 ? one : many}`;
const classHex = (cls) => STOP_CLASSES.find((c) => c.id === cls).hex;
const ORDER = ['born', 'enlisted', 'moved', 'ended'];

export function initCounty(state, data, { refresh, render }) {
  const el = document.getElementById('county');
  const head = el.querySelector('.c-head');
  const body = el.querySelector('.c-body');
  let shownKey = null;
  let opener = null;

  // Hover a name = highlight its journey. One render per frame at most, and none while the list is scrolling (rows sliding
  // under a still pointer would otherwise redraw the map on every row and make the scroll stutter).
  let scrolling = 0;
  let frame = 0;
  const hoverName = (id) => {
    if (scrolling || state.hover === id || state.locked) return;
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

  body.addEventListener('mouseover', (e) => hoverName(e.target.closest('[data-id]')?.dataset.id ?? null));
  body.addEventListener('mouseleave', () => hoverName(null));
  body.addEventListener('focusin', (e) => hoverName(e.target.closest('[data-id]')?.dataset.id ?? null));
  body.addEventListener('click', (e) => {
    const li = e.target.closest('[data-id]');
    if (!li) return;
    li.focus(); // Safari doesn't focus a clicked button; the drawer returns focus here on close
    state.locked = li.dataset.id;
    state.place = null;
    state.hover = null;
    refresh();
  });

  function draw() {
    const c = data.counties[state.county];
    const shown = new Set(shownJourneys(data, state).map((j) => j.id));
    const rows = [...(data.byCounty.get(state.county)?.values() ?? [])]
      .filter((r) => shown.has(r.journey.id))
      .sort((a, b) => b.journey.n - a.journey.n || a.journey.name.localeCompare(b.journey.name));
    const ended = rows.filter((r) => r.tags.has('ended')).length;
    const name = c.label.replace(/ (\w\w)$/, ` ${STATE_NAMES[stateOf(c)] ?? stateOf(c)}`);
    head.querySelector('h2').textContent = name;
    head.querySelector('.meta').textContent = `${plural(rows.length, 'veteran')} stopped here; ${plural(ended, 'journey')} ended here.`;
    body.innerHTML = `<ul class="vets">${rows.map(({ journey: j, tags }) => `<li><button type="button" data-id="${j.id}">
      <i style="background:${classHex(j.cls)}"></i><span class="name">${esc(j.name)}</span>
      <span class="tags">${ORDER.filter((t) => tags.has(t)).join(', ')}</span></button></li>`).join('')}</ul>`;
    body.scrollTop = 0;
  }

  function sync() {
    const open = state.county != null;
    const key = open ? [state.county, state.stops, state.outcome, state.hasBorn, state.theme].join('|') : null;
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
    // A card on top: keep the header visible, cover and fade the list.
    const under = open && Boolean(state.locked || state.place);
    el.classList.toggle('under', under);
    body.inert = under;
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
    for (const b of body.querySelectorAll('[data-id]')) {
      if (b.dataset.id === state.locked) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    }
  }

  return { sync, isOpen: () => state.county != null, element: el };
}

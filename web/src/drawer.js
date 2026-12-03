// T-033: the right-hand source panel. One thing at a time: a veteran (declaration scan as a banner, then the
// transcribed stops and quotes) or a land-ad place (a gallery of original ads). Non-modal: the map stays usable.
// Opened by setting state.locked or state.place; main.js calls sync() on every render.
import { CLAIMS, KIND_LABELS, STATE_NAMES, AD_IMAGE } from './config.js';
import { loadVeteran, loadScans, loadAdGallery, scanURL, adImageURL, placeLabel } from './data.js';
import { route } from './panel.js';
import { openViewer } from './viewer.js';

const THEME_LABELS = { family: 'family', age_health: 'age and health', poverty: 'poverty', land_work: 'land and work' };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n = (x) => x.toLocaleString();
const lazy = 'loading="lazy" decoding="async"';
const naraLink = (id, page) =>
  `https://catalog.archives.gov/id/${encodeURIComponent(id)}${page != null ? `?objectPage=${page}` : ''}`;
const date = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

// The excerpt as printed, with the selling word the rule found marked (first occurrence).
function marked(excerpt, hit) {
  const text = esc(excerpt);
  if (!hit) return text;
  const re = new RegExp(`\\b(${esc(hit).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'i');
  return text.replace(re, '<mark>$1</mark>');
}

export function initDrawer(state, data, { refresh, onJourney }) {
  const el = document.getElementById('drawer');
  const body = el.querySelector('.d-body');
  const crumb = el.querySelector('.crumb');
  const places = new Map(data.ads.map((d) => [d.place_id, d]));
  let shown = null; // 'v:NAID' | 'a:place_id' | null
  let opener = null; // element that opened the drawer, focus goes back there on close
  let openerId = null; // its data-id, in case the county list was redrawn meanwhile
  let pages = []; // viewer items for the open view
  let token = 0;

  el.querySelector('.close').addEventListener('click', () => {
    state.locked = null;
    state.place = null;
    refresh();
  });
  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-page], [data-ad]');
    if (!b) return;
    const key = b.dataset.page ?? b.dataset.ad;
    openViewer(pages, Math.max(0, pages.findIndex((p) => p.key === key)));
  });

  function restoreFocus() {
    let to = opener?.isConnected ? opener : null;
    if (!to && openerId) to = document.querySelector(`#content [data-id="${CSS.escape(openerId)}"]`);
    to ??= document.querySelector('#map [tabindex]') ?? document.querySelector('#map canvas');
    to?.focus({ preventScroll: true });
  }

  function veteranView(j) {
    crumb.textContent = 'Veteran';
    const t = token;
    // Heading first in the DOM (focus lands there, Tab goes on to "View full page"); the banner shows above it (CSS order).
    body.innerHTML = `<h2 id="drawer-title" tabindex="-1">${esc(j.name)}${j.claim === 'W'
      ? ' <span class="tag widow" title="Filed by or for his widow; the declaration may be hers">Widow’s file</span>' : ''}</h2>
      <div class="banner-slot"></div>
      <p class="meta" id="card-meta">${esc(CLAIMS[j.claim] ?? j.claim)} · ${j.n} stops · ${route(data, j)}</p>
      <ol class="stops">${j.stops.map((s, i) => `<li>
        <span class="num">${i + 1}</span>
        <div><strong>${esc(placeLabel(data, s))}</strong>
        <span class="kind">${KIND_LABELS[s.kind]}${s.year != null ? ` · ${s.year}` : ''}</span>
        <blockquote data-i="${i}" class="pending">…</blockquote></div></li>`).join('')}</ol>
      <div class="reasons"></div>
      <p class="muted">Quotes are the declaration text as transcribed or OCR'd, around the place found; years as stated there.
        <a href="${naraLink(j.id)}" target="_blank" rel="noopener">Pension file ${esc(j.id)} at the National Archives</a></p>`;

    Promise.all([loadVeteran(j.id).catch(() => null), loadScans(j.id)]).then(([v, sc]) => {
      if (t !== token) return; // another view opened meanwhile
      const has = (p) => sc?.pages?.[String(p)] != null;
      // "p. N" opens that page in the viewer when its scan is linked; plain text otherwise.
      const pg = (p) => (has(p) ? `<button type="button" class="pg" data-page="${p}">p. ${p}</button>` : `p. ${p ?? '?'}`);

      if (sc && has(sc.decl)) {
        // T-031 "who": "widow" = the declaration page reads as the widow's own (W files only).
        const widow = sc.who === 'widow';
        const declWho = widow ? 'Widow’s d' : 'D';
        pages = Object.keys(sc.pages).sort((a, b) => a - b).map((p) => ({
          key: p,
          src: scanURL(sc.pages[p]),
          alt: Number(p) === sc.decl ? `${declWho}eclaration of ${widow ? `the widow of ${j.name}` : j.name}, pension file ${j.id}, page ${p}` : `Pension file ${j.id} of ${j.name}, page ${p}`,
          caption: `${j.name} · pension file ${j.id} · p. ${p}${Number(p) === sc.decl ? (widow ? ' (widow’s declaration)' : ' (declaration)') : ''}`,
          link: naraLink(j.id, p),
          linkText: 'Open at the National Archives',
        }));
        const decl = pages.find((p) => p.key === String(sc.decl));
        const slot = body.querySelector('.banner-slot');
        slot.innerHTML = `<figure class="banner">
            <div class="crop" data-page="${sc.decl}"><img src="${esc(decl.src)}" alt="${esc(decl.alt)}" ${lazy}
              style="object-position: 50% ${(sc.top ?? 0) * 100}%"></div>
            <figcaption><span>${declWho}eclaration, p. ${sc.decl} · National Archives</span>
              <button type="button" class="link" data-page="${sc.decl}">View full page</button></figcaption>
          </figure>`;
        slot.querySelector('img').addEventListener('error', () => { slot.innerHTML = ''; }); // no banner, text as before
      }

      if (!v) {
        body.querySelectorAll('blockquote.pending').forEach((q) => { q.textContent = 'Could not load the declaration text.'; });
        return;
      }
      const service = v.service.filter((y) => y != null);
      const served = v.served && v.served !== 'Cont' ? `served ${STATE_NAMES[v.served] ?? v.served}` : v.served === 'Cont' ? 'served Continental line' : '';
      const years = service.length ? (service[0] === service[1] || service.length === 1 ? `${service[0]}` : `${service[0]}–${service[1]}`) : '';
      body.querySelector('#card-meta').textContent =
        [CLAIMS[j.claim] ?? j.claim, [served, years].filter(Boolean).join(', '), `${j.n} stops`].filter(Boolean).join(' · ');
      body.querySelectorAll('blockquote[data-i]').forEach((q) => {
        const [page, snippet] = v.stops[Number(q.dataset.i)] ?? [];
        q.classList.remove('pending');
        q.innerHTML = snippet ? `“…${esc(snippet.trim())}…” <cite>${pg(page)}</cite>` : '';
      });
      // One quote per statement; its themes (family, age and health, poverty, land and work) as a tag.
      const quotes = new Map();
      for (const r of v.reasons) {
        const key = `${r.page}|${r.quote}`;
        if (!quotes.has(key)) quotes.set(key, { ...r, themes: [] });
        quotes.get(key).themes.push(THEME_LABELS[r.theme] ?? r.theme);
      }
      if (quotes.size) {
        body.querySelector('.reasons').innerHTML = `<h3>Reasons for moving, in his file</h3>${[...quotes.values()]
          .map((r) => `<blockquote>“${esc(r.quote.trim())}…” <cite>${pg(r.page)} · ${r.themes.join(', ')}</cite></blockquote>`).join('')}`;
      }
    });
  }

  function placeView(p) {
    crumb.textContent = 'Land ads';
    const t = token;
    const years = p.first_year === p.last_year ? p.first_year : `${p.first_year}–${p.last_year}`;
    const label = p.label.replace(/ (\w\w)$/, (m, st) => ` ${STATE_NAMES[st] ?? st}`);
    body.innerHTML = `<h2 id="drawer-title" tabindex="-1">${esc(label)}</h2>
      <p class="meta">Land ads, ${years} · ${n(p.n_in_state)} in a paper of the same state · ${n(p.n_out_state)} in a paper of another state</p>
      <p class="muted papers">${p.papers.slice(0, 3).map(([title, k]) => `${esc(title)} (${n(k)})`).join('<br>')}</p>
      <div class="gallery"><p class="muted">Loading the ads…</p></div>`;

    loadAdGallery().then((g) => {
      if (t !== token) return;
      const ads = g?.[p.place_id] ?? [];
      const box = body.querySelector('.gallery');
      if (!ads.length) {
        box.innerHTML = '<p class="muted">No ad images for this place yet.</p>';
        return;
      }
      pages = ads.map((ad) => ({
        key: ad.id,
        src: adImageURL(ad, AD_IMAGE.viewer),
        alt: `Land ad, ${ad.paper}, ${date(ad.date)}`,
        caption: `${ad.paper} · ${date(ad.date)}${ad.page != null ? ` · p. ${ad.page}` : ''}`,
        link: ad.issue,
        linkText: 'See the full page at the Library of Congress',
      }));
      box.innerHTML = `<h3>Original ads <span class="muted">(up to 6, chosen to illustrate, not every ad)</span></h3>${ads.map((ad, i) => {
        const [, , w, h] = ad.region.split(',').map(Number);
        const facts = [ad.acres != null ? `${n(ad.acres)} acres` : null, ad.price].filter(Boolean).join(' · ');
        return `<figure class="ad">
          <button type="button" class="crop" data-ad="${esc(ad.id)}"><img src="${esc(adImageURL(ad, AD_IMAGE.card))}" alt="${esc(pages[i].alt)}"
            ${lazy}${w && h ? ` width="${w}" height="${h}"` : ''}></button>
          <figcaption>
            <span class="src"><em>${esc(ad.paper)}</em> · ${date(ad.date)}${facts ? ` · ${esc(facts)}` : ''}</span>
            ${ad.excerpt ? `<blockquote>“${marked(ad.excerpt, ad.hit)}”</blockquote>` : ''}
            <a href="${esc(ad.issue)}" target="_blank" rel="noopener">See the full page at the Library of Congress</a>
          </figcaption></figure>`;
      }).join('')}`;
      // A crop taller than its box is cut at the bottom: say so (fade + label), only when it really is.
      const markClipped = (im) => {
        const w = im.naturalWidth || Number(im.getAttribute('width'));
        const h = im.naturalHeight || Number(im.getAttribute('height'));
        if (w && h && im.clientWidth) im.parentElement.classList.toggle('clipped', (im.clientWidth * h) / w > im.clientHeight + 1);
      };
      box.querySelectorAll('img').forEach((im) => {
        markClipped(im);
        im.addEventListener('load', () => markClipped(im));
      });
      box.querySelectorAll('img').forEach((im) => im.addEventListener('error', () => {
        im.replaceWith(Object.assign(document.createElement('span'), { className: 'muted failed', textContent: 'Image could not load' }));
      }));
    });
  }

  function sync() {
    const key = state.locked ? `v:${state.locked}` : state.place ? `a:${state.place}` : null;
    if (key === shown) return;
    const wasOpen = shown != null;
    shown = key;
    token += 1;
    pages = [];
    if (!key) {
      el.classList.remove('open');
      restoreFocus();
      return;
    }
    // Remember the opener unless the new view was opened from inside the drawer.
    const a = document.activeElement;
    if (!(wasOpen && el.contains(a))) {
      opener = a && a !== document.body ? a : null;
      openerId = a?.dataset?.id ?? null;
    }
    if (state.locked) {
      const j = data.byId.get(state.locked);
      veteranView(j);
      onJourney(j);
    } else {
      const p = places.get(state.place);
      if (!p) return;
      placeView(p);
    }
    el.classList.add('open');
    body.scrollTop = 0;
    body.querySelector('#drawer-title').focus({ preventScroll: true });
  }

  return { sync, isOpen: () => shown != null };
}

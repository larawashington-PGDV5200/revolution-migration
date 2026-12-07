// T-036: the right-hand source panel. One thing at a time: a veteran (declaration scan as a banner, then the
// transcribed stops and quotes) or a land-ad place (a gallery of original ads). Non-modal: the map stays usable.
// Opened by setting state.locked or state.place; main.js calls sync() on every render.
// T-048: a one-place veteran (Last known residence list) has no journey in data.byId: his card is built from his
// residents.json row and his residence county, with his claim from his card record. No fly: his point is the circle clicked.
import { CLAIMS, KIND_LABELS, STATE_NAMES, AD_IMAGE } from './config.js';
import { loadVeteran, loadScans, loadAdGallery, scanURL, adImageURL, placeLabel } from './data.js';
import { openViewer } from './viewer.js';

const THEME_LABELS = { family: 'family', age_health: 'age and health', poverty: 'poverty', land_work: 'land and work' };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const n = (x) => x.toLocaleString();
const lazy = 'loading="lazy" decoding="async"';
const naraLink = (id, page) =>
  `https://catalog.archives.gov/id/${encodeURIComponent(id)}${page != null ? `?objectPage=${page}` : ''}`;
const claimRow = (c) => `<div><dt>Claim</dt><dd>${esc(CLAIMS[c] ?? c)}</dd></div>`;
const date = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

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
    if (!to && openerId) to = document.querySelector(`#county [data-id="${CSS.escape(openerId)}"]`);
    to ??= document.querySelector('#map [tabindex]') ?? document.querySelector('#map canvas');
    to?.focus({ preventScroll: true });
  }

  // A one-place veteran as the card reads him: name, claim (from the record, once loaded) and his one stop.
  function onePlace(id) {
    const place = data.residents?.home.get(id);
    const p = place && data.lastById.get(place);
    if (!p) return null;
    return { id, name: data.residents.who.get(id).name, claim: null, stops: [{ label: p.label, kind: 'residence', year: null }] };
  }

  function veteranView(j) {
    crumb.textContent = 'Veteran';
    const t = token;
    // Heading first in the DOM (focus lands there, Tab goes on to "View full page"); the banner shows above it (CSS order).
    body.innerHTML = `<h2 id="drawer-title" tabindex="-1">${esc(j.name)}</h2>
      <div class="banner-slot"></div>
      <dl class="facts" id="card-facts">${j.claim ? claimRow(j.claim) : ''}</dl>
      <ol class="stops">${j.stops.map((s, i) => `<li>
        <span class="num">${i + 1}</span>
        <div><span class="place">${esc(s.label ?? placeLabel(data, s))}</span>
        <span class="kind">${KIND_LABELS[s.kind]}${s.year != null ? `, ${s.year}` : ''}</span>
        <blockquote data-i="${i}" class="pending">…</blockquote></div></li>`).join('')}</ol>
      <div class="reasons"></div>
      <div class="about-card"><h3 class="label">About this card</h3>
        <p class="note">Quotes are the declaration text as transcribed or OCR’d, around the place found; years as stated there.
        Places are read by pattern matching and drawn at the county’s centre (see Methodology).</p>
        <p class="note"><a href="${naraLink(j.id)}" target="_blank" rel="noopener">Pension file ${esc(j.id)} at the National Archives</a></p></div>`;

    Promise.all([loadVeteran(j.id).catch(() => null), loadScans(j.id)]).then(([v, sc]) => {
      if (t !== token) return; // another view opened meanwhile
      const has = (p) => sc?.pages?.[String(p)] != null;
      // "p. N" opens that page in the viewer when its scan is linked; plain text otherwise.
      const pg = (p) => (has(p) ? `<button type="button" class="pg" data-page="${p}">p. ${p}</button>` : `p. ${p ?? '?'}`);

      if (sc && has(sc.decl)) {
        // T-034 "who": "widow" = the declaration page reads as the widow's own (W files only).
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
            <figcaption><span>${declWho}eclaration, p. ${sc.decl}, National Archives</span>
              <button type="button" class="link" data-page="${sc.decl}">View full page</button></figcaption>
          </figure>`;
        slot.querySelector('img').addEventListener('error', () => { slot.innerHTML = ''; }); // no banner, text as before
      }

      if (!v) {
        body.querySelectorAll('blockquote.pending').forEach((q) => { q.textContent = 'Could not load the declaration text.'; });
        return;
      }
      if (!j.claim && v.claim) body.querySelector('#card-facts').insertAdjacentHTML('beforeend', claimRow(v.claim));
      const service = v.service.filter((y) => y != null);
      const served = v.served && v.served !== 'Cont' ? `served ${STATE_NAMES[v.served] ?? v.served}` : v.served === 'Cont' ? 'served Continental line' : '';
      const years = service.length ? (service[0] === service[1] || service.length === 1 ? `${service[0]}` : `${service[0]}–${service[1]}`) : '';
      const where = served.replace(/^served /, '');
      const servedLine = [where, years].filter(Boolean).join(', ');
      if (servedLine) {
        body.querySelector('#card-facts').insertAdjacentHTML('beforeend', `<div><dt>Served</dt><dd>${esc(servedLine)}</dd></div>`);
      }
      body.querySelectorAll('blockquote[data-i]').forEach((q) => {
        const [page, snippet] = v.stops[Number(q.dataset.i)] ?? [];
        q.classList.remove('pending');
        q.innerHTML = snippet ? `<span class="q">“…${esc(snippet.trim())}…”</span> <cite>${pg(page)}</cite>` : '';
      });
      // One quote per statement; its themes (family, age and health, poverty, land and work) as a tag.
      const quotes = new Map();
      for (const r of v.reasons) {
        const key = `${r.page}|${r.quote}`;
        if (!quotes.has(key)) quotes.set(key, { ...r, themes: [] });
        quotes.get(key).themes.push(THEME_LABELS[r.theme] ?? r.theme);
      }
      if (quotes.size) {
        body.querySelector('.reasons').innerHTML = `<h3 class="label">Reasons for moving, in his file</h3>${[...quotes.values()]
          .map((r) => `<blockquote><span class="q">“${esc(r.quote.trim())}…”</span> <cite>${pg(r.page)}; ${r.themes.join(', ')}</cite></blockquote>`).join('')}`;
      }
    });
  }

  function placeView(p) {
    crumb.textContent = 'Land ads';
    const t = token;
    const years = p.first_year === p.last_year ? p.first_year : `${p.first_year}–${p.last_year}`;
    const label = p.label.replace(/ (\w\w)$/, (m, st) => ` ${STATE_NAMES[st] ?? st}`);
    const total = p.n_in_state + p.n_out_state;
    const stateName = STATE_NAMES[p.label.slice(-2)] ?? 'same-state';
    // T-038: one plain line on top; the method, the in/out-of-state split and the papers go to "About these ads".
    const papers = p.papers.map(([title, k]) => `<tr><td>${esc(title)}</td><td class="num">${n(k)}</td></tr>`).join('');
    body.innerHTML = `<h2 id="drawer-title" tabindex="-1">${esc(label)}</h2>
      <p class="meta">${n(total)} land ${total === 1 ? 'ad' : 'ads'}, ${years}</p>
      <div class="gallery"><p class="note">Loading the ads…</p></div>
      <div class="about-card"><h3 class="label">About these ads</h3>
        <p class="note">Shown: up to six ads for this county, chosen to illustrate, not every ad. A fixed rule picks them: sale
          notices with a selling word first, court and legal sales to fill; reprints removed; land advertised again in new words
          keeps only the latest ad.</p>
        <p class="note">${n(p.n_in_state)} ran in a ${esc(stateName)} paper and ${n(p.n_out_state)} in a paper from another state.
          Across the map ${data.stats.inStatePct}% of county-level ads ran in a paper of the land’s own state; much of the rest is Maryland land in
          Washington, DC and Alexandria papers across the Potomac. The split says more about where papers survive than about
          migration, so the map doesn’t draw it.</p>
        <table class="papers"><thead><tr><th>Paper</th><th class="num">Ads</th></tr></thead><tbody>${papers}</tbody></table>
      </div>`;

    loadAdGallery().then((g) => {
      if (t !== token) return;
      const ads = g?.[p.place_id] ?? [];
      const box = body.querySelector('.gallery');
      if (!ads.length) {
        box.innerHTML = '<p class="note">No ad images for this county.</p>';
        return;
      }
      pages = ads.map((ad) => ({
        key: ad.id,
        src: adImageURL(ad, AD_IMAGE.viewer),
        alt: `Land ad, ${ad.paper}, ${date(ad.date)}`,
        caption: `${ad.paper}, ${date(ad.date)}${ad.page != null ? `, p. ${ad.page}` : ''}`,
        link: ad.issue,
        linkText: 'Full page at the Library of Congress',
      }));
      box.innerHTML = ads.map((ad, i) => {
        const [, , w, h] = ad.region.split(',').map(Number);
        const facts = [ad.acres != null ? `${n(ad.acres)} acres` : null, ad.price].filter(Boolean).join(', ');
        return `<figure class="ad">
          <button type="button" class="crop" data-ad="${esc(ad.id)}"><img src="${esc(adImageURL(ad, AD_IMAGE.card))}" alt="${esc(pages[i].alt)}"
            ${lazy}${w && h ? ` width="${w}" height="${h}"` : ''}></button>
          <figcaption>
            <span class="src">${esc(ad.paper)}, ${date(ad.date)}${facts ? `; ${esc(facts)}` : ''}</span>
            ${ad.excerpt ? `<blockquote><span class="q">“${esc(ad.excerpt)}”</span></blockquote>` : ''}
            <a href="${esc(ad.issue)}" target="_blank" rel="noopener">Full page at the Library of Congress</a>
          </figcaption></figure>`;
      }).join('');
      box.querySelectorAll('img').forEach((im) => {
        im.addEventListener('error', () => {
          im.replaceWith(Object.assign(document.createElement('span'), { className: 'note failed', textContent: 'Image could not load' }));
        });
      });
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
      if (j) {
        veteranView(j);
        onJourney(j);
      } else {
        const o = onePlace(state.locked);
        if (!o) return;
        veteranView(o);
      }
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

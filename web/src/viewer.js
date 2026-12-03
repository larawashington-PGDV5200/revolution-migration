// T-036: page viewer. A modal <dialog> (showModal gives the focus trap and Esc): the image fits the screen; a click
// (or Enter / Z on the focused page, T-038: no Zoom button) toggles ≈2.5×, and the frame scrolls (or drags) to pan. Prev / next step through the items given
// (a veteran's cited pages, a place's ads). Item = { src, alt, caption, link, linkText }.
import { VIEWER } from './config.js';

const dlg = document.getElementById('viewer');
const frame = dlg.querySelector('.v-frame');
const img = frame.querySelector('img');
const status = frame.querySelector('.v-status');
const caption = dlg.querySelector('#viewer-caption');
const count = dlg.querySelector('.v-count');
const link = dlg.querySelector('.v-link');
const prevB = dlg.querySelector('.v-prev');
const nextB = dlg.querySelector('.v-next');
const closeB = dlg.querySelector('.v-close');
frame.tabIndex = 0;
frame.setAttribute('aria-label', 'Page image: click, or press Enter, to zoom in or out');

let items = [];
let at = 0;
let zoomed = false;
let opener = null;

export const viewerOpen = () => dlg.open;

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Fitted size: the whole image inside the frame, upscaled at most VIEWER.maxUpscale (small ad crops).
function fitSize() {
  const s = Math.min(frame.clientWidth / img.naturalWidth, frame.clientHeight / img.naturalHeight, VIEWER.maxUpscale);
  return [img.naturalWidth * s, img.naturalHeight * s];
}

function size(fx = 0.5, fy = 0) {
  if (!img.naturalWidth) return;
  const k = zoomed ? VIEWER.zoom : 1;
  const [w, h] = fitSize();
  img.style.width = `${w * k}px`;
  img.style.height = `${h * k}px`;
  frame.classList.toggle('zoomed', zoomed);
  // Keep the point under the click (or the top centre) in view.
  if (zoomed) {
    frame.scrollLeft = fx * w * k - frame.clientWidth / 2;
    frame.scrollTop = fy * h * k - frame.clientHeight / 2;
  }
}

function show(i) {
  at = i;
  const it = items[at];
  zoomed = false;
  frame.classList.remove('zoomed');
  img.hidden = true;
  img.removeAttribute('style');
  status.hidden = false;
  status.textContent = 'Loading…';
  caption.textContent = it.caption;
  link.href = it.link;
  link.textContent = it.linkText;
  count.textContent = items.length > 1 ? `${at + 1} of ${items.length}` : '';
  prevB.hidden = nextB.hidden = items.length < 2;
  prevB.disabled = at === 0;
  nextB.disabled = at === items.length - 1;
  if (document.activeElement?.disabled || !dlg.contains(document.activeElement)) closeB.focus(); // Next on the last page
  img.alt = it.alt;
  img.src = it.src;
}

img.addEventListener('load', () => {
  status.hidden = true;
  img.hidden = false;
  size();
});
img.addEventListener('error', () => {
  if (!img.getAttribute('src')) return; // cleared on close
  const it = items[at];
  status.innerHTML = `Image could not load. <a href="${esc(it.link)}" target="_blank" rel="noopener">${esc(it.linkText)}</a>`;
});

function toggleZoom(fx, fy) {
  if (img.hidden) return; // still loading, or failed
  zoomed = !zoomed;
  size(fx, fy);
}

// Click toggles zoom at that point; when zoomed, a drag pans (and is not a click).
let drag = null;
frame.addEventListener('pointerdown', (e) => {
  if (!zoomed || e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY, left: frame.scrollLeft, top: frame.scrollTop, moved: false };
});
frame.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
  frame.scrollLeft = drag.left - dx;
  frame.scrollTop = drag.top - dy;
});
window.addEventListener('pointerup', () => {
  if (drag) setTimeout(() => { drag = null; }); // after the click event below
});
frame.addEventListener('click', (e) => {
  if (e.target !== img || drag?.moved) return;
  const r = img.getBoundingClientRect();
  toggleZoom((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
});

frame.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === 'z' || e.key === 'Z') {
    e.preventDefault();
    toggleZoom(0.5, zoomed ? 0 : 0.25);
  }
});
prevB.addEventListener('click', () => at > 0 && show(at - 1));
nextB.addEventListener('click', () => at < items.length - 1 && show(at + 1));
dlg.querySelector('.v-close').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // the backdrop
dlg.addEventListener('keydown', (e) => {
  if (zoomed || e.target.closest('a')) return;
  if (e.key === 'ArrowLeft' && at > 0) show(at - 1);
  else if (e.key === 'ArrowRight' && at < items.length - 1) show(at + 1);
});
window.addEventListener('resize', () => dlg.open && size());
dlg.addEventListener('close', () => {
  img.removeAttribute('src'); // stop a slow download
  // Back to what opened it; the drawer heading if that was redrawn meanwhile.
  (opener?.isConnected ? opener : document.getElementById('drawer-title'))?.focus({ preventScroll: true });
  opener = null;
});

export function openViewer(list, index = 0) {
  if (!list.length) return;
  items = list;
  opener = document.activeElement;
  dlg.showModal();
  show(index);
}

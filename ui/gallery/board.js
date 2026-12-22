// The board: one grid of live parts in one shadow root, and the switches that dress it.
// A swap replaces the front end's style sheet and stamps its markup. The live elements are the same nodes all the time:
// they move into the new places, so value, typed text, focus and an open sheet stay.
import './button.js';
import './sheet.js';
import './slider.js';
import { mount } from './core.js';

const { lib, frame, fronts } = JSON.parse(document.getElementById('fronts').textContent);
const page = document.documentElement, host = document.getElementById('grid'), grid = host.shadowRoot;
const sheetOf = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const template = html => { const t = document.createElement('template'); t.innerHTML = html; return t; };
const ALWAYS = [lib, frame].map(sheetOf);
// while the look changes nothing moves: the grid cuts in one frame
const CUT = sheetOf(':host, *, *::before, *::after, *::backdrop { transition: none !important; animation: none !important; }');
for (const name in fronts) {
  const front = fronts[name];
  front.sheet = sheetOf(front.css);
  for (const part in front.markup) front.markup[part] = template(front.markup[part]);
}

// the live elements of each cell, by name, in the order of the bare markup
const cells = [...grid.querySelectorAll('[data-cell]')].map(cell => {
  const live = {};
  for (const el of cell.querySelectorAll('[data-el]')) (live[el.dataset.el] ??= []).push(el);
  return { cell, part: cell.dataset.cell, live, stamped: [] };
});
// moveBefore keeps the focus and the state of a node that moves; Safari does not have it
const move = 'moveBefore' in Element.prototype ? (to, el, before) => to.moveBefore(el, before) : (to, el, before) => to.insertBefore(el, before);

function dress({ cell, live, stamped }, markup) {
  const stamp = markup.content.cloneNode(true), places = [...stamp.querySelectorAll('[data-el]')], used = {};
  const fresh = [...stamp.querySelectorAll('*')].filter(el => !el.dataset.el);
  cell.append(stamp);
  for (const place of places) {
    const name = place.dataset.el, el = live[name][used[name] = (used[name] ?? -1) + 1];
    el.className = place.className;
    // a modal sheet is not moved, only its children are: a move that is not atomic would end its modal state
    if (el.localName !== 'dialog') move(place.parentNode, el, place);
    el.append(...place.childNodes);
    place.remove();
  }
  for (const old of stamped) old.remove();
  return fresh;
}

const now = { theme: null, mode: null };
function show(theme, mode) {
  const front = fronts[theme], swap = theme !== now.theme;
  if (swap) {
    const focus = grid.activeElement, caret = focus?.matches('input[type="text"]') && [focus.selectionStart, focus.selectionEnd, focus.selectionDirection];
    grid.adoptedStyleSheets = [...ALWAYS, front.sheet, CUT];
    host.dataset.mode = mode;
    for (const one of cells) one.stamped = dress(one, front.markup[one.part]);
    if (focus && grid.activeElement !== focus) { focus.focus({ preventScroll: true }); if (caret) focus.setSelectionRange(...caret); }
    void host.offsetHeight;
    grid.adoptedStyleSheets = [...ALWAYS, front.sheet];
  }
  host.dataset.mode = page.dataset.mode = mode;
  Object.assign(now, { theme, mode });
  for (const { part } of cells) {
    const mark = front.new.parts.includes(part) ? 'new for the gallery' : front.new.modes.includes(mode) ? `${mode}: new for the gallery` : '';
    host.querySelector(`[slot="${part}"] span`).textContent = mark;
  }
  for (const input of bar.elements) input.checked = input.value === theme;
  bar.style.setProperty('--i', Object.keys(fronts).indexOf(theme));
  for (const dots of document.querySelectorAll('.dots')) [...dots.children].forEach((dot, i) => { dot.style.background = fronts[dots.dataset.of].dots[mode][i]; });
  document.getElementById('mode').setAttribute('aria-pressed', mode === 'dark');
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(page).getPropertyValue('--ground');
  try { history.replaceState(null, '', `?${new URLSearchParams({ theme, mode })}${location.hash}`); } catch { /* a frame with no address of its own */ }
}

const bar = document.getElementById('themes'), names = Object.keys(fronts), asked = new URLSearchParams(location.search);
show(names.includes(asked.get('theme')) ? asked.get('theme') : names[0],
  ['light', 'dark'].includes(asked.get('mode')) ? asked.get('mode') : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
mount(grid);
mount(document);

bar.addEventListener('change', e => show(e.target.value, now.mode));
document.getElementById('mode').addEventListener('partchange', e => show(now.theme, e.detail.on ? 'dark' : 'light'));
// the switches are behind an open sheet, so the sheet has one of its own
grid.addEventListener('click', e => { if (e.target.closest('[data-el="next"]')) show(names[(names.indexOf(now.theme) + 1) % names.length], now.mode); });
for (const sheet of grid.querySelectorAll('dialog')) new MutationObserver(() => page.toggleAttribute('data-sheet-open', sheet.open)).observe(sheet, { attributeFilter: ['open'] });
// iOS shows :active only when the page listens for touches
document.addEventListener('touchstart', () => {}, { passive: true });
// each face is ready before the first tap needs it
for (const face of document.fonts) face.load().catch(() => {});

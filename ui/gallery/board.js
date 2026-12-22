// The board: one grid of live parts in one shadow root, and the switches that dress it.
// A swap replaces the front end's style sheet and stamps its markup. The live elements are the same nodes all the time:
// they move into the new places, so value, typed text, focus and an open sheet stay.
import './button.js';
import './choice.js';
import './switch.js';
import './slider.js';
import './tabs.js';
import './sheet.js';
import './disclosure.js';
import './pager.js';
import './field.js';
import './toast.js';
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
const cellsOf = root => [...root.querySelectorAll('[data-cell]')].map(cell => {
  const live = {};
  for (const el of cell.querySelectorAll('[data-el]')) (live[el.dataset.el] ??= []).push(el);
  return { cell, part: cell.dataset.cell, live, stamped: [] };
});
const cells = cellsOf(grid);
// moveBefore keeps the focus and the state of a node that moves; Safari does not have it
const move = 'moveBefore' in Element.prototype ? (to, el, before) => to.moveBefore(el, before) : (to, el, before) => to.insertBefore(el, before);

function dress({ cell, live, stamped }, markup) {
  const stamp = markup.content.cloneNode(true), places = [...stamp.querySelectorAll('[data-el]')], used = {};
  const fresh = [...stamp.querySelectorAll('*')].filter(el => !el.dataset.el);
  cell.append(stamp);
  for (const place of places) {
    const name = place.dataset.el, el = live[name][used[name] = (used[name] ?? -1) + 1];
    el.className = place.className;
    // what is in the top layer is not moved, only its children are: a move that is not atomic would close it
    if (!el.matches('dialog, [popover], [data-part="toast"]')) move(place.parentNode, el, place);
    el.append(...place.childNodes);
    place.remove();
  }
  for (const old of stamped) old.remove();
  return fresh;
}

const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
const now = { theme: null, mode: null }, picked = {};
// a look opens in the mode that its app has; with both, in the mode of the system. The mode that a person picks for a look stays with it
const modeOf = theme => { const has = ['light', 'dark'].filter(m => !fronts[theme].new.modes.includes(m)); return picked[theme] ?? (has.length === 1 ? has[0] : system); };
function show(theme, mode = modeOf(theme)) {
  const front = fronts[theme], swap = theme !== now.theme;
  if (swap) {
    const focus = grid.activeElement, caret = focus?.matches('input[type="text"]') && [focus.selectionStart, focus.selectionEnd, focus.selectionDirection];
    grid.adoptedStyleSheets = [...ALWAYS, front.sheet, CUT];
    host.dataset.mode = mode;
    for (const one of cells) one.stamped = dress(one, front.markup[one.part]);
    if (focus && grid.activeElement !== focus) { focus.focus({ preventScroll: true }); if (caret) focus.setSelectionRange(...caret); }
  }
  host.dataset.mode = page.dataset.mode = mode;
  Object.assign(now, { theme, mode });
  for (const { part } of cells) {
    const mark = front.new.parts.includes(part) ? 'new for the gallery' : front.new.modes.includes(mode) ? `${mode} is new` : '';
    host.querySelector(`[slot="${part}"] span`).textContent = mark;
  }
  for (const item of bar.children) item.setAttribute('aria-checked', item.value === theme);
  bar.style.setProperty('--i', Object.keys(fronts).indexOf(theme));
  for (const dots of document.querySelectorAll('.dots')) [...dots.children].forEach((dot, i) => { dot.style.background = fronts[dots.dataset.of].dots[mode][i]; });
  document.getElementById('mode').setAttribute('aria-pressed', mode === 'dark');
  try { history.replaceState(null, '', `?${new URLSearchParams({ theme, mode })}${location.hash}`); } catch { /* a frame with no address of its own */ }
  // what makes the browser work out all styles again waits for the frame that shows the new look: the end of the cut, and the colour of the browser's bar
  const turn = now.turn = (now.turn ?? 0) + 1;
  requestAnimationFrame(() => setTimeout(() => {
    if (now.turn !== turn) return;
    if (grid.adoptedStyleSheets.includes(CUT)) grid.adoptedStyleSheets = [...ALWAYS, front.sheet];
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(page).getPropertyValue('--ground');
  }));
}

const bar = document.getElementById('themes'), names = Object.keys(fronts), asked = new URLSearchParams(location.search);
const first = names.includes(asked.get('theme')) ? asked.get('theme') : names[0];
if (['light', 'dark'].includes(asked.get('mode'))) picked[first] = asked.get('mode');
show(first);
mount(grid);
mount(document);

bar.addEventListener('partchange', e => show(e.detail.value));
document.getElementById('mode').addEventListener('partchange', e => { picked[now.theme] = e.detail.on ? 'dark' : 'light'; show(now.theme); });
// the keys 1 to n are the looks, but not while a person types
document.addEventListener('keydown', e => {
  const at = e.composedPath()[0], name = names[e.key - 1];
  if (!name || e.ctrlKey || e.metaKey || e.altKey || at.matches?.('input:not([type="range"]), textarea, select, [contenteditable]')) return;
  show(name);
});
// the switches are behind an open sheet, so the sheet has one of its own
grid.addEventListener('click', e => { if (e.target.closest('[data-el="next"]')) show(names[(names.indexOf(now.theme) + 1) % names.length]); });
for (const sheet of grid.querySelectorAll('dialog')) new MutationObserver(() => page.toggleAttribute('data-sheet-open', sheet.open)).observe(sheet, { attributeFilter: ['open'] });
// iOS shows :active only when the page listens for touches
document.addEventListener('touchstart', () => {}, { passive: true });
// Each face is ready before the first tap needs it, and so is each look. A browser pays one time for each new kind of paint (letters cut by a
// gradient, a dashed line, a blur), and the first tap would wait for it: so the page draws the other looks one time on a copy that nobody sees or reaches.
// One copy for all looks: a copy for each left so much to clean up that a tap just after it waited 229 to 274 ms in WebKit.
const drawn = () => new Promise(done => requestAnimationFrame(() => setTimeout(done)));
async function warm(list) {
  const away = document.createElement('div'), root = away.attachShadow({ mode: 'closed' });
  away.inert = true;
  away.ariaHidden = 'true';
  away.style.cssText = `position:fixed;inset:0 auto auto 0;z-index:-1;width:${host.clientWidth}px;height:100%;overflow:hidden;opacity:.01;pointer-events:none`;
  root.append(grid.querySelector('[data-grid]').cloneNode(true));
  const copies = cellsOf(root);
  for (const one of copies) one.stamped = one.cell.querySelectorAll(':not([data-el])');
  document.body.append(away);
  for (const name of list) {
    const front = fronts[name];
    away.dataset.mode = modeOf(name);
    root.adoptedStyleSheets = [...ALWAYS, front.sheet, CUT];
    for (const one of copies) one.stamped = dress(one, front.markup[one.part]);
    await drawn();
    await drawn();
  }
  away.remove();
}
Promise.all([...document.fonts].map(face => face.load().catch(() => {}))).then(() => warm(names.filter(name => name !== now.theme)));

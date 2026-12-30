// The board: one grid of live parts in one shadow root, and the switches that dress it.
// A swap replaces the front end's style sheet and stamps its markup. The live elements are the same nodes all the time:
// they move into the new places, so value, typed text, focus and an open sheet stay.
// A look is in the page, or it comes when its switch is touched: globalThis.switchboard.load, see board_files.js.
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
import './select.js';
import './checkbox.js';
import './search.js';
import './table.js';
import './popover.js';
import './tooltip.js';
import './menu.js';
import './toolbar.js';
import './form.js';
import './combobox.js';
import './multiselect.js';
import './top-bar.js';
import './side-nav.js';
import './breadcrumbs.js';
import './many-tabs.js';
import './pagination.js';
import './dialog.js';
import './side-panel.js';
import './tag.js';
import './progress.js';
import './waiting.js';
import './work-table.js';
import './act-on-many.js';
import './pick-rows.js';
import './table-bar.js';
import './help-button.js';
import './split-button.js';
import './right-click.js';
import './field-extras.js';
import './number-field.js';
import './switch-field.js';
import './tag-field.js';
import './date-range.js';
import './range-slider.js';
import './edit-in-place.js';
import './file-preview.js';
import './upload.js';
import './page-head.js';
import './form-steps.js';
import './tree.js';
import './table-in-levels.js';
import './filter-rules.js';
import './comments.js';
import './large-picture.js';
import './machine-mark.js';
import './old-notes.js';
import './at-name.js';
import './text-editor.js';
import './foot-bar.js';
import './picture-row.js';
import './chart.js';
import './plan.js';
import './doors.js';
import './compare.js';
import './stage.js';
import './handles.js';
import './undo.js';
import './page-strip.js';
import './signature.js';
import './any-colour.js';
import './month.js';
import './date.js';
import './stars.js';
import './two-panes.js';
import './floating-button.js';
import './two-lists.js';
import './small-question.js';
import './open-rows.js';
import './own-columns.js';
import './cells-to-edit.js';
import './huge-table.js';
import './list-to-select.js';
import './move-by-hand.js';
import './count.js';
import './person.js';
import './cut-words.js';
import './several-notes.js';
import './grey-forms.js';
import './message-to-close.js';
import './app-message.js';
import './button-group.js';
import './time-field.js';
import './pick-in-levels.js';
import './product-menu.js';
import './commands.js';
import './tour.js';
import './error-page.js';
import './used-space.js';

import './history.js';
import { mount } from './core.js';

const FACES = 600, LATE = 10_000, PAUSE = 300, SLOW = 1000, READ = 8000; // ms: how long a look waits for its faces, a person for a look, what is under the grid for a pause; when a slow look is said, and how long words stay
const { lib, frame, fronts, played } = JSON.parse(document.getElementById('fronts').textContent), hook = globalThis.switchboard ?? {};
const page = document.documentElement, host = document.getElementById('grid'), grid = host.shadowRoot, bar = document.getElementById('themes'), items = bar.getElementsByClassName('switch');
const names = Object.keys(fronts), whole = !!grid.querySelector('[data-board]'); // whole: all parts by their groups in this one root (groups() of board_build.py), those of a form too
/** What the address asked for, before the board writes its own. */
export const asked = new URLSearchParams(location.search);
const sheetOf = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const template = html => { const t = document.createElement('template'); t.innerHTML = html; return t; };
// a large sheet -> the same rules in pieces: [{ the parts that they are for, their CSS }], marked by board_build.py (PIECE). What stands before the first mark is for all, and so is a piece with no name
const pieces = new Map(), piecedSheet = css => {
  const sheet = sheetOf(css);
  pieces.set(sheet, ['', ...css.split(/\/\*part:([\w -]*)\*\//)].flatMap((names, i, cut) => i % 2 || !cut[i + 1].trim() ? [] : [{ parts: names ? names.split(' ') : null, css: cut[i + 1], sheet: null }]));
  return sheet;
};
const ALWAYS = [piecedSheet(lib), sheetOf(frame)], PLAYED = piecedSheet(played?.css ?? '');
// Each rule of the base begins at a cell that has a place in it (CELLED in board_base.py). In the frame that is a mark of wear() on the cells that it dresses, with the same weight: the browser has no :has() to ask again
// each time a part puts something in, and the hundred cells that wait do not get the some hundred names of the base (--a-…), each worked out for each cell
const CELLED = ':has(> [data-place])', SEEN = '[data-board-seen]';
/** The sheets of a root for the frame of a change: of the library, of the base and of what a look says over the base only the rules of the parts that a person sees. The browser asks each element about each rule
    for a name (data-el), so the rules of the hundred parts that wait cost more than all else in that frame (docs/plans/tk-44/README.md, and docs/plans/tk-59/README.md for the library and the look). Whoever
    wears these puts the whole sheets there again after the frame. at: the cells that are seen, or the root of one. The places of the base have the names of their cells. */
export function needed(sheets, at) {
  const parts = new Set(at.flatMap(one => [...one.dataset ? [one] : [], ...one.querySelectorAll('[data-part], [data-cell]')].flatMap(el => [el.dataset.part, el.dataset.cell])));
  return sheets.flatMap(sheet => pieces.get(sheet)?.filter(one => !one.parts || one.parts.some(p => parts.has(p))).map(one => one.sheet ??= sheetOf(one.css.replaceAll(CELLED, SEEN))) ?? [sheet]);
}
// while the look changes nothing moves: the grid cuts in one frame
// The empty layer is for speed: with a layer that comes or goes the browser works out the styles of the root at once. Without it Chromium first asks each element of the root, also those of the hundred tiles
// that wait, about each rule that came or went: 45 ms at CPU 6x between two looks of the base, more than the styles themselves (docs/plans/tk-44/README.md)
const CUT = sheetOf('@layer cut; :host, *, *::before, *::after, *::backdrop { transition: none !important; animation: none !important; }');

// ---- chance: one seed for the page, in the address and in view (#seed) while a look throws by it. A new one, and the way back
const read = text => /^[0-9a-f]{1,4}-?[0-9a-f]{0,4}$/i.test(text ?? '') ? parseInt(text.replace('-', ''), 16) >>> 0 : null, chance = () => crypto.getRandomValues(new Uint32Array(1))[0];
const said = seed => seed.toString(16).toUpperCase().padStart(8, '0').replace(/^(....)/, '$1-'), seeds = [];
/** The seed of now, as the address and `data-seed` have it. Other files read now.seed: in one file with all scripts an exported `let` is a copy of the first value. */
let seed = said(read(asked.get('seed')) ?? chance());
const throws = name => !!fronts[name].own?.draw, later = globalThis.requestIdleCallback ?? (f => setTimeout(f, 60));
function throwOf(front) { for (const one of Object.values(front.markup)) front.own.draw(one.content, read(seed)); }
host.dataset.seed = seed;
/** Another throw: each look that throws draws what it has on, for `data-seed` is another one. */
function another(next, back = false) {
  if (!back) seeds.push(seed);
  seed = now.seed = next;
  // what is on first, and with it the frame of the tap; the markup that waits for the next change of look after it
  for (const at of [host, ...marked()]) at.dataset.seed = seed;
  later(() => { for (const front of Object.values(fronts)) if (front.markup && front.own?.draw) throwOf(front); });
  seedShown();
  stay();
  // what is on a canvas takes its colours from the prints, and those are drawn when this task is over
  queueMicrotask(() => { for (const follow of after) follow(false); });
}
/** Hosts of other groups that show the look too (the instruments, the tiles of one part). */
export const hosts = [];
const marked = () => hosts.flatMap(f => f());
/** Starts the script of a look in a root that is dressed. Gives back what stops it. */
export const starts = (root, name) => fronts[name].own?.start(root) ?? (() => {});
function seedShown() {
  const bar = document.getElementById('seed');
  if (!bar) return;
  const on = throws(now.theme);
  page.toggleAttribute('data-throws', on);
  bar.hidden = !on;
  bar.querySelector('output').textContent = `#${seed}`;
  bar.querySelector('[value="back"]').disabled = !seeds.length;
}

// ---- the looks
// the page comes dressed: this is the CSS of that look, and what the page has when there is no script
const still = grid.querySelector('[data-look]'), dressed = still.dataset.look;
/** The instruments of the library: their CSS, and the bare markup of each. */
export const instruments = played ?? { css: '', bare: {} };
/** The place of a field is for each field but the one in the centre, that of a lane for each lane and that of a finger for each finger, so the markup of a look has it as often as the part has them: also not at all.
    The place of a step is for each step of a row, and then the place of the row, with its steps, for each row.
    What a look has of its own (a canvas) is no place. */
function spread(html, bare) {
  const own = template(html), live = template(bare).content;
  for (const at of ['field', 'lane', 'finger', 'step', 'row', 'channel', 'mark', 'entry', 'sphere'].map(name => `[data-el="${name}"]:not([data-centre])`)) {
    const one = own.content.querySelector(at);
    if (at.includes('"mark"') && one?.closest('[data-el="sphere"]')) continue; // the ring of a ball is one, and comes with its ball
    const many = (at.includes('"step"') && live.querySelector('[data-el="row"]') || live).querySelectorAll(at).length;
    for (let i = 1; one && i < many; i++) one.after(one.cloneNode(true));
    if (!many) one?.remove();
  }
  for (const el of own.content.querySelectorAll('[data-el]')) if (!live.querySelector(`[data-el="${el.dataset.el}"]`)) el.removeAttribute('data-el');
  return own;
}
function take(name, { css, markup, under, instruments: own }) {
  const front = fronts[name];
  front.markup = Object.fromEntries(Object.entries(markup).map(([part, html]) => [part, template(html)]));
  front.under = under;
  front.worn = {};
  // parts that a look draws in one file (the dials, the parts of a book) share one sheet
  const made = new Map(), once = css => made.get(css) ?? made.set(css, sheetOf(css)).get(css);
  for (const [part, { html, css }] of Object.entries(own ?? {})) if (instruments.bare[part]) { front.markup[part] = spread(html, instruments.bare[part]); front.worn[part] = once(css); }
  // the plain set of a form is a quarter of the CSS of a look: a grid without it changes its look about a tenth sooner
  const [mine, form] = css.split('/*form*/');
  front.sheet = sheetOf(mine);
  if (form !== undefined) {
    front.form = piecedSheet(form);
  }
  // a look that draws with a script (front.js), and by chance: its markup gets the throw of the seed here, so a change of look has nothing to draw
  front.own = globalThis.switchboardFronts?.[name];
  if (front.own?.draw) later(() => throwOf(front));
}
for (const name of names) if (fronts[name].markup) take(name, { css: still.textContent, ...fronts[name] });

/** A promise, or 'too late' after so many ms. A timer that comes late itself says that the page was busy, and not the network: what is there already has its turn first. In Safari a board that dressed itself for 10 s took another look than the one in its address. */
const within = (ms, promise) => { let late; return Promise.race([promise, new Promise((_, no) => { const wait = more => { const from = performance.now(); late = setTimeout(() => { if (more && performance.now() - from > ms + 500) wait(false); else no(new Error('too late')); }, ms); }; wait(true); })]).finally(() => clearTimeout(late)); };
const faces = name => Promise.all([...document.fonts].filter(f => f.family.replace(/["']/g, '').startsWith(`${name}/`)).map(f => f.load().catch(() => {})));
const loads = {};
/** A promise that a look is in the page, with its faces. One request for each look; one that failed can be asked for again. */
export const load = name => fronts[name].sheet ? Promise.resolve() : loads[name] ??= (async () => {
  const look = await within(LATE, hook.load(name));
  await within(FACES, faces(name)).catch(() => {});
  take(name, look);
})().catch(e => { delete loads[name]; throw e; });
// a hand that comes near, or the focus: not yet a wish
const near = name => { if (fronts[name]) load(name).then(() => warm([name]), () => {}); };

// ---- the cells
// moveBefore keeps the focus, the state and the place of a list in a node that moves; Safari does not have it. There the place is known from the event: to ask for it would work out the styles for each tile
const ATOMIC = 'moveBefore' in Element.prototype, places = new WeakMap(), rolled = ({ target }) => { if (target.dataset?.el) places.set(target, [target.scrollLeft, target.scrollTop]); };
// the read is needed: what stands in a tile that `content-visibility` leaves out scrolls nowhere before it is laid out
const roll = one => { for (const el of Object.values(one.live).flat()) { const at = places.get(el); if (at?.some(Boolean) && el.scrollWidth) el.scrollTo({ left: at[0], top: at[1], behavior: 'instant' }); } };
// the live elements of each cell, by name, in the order of the bare markup; and what a look put there
// what a look put there and that stands in nothing else that it put there: with it goes all that is in it
const outer = (root, places) => [root, ...places].flatMap(at => [...at.children]).filter(el => !el.dataset.el && !el.parentElement?.matches('select, table, [data-place] [data-el]') && !['own', 'line', 'field'].some(name => name in el.dataset)); // the options, the rows, a line for a column and a field for a column are the app's, and what says so (data-own): no look stamps them. In a part that the base draws ([data-place]) all of it is the app's, as the cells of a row
export const cellsOf = root => (ATOMIC || root.addEventListener('scroll', rolled, { capture: true, passive: true }), [...root.querySelectorAll('[data-cell]')].map(cell => {
  const live = {};
  for (const el of cell.querySelectorAll('[data-el]')) (live[el.dataset.el] ??= []).push(el);
  return { cell, part: cell.dataset.cell, live, stamped: outer(cell, cell.querySelectorAll('[data-el]')) };
}));
const cells = cellsOf(grid);
const move = ATOMIC ? (to, el, before) => to.moveBefore(el, before) : (to, el, before) => to.insertBefore(el, before);

export function dress(one, name) {
  const { cell, live, stamped } = one, stamp = fronts[name].markup[one.part].content.cloneNode(true), places = [...stamp.querySelectorAll('[data-el]')], used = {};
  one.stamped = outer(stamp, places);
  cell.append(stamp);
  for (const place of places) {
    const name = place.dataset.el, el = live[name][used[name] = (used[name] ?? -1) + 1];
    el.className = place.className;
    // what is in the top layer is not moved, only its children are: a move that is not atomic would close it
    if (!el.matches('dialog, [popover], [data-part="toast"]') || el.matches('[popover] [popover]:not(:popover-open)')) move(place.parentNode, el, place);
    el.append(...place.childNodes);
    place.remove();
  }
  for (const old of stamped) old.remove();
  if (!ATOMIC && !('boardSleeps' in cell.dataset)) roll(one);
}
/** `form`: with the sheet of the plain set (the group "Form"). */
export const plain = part => whole && !!grid.querySelector(`[data-board-plain] > [data-cell="${part}"]`);
/** Does the base draw this part in this look? Its CSS is in the sheet of the form, for the field is one of the parts that a root can show alone. */
export const placed = (name, part) => !!fronts[name].markup?.[part]?.content.querySelector('[data-place]');
export const sheets = (name, form) => [...ALWAYS, fronts[name].sheet, ...form && fronts[name].form ? [fronts[name].form] : []];
/** What needed() says for the root of a change. settled() puts the whole sheets there again. */
const partly = new WeakMap(); // root -> puts the whole sheets there. Not told by the cut: that of an earlier change can be taken away in the middle of this one
function inFrame(root, name, form, shown) {
  partly.set(root, () => { partly.delete(root); root.adoptedStyleSheets = [...sheets(name, form), ...root.adoptedStyleSheets.includes(CUT) ? [CUT] : []]; });
  return needed(sheets(name, form), shown);
}
/** The sheets of an instrument in a look, or nothing when the look does not draw it. */
export const worn = (name, part) => fronts[name].worn?.[part] && [PLAYED, ...sheets(name), fronts[name].worn[part]];
/** Does a look draw this part, or this tile of the group "Form"? A look that is not here yet: nobody knows, so yes. */
export const draws = (name, part) => !fronts[name].markup || !!fronts[name].markup[part];
export const invented = name => !!fronts[name].invented;
const scripts = new WeakMap(); // root -> what stops the script of the look in it
// The board with all parts in one root: a change of look dresses the tiles that a person sees. The others cost as much again, so they wait until no other change comes, or until they
// come near; till then the browser leaves out what is in them (as in board_instruments.js). Not a tile with the focus, or with something open: it is dressed at once
const far = new Set(), out = new Set(), late = new Set(), OPEN = 'dialog[open], :popover-open';
// WebKit works out the styles of what `content-visibility` leaves out too: 1.4 s for the board in a look of the base, at each change of a sheet, and 0.12 s when what is in the tiles out of view has no box (docs/plans/tk-50/README.md).
// So there they sleep ([data-board-sleeps] in frame.css) while the sheets change, and wake a few in a frame when the board rests. The cell keeps its place. At rest none sleeps: find in page, Tab and a screen reader reach each
const SLEEPS = whole && navigator.vendor.startsWith('Apple'), asleep = new Set();
let began = false; // the parts have begun: till then what sleeps is dressed all the same, for the page has loaded with all of them
// far: the tiles that a person does not see, nor nearly. out: the cells of which nothing is seen, also when they are near. In the frame of a change both wait, so it has only what is seen (docs/plans/tk-59/README.md).
// A cell that the look before did not draw had no box, so nobody knows if it is seen now: there the tile counts
const unseen = cell => far.has(cell.parentElement) || out.has(cell) && !cell.hasAttribute('data-board-waits') && cell.parentElement.style.display !== 'none';
const mayWait = (cell, focus = grid.activeElement) => unseen(cell) && !(focus && cell.contains(focus)) && !cell.querySelector(OPEN);
function sleep(one) { asleep.add(one); one.cell.style.contentVisibility = 'hidden'; one.cell.dataset.boardSleeps = ''; }
// The tiles of a group that is not near are left out as a whole when all of them wait: the tiles themselves, some hundred with four elements each, were 15 % of a change with `thread` in view. The group keeps its height (frame.css).
// Its tiles have no box then, and that tells the observers nothing new: they were far, and stay so till the group is back. It comes back when a person comes near it, and with the pause
const groups = whole && !SLEEPS ? [...grid.querySelectorAll('[data-board-tiles]')].map(at => ({ at, own: cells.filter(one => at.contains(one.cell)) })) : [], farGroups = new Set();
const back = at => { if (at.style.contentVisibility) at.style.contentVisibility = ''; };
/** All groups are back: before a key goes on to a name of a tile or opens the search of the browser, and before a script goes to a tile. */
export const allBack = () => { for (const { at } of groups) back(at); };
if (groups.length) for (const type of ['keydown', 'beforeprint']) addEventListener(type, allBack, { capture: true });
function overtake(list) {
  for (const { cell } of list) back(cell.parentElement.parentElement);
  if (!list.length) return;
  partly.get(grid)?.(); // these are not in the drawings of the frame
  // what had no box begins with no transition, and the sheet of the cut would be two more rounds over all
  if (!SLEEPS) atOnce(grid);
  const undressed = list.filter(one => late.delete(one));
  for (const one of undressed) dress(one, now.theme);
  for (const one of list) { asleep.delete(one); one.cell.style.contentVisibility = ''; delete one.cell.dataset.boardSleeps; }
  if (SLEEPS) for (const one of list) roll(one);
  if (!undressed.length) return;
  scripts.get(grid)?.();
  scripts.set(grid, starts(grid, now.theme));
}
const waiting = () => [...SLEEPS ? asleep : late];
let waking = 0;
/** All that sleeps wakes, four at a time and for 60 ms of a frame, so that a hand is answered in between. A new change takes its place. */
function wake() {
  const mine = ++waking, more = () => {
    if (mine !== waking) return;
    // while the colours of the host fade, as in esc with another mode, each frame asks all that is awake for its styles
    const until = host.getAnimations().some(a => a instanceof CSSTransition) ? 0 : performance.now() + 60;
    while (asleep.size && performance.now() < until) { overtake([...asleep].slice(0, 4)); host.offsetHeight; } // the read has the browser work them out now, so the time counts them
    if (asleep.size) requestAnimationFrame(() => setTimeout(more));
  };
  more();
}
/** Tells `meet` which of these a person sees, or nearly: `ahead` is how much of a screen further, and 0 is only what is seen. What stands behind the bar at the foot of a phone is not seen: with it a change of look dressed one tile more. */
export function inSight(all, meet, ahead = .1) {
  const bar = document.getElementById('bar'), covered = () => bar && getComputedStyle(bar).position === 'fixed' ? `${(ahead ? 16 : 0) - bar.offsetHeight}px` : `${ahead * 100}%`;
  let seen, foot;
  const watch = () => { const now = covered(); if (now === foot) return; foot = now; seen?.disconnect(); seen = new IntersectionObserver(meet, { rootMargin: `${ahead * 100}% 0px ${now}` }); for (const one of all) seen.observe(one); };
  watch();
  addEventListener('resize', watch);
}
if (SLEEPS) {
  // the page comes with all tiles, and each part that begins would ask for the styles of all of them: so they sleep from the first line on. Their places are read when none has a box
  for (const one of cells) if (!one.cell.querySelector(OPEN)) sleep(one);
  const near = cells.filter(({ cell }) => { const { top, bottom } = cell.parentElement.getBoundingClientRect(); return bottom > -innerHeight * .1 && top < innerHeight * 1.1; });
  overtake(near);
  // a key that goes on to the next field, or that opens the search or the print of the browser, finds all of them, also in the second in which they wake
  addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'F3' || e.metaKey || e.ctrlKey) overtake(waiting()); }, { capture: true });
  addEventListener('beforeprint', () => overtake(waiting()));
}
if (whole) {
  // a tile that the look of now does not draw has no box: it is not far, for the next look can put it in view
  inSight(cells.map(one => one.cell.parentElement), list => {
    const came = new Set();
    for (const { target, isIntersecting, boundingClientRect } of list) if (isIntersecting || !boundingClientRect.height) { far.delete(target); came.add(target); } else far.add(target);
    overtake(waiting().filter(one => came.has(one.cell.parentElement)));
  });
  inSight(groups.map(one => one.at), list => { for (const { target, isIntersecting } of list) if (isIntersecting) { farGroups.delete(target); back(target); } else farGroups.add(target); });
  inSight(cells.map(one => one.cell), list => { for (const { target, isIntersecting } of list) if (isIntersecting) out.delete(target); else out.add(target); overtake(waiting().filter(one => !unseen(one.cell))); }, 0);
}
/** A root in another look. The live elements move to their new places; the focus and the caret stay. Nothing moves in the frame of the change: settled() ends that. */
export function wear(root, cells, name, form) {
  form ||= cells.some(one => placed(name, one.part));
  const focus = root.activeElement, caret = focus?.matches('input[type="text"], input[type="password"], input[type="search"], textarea') && [focus.selectionStart, focus.selectionEnd, focus.selectionDirection];
  const all = whole && root === grid, hold = new Set(all ? cells.filter(one => draws(name, one.part) && mayWait(one.cell, focus)) : []);
  if (all) waking++;
  root.adoptedStyleSheets = [...inFrame(root, name, form, cells.filter(one => !hold.has(one) && draws(name, one.part)).map(one => one.cell)), CUT];
  for (const el of [...root.children]) if (el.matches('style, link')) el.remove();
  scripts.get(root)?.();
  if (all) { late.clear(); if (began) asleep.clear(); }
  for (const one of cells) {
    const { cell, part } = one, has = draws(name, part), wait = hold.has(one);
    cell.toggleAttribute('data-board-seen', !wait && has && placed(name, part));
    if (all) {
      // a part that waits for its drawing in this look (ui/lib/undrawn.json) keeps its tile and says so; what a look leaves out for good stays away
      const note = cell.parentElement.querySelector('[data-board-undrawn]');
      cell.parentElement.style.display = has || note ? '' : 'none'; if (wait && SLEEPS) sleep(one); else if (!asleep.has(one)) { cell.style.contentVisibility = wait ? 'hidden' : ''; delete cell.dataset.boardSleeps; }
      if (note) { cell.toggleAttribute('data-board-waits', !has); note.style.display = has ? 'none' : ''; }
    }
    if (wait) late.add(one); else if (has) dress(one, name);
  }
  // the names of the tiles stand in the page (slot): the group of the one that has the focus stays
  const named = all && document.activeElement?.closest?.('#grid > [slot]')?.assignedSlot;
  if (all) for (const { at, own } of groups) if (farGroups.has(at) && !(named && at.contains(named)) && own.every(one => hold.has(one) || !draws(name, one.part) && far.has(one.cell.parentElement))) at.style.contentVisibility = 'hidden'; else back(at);
  scripts.set(root, starts(root, name));
  if (focus && root.activeElement !== focus) { focus.focus({ preventScroll: true }); if (caret) focus.setSelectionRange(...caret); }
}
export const settled = (root, name, form) => { partly.get(root)?.(); if (root.adoptedStyleSheets.includes(CUT)) root.adoptedStyleSheets = sheets(name, form || [...root.querySelectorAll('[data-cell]')].some(cell => placed(name, cell.dataset.cell))); };
/** The same for the mode alone. */
export function atOnce(root) {
  const put = (...cut) => { root.adoptedStyleSheets = [...root.adoptedStyleSheets.filter(s => s !== CUT), ...cut]; };
  put(CUT);
  requestAnimationFrame(() => setTimeout(put));
}
/** The page does not scroll behind an open sheet of this root. */
export const lock = root => { for (const sheet of root.querySelectorAll('dialog')) new MutationObserver(() => page.toggleAttribute('data-sheet-open', sheet.matches('dialog:modal'))).observe(sheet, { attributeFilter: ['open'] }); };

// ---- the swap
const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', picked = {};
/** What is on: the look, the mode, and the part that is shown in all looks (board_compare.js). */
export const now = { theme: dressed, mode: host.dataset.mode, part: null, seed };
/** Called after each show(), with true when the look is another one. */
export const after = [];
// a look opens in the mode that its app has; with both, in the mode of the system. The mode that a person picks for a look stays with it
const modeOf = name => { const has = ['light', 'dark'].filter(m => !fronts[name].new.modes.includes(m)); return picked[name] ?? (has.length === 1 ? has[0] : system); };
export const address = () => `?${new URLSearchParams({ theme: now.theme, mode: now.mode, ...now.part && { part: now.part }, ...(throws(now.theme) || now.part && Object.keys(fronts).some(throws)) && { seed } })}${location.hash}`;
export const stay = () => { try { history.replaceState(history.state, '', address()); } catch { /* a frame with no address of its own */ } };

/** Calls `then` when no other change came for a pause, that begins with the frame that shows the change. From the tap on, a frame that is late takes the pause away: all that waits was drawn in that same frame,
    which made it as long as ten, and the next one too (docs/plans/tk-44/README.md). */
export function rested(then) {
  let mine = 0, rest;
  return () => {
    const one = ++mine;
    clearTimeout(rest);
    requestAnimationFrame(() => setTimeout(() => { if (one === mine) rest = setTimeout(then, PAUSE); }));
  };
}
const calm = rested(() => {
  allBack();
  if (SLEEPS) wake(); else overtake([...late]);
  const under = document.getElementById('under'), front = fronts[now.theme];
  if (under && front.under && below !== now.theme) { under.innerHTML = front.under; below = now.theme; }
});
let turn = 0, below = dressed, fresh = true;
function show(theme, mode = now.part ? now.mode : modeOf(theme)) {
  const front = fronts[theme], other = theme !== now.theme, swap = other || (still.isConnected && !!front.sheet);
  // the first mode does not fade in
  if (fresh && !swap && mode !== host.dataset.mode) atOnce(grid);
  fresh = false;
  const was = host.dataset.mode;
  host.dataset.mode = page.dataset.mode = mode;
  if (swap) wear(grid, cells, theme, whole);
  else if (SLEEPS && mode !== was) { waking++; for (const one of cells) if (mayWait(one.cell)) sleep(one); }
  Object.assign(now, { theme, mode });
  for (const item of items) item.setAttribute('aria-checked', item.value === theme);
  // the place of the plate, in the group that has the look
  for (const group of bar.children) { const at = [...group.querySelectorAll('.switch')].findIndex(item => item.value === theme); group.toggleAttribute('data-on', at >= 0); if (at >= 0) group.style.setProperty('--i', at); }
  document.getElementById('mode').setAttribute('aria-pressed', mode === 'dark');
  seedShown();
  stay();
  for (const follow of after) follow(other);
  hook.shown?.({ theme, mode });
  // what makes the browser work out all styles again waits for the frame that shows the new look: the end of the cut, and the colour of the browser's bar
  const mine = ++turn;
  requestAnimationFrame(() => setTimeout(() => {
    if (turn !== mine) return;
    // the colour is read first: after a change of the sheets the same read makes the browser work out all styles at once, 10 to 40 ms on a slow phone
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(page).getPropertyValue('--ground');
    settled(grid, theme, whole);
  }));
  // what is under the grid costs as much as half a swap, so it waits until no other swap comes
  calm();
}

let wanted = null, words = 0;
function tell(text) {
  clearTimeout(words);
  const said = document.getElementById('said');
  if (said && said.textContent !== text) said.textContent = text;
}
function settle() {
  wanted = null;
  tell('');
  for (const item of items) item.removeAttribute('aria-busy');
}
/** Show a look, now or when it is here. The last one that a person asked for wins; one that does not come leaves the board as it is. */
export function want(name, mode) {
  settle();
  if (fronts[name].sheet || name === now.theme) return show(name, mode);
  wanted = name;
  for (const item of items) if (item.value === name) item.setAttribute('aria-busy', 'true');
  words = setTimeout(() => tell(`Loading ${fronts[name].name}`), SLOW);
  load(name).then(() => { if (wanted === name) { settle(); show(name, mode); } }, error => {
    if (wanted !== name) return;
    settle();
    if (!hook.failed?.(name, error)) { tell(`${fronts[name].name} did not load. Try it again.`); words = setTimeout(() => tell(''), READ); }
  });
}

// with no script each switch is a link to the page of its look
for (const a of bar.querySelectorAll('a')) {
  const item = Object.assign(document.createElement('button'), { className: a.className, type: 'button', value: a.dataset.value });
  item.dataset.el = 'item';
  item.append(...a.childNodes);
  a.replaceWith(item);
}
bar.dataset.part = 'choice';

const first = names.includes(asked.get('theme')) ? asked.get('theme') : names[0];
if (['light', 'dark'].includes(asked.get('mode'))) picked[first] = asked.get('mode');
// the page has a look, so its switch is on while another one is on its way
if (first !== dressed && !fronts[first].sheet) show(dressed);
want(first);
mount(grid);
mount(document);
lock(grid);
// all parts have begun: the page has every tile before it says that it has loaded
began = true;
if (SLEEPS) {
  host.offsetHeight; // what is in view has its styles: so the cut can end now, and not in a round over all of them
  if (!still.isConnected) settled(grid, now.theme, whole); // the page can wear the sheet that it came with
  overtake(waiting());
}

bar.addEventListener('partchange', e => { e.preventDefault(); want(e.detail.value); });
// the look that is on sends no change: a tap on it takes back what was asked for before
bar.addEventListener('click', e => { if (wanted && e.target.closest('.switch')?.value === now.theme) settle(); });
for (const type of ['pointerover', 'pointerdown', 'focusin']) bar.addEventListener(type, e => near(e.target.closest('.switch')?.value));
document.getElementById('seed')?.addEventListener('click', e => { const button = e.target.closest('button'); if (button?.value === 'new') another(said(chance())); else if (button && seeds.length) another(seeds.pop(), true); });
document.getElementById('mode').addEventListener('partchange', e => { e.preventDefault(); picked[now.theme] = e.detail.on ? 'dark' : 'light'; show(now.theme, picked[now.theme]); });
// the keys 1 to 9 are the first looks, but not while a person types
document.addEventListener('keydown', e => {
  const at = e.composedPath()[0], name = names[e.key - 1];
  if (!name || e.ctrlKey || e.metaKey || e.altKey || at.matches?.('input:not([type="range"]), textarea, select, [contenteditable]')) return;
  want(name);
});
// the switches are behind an open sheet, so the sheet has one of its own
const next = e => e.target.closest?.('[data-el="next"]') && names[(names.indexOf(wanted ?? now.theme) + 1) % names.length];
grid.addEventListener('click', e => { const name = next(e); if (name) want(name); });
for (const type of ['pointerover', 'focusin']) grid.addEventListener(type, e => { const name = next(e); if (name) near(name); });
// iOS shows :active only when the page listens for touches
document.addEventListener('touchstart', () => {}, { passive: true });

// Each face is ready before the first tap needs it, and so is each look. A browser pays one time for each new kind of paint (letters cut by a
// gradient, a dashed line, a blur), and the first tap would wait for it: so the page draws a look one time on a copy that nobody sees or reaches.
// Its light is under half a step of a screen (.001 of 255), and it lies over the page: under it, the browser gives each tile a layer of its own as long as the copy is there, and a
// gradient is a step of colour another. With .01 and under the page all tiles changed a second after the load.
const drawn = () => new Promise(done => requestAnimationFrame(() => setTimeout(done))), warmed = new Set([dressed]);
async function warm(list) {
  list = list.filter(name => !warmed.has(name) && name !== now.theme);
  if (!list.length || !host.clientWidth) return;
  for (const name of list) warmed.add(name);
  const away = document.createElement('div'), root = away.attachShadow({ mode: 'closed' });
  away.inert = true;
  away.ariaHidden = 'true';
  away.style.cssText = `position:fixed;inset:0 auto auto 0;z-index:9;width:${host.clientWidth}px;height:100%;overflow:hidden;opacity:.001;pointer-events:none`;
  root.append(grid.querySelector('[data-board], [data-grid]').cloneNode(true));
  const copies = cellsOf(root).filter((one, i) => { const out = SLEEPS && far.has(cells[i].cell.parentElement); one.cell.toggleAttribute('data-board-sleeps', out); one.cell.style.contentVisibility = ''; return !out; });
  for (const at of root.querySelectorAll('[data-board-tiles]')) back(at);
  document.body.append(away);
  for (const name of list) {
    away.dataset.mode = modeOf(name);
    root.adoptedStyleSheets = [...sheets(name, whole || copies.some(one => placed(name, one.part))), CUT];
    // a part that this look does not draw is not there: it would stand with no CSS, and the browser counts each thing that moves, also one that nobody sees
    for (const one of copies) { const has = draws(name, one.part); one.cell.toggleAttribute('data-board-waits', !has); if (has) dress(one, name); }
    await drawn();
    await drawn();
  }
  away.remove();
}
const here = names.filter(name => fronts[name].sheet);
Promise.all(here.map(faces)).then(() => warm(here));
// the look that the page came with, as data: a swap back to it needs no network
load(dressed).then(() => { if (now.theme === dressed && still.isConnected && fronts[dressed].own) { scripts.get(grid)?.(); scripts.set(grid, starts(grid, dressed)); seedShown(); stay(); } if (now.theme === dressed) for (const follow of after) follow(false); }, () => {});
// the page stands: from here on the look moves (BEGIN in board_build.py). The size is asked for first: with it the browser has worked out the styles that the scripts changed
function begun() { requestAnimationFrame(() => requestAnimationFrame(() => { for (const id of ['grid', 'form']) { const root = document.getElementById(id)?.shadowRoot; if (root?.host.getBoundingClientRect()) root.querySelector('[data-begin]')?.remove(); } })); }
if (document.readyState === 'complete') begun(); else addEventListener('load', begun, { once: true });

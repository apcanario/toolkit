// The instruments, a group of their own after the standard parts. Each is one live part that the looks dress, as in the grid (board.js), and its look draws the hits (wear()).
// A change of look costs nothing here while the group is out of sight: it is dressed when it comes near. The sound is off until a person turns it on.
import * as handpan from './instruments/handpan.js';
import * as pad from './instruments/touch-pad.js';
import * as dial from './instruments/dial.js';
import { level } from './instruments/meter.js';
import * as grid from './instruments/step-grid.js';
import * as queue from './instruments/queued-switch.js';
import * as sphere from './instruments/sphere.js';
import * as thread from './instruments/thread.js';
import * as swap from './instruments/sphere-swap.js';
import * as card from './instruments/picked-card.js';
import * as rail from './instruments/filter-rail.js';
import * as turns from './board_turns.js';
import * as cards from './instruments/task-cards.js';
import * as roles from './instruments/role-rows.js';
import * as facets from './instruments/facets.js';
import * as ladder from './instruments/ladder.js';
import * as trail from './instruments/trail-reader.js';
import * as finds from './instruments/find-all.js';
import * as cited from './instruments/cited-answer.js';
import * as lines from './instruments/line-in-place.js';
import * as steps from './instruments/work-steps.js';
import { mount } from './core.js';
import { beds, cardOf, diary, garden, kitchen, sectionsOf } from './board_data.js';
import { finder, listUnder, piano, pottery, week } from './board_tasks.js';
import { reading } from './board_reading.js';
import { after, cellsOf, dress, hosts, inSight, instruments, lock, needed, now, rested, starts, worn } from './board.js';
import * as book from './board_book.js';
import { glide, sound, struck, tone, turned, wake } from './board_sound.js';

const LOW = { strip: 100 }; // px: a part that is low has a low tile, as wide as the page
// one place for all of them (#played, in the section #instruments), or one in each group that has some (.played: groups() of board_build.py)
const places = [...document.querySelectorAll('#played, .played')], section = document.getElementById('instruments'), KINDS = { handpan, 'touch-pad': pad, 'harmony-pad': pad, dial, 'number-drag': dial, fader: dial, 'step-grid': grid, 'queued-switch': queue, sphere, thread, 'sphere-swap': swap, 'picked-card': card, 'filter-rail': rail, radar: turns, bloom: turns, strip: turns, 'task-cards': cards, 'role-rows': roles, facets, ladder, 'trail-reader': trail, 'find-all': finds, 'cited-answer': cited, 'line-in-place': lines, 'work-steps': steps }, FIRST = 'rose', DATA = new Map([[sphere, garden], [thread, diary], [swap, () => [beds(), kitchen()]], [card, () => cardOf(beds(), FIRST)], [rail, () => ({ sections: sectionsOf(beds()) })], [cards, week], [roles, piano], [facets, finder], [ladder, pottery], ...[trail, finds, cited, lines, steps].map(kind => [kind, null])]), filled = new WeakSet();
// the parts of a book show data and make no sound: the page gives each its words one time
Object.assign(KINDS, book.KINDS);
const reads = name => name in book.KINDS;
const placeOf = name => places.find(place => place.querySelector(`:scope > [slot="${name}"]`)), names = places.flatMap(place => [...place.querySelectorAll(':scope > .played-cap')].map(cap => cap.slot)).filter(name => KINDS[name] && instruments.bare[name]), boxes = {};
for (const place of places) place.attachShadow({ mode: 'open' });
// the board stands in a page that scrolls: a swipe that begins on these two is of the page
for (const name of ['radar', 'bloom']) if (instruments.bare[name]) instruments.bare[name] = instruments.bare[name].replace('data-part=', 'data-swipe="page" data-part=');
/** What the look draws on the instrument of a cell, by the name of the cell: two instruments can be one part. It is asked again after a change of the mode: a canvas has the old colours. */
export const draw = (cell, look) => {
  const name = cell.dataset.cell, own = globalThis.switchboardLooks?.[look]?.[name], part = cell.querySelector('[data-part]'), kind = KINDS[name];
  if (reads(name)) { if (!filled.has(part)) { filled.add(part); book.show(part); } return; }
  // a part that shows data gets the garden of the page, one time. Beside each other, in the view of all looks, the balls turn only under a hand
  const inner = kind === swap ? [...part.querySelectorAll('[data-part="sphere"]')] : null;
  if (DATA.has(kind) && !filled.has(part)) { filled.add(part); if (cell.closest('[data-copy]')) for (const ball of inner ?? [part]) ball.dataset.turn = 'off'; if (kind === facets) listUnder(part); if (kind === cards) part.dataset.scroll = ''; const data = reading[name] ? null : DATA.get(kind)(); if (reading[name]) reading[name](part); else if (inner) inner.forEach((ball, i) => sphere.fill(ball, data[i])); else kind.fill(part, data); }
  if (own) for (const one of inner ?? [part]) (inner ? sphere : kind).wear(one, own);
  // the base draws it: a drawing of the look before goes
  else if (kind.wear) for (const one of inner ?? [part]) (inner ? sphere : kind).wear(one, null);
};
// the colours are properties of the host. A rule for all that is in the tile, as the one of the grid, would cost each change of look 2 ms of styles
const AT_ONCE = new CSSStyleSheet();
AT_ONCE.replaceSync(':host { transition: none !important; }');
// In that frame the years of a thread that are out of view are left out. With `auto` Chromium works out those near the box too, 17 for the 4 that one sees, in a round of their own (docs/plans/tk-45/README.md).
// None while the focus is in the list: a change of look can bring that year into view, and the rows there are not told yet. None while no year is in view: then the tile itself was out of view, and no row is told
const YEARS = new CSSStyleSheet();
YEARS.replaceSync('[data-part="thread"] [data-el="years"]:not(:focus-within):has(> [data-view="in"]) > [data-view="out"] { content-visibility: hidden !important; }');
const partly = new WeakMap(); // root -> [the sheets that it wears in the frame of a change, all of them]
/** The sheets of a look on a root, with no way there: esc holds its colours back for 0.7 s when they change, and one would see it in black and white. `seen`: it is the frame of a change of look, so the root
    wears what it needs (needed() in board.js), and the whole sheets with the end of the cut. */
export function cut(root, sheets, seen = false) {
  const few = seen ? needed(sheets, [root]) : sheets;
  partly.set(root, [few, sheets]);
  root.adoptedStyleSheets = [...few, ...root.querySelector('[data-part="thread"]') && !root.activeElement?.closest('[data-el="years"]') ? [YEARS] : [], AT_ONCE];
  // (in Safari the row that has the focus loses it while it moves, and gets it back: one that is left out could not have it)
  // one task later than the end of the cut in board.js: that one reads a colour of the page, and after a change of the sheets the read would work out these tiles too
  requestAnimationFrame(() => setTimeout(() => setTimeout(() => { if (!root.adoptedStyleSheets.includes(AT_ONCE)) return; const [few, all] = partly.get(root); root.adoptedStyleSheets = [...all, ...root.adoptedStyleSheets.filter(s => s !== AT_ONCE && s !== YEARS && !few.includes(s))]; })));
}
let roots = 0;
// a fader is heard, and its meter shows what is heard: as long as a hand moves it, and a moment more
const quiet = new WeakMap();
function show(part, at) { const meter = part.querySelector('[data-part="meter"]'); if (!meter) return; clearTimeout(quiet.get(meter)); level(meter, at); quiet.set(meter, setTimeout(level, 400, meter, 0)); }
// The clock of the page, for the grid and for the switch: a bar of eight steps. It goes while a hand is on one of them and for two bars more, and then it stands: at rest nothing moves on the page
const STEP = 240, STEPS = 8, BARS = 2, VOICES = [38, 53, 74], going = new Map(); // ms; steps in a bar; the note of each row; root -> how many steps are left
let at = 0, clock = 0;
function tick() {
  at = (at + 1) % STEPS;
  for (const [root, left] of going) {
    const part = root.querySelector('[data-part]');
    if (!left || !part?.isConnected) { going.delete(root); continue; }
    going.set(root, left - 1);
    if (part.dataset.part === 'queued-switch') { if (!at) queue.bar(part); continue; }
    grid.now(part, at);
    part.querySelectorAll('[data-el="row"]').forEach((row, i) => { if (row.querySelectorAll('[data-el="step"]')[at].ariaPressed === 'true') tone(VOICES[i], 0.5); });
  }
  if (!going.size) { clearInterval(clock); clock = 0; }
}
function go(root) { going.set(root, STEPS * BARS); clock ||= setInterval(tick, STEP); }
/** The card alone on its tile: a near thing is the next one, and a card that a person closed is there again a moment later. */
function deal(part, { phase, id }) { if (phase === 'go') card.show(part, cardOf(beds(), id)); else if (phase === 'back') setTimeout(() => { if (part.isConnected && card.shown(part) === null) card.fill(part, cardOf(beds(), FIRST)); }, 1500); }
/** The hits of a root, its fingers on a pad and what a dial says make the sound of the page. A step and a switch let its clock go; a radar and a bloom have a music of their own (board_turns.js), and nobody can touch a strip, so a tap on its tile lets it go. What shows data makes no sound. */
export const listen = at => { const id = ++roots; for (const cell of at.querySelectorAll('[data-cell="strip"]')) cell.addEventListener('pointerdown', () => turns.go(cell.querySelector('[data-part]'))); at.addEventListener('partchange', e => { if (e.target.dataset.part === 'picked-card') return deal(e.target, e.detail); if (reads(e.target.closest('[data-cell]').dataset.cell) || DATA.has(KINDS[e.target.closest('[data-cell]').dataset.cell])) return; if (KINDS[e.target.closest('[data-cell]').dataset.cell] === turns) turns.touched(e.target, e.detail); else if ([grid, queue].includes(KINDS[e.target.closest('[data-cell]').dataset.cell])) { if (e.detail.phase !== 'turn') go(at); } else if (e.detail.strength) struck(e.detail); else if (e.detail.phase) glide(`${id} ${e.target.closest('[data-cell]').dataset.cell}`, e.detail); else if (KINDS[e.target.closest('[data-cell]').dataset.cell] === dial) { turned(e.target.dataset.form, e.detail); show(e.target, e.detail.at); } }); };
/** The cell of an instrument, for a copy. */
export const cellOf = name => boxes[name]?.shadowRoot.querySelector('[data-cell]');
export const isPlayed = name => names.includes(name);
/** The tile of an instrument, with its name under it. */
export const tileOf = name => boxes[name]?.parentElement;

if (names.length) {
  // each has a shadow root of its own: a look has one style sheet for each, and a class of one must not change another
  const FULL = new CSSStyleSheet();
  FULL.replaceSync('[data-cell] { height: 100%; }');
  // the greys of the page end at the tile: it reads none of them, and with a new mode the browser would work out each node of all tiles again, for each inherits them. The sheet of the look comes after this one
  const OWN = new CSSStyleSheet();
  OWN.replaceSync(':host { --ground: initial; --plate: initial; --bar: initial; --text: initial; --quiet: initial; --edge: initial; }');
  // three small ones share the place of a large one, when the page says --trio: 1 (page.css): two beside each other, and the number over the whole width. Another page (ui/docs/) has a tile for each
  const SMALL = ['dial', 'fader', 'number-drag'], share = SMALL.every(name => names.includes(name)) && getComputedStyle(placeOf('dial')).getPropertyValue('--trio').trim() === '1', trio = document.createElement('div');
  trio.style.cssText = 'display:grid;grid-template:minmax(0,1fr) 174px/repeat(2,minmax(0,1fr));gap:16px 10px;height:470px;min-width:0';
  for (const name of names) {
    const small = share && SMALL.includes(name), item = document.createElement('div'), box = document.createElement('div'), cell = document.createElement('div'), slot = document.createElement('slot');
    // out of view a tile costs a change of look nothing: with eight of them the styles alone took 19 ms more each time. Its size is of the page, so nothing moves
    // the height is that of a large tile, of a low one, or of its row in the trio
    item.style.cssText = 'scroll-margin-top:64px;display:grid;grid-template:minmax(0,1fr) 24px/minmax(0,1fr);gap:6px;min-width:0;contain:strict;content-visibility:auto;' + (small ? name === 'number-drag' ? 'grid-column:1/-1' : '' : LOW[name] ? `height:${LOW[name] + 30}px;grid-column:1/-1` : 'height:calc(var(--tile) + 30px)');
    cell.dataset.cell = slot.name = name;
    cell.innerHTML = instruments.bare[name];
    box.attachShadow({ mode: 'open' }).append(cell);
    item.append(box, slot);
    const root = placeOf(name).shadowRoot;
    if (small && !trio.isConnected) root.append(trio);
    (small ? trio : root).append(item);
    boxes[name] = box;
  }
  // on the page the three are one music
  turns.begin(Object.values(boxes).flatMap(box => [...box.shadowRoot.querySelectorAll('[data-part="radar"], [data-part="bloom"], [data-part="strip"]')]));
  const all = Object.values(boxes), cells = all.flatMap(box => cellsOf(box.shadowRoot).map(one => ({ ...one, box })));
  hosts.push(() => all);
  let near = false, stale = true, struckAt = -Infinity;
  const inView = new Set();
  /** One instrument in the look of now. seen: in the frame of the change. */
  const put = (one, seen) => {
    one.cell.style.contentVisibility = '';
    one.box.dataset.mode = now.mode;
    if (one.on !== now.theme) {
      // Safari has no moveBefore: the node that has the focus moves to its new place and loses it (as in show() of board.js)
      const at = one.box.shadowRoot, focus = at.activeElement;
      cut(at, [OWN, ...worn(now.theme, one.part), FULL], seen); one.stop?.(); one.box.dataset.seed = now.seed; dress(one, now.theme); one.stop = starts(at, now.theme); one.on = one.box.dataset.wears = now.theme;
      if (focus && at.activeElement !== focus) focus.focus({ preventScroll: true });
    }
    draw(one.cell, now.theme);
  };
  const calm = rested(() => { for (const one of cells) { one.cell.style.contentVisibility = ''; one.box.dataset.mode = now.mode; } if (!stale) for (const one of cells) if (worn(now.theme, one.part) && !inView.has(one.box)) put(one); });
  const show = () => {
    if (!near) { stale = true; return; }
    stale = false;
    const drawn = cells.filter(one => worn(now.theme, one.part));
    for (const place of places) place.dataset.mode = now.mode; // a tile gets its mode with its look: one that waits keeps both
    // the hits of the look before end here. The question alone makes the browser work out all styles, in the middle of a change: it is asked only when somebody played
    if (drawn.some(one => one.on !== now.theme) && performance.now() - struckAt < 5000) for (const box of all) for (const a of box.shadowRoot.getAnimations()) a.cancel();
    for (const one of cells) one.box.parentElement.style.display = drawn.includes(one) ? 'grid' : 'none';
    if (section) section.hidden = !drawn.length;
    else for (const place of places) {
      const none = !drawn.some(one => placeOf(one.part) === place), name = document.getElementById(place.slot.replace('played-', 'group-'));
      place.hidden = none;
      if ('boardPlay' in name.dataset) name.hidden = none; // the group has nothing else
    }
    // those that a person sees change in the frame of the page. The others cost as much again, so they wait until no other change comes, or until they come into view
    // while they wait the browser leaves out what is in them: a new mode changes the greys of the page, and it would work out each node that inherits them, two screens far. Not the one that has the focus: it would lose it
    for (const one of drawn) if (inView.has(one.box)) put(one, true); else if (!one.box.shadowRoot.activeElement) one.cell.style.contentVisibility = 'hidden';
    calm();
  };
  const meet = list => { for (const { target, isIntersecting } of list) if (!isIntersecting) inView.delete(target); else { inView.add(target); const one = cells.find(c => c.box === target); one.cell.style.contentVisibility = ''; if (!stale && (one.on !== now.theme || one.box.dataset.mode !== now.mode) && worn(now.theme, one.part)) put(one); } };
  inSight(all, meet);
  after.push(show);
  // one screen before it is seen
  const close = new Set(), coming = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) if (isIntersecting || target.hidden) close.add(target); else close.delete(target); near = close.size > 0; if (near && stale) show(); }, { rootMargin: '60% 0px' });
  for (const place of section ? [section] : places) coming.observe(place);
  // a canvas that had no colours while it was out of view is drawn when it comes in
  const coloured = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) if (isIntersecting && !stale) for (const one of cells) if (one.on === now.theme && placeOf(one.part) === target) draw(one.cell, now.theme); });
  for (const place of places) coloured.observe(place);
  for (const box of all) { mount(box.shadowRoot); listen(box.shadowRoot); lock(box.shadowRoot); }
  for (const place of places) place.shadowRoot.addEventListener('partchange', () => { struckAt = performance.now(); });
  // one sound for the page, with a switch at each place that has parts that sound
  const buttons = document.querySelectorAll('#sound, .sound');
  for (const button of buttons) button.addEventListener('click', () => { const on = sound(!sound()); for (const one of buttons) one.setAttribute('aria-pressed', on); });
  for (const type of ['pointerup', 'keydown']) addEventListener(type, wake, true);
}

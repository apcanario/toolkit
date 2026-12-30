// Trail reader: one place where a page is read. A link in the page opens the next one, a button goes back through what was read, each page at the place where it was left. What is beside the reader, a list or a map, stays and can be tapped.
// The library keeps the way; the app draws a page. It never asks for a page itself and never writes an address.
//   import { fill, open } from './instruments/trail-reader.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { draw(id, body) { body.append(…); return { name: 'White bread', kind: 'Dough' }; }, words });
//   list.addEventListener('click', e => open(part, e.target.value, { opener: e.target }));   the back of a phone: if (!back(part)) close(part);
import { all, define, give, isOff, named, send, set } from '../core.js';
import { make, tell } from './make.js';

const PART = 'trail-reader', STEPS = 50, HEAD = 'h1, h2, h3, h4, h5, h6'; // how many pages the way keeps
/** The English words. */
export const WORDS = { failed: 'This page did not load.' };
const worlds = new WeakMap(); // part -> { draw, words, way: [{ id, top, link }], at, opener, turn, here: is the page of `at` in view }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('trail-reader: fill() comes first'); return w; };
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const linksIn = part => all(named(part, 'body'), 'a[data-el="link"]');
/** The page that a link leads to: data-to, or what stands after the # of its address. */
const goalOf = a => { if (a.dataset.to) return a.dataset.to; const hash = (a.getAttribute('href') ?? '').split('#')[1] ?? ''; try { return decodeURIComponent(hash); } catch { return hash; } };

/** What the reader does: draw(id, body) puts a page in `body`, an element that is not in the page yet, and gives its name, or { name, kind }; now or later. */
export function fill(part, { draw, words = {} }) {
  // the same world, also for a page that is on its way: else an old page would come over a new one
  const w = worlds.get(part) ?? { part, way: [], at: null, opener: null, turn: 0, here: false };
  worlds.set(part, Object.assign(w, { draw, words: { ...WORDS, ...words } }));
  look(part);
}
/** The id of the page that is read, or null; and the ids of the way that leads back, the last one last. */
export const at = part => worldOf(part).at;
export const way = part => worldOf(part).way.map(step => step.id);

/** The page in line with what is known of it: open or not, and if there is a way back. */
function look(part) {
  const w = worlds.get(part), off = !w?.way.length, button = named(part, 'back');
  if (button) set(button, 'aria-disabled', off);
  if (!w) return;
  if (w.at === null) part.removeAttribute('data-at'); else set(part, 'data-at', w.at);
  if (part.hidden !== (w.at === null)) part.hidden = w.at === null;
}
/** Draws w.at. top and link: where a page was left; none: at its top. */
function show(w, { top = 0, link = null, button = false, quiet = false } = {}) {
  const { part } = w, turn = ++w.turn, page = document.createElement('div'), body = named(part, 'body'), root = part.getRootNode(), from = root.activeElement;
  // what is late is drawn into its own box: an old page that comes after a new one is left away, and one never sees half of a page
  const put = given => {
    if (turn !== w.turn) return;
    const { name, kind = '' } = typeof given === 'string' ? { name: given } : given ?? {}, held = root.activeElement;
    // a page that comes late does not take the focus from a person who went on to something else
    const ours = held === from || !held || held === document.body || body.contains(held);
    w.here = true;
    part.removeAttribute('aria-busy');
    body.replaceChildren(...page.childNodes);
    const head = body.querySelector(HEAD), title = name || head?.textContent.trim() || w.at;
    set(part, 'aria-label', title); say(named(part, 'kind'), kind);
    body.scrollTop = top;
    if (quiet) return;
    const left = link && linksIn(part).filter(a => goalOf(a) === link.id)[link.i];
    if (button || !ours) return tell(named(part, 'told'), title); // the focus stays on Back, so the name is said
    say(named(part, 'told'), '');
    const goal = left ?? head ?? body;
    if (goal === head) give(head, 'tabindex', -1);
    goal.focus({ preventScroll: true });
  };
  const lost = () => { page.replaceChildren(make('p', { failed: '' }, w.words.failed)); put(w.words.failed); };
  w.here = false;
  let given;
  try { given = w.draw(w.at, page); } catch (e) { queueMicrotask(() => { throw e; }); return lost(); }
  if (typeof given?.then !== 'function') return put(given);
  set(part, 'aria-busy', true);
  given.then(put, () => { if (turn === w.turn) lost(); });
}
function go(w, id, by, from, { opener, quiet } = {}) {
  const { part, turn } = w, was = w.at, to = String(id);
  if (!send(part, { id: to, from: was, by })) return false;
  if (w.turn !== turn) return true; // the listener opened another page, or closed the reader: that is newer
  if (by === 'app') { const held = part.getRootNode().activeElement; w.opener = opener ?? (part.contains(held) ? w.opener : held); }
  if (was === null) { w.way = []; named(part, 'body').replaceChildren(); say(named(part, 'kind'), ''); }
  // a page that never came is no step of the way
  else if (was !== to && w.here) { w.way.push({ id: was, top: named(part, 'body').scrollTop, link: from }); if (w.way.length > STEPS) w.way.shift(); }
  w.at = to;
  look(part);
  show(w, { quiet });
  return true;
}
/** The app opens a page, from anywhere. opener: what has the focus after the reader closes; none: what has it now. Safari gives a button that is tapped no focus, so name it. quiet: true for a page that is open from the start: the focus stays where it is, and nothing is said. */
export const open = (part, id, how) => go(worldOf(part), id, 'app', null, how);
/** One page back. false: there is none, and the app closes the reader when it likes. */
export function back(part) {
  const w = worldOf(part), { turn } = w, step = w.way.at(-1), button = part.getRootNode().activeElement === named(part, 'back');
  if (!step) return false;
  if (!send(part, { id: step.id, from: w.at, by: 'back' }) || w.turn !== turn) return true;
  w.way.pop(); w.at = step.id;
  look(part);
  show(w, { ...step, button });
  return true;
}
/** The way is forgotten, and the focus goes back to what opened the reader. */
export const close = part => shut(worldOf(part), 'app');
function shut(w, by) {
  const { part } = w, root = part.getRootNode(), held = root.activeElement, ours = !held || held === document.body || part.contains(held);
  if (w.at === null || !send(part, { id: null, from: w.at, by })) return;
  Object.assign(w, { way: [], at: null, turn: w.turn + 1 });
  part.removeAttribute('aria-busy');
  const { opener } = w, there = opener?.isConnected && opener !== document.body ? opener : opener?.id && root.getElementById(opener.id), to = there || part.parentElement?.querySelector(':scope > [data-el="beside"]')?.querySelector('a[href], button, input, summary, [tabindex="0"]'); // none that opened it: what stays beside it
  w.opener = null;
  // first the focus, then the reader goes: with nothing that has it the browser would begin at the top of the page
  if (ours && to) to.focus({ preventScroll: true });
  look(part);
}

const writes = el => el.matches?.('input, textarea, select, [contenteditable]');
define(PART, {
  sync(part) {
    if (!part.matches('aside, section, nav')) give(part, 'role', 'region');
    const body = named(part, 'body');
    if (body) give(body, 'tabindex', 0); // a page with no link in it is scrolled with keys too
    look(part);
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || e.defaultPrevented) return;
      const link = e.target.closest('a[data-el="link"]'), button = e.target.closest('button');
      if (link && named(part, 'body').contains(link)) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // a new tab is the browser's
        e.preventDefault();
        const id = goalOf(link);
        go(w, id, 'link', { id, i: linksIn(part).filter(a => goalOf(a) === id).indexOf(link) });
      } else if (button && button === named(part, 'back')) { if (!isOff(button)) back(part); } else if (button && button === named(part, 'close')) shut(w, 'close');
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || e.defaultPrevented || e.isComposing || w.at === null) return;
      const own = e.target.closest('dialog, [popover]');
      if (own && part.contains(own)) return; // a source that is open over the page closes itself
      if (e.key === 'Escape' && writes(e.target) && e.target.value) return; // the first one is of the field
      if (e.key === 'Escape' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); shut(w, 'close'); }
      // also at the first page: else the browser would leave the whole page
      if (e.key === 'ArrowLeft' && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !writes(e.target)) { e.preventDefault(); back(part); }
    },
  },
});

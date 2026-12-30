// Undo: the steps of a whole tool, back and forward, by two buttons and by the keys. The app says what a step is and how it goes back; the library holds the order, says aloud what went back, and lets the oldest step go when there are too many.
// In a field the keys are the browser's, which takes back the typing. Outside each field they take back the step of the tool. The last step of edit-list, of several-notes or of a text in text-editor is their own, and stays so.
// The W3C has no pattern for it. From memory, for its pages were not asked in this step: "On Focus" and "Status Messages" of WCAG 2.2. The rule: parts/undo.json.
import { all, define, give, isControlled, isOff, isSeen, partOf, send, set } from './core.js';

const PART = 'undo', MOST = 100, AGAIN = 150, MAC = /Mac|iP(hone|ad|od)/.test(globalThis.navigator?.platform); // steps that stay; ms: the same words go for so long and come back, so that they are heard again
const KEYS = MAC ? { back: 'Meta+Z', forward: 'Meta+Shift+Z' } : { back: 'Control+Z', forward: 'Control+Y Control+Shift+Z' }, SAID = { back: 'undone', forward: 'redone' }, END = { back: 'first', forward: 'last' };
const live = new Set(), worlds = new WeakMap(); // the parts in the page; part -> back, forward: its steps, the last one is the next to go; now: the way of the one that waits for the app; runs: the app does a step just now; since: how many are new; timer
const worldOf = el => worlds.get(el) ?? worlds.set(el, { back: [], forward: [], now: '', runs: false, since: 0, timer: 0 }).get(el);
const own = (el, name) => el.querySelector(`:scope > [data-el="${name}"]`);

/** The words of the app at the line that is heard and seen. With no kind the line is empty. */
function say(el, kind, step) {
  const line = own(el, 'said'), w = worldOf(el), text = kind && line?.dataset[kind]?.replaceAll('{step}', () => step?.words ?? '') || '';
  clearTimeout(w.timer);
  if (!line) return;
  const same = !!text && line.textContent === text;
  line.textContent = same ? '' : text;
  if (same) w.timer = setTimeout(() => { line.textContent = text; }, AGAIN);
}
/** What the buttons can do, and which step is the next one. */
function draw(el) {
  if (isControlled(el)) return;
  const w = worldOf(el);
  for (const way of ['back', 'forward']) {
    const button = own(el, way), next = w[way].at(-1);
    if (!button) continue;
    set(button, 'aria-disabled', w.now ? w.now !== way : !next);
    if (w.now === way) set(button, 'aria-busy', true); else button.removeAttribute('aria-busy');
    if (next) set(button, 'title', next.words); else button.removeAttribute('title');
  }
}
/** The oldest ones go. */
function cut(el) { const { back } = worldOf(el), most = Math.floor(Number(el.dataset.most)); back.splice(0, Math.max(0, back.length - (most > 0 ? most : MOST))); }

/** The app did something: `words` say what ("Move the title"), back() takes it back, forward() does it again. What was taken back before cannot be done again then. A call from inside a back() or a forward() is no new step, up to the first await in it. */
export function did(el, step) {
  const w = worldOf(el);
  if (w.runs) return;
  w.back.push({ words: step.words, back: () => step.back(), forward: () => step.forward() }); // its own object: an app can give one step more than one time
  w.forward.length = 0;
  w.since++;
  cut(el);
  say(el);
  draw(el);
}
/** Another piece of work: no step is left. */
export function clear(el) { const w = worldOf(el); Object.assign(w, { back: [], forward: [], now: '', since: w.since + 1 }); say(el); draw(el); }
/** The words of the steps, the next one first. */
export function stepsOf(el) { const w = worldOf(el), words = list => list.map(step => step.words).reverse(); return { back: words(w.back), forward: words(w.forward) }; }
/** One step back, as the button does it. true when it is done; a promise of it when the app gives one. */
export const back = el => go(el, 'back');
/** One step forward again. */
export const forward = el => go(el, 'forward');

const focused = () => { let at = document.activeElement; while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement; return at; };
function go(el, way) {
  const w = worldOf(el), step = w[way].at(-1);
  if (w.now || w.runs) return false; // one after the other
  if (isControlled(el)) { send(el, { way }); return false; }
  if (!step) { say(el, END[way]); return false; }
  if (!send(el, { way, words: step.words })) return false;
  const { back, since } = w, under = back.at(-1), held = focused();
  const end = good => {
    if (w.back !== back) return false; // the app has begun another piece of work meanwhile
    w.now = '';
    if (good) {
      const at = w[way].indexOf(step);
      if (at >= 0) w[way].splice(at, 1);
      // what the app did while it waited came after this one: it stays over it, and what went back then does not come again
      if (way === 'forward') { back.splice(back.indexOf(under) + 1, 0, step); cut(el); } else if (w.since === since) w.forward.push(step);
    }
    say(el, good ? SAID[way] : 'failed', step);
    draw(el);
    // the thing that had the focus went with the step, or is hidden now: the focus is not left nowhere
    if (held && !(held.isConnected && isSeen(held)) && [null, document.body, held].includes(focused())) own(el, way)?.focus({ preventScroll: true });
    return good;
  };
  let answer;
  w.runs = true;
  try { answer = step[way](); } catch (error) { reportError(error); answer = false; } finally { w.runs = false; }
  if (typeof answer?.then !== 'function') return end(answer !== false);
  w.now = way;
  draw(el);
  return answer.then(good => end(good !== false), () => end(false));
}

/** Which way does this key go? By its letter, and by its place on a keyboard with other letters. */
function wayOf(e) {
  if (e.altKey || (MAC ? !e.metaKey || e.ctrlKey : !e.ctrlKey || e.metaKey)) return '';
  const key = /^[\x21-\x7e]$/.test(e.key) ? e.key.toLowerCase() : { KeyZ: 'z', KeyY: 'y' }[e.code];
  return key === 'z' ? e.shiftKey ? 'forward' : 'back' : key === 'y' && !MAC && !e.shiftKey ? 'forward' : '';
}
/** Where a person types, and the browser knows the typing. */
const TYPED = 'textarea:not([readonly]), input:not([readonly], [type="checkbox" i], [type="radio" i], [type="range" i], [type="color" i], [type="file" i], [type="button" i], [type="submit" i], [type="reset" i], [type="image" i])';
const isTyped = one => !!one?.isContentEditable || !!one?.matches?.(TYPED);
/** A part that a person can see, in a page that is mounted, and not behind an open dialog. */
function inReach(el) {
  const root = el.getRootNode(), up = (one, box) => !!one && (one === box || up(one.parentNode ?? one.host, box));
  return el.isConnected && !!globalThis[Symbol.for('toolkit.lib.roots')]?.has(root) && isSeen(el) && !el.closest('[inert]') && [...all(document, 'dialog:modal'), ...root === document ? [] : all(root, 'dialog:modal')].every(box => up(el, box));
}
/** Whose key is it? The tool round the focus (data-of), the innermost one, or else the part that hears the whole page. */
function whose(path) {
  const here = [...live].filter(inReach), at = el => { const n = [el, el.dataset.of && el.getRootNode().getElementById(el.dataset.of)].map(one => path.indexOf(one)).filter(i => i >= 0); return n.length ? Math.min(...n) : Infinity; };
  const near = here.filter(el => at(el) < Infinity).sort((a, b) => at(a) - at(b))[0];
  return near ?? here.find(el => !el.dataset.of);
}
// on the document, and not on the root: with the focus nowhere a key does not come into a shadow root
function keydown(e) {
  const way = wayOf(e), path = e.composedPath();
  if (!way || e.defaultPrevented || e.isComposing || e.keyCode === 229 || isTyped(path[0])) return;
  const el = whose(path);
  if (!el) return;
  e.preventDefault(); // also with no step left: Chrome would take back the typing in a field that has no focus any more
  go(el, way);
}

define(PART, {
  opens(root) {
    for (const el of [...root.matches?.(`[data-part="${PART}"]`) ? [root] : [], ...all(root, `[data-part="${PART}"]`)]) {
      if (!live.size) document.addEventListener('keydown', keydown);
      live.add(el);
    }
  },
  sync(el) {
    give(el, 'role', 'group');
    for (const way of ['back', 'forward']) { const button = own(el, way); if (button) give(button, 'aria-keyshortcuts', KEYS[way]); }
    if (own(el, 'said')) give(own(el, 'said'), 'role', 'status');
    draw(el);
  },
  gone(el) { live.delete(el); clearTimeout(worldOf(el).timer); if (!live.size) document.removeEventListener('keydown', keydown); },
  on: { click(e) { const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('button'), way = button?.dataset.el; if ((way === 'back' || way === 'forward') && own(el, way) === button && !isOff(button)) go(el, way); } },
});

// Cut words: a text that is too long for its place, cut after so many lines, with a button that shows all of it. The button is there only when something is cut, in this width and this face.
// All the words stay in the page, so a screen reader and a search in the page have them. Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ . The rule: parts/cut-words.json.
import { all, define, idOf, isControlled, isOff, named, partOf, send, set } from './core.js';
import { hideIt } from './said.js';

const PART = 'cut-words', OPEN = 'data-open', ASKS = 'data-measure';
const live = new Set(), waits = new Set(), seen = new WeakMap(); // seen: part -> the element whose size is watched
let sizes, frame = 0;
/** An element of this part, and not of another one that stands in its words. */
const own = (el, name) => all(el, `[data-el="${name}"]`).find(one => one.closest(`[data-part="${PART}"]`) === el);
const cutIn = el => own(el, 'start') ?? own(el, 'words');

/** Is something cut, with the button away? Half a line: a letter that hangs below its line is no line more. */
function isCut(el) {
  const words = cutIn(el);
  el.setAttribute(ASKS, '');
  const s = getComputedStyle(words), line = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2, cut = words.scrollHeight - words.clientHeight > line / 2;
  el.removeAttribute(ASKS);
  return cut;
}
function draw(el) {
  const words = own(el, 'words'), button = own(el, 'all'), root = /** @type {any} */ (el.getRootNode()), on = el.hasAttribute(OPEN);
  if (!words || !button) return;
  set(button, 'aria-controls', idOf(words, root));
  set(button, 'aria-expanded', on);
  hideIt(named(button, 'more'), on);
  hideIt(named(button, 'less'), !on);
  // in a place that nobody sees nothing can be measured: its size tells when it is there. And a button that has the focus stays until a person goes on
  if (words.clientWidth) hideIt(button, !isCut(el) && root.activeElement !== button);
}
/** In the next frame, for a new size inside this answer would be a second one, and the browser says so as an error. */
function later(list) {
  for (const el of list) waits.add(el);
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => { for (const el of waits) if (el.isConnected && !isControlled(el)) draw(el); waits.clear(); });
}
/** The browser went to a place in what is cut: to a link that has the focus, or to a word that a person looks for. Then all of it is shown. */
function found(e) {
  const words = e.currentTarget, el = words.closest(`[data-part="${PART}"]`);
  if (el && live.has(el) && words.scrollTop > 0 && !el.hasAttribute(OPEN)) put(el, true);
}
/** Does it lie under the last line that one sees? Safari gives what is cut the place of that line, and does not go to it: so it is asked with nothing cut, before anybody sees it. */
function isUnder(words, at) {
  const high = words.clientHeight;
  words.style.setProperty('-webkit-line-clamp', 'none');
  const under = at.getBoundingClientRect().bottom - words.getBoundingClientRect().top > high + 1;
  words.style.removeProperty('-webkit-line-clamp');
  return under;
}
function watch(el) {
  const words = cutIn(el), was = seen.get(el);
  if (!sizes) {
    sizes = new ResizeObserver(list => later(list.map(one => one.target.closest(`[data-part="${PART}"]`)).filter(Boolean)));
    document.fonts?.addEventListener('loadingdone', () => later(live)); // other letters in the same place
  }
  if (was === words) return;
  forget(el);
  if (!words) return;
  sizes.observe(own(el, 'words')); // open, the start is a piece of a line and has no size
  words.addEventListener('scroll', found);
  seen.set(el, words);
  live.add(el);
}
const forget = el => { const words = seen.get(el); live.delete(el); seen.delete(el); if (words) { const box = words.closest('[data-el="words"]'); if (box) sizes.unobserve(box); words.removeEventListener('scroll', found); } };
/** Show all of it, or cut it. False: the app said no. */
function put(el, on) {
  if (!send(el, { open: on })) return false;
  el.toggleAttribute(OPEN, on);
  draw(el);
  return true;
}

define(PART, {
  sync(el) { watch(el); draw(el); },
  gone: forget,
  on: {
    click(e) {
      const el = partOf(e, PART), button = el && e.target.closest('[data-el="all"]'), on = el && !el.hasAttribute(OPEN);
      if (!button || !el.contains(button) || isOff(button)) return;
      // shut, all that is below comes up: the button is not left over the edge of the window
      if (put(el, on) && !on) button.scrollIntoView({ block: 'nearest' });
    },
    focusin(e) {
      const el = partOf(e, PART), words = el && own(el, 'words');
      if (live.has(el) && words !== e.target && words?.contains(e.target) && !el.hasAttribute(OPEN) && isUnder(cutIn(el), e.target)) put(el, true);
    },
    focusout(e) { const el = partOf(e, PART); if (el && !isControlled(el) && e.target.dataset?.el === 'all') later([el]); },
  },
});

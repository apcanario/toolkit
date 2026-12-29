// Breadcrumbs: where the page stands, and the way back up, in one line that never becomes two. When there is no room the links in the middle fold into a box at one button: the same list in both places, so each link stands in the page one time.
// The box is of hang.js: its place, Escape, the focus back. Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/. The rule: parts/breadcrumbs.json.
import { all, define, idOf, isControlled, named, partOf, set } from './core.js';
import { hide, isOpen, listens } from './hang.js';
import { address, has, needs, node } from './markup.js';
import { wordsFor } from './plural.js';

const PART = 'breadcrumbs', FOLD = `[data-part="${PART}"] [data-el="fold"]`, AWAY = 'data-away', ASKS = 'data-asks', CUT = 'data-cut';
const widths = new WeakMap(), shared = listens(FOLD);
/** The list in the middle and its button. With no button it stays in the line. */
const pairOf = el => { const box = named(el, 'fold'), button = box?.id && all(el, `[data-el="open"][popovertarget="${CSS.escape(box.id)}"]`)[0]; return button ? [box, button] : null; };
function fold(box, button, on) {
  if (box.hasAttribute('popover') !== on) { if (on) box.setAttribute('popover', ''); else box.removeAttribute('popover'); }
  if (button.hasAttribute(AWAY) === on) button.toggleAttribute(AWAY, !on);
}
/** Does the line stand out of its place, when no word in it is cut? */
function isOver(el) {
  const path = named(el, 'path');
  el.toggleAttribute(ASKS, true);
  const { left, right } = path.getBoundingClientRect(), over = [...path.children].some(one => { const r = one.getBoundingClientRect(); return r.width > 0 && (r.left < left - .5 || r.right > right + .5); });
  el.toggleAttribute(ASKS, false);
  return over;
}
/** In one go, before the browser draws: nobody sees a step of it. */
function fit(el) {
  const pair = pairOf(el), wide = el.clientWidth;
  if (isControlled(el) || !el.getClientRects().length) return;
  // with the box open and the same room nothing is asked: to ask is to close it
  if (pair?.[0].hasAttribute('popover') && isOpen(pair[0]) && widths.get(el) === wide) return;
  widths.set(el, wide);
  el.toggleAttribute('data-row', true); // from now on it is one line: with no script it is as many as it needs
  if (!pair) { el.toggleAttribute(CUT, isOver(el)); return; }
  const [box, button] = pair, at = el.getRootNode().activeElement, held = !!at && (box.contains(at) || button === at);
  fold(box, button, false);
  if (isOver(el)) fold(box, button, true);
  const on = box.hasAttribute('popover');
  el.toggleAttribute(CUT, on && isOver(el));
  set(button, 'aria-expanded', on && isOpen(box));
  // the focus stays with these links
  if (held && on !== (button === at)) (on ? button : box.querySelector('a[href]'))?.focus({ preventScroll: true });
}

/** The line from the pages over this one, the top one first. What stands between the first step and the last two folds when there is no room. */
export function make({ name, steps, here, between }) {
  needs(PART, { name, steps }, 'name', 'steps');
  const step = (...in_) => node('li', { 'data-el': 'step' }, ...in_), link = one => { needs(PART, one, 'words'); return step(node('a', { 'data-el': 'link', href: address(one.href) }, one.words)); };
  const last = has(here) ? 1 : 2, middle = between == null ? [] : steps.slice(1, -last), after = steps.slice(1 + middle.length), line = steps.slice(0, 1).map(link);
  if (middle.length) {
    const box = node('ol', { 'data-el': 'fold' }, middle.map(link)), forms = typeof between === 'object' ? between : { other: between };
    // the form for the number: plural.js reads it from attributes
    const words = wordsFor(node('i', Object.fromEntries(Object.entries(forms).map(([form, text]) => [`data-${form === 'other' ? 'text' : form}`, text]))), middle.length);
    needs(PART, { between: words }, 'between');
    line.push(step(node('button', { type: 'button', 'data-el': 'open', popovertarget: idOf(box, document), 'aria-label': words, 'aria-expanded': 'false', 'data-away': true }), box));
  }
  return node('nav', { 'data-part': PART, 'data-el': PART, 'aria-label': name },
    node('ol', { 'data-el': 'path' }, line, after.map(link), has(here) ? step(node('span', { 'data-el': 'here', 'aria-current': 'page' }, here)) : null));
}

const seen = new WeakSet(), waits = new Set();
let sizes, frame = 0;
/** A new width of the line or of a step in it: a face that comes in, the dense size. In the next frame, for a new size inside this answer would be a second one, and the browser says so as an error. */
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(target.closest(`[data-part="${PART}"]`)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) fit(one); waits.clear(); });
  });
  for (const one of [el, ...named(el, 'path').children]) if (!seen.has(one)) { seen.add(one); sizes.observe(one); }
}

define(PART, {
  sync(el) { fit(el); watch(el); },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      // a link goes to another place: the box is out of its way, also when the router of an app took the click
      const box = partOf(e, PART) && e.target.closest(`${FOLD}[popover]`);
      if (box && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target.closest('a[href]')) hide(box);
    },
  },
});

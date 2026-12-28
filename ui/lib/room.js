// Room: what page-head and form-steps do in the same way. No part of its own: ui/take.py brings it with the two.
// One element (data-el="fold") is a part of the page where there is room for it, and a box that its button (data-el="open") opens where there is none. So each thing in it stands in the page one time. The box is of hang.js: its place, Escape, the focus back.
import { all, isControlled, named, set } from './core.js';
import { isOpen } from './hang.js';

const AWAY = 'data-away', CAN = 'a[href], button:not(:disabled)';
const widths = new WeakMap();
/** The box and its button, in `el`: what holds the two and no other part. With no button it stays in the page. */
const pairOf = el => { const box = el && named(el, 'fold'), button = box?.id && all(el, `[data-el="open"][popovertarget="${CSS.escape(box.id)}"]`)[0]; return button ? [box, button] : null; };
function put(box, button, on) {
  if (box.hasAttribute('popover') !== on) { if (on) box.setAttribute('popover', ''); else box.removeAttribute('popover'); }
  if (button.hasAttribute(AWAY) === on) button.toggleAttribute(AWAY, !on);
}
/** Fold it or not. place: the element of the part that holds the box and its button. isOver(el): is there no room, with all of it in the page? In one go, before the browser draws: nobody sees a step of it. goal(box): what takes the focus when the box is in the page again. */
export function fit(el, place, isOver, goal = box => box.querySelector(CAN)) {
  const pair = pairOf(place), wide = el.clientWidth;
  if (!pair || isControlled(el) || !el.getClientRects().length) return; // with no button for it all of it stays, in as many lines as it needs
  // with the box open and the same room nothing is asked: to ask is to close it
  if (pair[0].hasAttribute('popover') && isOpen(pair[0]) && widths.get(el) === wide) return;
  widths.set(el, wide);
  el.toggleAttribute('data-row', true); // from now on it is one line: with no script it is as many as it needs
  const [box, button] = pair, at = el.getRootNode().activeElement, held = !!at && (box.contains(at) || button === at);
  put(box, button, false);
  if (isOver(el)) put(box, button, true);
  const on = box.hasAttribute('popover');
  set(button, 'aria-expanded', on && isOpen(box));
  // the focus stays with what is in it
  if (held && on !== (button === at)) (on ? button : goal(box))?.focus({ preventScroll: true });
}
/** Follows the width of a part of this kind, and of what `inner(el)` gives: a face that comes in, a longer word, the dense size. */
export function follows(name, inner, again) {
  const seen = new WeakSet(), waits = new Set();
  let sizes, frame = 0;
  return el => {
    // in the next frame, for a new size inside this answer would be a second one, and the browser says so as an error
    sizes ??= new ResizeObserver(records => {
      for (const { target } of records) { if (target.isConnected) waits.add(target.closest(`[data-part="${name}"]`)); else { sizes.unobserve(target); seen.delete(target); } }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) again(one); waits.clear(); });
    });
    for (const one of [el, ...inner(el)]) if (!seen.has(one)) { seen.add(one); sizes.observe(one); }
  };
}

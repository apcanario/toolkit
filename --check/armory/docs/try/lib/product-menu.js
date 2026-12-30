// Product menu: a button in the head of an app that opens a list of the other products of the same firm, and a link leads there. Links in a nav, and no menu in the sense of ARIA: the Tab key goes through them.
// The box is a native popover; its place, Escape and the focus back are of hang.js. Here: a link closes it, and the products that one seldom needs come after a press.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ . The rule: parts/product-menu.json.
import { all, define, give, idOf, isControlled, named, partOf, send, set } from './core.js';
import { hide, isOpen, listens } from './hang.js';

const PART = 'product-menu', MINE = `[data-part="${PART}"]`, BOX = `${MINE} [data-el="box"]`, NOW = '[aria-current]:not([aria-current="false"])', shared = listens(BOX), whole = new WeakSet(); // the parts whose rest a person asked for, until it opens again
let held = false; // Enter went down in the box: held, it follows no link
/** The rest is away behind its button, but for a product of now that is in it: nobody looks for where they are. */
function fold(el) {
  const rest = named(el, 'rest'), more = named(el, 'more');
  if (!rest || !more) return;
  const on = whole.has(el) || !!rest.querySelector(NOW);
  if (rest.hidden === on) rest.hidden = !on;
  if (more.hidden !== on) more.hidden = on;
}

define(PART, {
  sync(el, root) {
    const box = named(el, 'box'), button = named(el, 'opener');
    if (!box || !button) return;
    if (!root.getElementById(button.getAttribute('popovertarget'))) set(button, 'popovertarget', idOf(box, root));
    if (button.hasAttribute('aria-label') && !box.hasAttribute('aria-labelledby')) give(box, 'aria-label', button.getAttribute('aria-label'));
    set(button, 'aria-expanded', isOpen(box));
    fold(el);
  },
  on: {
    ...shared,
    beforetoggle(e, root) {
      shared.beforetoggle(e, root);
      const el = e.target.matches?.(BOX) && e.newState === 'open' && !e.defaultPrevented && e.target.closest(MINE);
      if (el && whole.delete(el) && !isControlled(el)) fold(el);
    },
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART), box = el && named(el, 'box');
      if (!box?.contains(e.target)) return;
      // a link in a tab of its own leaves the box as it is. Else it is out of the way, also when the router of an app took the click
      if (e.target.closest('a[href]')) { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) hide(box); return; }
      if (!e.target.closest('[data-el="more"]') || e.defaultPrevented) return;
      const go = send(el, { all: true }), first = () => all(named(el, 'rest'), 'a[href]')[0]?.focus();
      if (go) { whole.add(el); fold(el); first(); } else if (isControlled(el)) requestAnimationFrame(first);
    },
    // a key that is held opens the box, or shows the rest, one time. It follows no link that came under it
    keydown(e) {
      if (e.key !== 'Enter') return;
      const el = partOf(e, PART);
      if (!e.repeat) held = !!el; else if (held) e.preventDefault();
    },
  },
  gone(el) { whole.delete(el); },
});

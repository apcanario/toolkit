// Popover: a box that hangs on its button, with anything in it, while the page stays in use. A native popover: the browser opens it, closes it on a click outside, and the Tab key goes from the button into it.
// The library finds its place (hang.js), names it, says at the button if it is open, and gives the focus back. The rule: parts/popover.json.
import { define, give, idOf, isControlled, named, set, within } from './core.js';
import * as hang from './hang.js';

const { boxOf, isOpen, listens } = hang;
/** Open it in code, at a button or at anything with getBoundingClientRect(). */
export const show = hang.show;
/** Close it; the focus goes back. */
export const hide = hang.hide;

define('popover', {
  sync(el, root) {
    const head = named(el, 'heading');
    if (head && !el.hasAttribute('aria-label') && !root.getElementById(el.getAttribute('aria-labelledby') ?? '')) set(el, 'aria-labelledby', idOf(head, root));
    give(el, 'role', 'dialog');
  },
  opens(el, root) {
    for (const button of within(el, '[popovertarget]')) { const box = boxOf(button, 'popover', root); if (box && !isControlled(box)) { give(button, 'aria-haspopup', 'dialog'); give(button, 'aria-expanded', isOpen(box)); } }
  },
  on: listens('popover'),
});

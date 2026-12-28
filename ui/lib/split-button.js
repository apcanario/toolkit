// Split button: one main action, and beside it an arrow that opens the other ways to do the same thing. Two buttons and two stops of the Tab key.
// The menu is menu.js with all its keys; hang.js hangs it on both buttons, and not on the arrow alone. Here is what neither does: while the main action is busy the arrow is off, or a person does the same thing twice.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ and the combo button of Carbon. The rule: parts/split-button.json.
import { define, isOff, named, set } from './core.js';
import { boxOf, hide, isOpen } from './hang.js';
import './menu.js';

const WAITS = 'data-waits'; // on an arrow that this file turned off: the app's own "off" stays. In the markup, so it is there too when the app draws the part again

define('split-button', {
  sync(el, root) {
    const more = named(el, 'more'), menu = boxOf(more, 'menu', root), busy = named(el, 'main')?.getAttribute('aria-busy') === 'true';
    if (!more) return;
    if (busy && !isOff(more)) { set(more, WAITS, ''); set(more, 'aria-disabled', true); } else if (!busy && more.hasAttribute(WAITS)) for (const name of [WAITS, 'aria-disabled']) more.removeAttribute(name);
    if (busy && menu && isOpen(menu)) hide(menu);
  },
});

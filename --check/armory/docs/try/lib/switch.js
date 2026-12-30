// Switch: a native button with the role switch. A tap, Enter and Space turn it at once.
import { define, give, partOf, turn } from './core.js';

define('switch', {
  sync(el) { give(el, 'role', 'switch'); give(el, 'aria-checked', false); },
  on: { click(e) { turn(partOf(e, 'switch'), 'aria-checked'); } },
});

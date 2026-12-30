// Button: native. The library adds one thing: a button with aria-pressed turns on and off.
import { define, partOf, turn } from './core.js';

define('button', {
  on: { click(e) { const el = partOf(e, 'button'); if (el?.hasAttribute('aria-pressed')) turn(el, 'aria-pressed'); } },
});

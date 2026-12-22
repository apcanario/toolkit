// Button: native. The library adds one thing: a button with aria-pressed turns on and off.
import { define, partOf, send, set } from './core.js';

define('button', {
  on: {
    click(e) {
      const el = partOf(e, 'button');
      if (!el?.hasAttribute('aria-pressed') || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      const on = el.getAttribute('aria-pressed') !== 'true';
      if (send(el, { on })) set(el, 'aria-pressed', on);
    },
  },
});

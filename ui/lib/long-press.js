// Long press: an element with data-part="long-press", or with data-hold beside another part, is held for half a second, or asked with the key for a menu. The app listens to partchange and does what the hold is for.
// The hold is not a tap: the click that ends it reaches nobody. A finger that moves is a scroll and no hold. data-hold can say another time in ms.
import { define, isControlled, isOff, send } from './core.js';

const HELD = '[data-hold], [data-part="long-press"]', WAIT = 500, STILL = 10;
let press = null; // the finger that is down: { el, id, x, y, timer }

const stop = () => { clearTimeout(press?.timer); press = null; };
// The click at the end of a hold. The next press or key is a new one, also when that click never came (the finger was moved away).
export function swallow(el, root) {
  const off = new AbortController(), how = { capture: true, signal: off.signal };
  root.addEventListener('click', e => { off.abort(); if (el.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }, how);
  for (const type of ['pointerdown', 'keydown']) root.addEventListener(type, () => off.abort(), how);
}
function held(el, root) {
  press = null;
  if (!el.isConnected || isOff(el)) return;
  // a field that is held lets go of the keyboard, and its change comes before the hold
  if (root.activeElement === el) el.blur();
  if (send(el, { hold: 'press' }) || isControlled(el)) swallow(el, root);
}

define('long-press', {
  on: {
    pointerdown(e, root) {
      const el = e.target.closest?.(HELD);
      if (!e.isPrimary) return;
      stop();
      if (!el || isOff(el) || (e.pointerType === 'mouse' && e.button !== 0)) return;
      press = { el, id: e.pointerId, x: e.clientX, y: e.clientY, timer: setTimeout(held, +el.dataset.hold || WAIT, el, root) };
    },
    pointermove(e) { if (press?.id === e.pointerId && Math.hypot(e.clientX - press.x, e.clientY - press.y) > STILL) stop(); },
    pointerup(e) { if (press?.id === e.pointerId) stop(); },
    pointercancel(e) { if (press?.id === e.pointerId) stop(); },
    pointerout(e) { if (press?.id === e.pointerId && !press.el.contains(e.relatedTarget)) stop(); },
    keydown(e) {
      const el = e.target.closest?.(HELD);
      if (!el || isOff(el) || e.repeat || !(e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) return;
      e.preventDefault();
      send(el, { hold: 'key' });
    },
    // the menu of the browser comes with the same hold, and with the right button
    contextmenu(e) { if (e.target.closest?.(HELD)) e.preventDefault(); },
  },
});

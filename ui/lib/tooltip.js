// Tooltip: a few words about a control, while the mouse or the focus is on it. The control names it with aria-describedby (more about it) or aria-labelledby (its name, for a button with a picture only), so the words are there with no script too.
// It never has the focus, and stays while the mouse is on it. The rule: parts/tooltip.json. The pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/ and WCAG 1.4.13.
import { define, give, isControlled, send } from './core.js';
import { hang, isOpen } from './hang.js';

const WAIT = 500, LEAVE = 200, WARM = 400; // ms: the mouse rests this long, has this long for the way to the words, and the next control answers at once so long after one was read
let now = null, next, end, warm = -Infinity, pressed = null, hand = null; // now: { el, at, stop }. hand: the control that a pointer took last, until a key is pressed

/** The tooltip of what the event is on, and its control. */
function of(e, root) {
  for (let at = e.target.closest?.('[aria-describedby], [aria-labelledby]'); at; at = at.parentElement?.closest('[aria-describedby], [aria-labelledby]'))
    for (const id of `${at.getAttribute('aria-describedby') ?? ''} ${at.getAttribute('aria-labelledby') ?? ''}`.split(/\s+/).filter(Boolean)) { const el = root.getElementById(id); if (el?.dataset.part === 'tooltip') return { el, at }; }
  return null;
}
const same = one => one && now?.at === one.at;
/** The words at a control, now. */
export function show(el, at) {
  clearTimeout(next); clearTimeout(end);
  if (now?.el === el && now.at === at) return;
  close();
  if (!at.isConnected || !el.isConnected || !send(el, { open: true }) && !isControlled(el)) return;
  el.showPopover();
  now = { el, at };
  now.stop = hang(el, at, close);
}
/** No words. */
export function close() {
  clearTimeout(next); clearTimeout(end);
  if (!now) return;
  const { el, stop } = now;
  now = null;
  stop?.();
  warm = performance.now();
  if (!el.isConnected || !isOpen(el)) return;
  send(el, { open: false });
  el.hidePopover();
}
const inWords = (e, to = e.target) => !!now && to?.nodeType === 1 && now.el.contains(to);

define('tooltip', {
  sync(el) { give(el, 'role', 'tooltip'); },
  on: {
    // a finger has no hover: it gets no words, and what it needs stands on the page
    pointerover(e, root) {
      if (e.pointerType === 'touch') return;
      const one = of(e, root);
      if (inWords(e) || same(one)) return clearTimeout(end);
      if (!one || one.at === pressed || !one.el.hasAttribute('popover')) return;
      clearTimeout(next);
      next = setTimeout(show, now || performance.now() - warm < WARM ? 0 : WAIT, one.el, one.at);
    },
    pointerout(e, root) {
      const one = of(e, root), to = e.relatedTarget;
      if (one && one.at.contains(to) || inWords(e, to)) return;
      if (one) { clearTimeout(next); pressed = null; }
      // the focus is on the control: the words are for the keyboard now
      if ((same(one) || inWords(e)) && !(now.at === root.activeElement && now.at.matches(':focus-visible'))) { clearTimeout(end); end = setTimeout(close, LEAVE); }
    },
    // not for a focus that a pointer gave: a text field counts as focus-visible then too. A task later: the focus can come back from a box that the browser is still closing, and then no other one may open
    focusin(e, root) { const one = of(e, root); if (one && one.at === e.target && one.at !== hand && one.at.matches(':focus-visible')) { clearTimeout(next); next = setTimeout(() => { if (one.at.getRootNode().activeElement === one.at) show(one.el, one.at); }); } },
    focusout(e) { if (now?.at === e.target) close(); },
    // the control does its work: the words are out of the way, until a person comes again
    pointerdown(e, root) { const one = of(e, root); clearTimeout(next); hand = one?.at ?? null; if (one) { pressed = one.at; if (same(one)) close(); } },
    keydown() { hand = null; },
    click(e, root) { const one = of(e, root); if (same(one)) close(); },
  },
});

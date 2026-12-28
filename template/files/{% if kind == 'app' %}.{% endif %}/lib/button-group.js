// Button group: two or three actions for one thing, side by side as one. Each is a button with a stop of its own; what stays chosen is `choice`, and a row of tools is `toolbar`.
// Here: they stand under each other, all of them, when their words have no room in one line. And while one is busy the others wait, so nobody says yes and no to the same thing.
// Read on 2026-12-28: the button groups of Carbon and of React Spectrum, and https://www.w3.org/WAI/ARIA/apg/patterns/button/ . The rule: parts/button-group.json.
import { all, define, give, isControlled, isOff, set, within } from './core.js';

const PART = 'button-group', MINE = `[data-part="${PART}"]`, UNDER = 'data-under', UPRIGHT = 'data-upright';
const WAITS = 'data-waits'; // on a button that this file turned off: the app's own "off" stays. In the markup, so it is there too when the app draws the part again
const live = new Map(), heard = new WeakSet(); // live: part -> what is watched for its size
const buttonsOf = el => all(el, '[data-el="button"]').filter(button => button.closest(MINE) === el);
const isBusy = button => button.getAttribute('aria-busy') === 'true';

/** Side by side, or all under each other. It is asked with all of them in one line, in one go: nobody sees a step of it. */
function fit(el) {
  if (isControlled(el) || el.hasAttribute(UPRIGHT) || !el.getClientRects().length) return;
  const was = el.hasAttribute(UNDER);
  el.removeAttribute(UNDER);
  // with too little room for all of one width the grid gives a short word less of it
  const wide = buttonsOf(el).map(button => button.offsetWidth), over = el.scrollWidth > el.clientWidth + 1 || Math.max(...wide) - Math.min(...wide) > 1;
  if (over) el.setAttribute(UNDER, '');
  if (over !== was && el.contains(el.getRootNode().activeElement)) el.getRootNode().activeElement.scrollIntoView({ block: 'nearest' });
}
let sizes, frame = 0;
/** What it stands in: the first one with a box of its own. */
const placeOf = el => { let one = el.parentElement ?? el; while (one.parentElement && getComputedStyle(one).display === 'contents') one = one.parentElement; return one; };
/** The place decides and not the group: under each other it is narrow, and would never hear that there is room again. */
function watch(el) {
  // in the next frame, for a new size inside this answer would be a second one, and the browser says so as an error
  if (!sizes) {
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { for (const one of live.keys()) if (one.isConnected) fit(one); }); };
    sizes = new ResizeObserver(later);
    document.fonts?.addEventListener('loadingdone', later);
    sizes.observe(document.documentElement);
  }
  const old = live.get(el) ?? [], now = [placeOf(el), ...buttonsOf(el)];
  live.set(el, now);
  for (const one of old) if (!now.includes(one)) leave(one);
  for (const one of now) if (!old.includes(one)) sizes.observe(one);
}
/** Two groups can stand in one place. */
const leave = one => { if (![...live.values()].some(list => list.includes(one))) sizes.unobserve(one); };
function wait(el) {
  const buttons = buttonsOf(el), busy = buttons.some(isBusy);
  for (const button of buttons) {
    if (busy && !isBusy(button) && !isOff(button)) { set(button, WAITS, ''); set(button, 'aria-disabled', true); }
    else if ((!busy || isBusy(button)) && button.hasAttribute(WAITS)) for (const name of [WAITS, 'aria-disabled']) button.removeAttribute(name);
  }
}
/** A button with aria-disabled is still pressed for the browser. On the way down, so no listener of the app hears it, and no form goes out. */
function stop(e) {
  const el = e.currentTarget, button = e.target.closest?.('[data-el="button"]');
  if (!button || button.closest(MINE) !== el || !buttonsOf(el).some(isBusy)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
}

define(PART, {
  sync(el) { give(el, 'role', 'group'); wait(el); watch(el); fit(el); },
  // with data-controlled too: what is on its way is not done twice
  opens(el) { for (const part of within(el, MINE)) if (!heard.has(part)) { heard.add(part); part.addEventListener('click', stop, true); } },
  gone(el) { const old = live.get(el) ?? []; live.delete(el); old.forEach(leave); },
});

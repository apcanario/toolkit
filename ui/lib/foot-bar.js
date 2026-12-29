// Foot bar: the three to five main places of an app at the foot of a phone. The links and their keys are of the browser, and the app says which one is open.
// The library measures how high the bar is and writes it as --foot, so a page, a floating button and a note stay clear of it, also with letters that a person made larger. The rule: parts/foot-bar.json.
import { define, isControlled } from './core.js';

const PART = 'foot-bar', live = new Map(); // part -> { sizes, home: the element that has its --foot }
/** What the bar stands in: a box that holds what is fixed in it, as the frame of a phone in a page, or the window. */
function homeOf(el) {
  for (let up = el.parentElement ?? el.getRootNode().host; up; up = up.parentElement ?? up.getRootNode().host) {
    const s = getComputedStyle(up);
    if (/paint|layout|strict|content/.test(s.contain) || /transform|translate|scale|rotate|perspective|filter/.test(s.willChange) || ['transform', 'translate', 'scale', 'rotate', 'perspective', 'filter', 'backdropFilter'].some(name => s[name] && s[name] !== 'none')) return up;
  }
  return document.documentElement;
}
/** It is away: another bar that stands in the same place says how high that one is. */
const leave = one => { const { home } = one; if (!home) return; home.style.removeProperty('--foot'); one.home = null; for (const [el, other] of live) if (other.home === home) measure(el); };
function measure(el) {
  const one = live.get(el);
  if (!one || isControlled(el)) return;
  // the room for the line at the foot of a phone is not in it: who uses --foot adds that one
  const high = el.getClientRects().length ? el.offsetHeight - parseFloat(getComputedStyle(el).paddingBlockEnd) : 0, home = homeOf(el);
  if (one.home !== home || !high) leave(one);
  if (!high) return; // it is away, as in a wide window: nothing is kept free
  one.home = home;
  const foot = `${Math.round(high)}px`;
  if (home.style.getPropertyValue('--foot') !== foot) home.style.setProperty('--foot', foot);
}

define(PART, {
  sync(el) {
    if (!live.has(el)) { const sizes = new ResizeObserver(() => measure(el)); live.set(el, { sizes, home: null }); sizes.observe(el); }
    measure(el);
  },
  gone(el) { const one = live.get(el); if (one) { one.sizes.disconnect(); live.delete(el); leave(one); } },
});

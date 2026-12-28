// Said: what progress, waiting, work-table, edit-in-place and upload do in the same way, and hideIt() of others. No part of its own: ui/take.py brings it with each of them.
// One live region with a line for the start, one for a good end and one for a bad end. The library shows one of them, and that is what a screen reader hears: no step between.
import { give, isControlled, named } from './core.js';

const LINE = { work: 'start', done: 'done', failed: 'failed' }, NEW = 100; // ms: what stands in a region that came just now is not heard, so its line comes a little later
const worlds = new WeakMap();
export const isOf = el => el.dataset.is in LINE ? el.dataset.is : '';
/** The same element is about another thing from now on: its next line comes after a moment, as in a region that is new. */
export const anew = el => { clearTimeout(worlds.get(el)?.timer); worlds.delete(el); };
export const hideIt = (el, off) => { if (el && el.hidden !== off) el.hidden = off; };

/** Show the line of what is so now. `after`: ms until the start is told; an end waits for nothing. shown(on): the start is told, or it is over. */
export function say(el, after = 0, shown = _ => {}) {
  const said = named(el, 'said'), is = isOf(el), w = worlds.get(el) ?? { is: '', told: true, timer: 0, region: null, born: 0 };
  if (!said) return;
  worlds.set(el, w);
  if (w.region !== said) Object.assign(w, { region: said, born: performance.now() });
  const line = () => named(said, LINE[is]);
  give(said, 'role', 'status');
  if (w.is !== is) { clearTimeout(w.timer); Object.assign(w, { is, told: !is, timer: 0 }); }
  for (const [state, name] of Object.entries(LINE)) if (state !== is) hideIt(named(said, name), true);
  const show = () => { w.told = true; hideIt(line(), false); shown(is === 'work'); };
  // a line that is there already is not said again; and what an app writes in the time of a wait does not begin it anew
  if (w.told || line() && !line().hidden) return is ? show() : shown(false);
  shown(false);
  const wait = Math.max(w.born + NEW - performance.now(), is === 'work' ? after : 0);
  if (wait <= 0) show(); else if (!w.timer) w.timer = setTimeout(() => { w.timer = 0; if (el.isConnected && !isControlled(el)) show(); }, wait);
}

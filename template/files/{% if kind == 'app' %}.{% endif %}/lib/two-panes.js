// Two panes, and a bar between them that a person moves: by finger, by mouse and by key. The bar is a separator with a value, the part of the whole that the first pane has, in hundredths.
// The place is one number (--at) and two least sizes, and the browser lays it out (two-panes.css). Where the two least sizes have no room beside each other the panes stand under each other, and there is no bar.
// The keys and the role are those of https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/, read on 2026-12-28. The rule: parts/two-panes.json.
import { define, give, idOf, isControlled, isOff, partOf, redrawn, send, set } from './core.js';

const PART = 'two-panes', STEP = 2, FIRST = 30, STILL = 3, SHUT = 16; // hundredths for one press of a key, and where the bar begins when nobody says it; px that a press may tremble; px: what is smaller is closed, also with no least size
const worlds = new WeakMap(); // part -> { wish: where a person or the app put the bar, wrote: what stands there from here, bar: how wide it was, in px }
let drag = null; // { id, el, bar, from, size, was, shut, moved }
const child = (el, name) => [...el.children].find(one => one.dataset.el === name);
const isDown = el => el.dataset.way === 'down';
const isShut = el => el.hasAttribute('data-folded');
const mayShut = el => !el.hasAttribute('data-stays');
const round = n => Math.round(n * 10) / 10;
const least = pane => Math.max(0, +(pane?.dataset.least ?? 0) || 0);
const toggle = (el, name, on) => { if (el.hasAttribute(name) !== on) el.toggleAttribute(name, on); };
/** The way that the bar goes: its length and that of the bar, in px. */
function wayOf(el) {
  const s = getComputedStyle(el), bar = child(el, 'bar'), box = bar.getBoundingClientRect(), down = isDown(el), w = worldOf(el);
  // where there is no bar now, as wide as the look has it, or as it was. To lay the panes out beside each other for a moment would throw a page that is scrolled to its top
  const r = { height: box.height, width: w.bar = box.width || parseFloat(getComputedStyle(bar).width) || w.bar };
  return down ? { long: el.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom), bar: r.height } : { long: el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), bar: r.width };
}
/** The ends of the way, in hundredths. */
function endsOf(el) {
  const { long, bar } = wayOf(el);
  if (long <= 0) return { long: 0, min: 0, max: 100 };
  const min = Math.min(100, least(child(el, 'first')) / long * 100);
  return { long, min, max: Math.max(min, (long - bar - least(child(el, 'second'))) / long * 100) };
}
const within = (value, { min, max }) => Math.min(max, Math.max(min, value));
const worldOf = el => { let w = worlds.get(el); if (!w) worlds.set(el, w = { wish: FIRST, wrote: null, bar: 0 }); return w; };

function draw(el, root = el.getRootNode()) {
  const [first, bar, second] = ['first', 'bar', 'second'].map(name => child(el, name));
  if (!first || !bar || !second) return;
  const w = worldOf(el), said = bar.getAttribute('aria-valuenow'), at = root.activeElement;
  // another number than the one from here is a word of the app
  if (said !== w.wrote && said !== null && Number.isFinite(+said)) w.wish = +said;
  // is there room for the two beside each other?
  const way = wayOf(el), under = !isDown(el) && way.long > 0 && least(first) + way.bar + least(second) > way.long, ends = endsOf(el), shut = isShut(el) && !under, value = shut ? 0 : round(within(w.wish, ends));
  toggle(el, 'data-under', under);
  give(bar, 'role', 'separator');
  set(bar, 'aria-orientation', isDown(el) ? 'horizontal' : 'vertical');
  set(bar, 'aria-controls', idOf(first, root));
  // it has the name of the pane whose size it is
  if (!bar.hasAttribute('aria-label') && !bar.hasAttribute('aria-labelledby')) for (const name of ['aria-labelledby', 'aria-label']) if (first.hasAttribute(name)) { set(bar, name, first.getAttribute(name)); break; }
  set(bar, 'tabindex', isOff(bar) ? -1 : 0);
  w.wrote = String(value);
  set(bar, 'aria-valuenow', value);
  set(bar, 'aria-valuemin', shut ? 0 : round(ends.min));
  set(bar, 'aria-valuemax', round(ends.max));
  const words = shut && bar.dataset.shut || bar.dataset.text?.replace('{value}', Math.round(value));
  if (words) set(bar, 'aria-valuetext', words);
  for (const [name, now] of [['--at', round(within(w.wish, ends))], ['--low', `${least(first)}px`], ['--high', `${least(second)}px`]]) if (el.style.getPropertyValue(name) !== String(now)) el.style.setProperty(name, now);
  // the focus does not stay in what is gone
  if (shut && first.contains(at)) bar.focus({ preventScroll: true });
  if (first.hidden !== shut) first.hidden = shut;
}

let sizes, frame = 0;
const heard = new WeakSet(), waits = new Set();
/** The room changes, or the bar in the dense size: the ends of the way are others. In the next frame, for a new size inside this answer would be a second one. */
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) waits.add(target.closest(`[data-part="${PART}"]`));
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected && !isControlled(one)) draw(one); waits.clear(); });
  });
  for (const one of [el, child(el, 'bar')]) if (one && !heard.has(one)) { heard.add(one); sizes.observe(one); }
}

/** Ask the app, and then put the bar there. ends: the move is over, and an app that keeps the place writes it now. */
function put(el, { value, open = true }, by, ends = true) {
  const w = worldOf(el), now = +child(el, 'bar').getAttribute('aria-valuenow'), next = open ? round(within(value, endsOf(el))) : round(w.wish), was = !isShut(el);
  if (open === was && (!open || next === now) && !(ends && by === 'drag')) return;
  const bar = child(el, 'bar'), { id } = el, root = el.getRootNode(), focused = bar === root.activeElement, yes = send(el, { value: next, open, by, ends });
  if (redrawn(el, bar, id, root, focused, one => child(one, 'bar'))) return follow(el, root.getElementById(id));
  if (!yes) return;
  if (open) w.wish = next;
  toggle(el, 'data-folded', !open);
  draw(el);
}
/** An app moves the bar: to `value`, in hundredths of the whole. It sends no event. */
export function place(el, value) { worldOf(el).wish = value; toggle(el, 'data-folded', false); draw(el); }
/** An app closes the first pane, or opens it at the size that it had. It sends no event. */
export function fold(el, on = true) { toggle(el, 'data-folded', on); draw(el); }
/** Where the app draws the state, the place that it wrote is the one that counts. */
const heed = el => { const now = +child(el, 'bar').getAttribute('aria-valuenow'); if (isControlled(el) && now > 0) worldOf(el).wish = now; };
const hold = ({ id, el, bar }) => { if (!isControlled(el)) set(bar, 'data-held', ''); try { bar.setPointerCapture(id); } catch { /* the finger is gone already */ } };
/** The app drew the part again in the middle of a drag: the finger holds the new bar. */
function follow(el, now) {
  if (drag?.el !== el) return;
  const bar = now && child(now, 'bar');
  if (!bar) { drag = null; return; }
  Object.assign(drag, { el: now, bar });
  hold(drag);
}
const flip = (el, by) => { if (mayShut(el)) put(el, isShut(el) ? { value: worldOf(el).wish } : { open: false }, by); };

const barOf = e => { const el = partOf(e, PART), bar = el && child(el, 'bar'); return bar?.contains(e.target) && !isOff(bar) ? [el, bar] : []; };
const along = (e, el) => isDown(el) ? e.clientY : e.clientX;
function end(e, keep) {
  if (drag?.id !== e.pointerId) return;
  const { el, bar, moved, was, shut } = drag;
  drag = null;
  if (!isControlled(el)) bar.removeAttribute('data-held');
  if (!el.isConnected) return;
  if (!moved) { if (keep) flip(el, 'press'); }
  // the browser took the finger away: as if nobody had moved it
  else if (!keep) { worldOf(el).wish = was; put(el, shut ? { open: false } : { value: was }, 'drag'); }
  else put(el, isShut(el) ? { open: false } : { value: +bar.getAttribute('aria-valuenow') }, 'drag');
}

define(PART, {
  sync(el, root) { draw(el, root); watch(el); },
  on: {
    keydown(e) {
      const [el, bar] = barOf(e), { key } = e;
      if (!el || e.target !== bar || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      heed(el);
      const rtl = !isDown(el) && getComputedStyle(el).direction === 'rtl', way = (isDown(el) ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1 })[key], shut = isShut(el);
      if (key === 'Enter') { if (!e.repeat) flip(el, 'key'); }
      else if (key === 'Home') put(el, { value: 0 }, 'key');
      else if (key === 'End') put(el, { value: 100 }, 'key');
      // a closed pane opens at its least size, for the bar goes on from where it is
      else if (way) { if (!shut) put(el, { value: +bar.getAttribute('aria-valuenow') + way * STEP }, 'key'); else if (way > 0) put(el, { value: 0 }, 'key'); }
      else return;
      e.preventDefault();
    },
    pointerdown(e) {
      const [el, bar] = barOf(e);
      if (!el || e.button || !e.isPrimary || e.defaultPrevented) return;
      heed(el);
      const shut = isShut(el), was = shut ? worldOf(el).wish : +bar.getAttribute('aria-valuenow');
      drag = { id: e.pointerId, el, bar, from: along(e, el), size: shut ? 0 : was / 100 * endsOf(el).long, was, shut, moved: false };
      hold(drag);
    },
    pointermove(e) {
      if (drag?.id !== e.pointerId) return;
      const { el, from, size, was } = drag, gone = along(e, el) - from;
      if (!drag.moved && Math.abs(gone) <= STILL) return;
      drag.moved = true;
      const { long } = endsOf(el), px = size + (!isDown(el) && getComputedStyle(el).direction === 'rtl' ? -gone : gone);
      if (!long) return;
      // under half of its least size it closes, and when it opens again it has the size from before this drag
      if (mayShut(el) && px < Math.max(least(child(el, 'first')) / 2, SHUT)) { if (!isShut(el)) { worldOf(el).wish = was; put(el, { open: false }, 'drag', false); } }
      else put(el, { value: px / long * 100 }, 'drag', false);
    },
    pointerup: e => end(e, true),
    pointercancel: e => end(e, false),
  },
  gone(el) { if (drag?.el === el) drag = null; },
});

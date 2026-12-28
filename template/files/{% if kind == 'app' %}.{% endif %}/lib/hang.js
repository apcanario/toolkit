// Hang: finds the place of a box beside its button, and is no part of its own. It is for popover, tooltip and menu, and for each later part that opens a box: a list to pick from, a calendar, a menu at the mouse.
// The box is a native popover: the browser lays it over the page and over an open dialog, and closes it on a click outside. Here is what the browser does not do everywhere: the place, one Escape for one box, the focus back.
//   hang(box, at) -> stop()      at: the button, or anything with getBoundingClientRect(), so a point of the mouse too. `of` on a point: the element that it lies on, and what cuts that one cuts the point
import { all, isControlled, send, set } from './core.js';

const GAP = 4, EDGE = 8, OPEN = ':popover-open'; // px: between the button and the box, and from the box to the edge of the window
const hung = new WeakMap(); // box -> what ends its hold
const used = new WeakMap(); // box -> what it was opened at: the focus goes back to there
const pressed = new WeakMap(); // box -> the one of its buttons that opened it
const given = new WeakSet(); // the boxes that hide() has closed: the focus is back already, and the browser tells of it later
const alone = new WeakSet(); // the boxes that had one button when they opened: the next one that is alone is that one, whatever its value
const open = []; // the boxes that are open, the last one on top: { box, close }

/** The buttons of a box: they open it with the browser's own `popovertarget`. One that stands in the box closes it, and is none. */
export const openersOf = (box, root) => all(root, `[popovertarget="${CSS.escape(box.id)}"]`).filter(button => box.id && !box.contains(button));
/** A kind of box: the name of its part, or a selector for a box that is an element of a part. */
const kindOf = name => name.startsWith('[') ? name : `[data-part="${name}"]`;
/** The box of this kind that a button opens, or null. */
export const boxOf = (button, name, root) => { const box = button && root.getElementById(button.getAttribute('popovertarget')); return box?.matches(kindOf(name)) && !box.contains(button) ? box : null; };
export const isOpen = box => box.matches(OPEN);

const PAIR = '[data-part="split-button"]';
/** What the box hangs on: the button; for the menu of a split button both of its buttons, for they are one thing. Another box at the arrow, as a tooltip, is of the arrow alone. */
const holderOf = (box, at) => { const pair = box.matches(`${PAIR} > [data-part="menu"]`) && box.parentElement; return pair && at.nodeType === 1 && pair.contains(at) ? pair : at; };
const above = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
/** Is a piece of it in view? What scrolls round it cuts it, and so does the window. Over the page (a dialog, a popover) only the window does. */
function inView(at) {
  let { left, top, right, bottom } = at.getBoundingClientRect();
  const cut = r => { left = Math.max(left, r.left); top = Math.max(top, r.top); right = Math.min(right, r.right); bottom = Math.min(bottom, r.bottom); };
  const { clientWidth, clientHeight } = document.documentElement;
  cut({ left: 0, top: 0, right: clientWidth, bottom: clientHeight });
  const point = at.nodeType !== 1;
  for (let el = point ? at.of : at, on = true, out = false; on && el; el = above(el)) {
    const s = getComputedStyle(el);
    // an element that is placed by one farther up is not cut by what stands between them
    if (out && s.position === 'static' && s.transform === 'none' && s.translate === 'none' && s.scale === 'none' && s.rotate === 'none' && s.filter === 'none' && !/paint|layout|strict|content/.test(s.contain)) continue;
    out = s.position === 'absolute';
    if (el !== at && el !== document.body && el !== document.documentElement && (s.overflowX !== 'visible' || s.overflowY !== 'visible')) cut(el.getBoundingClientRect());
    on = s.position !== 'fixed'; // what is over the page is fixed too
  }
  return point ? right >= left && bottom >= top : right > left && bottom > top;
}

const own = new WeakMap(); // box -> its own size, with no limit but the window
/** Its own size. To measure it the limit goes for a moment, and what scrolls in the box would jump to its top: what comes back puts it there again, when the limit is there. */
function measure(box, put) {
  const scrolled = [box, ...all(box, '*')].filter(el => el.scrollTop || el.scrollLeft).map(el => [el, el.scrollTop, el.scrollLeft]);
  // a value and not none at all: a box in a box would take the limit of the one round it
  put('--hang-high', 'none');
  own.set(box, [box.offsetWidth, box.offsetHeight]);
  return () => { for (const [el, top, left] of scrolled) { if (el.scrollTop !== top) el.scrollTop = top; if (el.scrollLeft !== left) el.scrollLeft = left; } };
}
/** data-from="end" on the box: under or over, it ends where its button ends, and does not begin where that begins. For a button at the end of a line.
    Writes left, top, the height and the width that the box can have, and data-hangs: the side that it took. */
export function place(box, at, anew = true) {
  const r = holderOf(box, at).getBoundingClientRect(), { clientWidth: wide, clientHeight: high } = document.documentElement, rtl = getComputedStyle(at.nodeType === 1 ? at : box).direction === 'rtl';
  const fits = { over: r.top - GAP - EDGE, under: high - EDGE - r.bottom - GAP, left: r.left - GAP - EDGE, right: wide - EDGE - r.right - GAP };
  const put = (name, value) => { if (box.style.getPropertyValue(name) !== value) box.style.setProperty(name, value); };
  put('--hang-wide', `${Math.max(0, wide - 2 * EDGE)}px`);
  put('--hang-at', `${r.width}px`); // for a box that is as wide as what it hangs on
  const restore = anew || !own.has(box) ? measure(box, put) : null, [w, h] = own.get(box), [ahead, back] = rtl ? ['left', 'right'] : ['right', 'left'];
  const beside = box.dataset.side === 'beside' ? fits[ahead] >= w ? ahead : fits[back] >= w ? back : null : null;
  // no room at the side: under or over. No room there either: where there is more of it, and the box scrolls
  const [first, other] = box.dataset.side === 'over' ? ['over', 'under'] : ['under', 'over'], side = beside ?? (fits[first] >= h || fits[first] >= fits[other] ? first : other);
  const most = Math.max(0, beside ? high - 2 * EDGE : fits[side]), tall = Math.min(h, most);
  const keep = (v, size, room) => Math.round(Math.max(EDGE, Math.min(v, room - EDGE - size)));
  put('--hang-high', `${Math.floor(most)}px`);
  put('left', `${keep(side === 'left' ? r.left - GAP - w : side === 'right' ? r.right + GAP : rtl !== (at.nodeType === 1 && box.dataset.from === 'end') ? r.right - w : r.left, w, wide)}px`);
  put('top', `${keep(side === 'over' ? r.top - GAP - tall : side === 'under' ? r.bottom + GAP : r.top, tall, high)}px`);
  restore?.();
  set(box, 'data-hangs', side);
}

/** The button that opened a box, or what it was opened at. */
export const usedBy = box => pressed.get(box) ?? used.get(box);
const press = (box, button) => { used.set(box, button); pressed.set(box, button); };
/** The button that the app drew in the place of one that is gone: with the same id or the same value. */
function drawn(old, all) {
  const value = old.getAttribute('value'), same = all.filter(button => value !== null ? button.getAttribute('value') === value : !button.hasAttribute('value'));
  return (old.id && all.find(button => button.id === old.id)) || (same.length === 1 ? same[0] : null);
}
/** What the buttons of a box say: is it open? With one box for many buttons only the one that opened it says so. */
const tell = (box, root, on) => { if (isControlled(box)) return; const all = openersOf(box, root), one = pressed.get(box); for (const button of all) set(button, 'aria-expanded', on && (button === one || !all.includes(one))); };
/** Hold an open box at its button, or at a point: it goes along when something scrolls, moves or gets another size, and closes when nobody sees the button any more. close: how it closes. */
export function hang(box, at, close = () => hide(box)) {
  hung.get(box)?.();
  const off = new AbortController();
  const isEl = at.nodeType === 1, home = (isEl ? at : box).getRootNode();
  let asked = 0, looked = 0, last = '';
  const stop = () => { off.abort(); sizes.disconnect(); cancelAnimationFrame(asked); cancelAnimationFrame(looked); hung.delete(box); leave(box); };
  // anew: false when only the button moved
  const again = (anew = true) => {
    // the app took it out of the page, and the browser said nothing
    if (!box.isConnected) { tell(box, home, false); return stop(); }
    if (!isOpen(box)) return stop();
    // the app drew the button again: the box is of the new one. When that one is not there, the box is of nothing
    const old = pressed.get(box);
    if (old && !old.isConnected) {
      const all = openersOf(box, home), now = alone.has(box) && all.length === 1 ? all[0] : drawn(old, all), held = used.get(box);
      if (!now) return close();
      pressed.set(box, now);
      if (!held || held.nodeType === 1 && !held.isConnected) used.set(box, now);
      if (isEl && !at.isConnected) at = now;
      tell(box, home, true);
    }
    if (inView(at)) place(box, at, anew); else close();
  };
  // what moves the button is a scroll in any box or root, or the page, which stays in use. The browser tells of the first only and not across a shadow root, so each frame reads one rectangle, while the box is open
  const look = () => { looked = requestAnimationFrame(look); const r = holderOf(box, at).getBoundingClientRect(), now = [r.x, r.y, r.width, r.height, at.isConnected, pressed.get(box)?.isConnected, box.isConnected].join(); if (now !== last) { const first = !last; last = now; if (!first) again(false); } };
  // the frame after it: a new size inside this answer would be a second one, and the browser says so as an error
  const sizes = new ResizeObserver(() => { cancelAnimationFrame(asked); asked = requestAnimationFrame(() => again()); });
  hung.set(box, stop);
  enter(box, close);
  addEventListener('resize', () => again(), { signal: off.signal });
  // however it closes, the hold ends with it: when it opens again in the same frame it gets a new one, and Escape is for it
  box.addEventListener('beforetoggle', e => { if (e.target === box && e.newState === 'closed') stop(); }, { signal: off.signal });
  sizes.observe(box);
  place(box, at);
  look();
  return stop;
}
const leave = box => { const i = open.findIndex(one => one.box === box); if (i >= 0) open.splice(i, 1); if (!open.length) document.removeEventListener('keydown', escape, true); };
/** From now on Escape is for this box. */
function enter(box, close) { leave(box); open.push({ box, close }); document.addEventListener('keydown', escape, true); }
// One Escape closes one box, the one on top, and nobody else hears it: a drawer or a dialog under it would close too
function escape(e) {
  while (open.length && !isOpen(open.at(-1).box)) leave(open.at(-1).box);
  const top = open.at(-1);
  if (e.key !== 'Escape' || e.isComposing || !top || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  top.close();
}

/** Open a box at a button, or at what is given. False: the app said no. */
export function show(box, at) {
  if (at) used.set(box, at);
  // opened anew: at one of its buttons, or at another thing. In an open one only the focus gets another way back
  if (at && !isOpen(box)) { if (at.nodeType === 1 && openersOf(box, box.getRootNode()).includes(at)) pressed.set(box, at); else pressed.delete(box); }
  // from which button: then the browser knows that a box which a button in another box opens is of that one, and leaves both open
  if (!isOpen(box)) box.showPopover(at?.nodeType === 1 ? { source: at } : {});
  if (!isOpen(box)) return false;
  if (!hung.has(box)) hold(box, box.getRootNode());
  return true;
}
/** Close it; the focus goes back to its button when it was in the box, or nowhere. */
export function hide(box) {
  if (!isOpen(box)) return;
  box.hidePopover();
  back(box);
  given.add(box);
}
const openerOf = (box, root) => { const at = used.get(box); return at && (at.nodeType !== 1 || at.isConnected) ? at : openersOf(box, root)[0]; };
function hold(box, root) {
  const all = openersOf(box, root);
  // the app opened it in code: a button of an earlier time that is gone says nothing
  if (pressed.get(box)?.isConnected === false) pressed.delete(box);
  const at = openerOf(box, root);
  if (!pressed.has(box) && all.includes(at)) pressed.set(box, at);
  if (all.length === 1) alone.add(box); else alone.delete(box);
  if (at) hang(box, at);
}
/** The focus goes back to the button, unless a person took it to another place. */
function back(box) {
  const root = box.getRootNode(), at = root.activeElement, opener = openerOf(box, root);
  if ((!at || at === document.body || box.contains(at)) && (root.nodeType !== 9 || !document.activeElement || document.activeElement === document.body || box.contains(document.activeElement))) opener?.focus?.({ preventScroll: true });
}

/** Is it in the box, or in another one that a button in it has opened? */
const holds = (box, el) => box.contains(el) || open.some(one => one.box !== box && one.box.contains(el) && used.get(one.box)?.nodeType === 1 && box.contains(used.get(one.box)));
/** The listeners of a part that is such a box, or that has one (then `name` is a selector). refuses(box): it may not open. more(box): what else the app hears with {open}. */
export const listens = (name, refuses = () => false, more = _ => ({})) => ({
  // the button that a person used: the box hangs on that one
  click(e, root) { const button = e.target.closest?.('[popovertarget]'), box = boxOf(button, name, root); if (box) press(box, button); },
  beforetoggle(e, root) {
    const box = e.target, on = e.newState === 'open';
    if (!box.matches?.(kindOf(name)) || on && isOpen(box)) return;
    if (on && refuses(box)) return e.preventDefault();
    const go = send(box, { open: on, ...more(box) });
    if (on && !go && !isControlled(box)) return e.preventDefault();
    tell(box, root, on);
    // the browser opens it after this: Escape is for it at once, and before the next picture it has its place
    if (on) { given.delete(box); enter(box, () => hide(box)); }
    if (on) requestAnimationFrame(() => { if (box.isConnected && isOpen(box) && !hung.has(box)) hold(box, root); });
    else { hung.get(box)?.(); leave(box); }
  },
  toggle(e) { if (e.target.matches?.(kindOf(name)) && e.newState === 'closed' && !isOpen(e.target) && !given.delete(e.target)) back(e.target); },
  // the focus goes on to the page: the box would lie over the place that has it
  focusout(e, root) {
    const to = e.relatedTarget;
    if (!to) return;
    for (let box = e.target.closest?.(kindOf(name)); box; box = box.parentElement?.closest(kindOf(name))) if (isOpen(box) && !holds(box, to) && !openersOf(box, root).includes(to)) box.hidePopover();
  },
});

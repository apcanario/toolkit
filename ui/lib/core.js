// toolkit parts, core 1: finds parts by data-part, elements by data-el, and puts the listeners of each part on one root.
// It makes no element, sets no class, reads no token. State is in ARIA and native attributes.
// data-controlled on a part: the app draws the state. The library then writes nothing there; it sends partchange and moves the focus.
//   import './button.js'; import { mount } from './core.js'; mount(document);
const PARTS = new Map(), KEY = Symbol.for('toolkit.lib.roots');
const EACH = '[data-part]';
const STATE = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-controls', 'disabled', 'hidden', 'min', 'max', 'data-text', 'data-at', 'data-count', 'data-controlled'];
const drawnOn = new WeakMap(); // part -> where a stroke begins on it: [{ what, side }]
let ids = 0;

/** A part file calls this one time. sync(el, root): bring one part in line with its markup. strokes(el): a finger draws on it, so it calls noThrow(); this runs with data-controlled too. on: {event: handler(e, root)}; opens(el, root): more to sync in el. */
export function define(name, part) { PARTS.set(name, part); }

export const all = (el, selector) => [...el.querySelectorAll(selector)];
// all in el, and el itself
export const within = (el, selector) => [...el.matches?.(selector) ? [el] : [], ...all(el, selector)];
export const named = (el, name) => el.querySelector(`[data-el="${name}"]`);
export const set = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); };
export const give = (el, name, value) => { if (!el.hasAttribute(name)) el.setAttribute(name, value); };
// the part of this kind that holds the target of an event
export const partOf = (e, name) => e.target.closest?.(`[data-part="${name}"]`);
export const idOf = (el, root) => { while (!el.id) { const id = `part-${++ids}`; if (!root.getElementById(id)) el.id = id; } return el.id; };
/** Can a person see it? Safari before 17.4 has no checkVisibility(). */
export const isSeen = el => el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible' && !el.closest('details:not([open]) > :not(summary)');
const is = (el, name) => el.getAttribute(name) === 'true';
export const isOff = el => el.disabled || is(el, 'aria-disabled');
export const isControlled = el => el.hasAttribute('data-controlled');
/** Sent before the state changes; false: the app keeps the state for itself (preventDefault, or data-controlled). */
export const send = (el, detail) => el.dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail })) && !isControlled(el);
// the characters of the text that is there change; no node does
export const write = (el, text) => {
  const node = [...el?.childNodes ?? []].find(n => n.nodeType === 3);
  if (node && node.data !== text) node.data = text;
};
/** A finger that leaves the glass while it still moves is a throw for the browser, also where nothing scrolls, and the next tap on the page only ends it, with no click.
 *  So a part that a finger draws on uses that way itself. what: where a stroke begins, the elements with touch-action: none.
 *  side: only the way to the side counts, for elements with touch-action: pan-y; with pinch-zoom, two fingers stay with the browser.
 *  A second call, from an app too, adds a place; the same call again adds nothing. Where the app has touch-action: none round the part, all of it counts. */
export function noThrow(part, what, side = false) {
  const places = drawnOn.get(part) ?? [], heard = places.length;
  if (!places.some(o => o.what === what && o.side === side)) places.push({ what, side });
  if (heard) return;
  drawnOn.set(part, places);
  const from = new Map(); // finger -> where it came down, and in which places
  const placesAt = el => places.filter(o => el.closest(o.what)), isMany = e => e.touches.length > 1;
  const move = e => {
    const two = isMany(e);
    // far: it went anywhere; side: to the side, alone; both stay until it lifts. pair: it is to the side now, one of two that may not zoom (shut)
    // One finger alone may tremble by 5 px in a tap. With a second one the first px counts: when that is let through, the browser asks no more
    for (const t of e.changedTouches) {
      const at = from.get(t.identifier), x = t.clientX - at?.x, y = t.clientY - at?.y;
      if (!at || Math.hypot(x, y) <= (at.many || two ? 0 : 5)) continue;
      at.far = true;
      const lead = Math.abs(x) - Math.abs(y);
      if (two) at.pair = at.shut && (lead > 0 || at.pair && lead > -5); else if (lead > 0) at.side = true;
    }
    if (!e.cancelable || e.defaultPrevented) return;
    const goes = side => [...e.changedTouches].some(t => { const at = from.get(t.identifier) ?? { far: true, side: true }; return side ? two ? at.pair : at.side : at.far; });
    if ((from.get(e.changedTouches[0].identifier)?.held ?? placesAt(e.target)).some(o => goes(o.side)) || goes(false) && isStuck(e.target.isConnected ? e.target : part)) e.preventDefault();
  };
  const second = e => { if (isMany(e)) for (const at of from.values()) at.many = true; }; // anywhere on the page
  const leave = e => {
    for (const t of e.changedTouches) from.delete(t.identifier);
    if (!from.size) part.ownerDocument.removeEventListener('touchstart', second, true);
    if (e.target === part || e.targetTouches.length) return;
    hears(e.target, 'removeEventListener');
  };
  const hears = (el, how = 'addEventListener') => { el[how]('touchmove', move, { passive: false }); for (const end of ['touchend', 'touchcancel']) el[how](end, leave, { passive: true }); };
  part.addEventListener('touchstart', e => {
    const { target } = e, held = placesAt(target), shut = held.some(o => o.side) && isStuck(target, /^(none|pan[^z]*)$/);
    for (const t of e.changedTouches) from.set(t.identifier, { x: t.clientX, y: t.clientY, held, many: isMany(e), shut });
    part.ownerDocument.addEventListener('touchstart', second, { capture: true, passive: true });
    // an app can draw the part anew under a finger, which still belongs to the old element
    if (target !== part) hears(target);
  }, { passive: true });
  hears(part);
}
// this element, or one round it, has touch-action: none (or what `no` says)
const isStuck = (el, no = /none/) => el?.nodeType === 1 && (no.test(getComputedStyle(el).touchAction) || isStuck(el.parentElement ?? el.getRootNode().host, no));
/** A tap on a button that is on or off. */
export function turn(el, state) {
  if (!el || isOff(el)) return;
  const on = !is(el, state);
  if (send(el, { on })) set(el, state, on);
}

// True when a listener of the app drew the part again: then that is the state, and only the focus went with the old element. find(part): the element that takes it.
export function redrawn(el, item, id, root, focused, find) {
  const now = el.isConnected ? el : id && root.getElementById(id);
  if (now === el && el.contains(item)) return false;
  if (now) {
    sync(now);
    if (focused && (!root.activeElement || root.activeElement === document.body)) find(now)?.focus();
  }
  return true;
}

// Items of which one is chosen, or many: choice and tabs. kind: {items: selector, state: attribute, many, upDown: the vertical arrows move too}
const free = item => !isOff(item) && !item.hidden;
export const chosen = (items, state) => items.find(i => is(i, state));
/** One tab stop per group: the chosen item, or the first that can take the focus. */
export function rove(items, on) {
  const stop = on && free(on) ? on : items.find(free);
  for (const item of items) set(item, 'tabindex', item === stop ? 0 : -1);
}
const valueOf = item => item.getAttribute('value') ?? item.dataset.value ?? (item.id || item.textContent.trim());
export function pick(group, item, root, { items, state, many = false }) {
  if (isOff(item) || (!many && is(item, state))) return;
  const value = valueOf(item), on = !many || !is(item, state), focused = item === root.activeElement, id = group.id, go = send(group, { value, on, item });
  if (redrawn(group, item, id, root, focused, now => all(now, items).find(i => valueOf(i) === value)) || !go) return;
  if (many) set(item, state, on);
  else for (const other of all(group, items)) set(other, state, other === item);
  sync(group);
}
export function arrows(e, group, root, kind) {
  const item = e.target.closest?.(kind.items);
  if (!item || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const list = all(group, kind.items).filter(free), at = list.indexOf(item), next = getComputedStyle(group).direction === 'rtl' ? -1 : 1;
  const to = { ArrowRight: at + next, ArrowLeft: at - next, Home: 0, End: list.length - 1, ...kind.upDown && { ArrowDown: at + 1, ArrowUp: at - 1 } }[e.key];
  if (to === undefined || !list.length) return;
  e.preventDefault();
  const goal = list[(to + list.length) % list.length];
  goal.focus();
  if (!kind.many) pick(group, goal, root, kind);
}

// One input with a label, a hint and an error: field and select
const judge = (el, late) => {
  const input = el && named(el, 'input'), error = el && named(el, 'error');
  if (!input || !error) return;
  const valid = input.validity.valid;
  // a person who still types is not told of an error; one that is there goes when it is repaired
  if (valid !== error.hidden && (valid || late) && send(el, { valid })) error.hidden = valid;
};

/** `name`: the data-part. */
export const entry = name => ({
  sync(el, root) {
    const input = named(el, 'input'), label = named(el, 'label'), error = named(el, 'error');
    if (!input) return;
    if (label?.localName === 'label' && !label.contains(input)) give(label, 'for', idOf(input, root));
    const wrong = !!error && !error.hidden && error.textContent.trim() !== '';
    if (error) give(error, 'role', 'alert');
    // words that the app tied to the input itself stay
    const own = [named(el, 'hint'), error].filter(Boolean).map(x => idOf(x, root)), others = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && !own.includes(id));
    const ids = [...others, ...own.filter(id => { const x = root.getElementById(id); return x && !x.hidden && x.textContent.trim(); })].join(' ');
    if (ids) set(input, 'aria-describedby', ids); else input.removeAttribute('aria-describedby');
    if (error) set(input, 'aria-invalid', wrong);
  },
  on: {
    input(e) { judge(partOf(e, name), false); },
    change(e) { judge(partOf(e, name), true); },
    invalid(e) { judge(partOf(e, name), true); },
    reset({ target }) { setTimeout(() => { for (const el of all(target, `[data-part="${name}"]`)) { const error = named(el, 'error'); if (error && !isControlled(el)) error.hidden = true; } }); },
  },
});

const look = (el, root) => { const part = PARTS.get(el.dataset.part); part?.strokes?.(el); if (!isControlled(el)) part?.sync?.(el, root); };
/** Bring `el`, and every part in it, in line with its markup. An app calls it after it sets the value of a range in code. */
export function sync(el) {
  const root = el.getRootNode();
  for (const one of within(el, EACH)) look(one, root);
  for (const part of PARTS.values()) part.opens?.(el, root);
}

/** Put the listeners on a root: the document or a shadow root. Gives back stop(). A second mount on the same root throws, also from another copy of this file. */
export function mount(root = document) {
  const roots = globalThis[KEY] ??= new Set();
  if (roots.has(root)) throw new Error('toolkit parts: this root is mounted already (are two copies of the library in the page?)');
  roots.add(root);
  const off = new AbortController(), { signal } = off;
  for (const part of PARTS.values()) for (const [type, handler] of Object.entries(part.on ?? {})) {
    // these do not bubble: they are heard on the way down
    root.addEventListener(type, e => handler(e, root), { signal, capture: ['close', 'cancel', 'invalid'].includes(type) });
  }
  sync(root);
  // a reset, and the way back: the browser puts values in after it, and says no input
  root.addEventListener('reset', ({ target }) => setTimeout(() => { if (target.isConnected) sync(target); }), { signal });
  addEventListener('pageshow', () => sync(root), { signal });
  // markup that comes later, and state that the app writes
  const seen = new MutationObserver(records => {
    // `added`: new, with all that is in it. `changed`: only the part itself is looked at, for an app may write a word for each step of a drag
    const added = new Set(), changed = new Set();
    const round = el => { for (let up = el?.closest(EACH); up; up = up.parentElement?.closest(EACH)) changed.add(up); };
    // an output outside the part: its words are of the part that has its `for`
    const spoken = out => { if (out) round(root.getElementById(out.getAttribute('for'))); };
    for (const r of records) {
      const at = /** @type {any} */ (r.target.nodeType === 1 ? r.target : r.target.parentElement);
      round(at);
      spoken(at?.closest('output[for]'));
      for (const node of r.addedNodes) if (node.nodeType === 1) { added.add(node); within(node, 'output[for]').forEach(spoken); }
    }
    // sync goes down: what is in an added element is done with it
    const inAdded = el => !!el && (added.has(el) || inAdded(el.parentElement));
    for (const el of added) if (el.isConnected && !inAdded(el.parentElement)) sync(el);
    for (const el of changed) if (el.isConnected && !inAdded(el)) look(el, root);
  });
  seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: STATE });
  return () => { off.abort(); seen.disconnect(); roots.delete(root); };
}

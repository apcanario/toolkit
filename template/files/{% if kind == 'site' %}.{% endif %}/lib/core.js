// toolkit parts, core 1: finds parts by data-part, elements by data-el, and puts the listeners of each part on one root.
// It sets no class. It makes one element, and only where a look asks for it by name: the place for art (--a-art). State is in ARIA and native attributes.
// data-controlled on a part: the app draws the state. The library then writes nothing there; it sends partchange and moves the focus.
//   import './button.js'; import { mount } from './core.js'; mount(document);
const PARTS = new Map(), KEY = Symbol.for('toolkit.lib.roots');
const EACH = '[data-part]';
const STATE = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-controls', 'disabled', 'aria-busy', 'hidden', 'min', 'max', 'data-text', 'data-at', 'data-count', 'data-is', 'data-controlled', 'src'];
let ids = 0;

/** A part file calls this one time. sync(el, root): bring one part in line with its markup. strokes(el): a finger draws on it, so it calls noThrow() of strokes.js; this runs with data-controlled too. on: {event: handler(e, root)}; opens(el, root): more to sync in el; gone(el): it is out of the page. */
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
/** A box that must not go up or down for the focus that came just now. Safari goes to it a moment later, also with preventScroll and for a head that sticks: then the place is put back. */
export const holdTop = (box, top = box.scrollTop) => { setTimeout(() => setTimeout(() => { if (box.scrollTop !== top) box.scrollTop = top; })); };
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

// what the parts still have to do for a reset: { e, run }
const owed = new Set();
const pay = one => { if (owed.delete(one) && !one.e.defaultPrevented) one.run(); };
/** In a listener of reset: the browser puts the first values back after the event, and says nothing. run() lets go of what the part kept of the old ones. It runs when they are back: before the next event that a part hears, before sync() and before the library looks at a change of the page, else with a timer, and all parts together. The timer alone comes too late: a script that writes after its reset(), and on a busy machine a letter, are there before it. Not when the app stopped the reset. */
export function afterReset(e, run) { const one = { e, run }; owed.add(one); setTimeout(resetDone); }
/** All that is owed is done now. A reset whose event still runs has not put its values back, so it waits. */
export const resetDone = () => { for (const one of owed) if (!one.e.eventPhase) pay(one); };

// The place for art: an <i data-art> as the last child of each part that the look names in --a-art, as `--a-art: sheet, button[data-kind="main"]`. The look fills it with CSS, or with its draw.js.
// It is inert: nobody hears it, no key goes into it and no press ends on it. The base takes it out of the layout (art.css). With no such name there is none, and a part costs one question.
const ART = 'data-art', ASKED = new WeakMap(), ARTS = new WeakMap();
let drawings;
/** What the look asks for, as a selector: read one time for a root, and again with sync(document). In a shadow root the names stand on the place of a part, which can come later. */
function asked(root) {
  const at = root.documentElement ?? root.querySelector?.('[data-place]'), names = at && getComputedStyle(at).getPropertyValue('--a-art').trim();
  if (!at) return;
  let of = names && names !== 'none' ? names.replace(/(^|,)\s*([\w-]+)/g, '$1[data-part="$2"]') : '';
  // a list that is written wrong says so, and the page works with no art
  try { if (of) at.matches(of); } catch (error) { reportError(error); of = ''; }
  ASKED.set(root, of);
}
const unart = el => { const own = ARTS.get(el); if (own) { own.off.abort(); own.art.remove(); el.removeAttribute('data-with-art'); ARTS.delete(el); } };
function adorn(el, root) {
  if (!ASKED.has(root)) asked(root);
  const names = ASKED.get(root);
  let own = ARTS.get(el);
  if (!names && !own) return;
  // an old markup in its cell is drawn by hand, and has no such place
  const cell = el.closest('[data-cell]');
  if (!names || !el.matches(names) || el.matches('dialog[data-el="view"]') /* the large picture is a sheet too: a drawing would cover it */ || cell && !el.closest('[data-place]') && !cell.querySelector(':scope > [data-place]')) return unart(el);
  if (own?.art.parentNode !== el) {
    unart(el);
    for (const one of [...el.children]) if (one.hasAttribute(ART)) one.remove(); // the part is a copy of another one, with its art
    const art = document.createElement('i'), off = new AbortController();
    art.inert = true;
    set(art, 'aria-hidden', true);
    ARTS.set(el, own = { art, off });
    set(el, 'data-with-art', ''); // for the CSS: a :has() would be asked of each part of a page, also where nobody has art
    drawings ??= import('./art.js').then(file => file.default, error => { console.error(error); return {}; });
    drawings.then(all => { if (!off.signal.aborted) own.again = drawn(() => all[el.dataset.part]?.(art, el, { signal: off.signal })); });
  } else drawn(own.again);
  // "alone": nothing else is in the part, as in a button that has a sign for its words
  set(own.art, ART, [...el.childNodes].some(n => n !== own.art && (n.nodeType === 1 || n.data?.trim())) ? '' : 'alone');
  if (el.lastChild !== own.art) el.append(own.art);
}
/** A drawing that breaks says so, and the part goes on. */
const drawn = draw => { try { const again = draw?.(); return typeof again === 'function' ? again : null; } catch (error) { reportError(error); } };

const look = (el, root) => { adorn(el, root); const part = PARTS.get(el.dataset.part); part?.strokes?.(el); if (!isControlled(el)) part?.sync?.(el, root); };
/** Bring `el`, and every part in it, in line with its markup. An app calls it after it sets the value of a range in code. */
export function sync(el) {
  resetDone();
  const root = el.getRootNode();
  if (el === root) asked(root);
  for (const one of within(el, EACH)) look(one, root);
  for (const part of PARTS.values()) part.opens?.(el, root);
}

/** From right to left an arrow goes to its own side in a native slider and in native radios. Chromium does that, Safari goes the other way: so it is done here, with the events of the browser. */
function turned(e) {
  const at = e.target, back = e.key === 'ArrowRight';
  if (!back && e.key !== 'ArrowLeft' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !at.matches?.('input:is([type="range"], [type="radio"])') || getComputedStyle(at).direction !== 'rtl' || getComputedStyle(at).writingMode !== 'horizontal-tb') return; // one that stands upright has its least value below with rtl
  if (at.type === 'radio') {
    const list = all(at.getRootNode(), 'input[type="radio"]').filter(one => one === at || one.name && one.name === at.name && one.form === at.form && !one.matches(':disabled') && isSeen(one)), to = list[(list.indexOf(at) + (back ? -1 : 1) + list.length) % list.length];
    e.preventDefault();
    if (to !== at) { to.focus(); to.click(); }
    return;
  }
  if (at.step === 'any') return;
  e.preventDefault();
  const was = at.value;
  if (back) at.stepDown(); else at.stepUp();
  if (at.value !== was) for (const type of ['input', 'change']) at.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
}

/** Put the listeners on a root: the document or a shadow root. Gives back stop(). A second mount on the same root throws, also from another copy of this file. */
export function mount(root = document) {
  const roots = globalThis[KEY] ??= new Set();
  if (roots.has(root)) throw new Error('toolkit parts: this root is mounted already (are two copies of the library in the page?)');
  roots.add(root);
  const off = new AbortController(), { signal } = off;
  // before any part hears it
  for (const type of new Set([...PARTS.values()].flatMap(part => Object.keys(part.on ?? {})))) root.addEventListener(type, resetDone, { signal, capture: true });
  for (const part of PARTS.values()) for (const [type, handler] of Object.entries(part.on ?? {})) {
    // these do not bubble, or must be heard before the app hears them (submit): on the way down
    root.addEventListener(type, e => handler(e, root), { signal, capture: ['close', 'cancel', 'invalid', 'submit', 'beforetoggle', 'toggle', 'load', 'error'].includes(type) });
  }
  root.addEventListener('keydown', turned, { signal });
  sync(root);
  // a reset, and the way back: the browser puts values in after it, and says no input
  root.addEventListener('reset', /** @param {any} e */ ({ target }) => setTimeout(() => { if (target.isConnected) sync(target); }), { signal });
  addEventListener('pageshow', () => sync(root), { signal });
  // markup that comes later, and state that the app writes
  const seen = new MutationObserver(records => {
    resetDone();
    // `added`: new, with all that is in it. `changed`: only the part itself is looked at, for an app may write a word for each step of a drag
    const added = new Set(), changed = new Set();
    const round = el => { for (let up = el?.closest(EACH); up; up = up.parentElement?.closest(EACH)) changed.add(up); };
    // an output outside the part: its words are of the part that has its `for`
    const spoken = out => { if (out) round(root.getElementById(out.getAttribute('for'))); };
    for (const r of records) {
      // what a look draws is no change of the part
      if (ASKED.get(root) && ((r.target.nodeType === 1 ? r.target : r.target.parentElement)?.closest(`[${ART}]`) || r.addedNodes.length && [...r.addedNodes].every(node => /** @type {any} */ (node).hasAttribute?.(ART)))) continue;
      const at = /** @type {any} */ (r.target.nodeType === 1 ? r.target : r.target.parentElement);
      round(at);
      spoken(at?.closest('output[for]'));
      for (const node of r.removedNodes) if (node.nodeType === 1) for (const el of within(node, EACH)) if (!el.isConnected) { unart(el); PARTS.get(el.dataset.part)?.gone?.(el); }
      for (const node of r.addedNodes) if (node.nodeType === 1) { added.add(node); within(node, 'output[for]').forEach(spoken); }
    }
    // sync goes down: what is in an added element is done with it
    const inAdded = el => !!el && (added.has(el) || inAdded(el.parentElement));
    for (const el of added) if (el.isConnected && !inAdded(el.parentElement)) sync(el);
    for (const el of changed) if (el.isConnected && !inAdded(el)) look(el, root);
  });
  seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: STATE });
  return () => { off.abort(); seen.disconnect(); for (const el of all(root, EACH)) unart(el); roots.delete(root); };
}

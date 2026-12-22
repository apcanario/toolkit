// toolkit parts, core 1: finds parts by data-part, elements by data-el, and puts the listeners of each part on one root.
// It makes no element, sets no class, reads no token. State is in ARIA and native attributes.
//   import './button.js'; import { mount } from './core.js'; mount(document);
const PARTS = new Map(), KEY = Symbol.for('toolkit.lib.roots');
const EACH = '[data-part]';
let ids = 0;

/** A part file calls this one time. sync(el, root): bring one part in line with its markup. on: {event: handler(e, root)}; opens(root): more to sync. */
export function define(name, part) { PARTS.set(name, part); }

export const all = (el, selector) => [...el.querySelectorAll(selector)];
export const named = (el, name) => el.querySelector(`[data-el="${name}"]`);
export const set = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); };
export const give = (el, name, value) => { if (!el.hasAttribute(name)) el.setAttribute(name, value); };
// the part of this kind that holds the target of an event
export const partOf = (e, name) => e.target.closest?.(`[data-part="${name}"]`);
export const idOf = (el, root) => { while (!el.id) { const id = `part-${++ids}`; if (!root.getElementById(id)) el.id = id; } return el.id; };
/** Sent before the state changes; false: the app keeps the state for itself (preventDefault). */
export const send = (el, detail) => el.dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail }));

/** Bring `el`, and every part in it, in line with its markup. An app calls it after it sets the value of a range in code. */
export function sync(el) {
  const root = el.getRootNode();
  for (const one of [...el.matches?.(EACH) ? [el] : [], ...all(el, EACH)]) PARTS.get(one.dataset.part)?.sync?.(one, root);
  for (const part of PARTS.values()) part.opens?.(el);
}

/** Put the listeners on a root: the document or a shadow root. Gives back stop(). A second mount on the same root throws, also from another copy of this file. */
export function mount(root = document) {
  const roots = globalThis[KEY] ??= new Set();
  if (roots.has(root)) throw new Error('toolkit parts: this root is mounted already (are two copies of the library in the page?)');
  roots.add(root);
  const off = new AbortController();
  for (const part of PARTS.values()) for (const [type, handler] of Object.entries(part.on ?? {})) {
    // `close` does not bubble: it is heard on the way down
    root.addEventListener(type, e => handler(e, root), { signal: off.signal, capture: type === 'close' });
  }
  sync(root);
  // markup that comes later, and state that the app writes
  const seen = new MutationObserver(records => {
    const changed = new Set();
    for (const r of records) {
      const at = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      for (let up = at?.closest(EACH); up; up = up.parentElement?.closest(EACH)) changed.add(up);
      for (const node of r.addedNodes) if (node.nodeType === 1) changed.add(node);
    }
    for (const el of changed) if (el.isConnected) sync(el);
  });
  seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['min', 'max', 'data-text'] });
  return () => { off.abort(); seen.disconnect(); roots.delete(root); };
}

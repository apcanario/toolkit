// What the parts share that write their own elements from data: make an element, fill words into a sentence, a safe link, the data in the markup, the focus over a new drawing, one kind of event for what folds.
// It has no part, no colour and no word. task-cards, role-rows, facets, ladder, trail-reader, find-all, cited-answer, line-in-place and work-steps use it.
import { all } from '../core.js';

export const make = (tag, data = {}, ...inside) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(data)) if (v !== undefined && v !== false) el.dataset[k] = v === true ? '' : v; el.append(...inside.filter(x => x !== undefined && x !== null && x !== '')); return el; };
export const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '').trim();
/** A link of the data. An address that runs a script is no address: then it is only text. */
export function link(text, href, data = {}) {
  let to = null;
  try { to = new URL(href, document.baseURI); } catch { /* no address */ }
  const el = make('a', data, text);
  if (to && (/^(https?|mailto|tel):$/.test(to.protocol) || to.protocol === location.protocol)) el.href = href;
  return el;
}
/** The data that stands in the markup of a part, and not in that of a part in it. */
export const dataOf = part => { const el = all(part, '[data-el="data"]').find(d => d.closest('[data-part]') === part); return el && JSON.parse(el.textContent); };
/** draw() writes the elements of a part again: what had the focus is found again by find(key), and has it after. */
export function keepFocus(part, keyOf, draw, find) {
  const root = part.getRootNode(), at = root.activeElement, key = at && part.contains(at) ? keyOf(at) : null;
  draw();
  if (key !== null && key !== undefined && root.activeElement !== at) find(key)?.focus({ preventScroll: true });
}
/** What folds in a part: the library's own disclosure asks, and the part answers with its own event. fold(el, on, by) does it. The app hears one kind of event. */
const heard = new WeakSet();
export function folds(part, which, fold) {
  if (heard.has(part)) return;
  heard.add(part);
  let hand = false;
  part.addEventListener('click', e => { hand = e.detail > 0; }, true);
  part.addEventListener('partchange', e => {
    if (e.target === part || !e.target.matches(which)) return;
    e.stopPropagation(); e.preventDefault(); // the native turn would come before the place is measured
    fold(e.target, e.detail.open, hand ? 'hand' : 'key');
  }, true);
}
/** A live region says a text. The same text a second time is another one for it, or nobody hears it. */
export const tell = (el, text) => { if (el) el.textContent = text && el.textContent === text ? `${text}\u00A0` : text; };

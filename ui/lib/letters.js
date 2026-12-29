// Letters: a person types the first letters of a name, and goes there. No part of its own: ui/take.py brings it with tree, list-to-select and two-lists.
// "Type-ahead" of https://www.w3.org/WAI/ARIA/apg/patterns/listbox/ and treeview/, read on 2026-12-28.
const SOON = 700; // ms: letters that come sooner are one word
export const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();
let typed = { el: null, text: '', at: 0 };
export const isTyping = (el, now) => typed.el === el && now - typed.at < SOON;
/** The next one whose name begins with what was typed. The same letter again goes to the next one that has it. */
export function find(el, list, at, key, now, wordsOf) {
  const text = isTyping(el, now) ? typed.text + key : key, has = (from, start) => [...list.slice(from), ...list.slice(0, from)].find(one => plain(wordsOf(one)).startsWith(start));
  typed = { el, text, at: now };
  const start = plain(text) + (/\S\s+$/.test(text) ? ' ' : '');
  return start && (has(text.length > 1 ? at : at + 1, start) ?? (new Set(start).size === 1 ? has(at + 1, start[0]) : null));
}

// Cited answer: a text in which each fact has a small number, and a tap on the number opens where the fact comes from, over the text, and closes back to the same number.
// The app writes [2] or [2, 5] in its text; the library makes the marks, and none for a number that the app does not know. It never makes HTML of a text.
//   import { fill } from './instruments/cited-answer.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { text: 'Painted in 1911 [2].', sources: [{ n: 2, id: 's2', name: 'letter of the painter' }], show(id, page) { page.append(…); }, words });
//   part.addEventListener('partchange', e => { const { id, mark, by } = e.detail; … });   before it opens; preventDefault() keeps it
import { all, define, give, named, send, set } from '../core.js';
import '../sheet.js';
import { keepFocus, make, said, tell } from './make.js';

const PART = 'cited-answer', LONG = 16, ROW = 3; // letters of a word that stays on the line with its marks; marks that stay on one line
const MARKS = /\[(\d+(?:\s*,\s*\d+)*)\]/g, NOT_IN = 'pre, code, a, button, script, style, textarea, [data-marks]';
/** The English words. {n} and {name} are filled in. */
export const WORDS = { mark: 'source {n}, {name}', gone: 'source {n}, not there any more', failed: 'This source did not load.', here: 'The source is here.' };
const worlds = new WeakMap(); // part -> { by: Map n -> source, show, words, turn, from }

/** text: a text, in which an empty line begins a paragraph, or nodes. Left away: what stands in the element already, for the app can write safe HTML there itself. */
export function fill(part, { text, sources = [], show, words = {} }) {
  // the same world, also for a source that is on its way: else it would come under the name of another
  const w = Object.assign(worlds.get(part) ?? { part, turn: 0, from: null }, { by: new Map(sources.map((s, i) => { const n = String(s.n ?? i + 1); return [n, { ...s, n, id: String(s.id ?? n) }]; })), show, words: { ...WORDS, ...words } }), box = named(part, 'text');
  worlds.set(part, w);
  keepFocus(part, at => at.matches('[data-el="mark"]') ? [at.value, marksIn(part).filter(m => m.value === at.value).indexOf(at)] : null, () => {
    if (text === undefined) for (const group of all(box, '[data-marks]')) group.replaceWith(`${group.hasAttribute('data-space') ? ' ' : ''}[${[...group.children].map(m => m.dataset.n).join(', ')}]`);
    else box.replaceChildren(...typeof text === 'string' ? text.trim().split(/\n\s*\n/).map(p => make('p', {}, p.trim())) : text instanceof Node ? [text] : text);
    for (const fact of all(box, '[data-fact]')) fact.replaceWith(...fact.childNodes);
    box.normalize();
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), found = [];
    while (walk.nextNode()) if (walk.currentNode.data.includes('[') && !walk.currentNode.parentElement.closest(NOT_IN)) found.push(walk.currentNode);
    for (const node of found) mark(w, node);
  }, ([value, i]) => marksIn(part).filter(m => m.value === value)[i]);
}
const say = (el, text) => { if (el) el.textContent = text; };
const marksIn = part => all(part, '[data-el="mark"]');
/** One mark: a button, or a plain number when its source is not there any more. */
function one(w, source) {
  const { n, id, name, gone } = source;
  if (gone) { const at = make('span', { gone: '', n }, make('span', { ink: '' }, n)); at.setAttribute('role', 'img'); at.setAttribute('aria-label', said(w.words.gone, { n })); return at; }
  const b = make('button', { el: 'mark', n }, make('span', { ink: '' }, n));
  Object.assign(b, { type: 'button', value: id });
  b.setAttribute('aria-label', said(w.words.mark, { n, name })); b.setAttribute('aria-haspopup', 'dialog');
  return b;
}
/** The marks of one text. The word before them and the comma after them stay on their line. */
function mark(w, node) {
  const out = [], text = node.data;
  let from = 0;
  for (const m of text.matchAll(MARKS)) {
    const all = m[1].split(',').map(n => n.trim()), known = [...new Set(all.filter(n => w.by.has(n)))], other = all.filter(n => !w.by.has(n));
    if (!known.length) continue; // a number that the app does not know stays what it was
    const before = text.slice(from, m.index), last = out.at(-1);
    from = m.index + m[0].length;
    if (last?.known && !before.trim() && !last.other.length) { last.known.push(...known.filter(n => !last.known.includes(n))); last.other = other; } else out.push(before, { known, other });
  }
  if (!out.length) return;
  out.push(text.slice(from));
  const parts = [], prev = node.previousSibling;
  for (let i = 1; i < out.length; i += 2) {
    const { known, other } = out[i], group = make('span', { marks: '', space: /\s$/.test(out[i - 1]) }, ...known.map(n => one(w, w.by.get(n)))), fact = make('span', { fact: '' });
    let before = out[i - 1], held = '';
    const word = /(\S+)\s*$/.exec(before)?.[1];
    if (word && word.length <= LONG) { before = before.slice(0, before.lastIndexOf(word)); held = word; }
    else if (!before.trim() && i === 1 && prev?.nodeType === 1 && !prev.children.length && prev.matches('b, strong, i, em, cite, time, span') && prev.textContent.length <= LONG && !/\s/.test(prev.textContent.trim())) { held = prev; before = ''; }
    else before = before.trimEnd();
    // what comes after: a sign that ends the words before it
    const end = other.length ? '' : /^[.,;:!?)\]»”’"'…]+/.exec(out[i + 1])?.[0] ?? '';
    out[i + 1] = out[i + 1].slice(end.length);
    if (known.length > ROW) fact.dataset.fact = 'long'; // so many break over two lines
    fact.append(...[held, group, end].filter(Boolean));
    parts.push(before, fact, other.length ? ` [${other.join(', ')}]` : '');
  }
  node.replaceWith(...parts.filter(p => p !== ''), out.at(-1));
}

// ---- the source ----
/** The mark that a finger means: the boxes of 44 px of two marks can lie over each other, in two lines or beside a short word. Then it is the one whose number is the nearest. */
function meant(e, hit, root) {
  if (!e.detail) return hit;
  const far = m => { const r = m.firstElementChild.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); };
  return root.elementsFromPoint(e.clientX, e.clientY).filter(el => el.matches('[data-el="mark"]')).sort((a, b) => far(a) - far(b))[0] ?? hit;
}
/** The app opens a source itself, with no event. */
export function open(part, id) { const at = marksIn(part).find(m => m.value === String(id)); if (at && worlds.has(part)) turn(worlds.get(part), at); }
function turn(w, at) {
  const { part } = w, sheet = named(part, 'source'), page = named(part, 'page'), source = w.by.get(at.dataset.n), round = ++w.turn, own = document.createElement('div');
  if (!sheet || !w.show || !source) return; // the app opens it in a way of its own
  const put = () => {
    if (round !== w.turn) return;
    page.removeAttribute('aria-busy');
    page.replaceChildren(...own.childNodes);
    // at the place: the app marks what the fact stands on
    const place = page.querySelector('mark, [aria-current="true"]');
    page.scrollTop = 0;
    if (place) page.scrollTop = place.getBoundingClientRect().top - page.getBoundingClientRect().top - page.clientHeight / 3;
    if (late) tell(named(part, 'told'), late);
  }, lost = () => { own.replaceChildren(make('p', { failed: '' }, w.words.failed)); late = w.words.failed; put(); };
  let late = ''; // what a person hears who waits in the sheet
  say(named(part, 'told'), '');
  named(part, 'heading').textContent = source.name;
  page.replaceChildren(); set(page, 'aria-busy', true);
  w.from = [at.value, marksIn(part).filter(m => m.value === at.value).indexOf(at)];
  // Safari gives a button that is tapped no focus: with this the browser gives it back to the mark
  at.focus({ preventScroll: true });
  if (!sheet.open) sheet.showModal();
  let given;
  try { given = w.show(source.id, own); } catch (e) { queueMicrotask(() => { throw e; }); return lost(); }
  if (typeof given?.then === 'function') { late = w.words.here; given.then(put, lost); } else put();
}

define(PART, {
  sync(part) {
    if (!part.matches('article, section, aside')) give(part, 'role', 'article');
    const text = named(part, 'text'), page = named(part, 'page');
    if (text) give(text, 'tabindex', 0); // a text with no mark in it is scrolled with keys too
    if (page) give(page, 'tabindex', 0);
    // marks that the app wrote itself
    for (const m of marksIn(part)) { give(m, 'aria-haspopup', 'dialog'); if (!m.firstElementChild) m.replaceChildren(make('span', { ink: '' }, m.textContent.trim())); give(m, 'data-n', m.textContent.trim()); }
  },
  on: {
    click(e, root) {
      const hit = e.target.closest?.('[data-el="mark"]'), part = hit?.closest(`[data-part="${PART}"]`);
      if (!part || e.defaultPrevented) return;
      const at = meant(e, hit, root), own = at.closest(`[data-part="${PART}"]`);
      if (send(own, { id: at.value, mark: at.dataset.n, by: e.detail ? 'hand' : 'key' }) && worlds.has(own)) turn(worlds.get(own), at);
    },
    // the app wrote the text again while the source was open: the focus goes to the same mark in it
    close(e, root) {
      const part = e.target.dataset?.el === 'source' && e.target.closest(`[data-part="${PART}"]`), w = worlds.get(part), at = root.activeElement;
      if (!w) return;
      w.turn++;
      if (w.from && (!at || at === document.body || e.target.contains(at))) { const same = marksIn(part).filter(m => m.value === w.from[0]); (same[w.from[1]] ?? same[0])?.focus({ preventScroll: true }); }
    },
  },
});

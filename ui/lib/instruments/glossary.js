// Glossary: a term, its reading and its meaning, in sections: the groups of the app, or the letters from A to Z. A tap on a group or a letter goes there and hides nothing; the search hides what does not fit, marks what does, and says it when nothing does.
//   import { fill } from './instruments/glossary.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { groups: [{ id, name }], terms: [{ id, term, reading, meaning, group, also: ['kick'] }], lang: 'en', termLang: 'ja', readingLang: 'ja-Latn', words });
//   part.addEventListener('partchange', e => { const { phase } = e.detail; … });      find: { text, left, ids }, go: { to }, by: { by }
import { define, give, isOff, named, send, set } from '../core.js';
import { arrows, awake, bring, button, escapes, fits, hay, jump, line, make, mark, reads, said, say, strip, typed, typing, wordsOf } from './finder.js';

const PART = 'glossary', TYPING = 90, FIRST = 60; // ms after the last letter; terms that get their marks at once
/** The English words. {n}, {all}, {text} and {name} are filled in; left has the plural of the language. */
export const WORDS = {
  search: 'Term or meaning', left: { one: '{n} term', other: '{n} terms' }, found: { one: '{n} of {all} terms', other: '{n} of {all} terms' }, none: 'Nothing for “{text}”', hint: 'Try one word, or only its first letters.', all: { one: 'Show the one term', other: 'Show all {all} terms' },
  empty: 'Empty the search', order: 'Order', group: 'Groups', letter: 'A to Z', strip: 'Go to', to: '{name}, {n}',
};
const books = new WeakMap(); // part -> { rows, groups, words, by, text, … }
const bookOf = part => { const w = books.get(part); if (!w) throw new Error('glossary: fill() comes first'); return w; };
/** The letter that a word stands under. An accent makes a letter of its own only in a language that has it so: Å in Swedish, and É under E in French. */
function letterOf(text, lang, base) {
  const c = [...text.normalize('NFC')].find(x => /[\p{L}\p{N}]/u.test(x)) ?? '#', plain = [...c.normalize('NFKD')].find(x => /[\p{L}\p{N}]/u.test(x)) ?? c;
  return /\p{N}/u.test(c) || c === '#' ? '#' : (lang && base.compare(c, plain) ? c : plain).toLocaleUpperCase(lang || undefined);
}

/** The terms. The same call again with other data, or with another language, keeps the order, the search and the place. */
export function fill(part, { groups = [], terms, lang, termLang, readingLang, by, text, level = 3, words = {} }) {
  // what a person did comes before the data: the order, the search, also one that still waits for its last letter, the place and the focus
  const was = books.get(part), kept = was && topRow(part, was), held = was && focusOf(part);
  const w = { part, words: { ...WORDS, ...words }, lang: lang ?? '', level, rule: new Intl.PluralRules(lang || undefined), number: new Intl.NumberFormat(lang || undefined), by: 'letter', text: was ? was.text : text ?? '' };
  w.groups = groups.map(g => ({ id: String(g.id), name: g.name, lang: g.lang }));
  const known = new Set(w.groups.map(g => g.id));
  if (known.size) w.by = (was?.groups.length ? was.by : by) === 'letter' ? 'letter' : 'group';
  const twice = new Set();
  w.rows = terms.map((t, i) => {
    const id = String(t.id ?? t.term), group = String(t.group ?? '');
    if (twice.has(id)) throw new Error(`glossary: two terms have the id "${id}"`);
    twice.add(id);
    if (known.size && !known.has(group)) throw new Error(`glossary: "${t.term}" is in the group "${group}", which is not there`);
    const el = make('div', { term: id }, make('dt', {}, make('span', { word: '' })), t.reading ? make('dd', { reading: '' }) : '', make('dd', { meaning: '' })), dt = el.querySelector('[data-word]'), reading = el.querySelector('[data-reading]');
    if (t.lang ?? termLang) dt.lang = t.lang ?? termLang;
    if (reading && readingLang) reading.lang = readingLang;
    // the words are there at once, only the marks can come later
    const dm = el.querySelector('[data-meaning]');
    dt.textContent = t.term; dm.textContent = t.meaning ?? ''; if (reading) reading.textContent = t.reading;
    return { id, group, el, term: String(t.term), reading: t.reading && String(t.reading), meaning: String(t.meaning ?? ''), dt, dr: reading, dm, key: String(t.reading ?? t.term), at: i, own: hay([t.term, t.reading, ...t.also ?? []].filter(Boolean).map(String), [t.meaning ?? '']) };
  });
  const base = new Intl.Collator(w.lang || undefined, { sensitivity: 'base' });
  for (const r of w.rows) r.letter = letterOf(r.key, w.lang, base);
  books.set(part, w);
  if (w.lang) part.lang = w.lang;
  head(w, !was);
  list(w);
  look(w, w.text);
  const at = kept && w.rows.find(r => r.id === kept.id && !r.el.hidden);
  if (at) bring(part, at.el, kept.gap);
  else if (kept) toStart(part);
  if (held) (held.term ? focusable(w.rows.find(r => r.id === held.term && !r.el.hidden)?.el) : w.sections.find(s => s.id === held.section && s.n)?.el.firstElementChild ?? named(part, 'search'))?.focus({ preventScroll: true });
}
const plural = (w, forms, n, by = {}) => said(forms[w.rule.select(n)] ?? forms.other, { n: w.number.format(n), all: w.number.format(w.rows.length), ...by });
const topRow = (part, w) => reads(part, w.rows);
const focusable = el => { if (el) el.tabIndex = -1; return el; };
/** What has the focus in the list, by its id: the list is made again. */
function focusOf(part) { const at = part.getRootNode().activeElement; return at && named(part, 'list').contains(at) ? { term: at.dataset.term, section: at.closest('[data-section]')?.dataset.section } : null; }

// ---- what is in the page ----
function head({ part, words, groups, by, text }, first = false) {
  const input = named(part, 'search'), order = named(part, 'order');
  input.type = 'search';
  input.autocomplete = 'off'; input.enterKeyHint = 'search'; input.spellcheck = false;
  input.placeholder = words.search;
  escapes(input, () => find(part, ''));
  set(input, 'aria-label', words.search);
  if (first && input.value !== text) input.value = text;
  set(named(part, 'empty'), 'aria-label', words.empty);
  order.hidden = !groups.length;
  give(order, 'role', 'radiogroup');
  set(order, 'aria-label', words.order);
  if (!order.childElementCount) order.append(...['group', 'letter'].map(value => { const b = button({ by: value }); b.setAttribute('role', 'radio'); return b; }));
  for (const b of order.children) { say(b, words[b.dataset.by]); set(b, 'aria-checked', b.dataset.by === by); set(b, 'tabindex', b.dataset.by === by ? 0 : -1); }
}
/** The sections in the order that is on. The terms are the same elements in both. */
function list(w) {
  const byName = new Intl.Collator(w.lang || undefined, { numeric: true, sensitivity: 'base' }).compare, last = c => c === '#' ? 1 : 0;
  let sections;
  if (w.by === 'group') sections = w.groups.map(g => ({ ...g, rows: w.rows.filter(r => r.group === g.id) }));
  else {
    const rows = [...w.rows].sort((a, b) => last(a.letter) - last(b.letter) || byName(a.letter, b.letter) || byName(a.key, b.key) || a.at - b.at), all = new Map();
    for (const r of rows) (all.get(r.letter) ?? all.set(r.letter, []).get(r.letter)).push(r);
    sections = [...all].map(([letter, rows]) => ({ id: letter, name: letter, rows }));
  }
  w.sections = sections.filter(s => s.rows.length).map(({ id, name, lang, rows }) => {
    const heading = make(`h${w.level}`, { heading: '' }, name), dl = make('dl', {}, ...rows.map(r => r.el));
    heading.tabIndex = -1;
    if (lang) heading.lang = lang;
    return { id, name, lang, rows, el: make('div', { section: id }, heading, dl) };
  });
  const none = make('div', { none: '' }, make('p', { hint: '' }, w.words.hint), button({ all: '' }));
  none.hidden = true;
  named(w.part, 'list').replaceChildren(...w.sections.map(s => s.el), none);
}
/** The marks of the first terms at once, the others after the frame that shows the list, some in each frame: before it they would only hold it up. A mark has the width of its word, so nothing moves. */
function marks(w, rows, own) {
  w.rest = rows;
  for (const r of rows.splice(0, FIRST)) { mark(r.dt, r.term, own, true); if (r.dr) mark(r.dr, r.reading, own, true); mark(r.dm, r.meaning, own); }
  // rows are of one search: a newer one has its own, and these stop
  if (rows.length) requestAnimationFrame(() => setTimeout(() => { if (books.get(w.part) === w && w.rest === rows) marks(w, rows, own); }));
}
/** The list in line with a search. */
function look(w, text) {
  const { part, words } = w, own = wordsOf(text);
  w.text = text; w.found = own;
  let left = 0;
  const fresh = [];
  for (const s of w.sections) {
    s.n = 0;
    for (const r of s.rows) {
      const on = fits(r.own, own);
      if (on) { s.n++; fresh.push(r); }
      if (r.el.hidden === on) r.el.hidden = !on;
    }
    left += s.n;
    if (s.el.hidden !== !s.n) s.el.hidden = !s.n;
  }
  marks(w, fresh, own);
  const none = !left && own.length > 0, box = named(part, 'list').lastElementChild;
  box.hidden = !none;
  say(box.querySelector('[data-all]'), plural(w, words.all, w.rows.length));
  part.toggleAttribute('data-none', none);
  part.toggleAttribute('data-typed', !!text);
  named(part, 'empty').hidden = !text;
  say(named(part, 'left'), none ? said(words.none, { text: text.trim() }) : own.length ? plural(w, words.found, left) : plural(w, words.left, left));
  strip(part, w.sections.map(s => ({ id: s.id, name: s.name, lang: s.lang, n: s.n })), words);
}

// ---- what a person does ----
const idsOf = (w, own) => w.rows.filter(r => fits(r.own, own)).map(r => r.id);
function find(part, text) {
  const w = bookOf(part), input = named(part, 'search');
  typed(part);
  if (wordsOf(text).join() === w.found.join()) { w.text = text; named(part, 'empty').hidden = !text; part.toggleAttribute('data-typed', !!text); return true; }
  const ids = idsOf(w, wordsOf(text)), kept = wordsOf(text).length ? null : topRow(part, w);
  if (!send(part, { phase: 'find', text: text.trim(), left: ids.length, ids })) { if (books.get(part) === w) input.value = w.text; return false; }
  // the app brought other terms in its listener: the search is of those
  if (books.get(part) !== w) { look(bookOf(part), text); return true; }
  look(w, text);
  // a search shows its first term; an empty field gives back the whole list, with what was found still there
  const at = kept && w.rows.find(r => r.id === kept.id);
  if (at) bring(part, at.el, kept.gap); else toStart(part);
  return true;
}
/** Up to the start of the list, and never down to it: a list that begins lower on the screen stays there. */
function toStart(part) { const list = named(part, 'list'); if (list.scrollTop) list.scrollTop = 0; else if (list.getBoundingClientRect().top < line(part)) bring(part, list); }
function order(part, by) {
  const w = bookOf(part), kept = topRow(part, w);
  if (by === w.by || !send(part, { phase: 'by', by })) return;
  if (books.get(part) !== w) return;
  w.by = by;
  head(w); list(w); look(w, w.text);
  if (kept) bring(part, w.rows.find(r => r.id === kept.id).el, kept.gap);
}
/** A term, by the app: it comes to the line and has the focus. A search that hides it ends. */
export function show(part, id) {
  const w = bookOf(part), row = w.rows.find(r => r.id === String(id));
  if (!row) return false;
  typed(part);
  if (row.el.hidden || named(part, 'search').value !== w.text) { named(part, 'search').value = ''; look(w, ''); }
  row.el.tabIndex = -1;
  row.el.focus({ preventScroll: true });
  bring(part, row.el, 40);
  return true;
}
/** The same as the hand does, with no event: a search, an order. */
export function choose(part, { text, by }) {
  const w = bookOf(part);
  typed(part);
  if (by && w.groups.length && by !== w.by) { w.by = by; head(w); list(w); }
  const input = named(part, 'search');
  if (text !== undefined) input.value = text;
  look(w, input.value);
}

const partOf = e => { const part = e.target.closest?.(`[data-part="${PART}"]`); return part && books.has(part) ? part : null; };
define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const data = named(part, 'data');
    if (data && !books.has(part) && named(part, 'list')) fill(part, JSON.parse(data.textContent));
    if (books.has(part)) awake(part);
  },
  on: {
    click(e) {
      const part = partOf(e), b = part && e.target.closest('button');
      if (!b || isOff(b)) return;
      if (b.dataset.to !== undefined) { if (send(part, { phase: 'go', to: b.dataset.to })) jump(part, b.dataset.to); }
      else if (b.dataset.by) order(part, b.dataset.by);
      else if (b.dataset.all !== undefined || b === named(part, 'empty')) { const input = named(part, 'search'); input.value = ''; if (find(part, '')) input.focus({ preventScroll: true }); }
    },
    // also while a keyboard puts a word together: many phones do that with each word
    input(e) { const part = partOf(e); if (part && e.target === named(part, 'search')) typing(part, e.target, text => find(part, text), TYPING); },
    keydown(e) {
      const part = partOf(e);
      if (!part || e.isComposing) return;
      if (e.target === named(part, 'search')) {
        if (e.key === 'Enter') { e.preventDefault(); find(part, e.target.value); }
      } else if (e.target.dataset?.by && /^Arrow/.test(e.key)) { e.preventDefault(); const other = [...e.target.parentElement.children].find(b => b !== e.target); order(part, other.dataset.by); if (other.getAttribute('aria-checked') === 'true') other.focus(); }
      else arrows(e, part);
    },
  },
});

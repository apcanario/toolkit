// Picture dictionary: a sign is found by its picture. Small pictures in groups, a search in names, meanings and in what one sees, and a tap for the large view, with the way to the one before and the one after.
//   import { fill } from './instruments/picture-dictionary.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { groups: [{ id, name }], signs: [{ id, name, group, pictures: ['signs/turn-1.svg', 'signs/turn-2.svg'], looks: 'An arm that goes round', meaning: 'Turn back' }], words });
//   part.addEventListener('partchange', e => { const { phase } = e.detail; … });      find: { text, left, ids }, go: { to }, open: { id, at, of, by }, close: { id }
import { define, give, isOff, named, send, set } from '../core.js';
import { noThrow } from '../strokes.js';
import { arrows, awake, bring, button, escapes, fits, hay, jump, line, make, mark, reads, said, say, strip, typed, typing, wordsOf } from './finder.js';
import { scroller } from './place.js';

const PART = 'picture-dictionary', TYPING = 90, SWIPE = 48; // ms after the last letter; px that a finger goes to the side for the next one
/** The English words. {n}, {all}, {text}, {name}, {at} and {of} are filled in; left, found and steps have the plural of the language. */
export const WORDS = {
  search: 'Name or what you see', left: { one: '{n} sign', other: '{n} signs' }, found: { one: '{n} of {all} signs', other: '{n} of {all} signs' }, none: 'Nothing for “{text}”', hint: 'Say what you see, in one word: circle, arm, line.', all: { one: 'Show the one sign', other: 'Show all {all} signs' },
  empty: 'Empty the search', strip: 'Go to', to: '{name}, {n}', steps: { one: '{n} picture', other: '{n} pictures' }, step: 'Picture {at} of {of}', place: '{at} of {of}', close: 'Close', before: 'Back', after: 'Next',
};
const books = new WeakMap(); // part -> { signs, groups, words, text, open }
const bookOf = part => { const w = books.get(part); if (!w) throw new Error('picture-dictionary: fill() comes first'); return w; };

/** The signs. The same call again with other data, or with another language, keeps the search, the place and the sign that is open. */
export function fill(part, { groups = [], signs, lang, text, level = 3, words = {} }) {
  // what a person did comes before the data: the search, the place, the focus and the sign that is open
  const was = books.get(part), kept = was && topSign(part, was), held = was?.open ?? null, at0 = part.getRootNode().activeElement, had = was && named(part, 'list').contains(at0) ? { sign: at0.dataset.sign, section: at0.closest('[data-section]')?.dataset.section } : null;
  const w = { part, words: { ...WORDS, ...words }, lang: lang ?? '', rule: new Intl.PluralRules(lang || undefined), number: new Intl.NumberFormat(lang || undefined), text: was ? was.text : text ?? '', open: held };
  const all = groups.length ? groups.map(g => ({ id: String(g.id), name: g.name, lang: g.lang })) : [{ id: '', name: '' }], known = new Set(all.map(g => g.id)), twice = new Set();
  w.signs = signs.map(s => {
    const id = String(s.id ?? s.name), group = groups.length ? String(s.group) : '', pictures = [s.pictures ?? s.picture ?? []].flat();
    if (twice.has(id)) throw new Error(`picture-dictionary: two signs have the id "${id}"`);
    twice.add(id);
    if (!known.has(group)) throw new Error(`picture-dictionary: "${s.name}" is in the group "${group}", which is not there`);
    if (!pictures.length) throw new Error(`picture-dictionary: "${s.name}" has no picture`);
    const steps = pictures.length > 1 && make('span', { steps: '' }, ...pictures.map(() => make('i'))), el = button({ sign: id }, make('span', { plate: '' }, picture(pictures[0])), steps, make('span', { name: '' }));
    if (steps) { steps.setAttribute('role', 'img'); steps.setAttribute('aria-label', plural(w, w.words.steps, pictures.length)); }
    return { id, group, pictures, el: make('li', {}, el), button: el, name: String(s.name), meaning: String(s.meaning ?? ''), looks: String(s.looks ?? ''), own: hay([String(s.name)], [s.meaning, s.looks, all.find(g => g.id === group).name, ...s.also ?? []].filter(Boolean)) };
  });
  w.sections = all.map(g => ({ ...g, rows: w.signs.filter(s => s.group === g.id) })).filter(g => g.rows.length);
  w.signs = w.sections.flatMap(g => g.rows); // the order of the page is the order of "next"
  books.set(part, w);
  if (w.lang) part.lang = w.lang;
  head(w, !was); list(w, level); look(w, w.text);
  const at = kept && w.signs.find(s => s.id === kept.id && !s.el.hidden);
  if (at) bring(part, at.el, kept.gap);
  if (had) (w.signs.find(s => s.id === had.sign && !s.el.hidden)?.button ?? (had.sign === undefined ? w.sections.find(s => s.id === had.section && s.n)?.el.querySelector('[data-heading]') : null) ?? named(part, 'search')).focus({ preventScroll: true });
  const again = held !== null && w.signs.find(s => s.id === held);
  if (again) view(w, again); else if (held !== null) named(part, 'large').close(); // its sign is gone
}
const plural = (w, forms, n, by = {}) => said(forms[w.rule.select(n)] ?? forms.other, { n: w.number.format(n), all: w.number.format(w.signs?.length ?? 0), ...by });
/** A picture that does not come leaves its plate, and its name is under it. */
function picture(src, alt = '', now = false) {
  const img = document.createElement('img');
  img.alt = alt; img.draggable = false; img.decoding = 'async';
  if (!now) img.loading = 'lazy';
  img.addEventListener('error', () => { img.dataset.gone = ''; });
  img.src = src;
  return img;
}
const topSign = (part, w) => reads(part, w.signs);

function head({ part, words, text }, first) {
  const input = named(part, 'search');
  input.type = 'search';
  input.autocomplete = 'off'; input.enterKeyHint = 'search'; input.spellcheck = false;
  input.placeholder = words.search;
  escapes(input, () => find(part, ''));
  set(input, 'aria-label', words.search);
  if (first && input.value !== text) input.value = text;
  set(named(part, 'empty'), 'aria-label', words.empty);
  for (const name of ['before', 'after']) say(named(part, name).querySelector('[data-word]') ?? named(part, name).appendChild(make('span', { word: '' })), words[name]);
  set(named(part, 'close'), 'aria-label', words.close);
}
function list(w, level) {
  for (const s of w.sections) {
    const heading = s.name ? make(`h${level}`, { heading: '' }, s.name) : '', tiles = make('ul', { tiles: '' }, ...s.rows.map(r => r.el));
    if (heading) { heading.tabIndex = -1; if (s.lang) heading.lang = s.lang; }
    tiles.setAttribute('role', 'list'); // Safari takes a list with no signs for no list
    s.el = make('div', { section: s.id }, heading, tiles);
  }
  const none = make('div', { none: '' }, make('p', { hint: '' }, w.words.hint), button({ all: '' }));
  none.hidden = true;
  named(w.part, 'list').replaceChildren(...w.sections.map(s => s.el), none);
}
function look(w, text) {
  const { part, words } = w, own = wordsOf(text);
  w.text = text; w.found = own;
  let left = 0;
  for (const s of w.sections) {
    s.n = 0;
    for (const r of s.rows) {
      const on = fits(r.own, own);
      if (on) { s.n++; mark(r.button.lastElementChild, r.name, own, true); }
      if (r.el.hidden === on) r.el.hidden = !on;
    }
    left += s.n;
    if (s.el.hidden !== !s.n) s.el.hidden = !s.n;
  }
  const box = named(part, 'list').lastElementChild;
  const none = !left && own.length > 0;
  box.hidden = !none;
  say(box.querySelector('[data-all]'), plural(w, words.all, w.signs.length));
  part.toggleAttribute('data-none', none);
  part.toggleAttribute('data-typed', !!text);
  named(part, 'empty').hidden = !text;
  say(named(part, 'left'), none ? said(words.none, { text: text.trim() }) : plural(w, own.length ? words.found : words.left, left));
  strip(part, w.sections.map(s => ({ id: s.id, name: s.name, lang: s.lang, n: s.n })), words);
}
function find(part, text) {
  const w = bookOf(part), input = named(part, 'search'), own = wordsOf(text);
  typed(part);
  if (own.join() === w.found.join()) { w.text = text; named(part, 'empty').hidden = !text; part.toggleAttribute('data-typed', !!text); return true; }
  const ids = w.signs.filter(s => fits(s.own, own)).map(s => s.id), kept = own.length ? null : topSign(part, w);
  if (!send(part, { phase: 'find', text: text.trim(), left: ids.length, ids })) { if (books.get(part) === w) input.value = w.text; return false; }
  if (books.get(part) !== w) { look(bookOf(part), text); return true; }
  look(w, text);
  const at = kept && w.signs.find(s => s.id === kept.id), box = named(part, 'list');
  if (at) bring(part, at.el, kept.gap); else if (box.scrollTop) box.scrollTop = 0; else if (box.getBoundingClientRect().top < line(part)) bring(part, box);
  return true;
}

// ---- the large view ----
const shown = w => w.signs.filter(s => !s.el.hidden);
/** What the large view shows. Its buttons and its picture keep their places: only words and pictures change. */
function view(w, sign) {
  const { part, words } = w, all = shown(w), list = all.includes(sign) ? all : w.signs, at = list.indexOf(sign), of = sign.pictures.length, stage = named(part, 'stage');
  w.open = sign.id;
  stage.style.setProperty('--pictures', of);
  // some pictures stand side by side; on a high screen those that are not higher than wide stand one under the other, and are larger
  stage.style.removeProperty('--drag');
  stage.replaceChildren(...sign.pictures.map((src, i) => make('span', { plate: '' }, picture(src, of > 1 ? said(words.step, { at: i + 1, of }) + (i || !sign.looks ? '' : `. ${sign.looks}`) : sign.looks, true), of > 1 ? make('b', { number: '' }, w.number.format(i + 1)) : '')));
  // the small picture knows the form at once, but not when it is far down and nobody has loaded it: then the large one says it
  const stack = ({ naturalWidth: wide, naturalHeight: high }) => stage.toggleAttribute('data-stack', of > 1 && wide > 0 && high <= wide * 1.2), small = sign.button.querySelector('img'), first = stage.querySelector('img');
  stack(small);
  if (!small.naturalWidth) first?.addEventListener('load', () => { if (first.isConnected) stack(first); }, { once: true });
  for (const b of stage.querySelectorAll('[data-number]')) b.setAttribute('aria-hidden', 'true');
  // one live region: after "Next" a screen reader hears the name, what it means and where one is
  // it is written only when it says something else, or it would be said again
  const about = make('div', {}, make('p', { name: '' }, sign.name), make('p', { meaning: '' }, sign.meaning), make('p', { place: '' }, said(words.place, { at: w.number.format(at + 1), of: w.number.format(list.length) }), w.sections.length > 1 ? make('span', { group: '' }, w.sections.find(s => s.id === sign.group).name) : ''));
  if (about.innerHTML !== named(part, 'about').innerHTML) named(part, 'about').replaceChildren(...about.childNodes);
  set(named(part, 'large'), 'aria-label', sign.name);
  set(named(part, 'before'), 'aria-disabled', at <= 0); set(named(part, 'after'), 'aria-disabled', at >= list.length - 1);
  // the two beside it are there before the tap
  for (const near of [list[at + 1], list[at - 1]]) for (const src of near?.pictures ?? []) new Image().src = src;
}
function open(w, sign, by) {
  const all = shown(w), list = all.includes(sign) ? all : w.signs, large = named(w.part, 'large');
  if (by && !send(w.part, { phase: 'open', id: sign.id, at: list.indexOf(sign) + 1, of: list.length, by })) return false;
  // a modal window that nobody sees would hold the whole page
  if (books.get(w.part) !== w || !w.part.checkVisibility()) return false;
  typed(w.part); // a search that waits comes when the window is closed
  view(w, sign);
  if (large.open && !large.matches(':modal')) large.removeAttribute('open');
  if (!large.open) { large.showModal(); named(w.part, 'close').focus({ preventScroll: true }); }
  return true;
}
function step(w, by, how) {
  const now = w.signs.find(s => s.id === w.open), all = shown(w), list = all.includes(now) ? all : w.signs, to = list[list.indexOf(now) + by];
  return !!to && open(w, to, how);
}
/** A sign in the large view, by the app: an address that names it. No event. false: it is not there, or the part cannot be seen. */
export function show(part, id) { const w = bookOf(part), sign = w.signs.find(s => s.id === String(id)); return !!sign && open(w, sign); }
/** A search by the app, with no event. */
export function choose(part, text) { const w = bookOf(part); typed(part); named(part, 'search').value = text; look(w, text); }

const partOf = e => { const part = e.target.closest?.(`[data-part="${PART}"]`); return part && books.has(part) ? part : null; };
const goOn = (part, key) => { const dir = getComputedStyle(part).direction === 'rtl' ? -1 : 1; return { ArrowRight: dir, ArrowLeft: -dir }[key]; };
/** Arrows go over the small pictures as one sees them: in the line, and to the nearest one over or under it. */
function walk(e, part) {
  const at = e.target.closest('[data-sign]'), all = shown(bookOf(part)).map(s => s.button), i = all.indexOf(at), side = goOn(part, e.key);
  if (i < 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  let to;
  if (side) to = all[i + side];
  else if (e.key === 'Home') to = all[0];
  else if (e.key === 'End') to = all.at(-1);
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const down = e.key === 'ArrowDown', r = at.getBoundingClientRect(), rest = (down ? all.slice(i + 1) : all.slice(0, i).reverse()).map(b => [b, b.getBoundingClientRect()]).filter(([, b]) => down ? b.top >= r.bottom - 1 : b.bottom <= r.top + 1), row = rest[0]?.[1].top;
    to = rest.filter(([, b]) => Math.abs(b.top - row) < 2).sort((a, b) => Math.abs(a[1].left - r.left) - Math.abs(b[1].left - r.left))[0]?.[0];
  } else return;
  e.preventDefault();
  if (!to) return;
  to.focus({ preventScroll: true });
  into(part, to);
}
/** A small picture comes into view with its name, under the head. */
function into(part, el) {
  const list = named(part, 'list'), box = list.scrollHeight > list.clientHeight + 1 ? list : scroller(list), r = el.getBoundingClientRect(), top = line(part), end = box === document.scrollingElement ? innerHeight : box.getBoundingClientRect().bottom;
  if (r.top < top + 8) bring(part, el, 8); else if (r.bottom > end - 8) bring(part, el, end - 8 - r.height - top);
}
let hold = null, down = null; // the finger on the large picture: { part, id, x, y, dx }; where a press began
define(PART, {
  strokes(part) { noThrow(part, '[data-el="stage"]', true); },
  sync(part) {
    give(part, 'role', 'group');
    const data = named(part, 'data');
    if (data && !books.has(part) && named(part, 'list')) fill(part, JSON.parse(data.textContent));
    if (!books.has(part)) return;
    awake(part);
    // a part that was moved in the page: its window is open, and no more over the page
    const large = named(part, 'large');
    if (large.open && !large.matches(':modal')) large.close();
  },
  on: {
    click(e) {
      const part = partOf(e), w = books.get(part), large = part && named(part, 'large');
      if (!part) return;
      // a press that began in the window and ended beside it is no tap beside it: a person marks a text, or draws the picture to the side
      if (e.target === large) { if (down !== large) return; const r = large.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) large.close(); return; }
      const b = e.target.closest('button'), by = e.detail ? 'hand' : 'key';
      if (!b || isOff(b)) return;
      if (b.dataset.sign !== undefined) open(w, w.signs.find(s => s.button === b), by);
      else if (b === named(part, 'before')) step(w, -1, by);
      else if (b === named(part, 'after')) step(w, 1, by);
      else if (b === named(part, 'close')) large.close();
      else if (b.dataset.to !== undefined) { if (send(part, { phase: 'go', to: b.dataset.to })) jump(part, b.dataset.to); }
      else if (b.dataset.all !== undefined || b === named(part, 'empty')) { const input = named(part, 'search'); input.value = ''; if (find(part, '')) input.focus({ preventScroll: true }); }
    },
    // the focus goes to the sign that one looked at last, and that one is in view
    close(e) {
      const part = partOf(e), w = books.get(part);
      if (!w || e.target !== named(part, 'large') || w.open === null) return;
      const sign = w.signs.find(s => s.id === w.open);
      w.last = w.open; w.open = null; hold = null;
      const id = sign?.id ?? w.last;
      if (named(part, 'search').value !== w.text) find(part, named(part, 'search').value);
      if (sign && !sign.el.hidden) { sign.button.focus({ preventScroll: true }); into(part, sign.button); } else named(part, 'search').focus({ preventScroll: true });
      send(part, { phase: 'close', id });
    },
    // a sign that has the focus is in view, and not under the head
    focusin(e) { const part = partOf(e), at = part && e.target.closest('[data-sign]'); if (at?.matches(':focus-visible')) into(part, at); },
    input(e) { const part = partOf(e); if (part && e.target === named(part, 'search')) typing(part, e.target, text => find(part, text), TYPING); },
    keydown(e) {
      const part = partOf(e);
      if (!part || e.isComposing) return;
      if (e.target === named(part, 'search')) {
        if (e.key === 'Enter') { e.preventDefault(); find(part, e.target.value); }
      } else if (named(part, 'large').contains(e.target)) {
        const by = goOn(part, e.key);
        if (by && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) { e.preventDefault(); step(bookOf(part), by, 'key'); }
      } else if (e.target.closest?.('[data-sign]')) walk(e, part);
      else arrows(e, part);
    },
    pointerdown(e) {
      const part = partOf(e), stage = part && named(part, 'stage');
      down = e.target;
      if (hold && e.pointerId !== hold.id) { hold.stage.style.removeProperty('--drag'); hold = null; return; } // two fingers make it larger
      // on a page that is made larger a finger looks round the picture
      if (!stage?.contains(e.target) || !e.isPrimary || e.button || visualViewport?.scale > 1.01) return;
      hold = { part, stage, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0 };
    },
    pointermove(e) {
      if (hold?.id !== e.pointerId) return;
      hold.dx = e.clientX - hold.x;
      const dir = getComputedStyle(hold.part).direction === 'rtl' ? 1 : -1, end = isOff(named(hold.part, hold.dx * dir > 0 ? 'after' : 'before'));
      if (Math.abs(hold.dx) > 6) hold.stage.style.setProperty('--drag', `${Math.round(end ? hold.dx / 5 : hold.dx)}px`);
    },
    pointerup(e) {
      if (hold?.id !== e.pointerId) return;
      const { part, stage, y, dx } = hold, dir = getComputedStyle(part).direction === 'rtl' ? 1 : -1;
      hold = null;
      stage.style.removeProperty('--drag');
      if (Math.abs(dx) >= SWIPE && Math.abs(dx) > 1.5 * Math.abs(e.clientY - y)) step(bookOf(part), Math.sign(dx) * dir, 'hand');
    },
    pointercancel(e) { if (hold?.id === e.pointerId) { hold.stage.style.removeProperty('--drag'); hold = null; } },
  },
});

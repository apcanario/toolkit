// What the glossary and the picture dictionary share: a list in sections, a search that knows no accents and no hyphens, a mark on what fits, and a strip with the name of each section, to jump there.
// It has no colour and no word. The parts that use it: glossary, picture-dictionary.
import { give, isOff, named, rove, set } from '../core.js';

export const make = (tag, data = {}, ...inside) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(data)) if (v !== undefined && v !== null && v !== false) el.dataset[k] = v === true ? '' : v; el.append(...inside.filter(x => x || x === 0)); return el; };
export const button = (data, ...inside) => { const b = make('button', data, ...inside); b.type = 'button'; return b; };
export const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '');
export const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };

// ---- the search ----
const GAP = /[\s\-\u2010-\u2015'\u2019\u00b7.,;:/()]/u;
// letters that are no letter with an accent for Unicode, and are one for a person who types; the vowel signs of Arabic go
const ALIKE = { ß: 'ss', ø: 'o', ł: 'l', đ: 'd', ı: 'i', ς: 'σ', æ: 'ae', œ: 'oe' }, SIGNS = /[\u0300-\u036f\u064b-\u065f\u0670]/g, PLAIN = /^[\0-\x7f]*$/;
/** A text in small letters with no accents, and for each letter of it the place in the text that it comes from. `tight`: with no space and no hyphen, so "maegeri" finds "Mae geri". */
export function fold(text, tight = false) {
  let out = ''; const from = [];
  let at = 0;
  // most texts have no letter that needs more than this
  if (PLAIN.test(text)) { for (const letter of String(text)) { if (!tight || !GAP.test(letter)) { out += letter; from.push(at); } at++; } return { out: out.toLowerCase(), from }; }
  for (const letter of String(text)) {
    if (!tight || !GAP.test(letter)) for (const x of letter.normalize('NFKD').replace(SIGNS, '').toLowerCase().replace(/[ßøłđıςæœ]/g, x => ALIKE[x])) { out += x; for (let i = 0; i < x.length; i++) from.push(at); }
    at += letter.length;
  }
  return { out, from };
}
/** The words of a search. */
export const wordsOf = text => fold(text).out.split(GAP).filter(Boolean);
/** What a thing is looked for in: names (in which a space or a hyphen does not count) and other words. */
export const hay = (names, others) => ({ wide: fold([...names, ...others].join('\n')).out, tight: names.map(n => fold(n, true).out).join('\n') });
/** All words must be there, in any order; or all of them as one, in a name. */
export const fits = (own, words) => words.every(w => own.wide.includes(w)) || words.length > 0 && own.tight.includes(words.join(''));
/** Where the words are in a text: [from, to], in order, none over another. */
export function found(text, words, name = false) {
  const all = [], look = ({ out, from }, w) => { for (let at = out.indexOf(w); at >= 0; at = out.indexOf(w, at + w.length)) { const last = from[at + w.length - 1]; all.push([from[at], last + String.fromCodePoint(text.codePointAt(last)).length]); } };
  const wide = fold(text);
  for (const w of words) look(wide, w);
  if (!all.length && name && words.length) look(fold(text, true), words.join(''));
  // a mark takes with it the accent that stands behind its letter
  for (const one of all) while (text[one[1]]?.match(SIGNS)) one[1]++;
  all.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  return all.reduce((sum, one) => { const last = sum.at(-1); if (last && one[0] <= last[1]) last[1] = Math.max(last[1], one[1]); else sum.push([...one]); return sum; }, []);
}
/** A text with <mark> on what fits. Nothing is written when it is there already. */
export function mark(el, text, words, name) {
  const spots = found(text, words, name), key = spots.join();
  if (el.textContent === text && (el.dataset.marks ?? '') === key) return;
  let at = 0;
  const nodes = spots.flatMap(([from, to]) => { const m = document.createElement('mark'); m.textContent = text.slice(from, to); const two = [text.slice(at, from), m]; at = to; return two; });
  el.replaceChildren(...[...nodes, text.slice(at)].filter(x => x !== ''));
  if (key) el.dataset.marks = key; else delete el.dataset.marks;
}

// ---- what scrolls ----
const up = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
const page = () => document.scrollingElement, isPage = el => el === document.body || el === document.documentElement;
export function scroller(el) {
  for (let at = el; at && !isPage(at); at = up(at)) if (at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  return page();
}
const topOf = el => el.getBoundingClientRect().top;
/** What scrolls the list: the list itself, in a place that has a height, also when all of it can be seen there; else a box round the part, or the page. */
function boxOf(part) {
  const list = named(part, 'list'), last = [...list.children].findLast(x => !x.hidden);
  if (/auto|scroll/.test(getComputedStyle(list).overflowY) && list.clientHeight && (list.scrollHeight > list.clientHeight + 1 || last && list.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom > parseFloat(getComputedStyle(list).paddingBottom) + 1)) return list;
  return scroller(up(list));
}
/** The line on the screen from which a person reads the list: under the head, when the head stands over the list. */
export function line(part) {
  const list = named(part, 'list'), head = named(part, 'head'), box = boxOf(part);
  if (box === list) return topOf(list) + list.clientTop;
  const from = isPage(box) ? 0 : topOf(box) + box.clientTop, h = head.getBoundingClientRect(), l = list.getBoundingClientRect(), stuck = parseFloat(getComputedStyle(head).top) || 0;
  return from + (getComputedStyle(head).position === 'static' ? 0 : stuck) + (getComputedStyle(head).position !== 'static' && h.right > l.left + 1 && h.left < l.right - 1 ? h.height : 0);
}
/** An element comes to the line, at once: 200 terms that run past help nobody. */
export function bring(part, el, gap = 0) { const box = boxOf(part), by = topOf(el) - line(part) - gap; if (Math.abs(by) > 0.5) box.scrollTo({ top: box.scrollTop + by, behavior: 'instant' }); }

/** What a person reads now: the first of the elements that begins under the line; when none begins in view, the one that fills it. At the start of the list it is nothing: one is at its start, whatever comes there. */
export function reads(part, all) {
  const from = line(part), first = named(part, 'list').querySelector('[data-section]:not([hidden])');
  if (!first || topOf(first) >= from - 1) return null;
  const box = boxOf(part), end = box === page() ? innerHeight : box.getBoundingClientRect().bottom, seen = all.filter(x => !x.el.hidden && x.el.isConnected).map(x => ({ id: x.id, ...(({ top, bottom }) => ({ top, bottom }))(x.el.getBoundingClientRect()) })).filter(r => r.bottom > from + 1 && r.top < end).sort((a, b) => a.top - b.top);
  const one = seen.find(r => r.top >= from - 4) ?? seen[0];
  return one ? { id: one.id, gap: one.top - from } : null;
}

// ---- the strip ----
const strips = new WeakMap(); // part -> { pinned, raf, off }
const itemsOf = part => [...named(part, 'strip').querySelectorAll('[data-to]')];
const sectionOf = (part, id) => [...named(part, 'list').children].find(s => s.dataset.section === id);
/** The strip in line with the sections: [{ id, name, n }]. One with nothing in it stays in its place and is off. */
export function strip(part, sections, words) {
  const box = named(part, 'strip'), there = new Map(itemsOf(part).map(b => [b.dataset.to, b])), had = box.contains(part.getRootNode().activeElement);
  give(box, 'role', 'toolbar');
  set(box, 'aria-label', words.strip);
  const want = sections.map(({ id, name, n, lang }) => {
    const b = there.get(id) ?? button({ to: id }, make('span', { name: '' }), make('span', { n: '' }));
    say(b.firstElementChild, name); say(b.lastElementChild, String(n));
    if (lang) b.firstElementChild.lang = lang; else b.firstElementChild.removeAttribute('lang');
    set(b, 'aria-label', said(words.to, { name, n }));
    if (n) b.removeAttribute('aria-disabled'); else set(b, 'aria-disabled', true);
    return b;
  });
  if (want.length !== box.children.length || want.some((b, i) => box.children[i] !== b)) box.replaceChildren(...want);
  box.hidden = want.length < 2;
  // the button that had the focus can be gone now
  watch(part); spy(part);
  if (had && (box.hidden || !box.contains(part.getRootNode().activeElement))) (box.hidden ? named(part, 'search') : box.querySelector('[tabindex="0"]') ?? named(part, 'search')).focus({ preventScroll: true });
}
/** The section that a person reads is on in the strip, and in view there. */
export function spy(part) {
  const list = named(part, 'list'), items = itemsOf(part), s = strips.get(part);
  // one stop for the Tab key also when nobody can say yet where one reads: the part is not in the page, or in a panel that is closed
  if (!items.length) return;
  if (!s || !part.isConnected || !list.clientHeight) { if (!items.some(b => b.tabIndex === 0) || items.filter(b => b.tabIndex === 0).length > 1) rove(items, null); return; }
  const box = boxOf(part), at = line(part) + 2, shown = [...list.children].filter(x => x.dataset.section && !x.hidden);
  less(part, box);
  if (s.pinned && (Math.abs(box.scrollTop - s.pinned.top) > 2 || !shown.some(x => x.dataset.section === s.pinned.id))) s.pinned = null;
  let on = shown[0];
  for (const x of shown) if (topOf(x) <= at) on = x; else break;
  const id = s.pinned?.id ?? on?.dataset.section, now = items.find(b => b.dataset.to === id);
  for (const b of items) if (b === now) set(b, 'aria-current', 'true'); else b.removeAttribute('aria-current');
  if (!items.includes(part.getRootNode().activeElement)) rove(items, now);
  if (now) reveal(now);
}
function reveal(b) {
  const box = b.parentElement, r = b.getBoundingClientRect(), o = box.getBoundingClientRect(), x = r.left < o.left ? r.left - o.left - 24 : r.right > o.right ? r.right - o.right + 24 : 0, y = r.top < o.top ? r.top - o.top - 8 : r.bottom > o.bottom ? r.bottom - o.bottom + 8 : 0;
  if (x || y) box.scrollBy({ left: x, top: y, behavior: 'instant' });
}
const room = (part, px) => { const list = named(part, 'list'); if (px) list.style.setProperty('--finder-room', `${px}px`); else list.style.removeProperty('--finder-room'); };
/** The room goes as a person scrolls away from it: never in view. */
function less(part, box) {
  const has = parseFloat(named(part, 'list').style.getPropertyValue('--finder-room')) || 0;
  if (!has) return;
  const needs = Math.max(0, Math.ceil(box.scrollTop + box.clientHeight - (box.scrollHeight - has)));
  if (needs < has) room(part, needs);
}
/** Jump to a section: it comes to the line, and what one reads next begins at its name. */
export function jump(part, id, focus = true) {
  const to = sectionOf(part, id);
  if (!to || to.hidden) return false;
  // the last section is often shorter than the view: it gets the room under it that it needs to come to the line, and what stood over it does not stay in the picture
  room(part, 0);
  bring(part, to);
  const off = topOf(to) - line(part);
  if (off > 1) { room(part, Math.ceil(off)); bring(part, to); }
  strips.get(part).pinned = { id, top: boxOf(part).scrollTop };
  if (focus) to.querySelector('[data-heading]')?.focus({ preventScroll: true });
  spy(part);
  return true;
}
// what the browser skips because nobody sees it is not measured: that alone would make it lay all of it out. A scroll that brings it into view asks again
const soon = part => { const s = strips.get(part); if (s) s.raf ||= requestAnimationFrame(() => { s.raf = 0; if (part.checkVisibility({ contentVisibilityAuto: true })) spy(part); }); };
// a panel that opens, a list that gets another size
const eyes = new ResizeObserver(all => { for (const { target } of all) { const part = target.closest('[data-finder]'); if (part) soon(part); } });
/** The strip follows the hand that scrolls, one time in a frame. */
function watch(part) {
  if (strips.has(part) || !part.isConnected) return;
  strips.set(part, { pinned: null, raf: 0 });
  // a scroll does not go up, but it is heard on its way down: the list, a box round it, the page, also outside a shadow root
  const list = named(part, 'list'), roots = [];
  for (let at = part.getRootNode(); at; at = at.host?.getRootNode()) roots.push(at);
  const stop = () => { for (const root of roots) root.removeEventListener('scroll', heard, true); eyes.unobserve(list); strips.delete(part); };
  function heard(e) {
    if (!part.isConnected) return stop();
    for (let at = list; at; at = up(at)) if (at === e.target) return soon(part);
    if (e.target === document) soon(part);
  }
  for (const root of roots) root.addEventListener('scroll', heard, { capture: true, passive: true });
  eyes.observe(list);
}
/** A part that is in the page again, or for the first time. */
export function awake(part) { watch(part); soon(part); }
/** Arrows go from name to name in the strip; the strip is one stop for the Tab key. */
export function arrows(e, part) {
  const at = e.target.closest?.('[data-to]');
  if (!at || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const list = itemsOf(part).filter(b => !isOff(b)), i = list.indexOf(at), next = getComputedStyle(part).direction === 'rtl' ? -1 : 1, to = { ArrowRight: i + next, ArrowLeft: i - next, ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
  if (to === undefined || !list.length) return;
  e.preventDefault();
  const goal = list[(to + list.length) % list.length];
  rove(itemsOf(part), goal);
  goal.focus({ preventScroll: true });
  reveal(goal);
}

// ---- the field ----
/** The field and its button that makes it empty. later(text, by): after the last letter of a word. */
const waits = new WeakMap();
export function typing(part, input, later, ms) { clearTimeout(waits.get(part)); waits.set(part, setTimeout(() => { if (part.isConnected) later(input.value); }, ms)); }
export const typed = part => clearTimeout(waits.get(part));
/** The first Escape makes the field empty and goes no further; the next one is for what is round the part. */
const heardOn = new WeakSet();
export function escapes(input, empty) {
  if (heardOn.has(input)) return;
  heardOn.add(input);
  input.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.isComposing || !input.value) return; e.preventDefault(); e.stopPropagation(); input.value = ''; empty(); });
}

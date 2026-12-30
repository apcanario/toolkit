// Timeline thread: one line down the page, and for each year a stem with a disc, as large as the year is full. A tap opens the year in its place: its months, then its days, each a button.
// Only what is open is in the page, so it holds a hundred years. The library writes the rows, for they are data; a look draws them, in CSS alone. The words come from the app: fill(part, { words }), with WORDS as the English ones.
// The model is an app of the same person that is not public: the stem and its length, the disc, the small points that go round it, the opening, the order that turns round. New here: the keys, the words for a date that is not exact, the gaps.
//   import { fill } from './instruments/thread.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { items: [{ id, date: '2019-05-12', name, group, weight }], groups: [{ id, name, role }], order: 'back', words });
//   part.addEventListener('partchange', e => { const { phase, id, item, year } = e.detail; … });   open(part, 2019), select(part, id), order(part, 'start'): the app itself
import { all, define, give, isOff, named, partOf, send, set } from '../core.js';
import { still } from './frames.js';

const PART = 'thread', MOONS = 16, DAYS = 40; // small points round a disc; the days that come in one after the other
/** The English words, in one place. {n}, {year}, {from}, {to}, {name}, {date}, {group}, {things}, {top} and {more} are filled in; one and other are the plural of the language. */
export const WORDS = { lang: 'en', things: { one: '1 thing', other: '{n} things' }, more: { one: 'and 1 more', other: 'and {n} more' }, year: '{year}, {things}: {top} {more}', about: 'about {year}', some: 'some time in {year}', day: 'some day', item: '{date}, {name}, {group}', gap: { one: '{from}: nothing', other: '{from} to {to}: nothing' } };

const worlds = new WeakMap(); // part -> { years, open, order, … }
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '').trim(), make = (tag, data = {}, text) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(data)) el.dataset[k] = v; if (text !== undefined) el.textContent = text; return el; };
/** A date as it is given: "2019", "2019-05", "2019-05-12" or "~2019". */
function dateOf(text) {
  const [, about, year, month, day] = /^(~?)(-?\d{1,4})(?:-(\d\d))?(?:-(\d\d))?$/.exec(String(text)) ?? [];
  if (!year) throw new Error(`thread: ${text} is no date`);
  return { about: !!about, year: +year, month: about ? 0 : +(month ?? 0), day: about ? 0 : +(day ?? 0) };
}
function chance(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const plural = (w, forms, n, by = {}) => said(forms[w.rule.select(n)] ?? forms.other, { n, ...by });
const format = (w, date, how) => { const d = new Date(Date.UTC(2000, date.month - 1, date.day || 1)); d.setUTCFullYear(date.year); return new Intl.DateTimeFormat(w.words.lang, { timeZone: 'UTC', ...how }).format(d); };
/** The date in words, and what is not known of it. */
const dated = (w, { date: d }) => d.about ? said(w.words.about, d) : !d.month ? said(w.words.some, d) : d.day ? format(w, d, { day: 'numeric', month: 'long', year: 'numeric' }) : format(w, d, { month: 'long', year: 'numeric' });

// ---- data ----
/** The things of the thread. The same call again with other data: what is open and what is chosen stays, when it is still there. order: 'back' (now, going back) or 'start'. */
export function fill(part, { items, groups: list = [], order: way, words = {} }) {
  const was = worlds.get(part), groups = new Map(list.map((g, i) => [g.id, { role: i + 1, ...g }])), w = { part, words: { ...WORDS, ...words }, groups, years: new Map(), items: new Map(), order: way ?? was?.order ?? 'back', open: was?.open ?? new Set(), chosen: was?.chosen ?? null, at: was?.at ?? null, seen: was?.seen ?? new Set() };
  w.rule = new Intl.PluralRules(w.words.lang);
  for (const item of items) {
    if (!groups.has(item.group)) groups.set(item.group, { id: item.group, name: item.group ?? '', role: groups.size + 1 });
    const one = { data: item, date: dateOf(item.date), group: groups.get(item.group) };
    w.items.set(String(item.id), one);
    if (!w.years.has(one.date.year)) w.years.set(one.date.year, []);
    w.years.get(one.date.year).push(one);
  }
  for (const own of w.years.values()) own.sort((a, b) => a.date.month - b.date.month || a.date.day - b.date.day);
  w.most = Math.max(1, ...[...w.years.values()].map(y => y.length));
  w.open = new Set([...w.open].filter(y => w.years.has(y)));
  if (!w.items.has(w.chosen)) w.chosen = null;
  worlds.set(part, w);
  draw(w);
}
/** All rows, in the order of now. */
function draw(w) {
  const { part } = w, box = named(part, 'years'), years = [...w.years.keys()].sort((a, b) => a - b), rows = [];
  if (!box) return;
  part.toggleAttribute('data-calm', still(part));
  if (!w.years.has(w.at)) w.at = null;
  years.forEach((year, i) => { const from = years[i - 1] + 1; if (i && from < year && part.hasAttribute('data-gaps')) rows.push(gap(w, from, year - 1)); rows.push(row(w, year)); });
  if (w.order === 'back') rows.reverse();
  w.at ??= +rows.find(r => r.dataset.year)?.dataset.year;
  box.replaceChildren(...rows);
  const turn = named(part, 'turn');
  if (turn) set(turn, 'aria-pressed', w.order === 'start');
  rove(w);
  for (const r of rows) { views.observe(r); if (r.dataset.year) eyes.observe(r); }
}
function gap(w, from, to) {
  const li = make('li', { gap: from }), span = make('span', {}, plural(w, w.words.gap, to - from + 1, { from, to }));
  li.style.setProperty('--years', to - from + 1);
  li.append(make('i', { line: '' }), span);
  return li;
}
function row(w, year) {
  const own = w.years.get(year), n = own.length, top = own.reduce((a, b) => (b.data.weight ?? 1) > (a.data.weight ?? 1) ? b : a), li = make('li', { year, role: top.group.role }), open = w.open.has(year);
  const button = make('button', { open: '' }), words = make('span', { words: '' }), things = plural(w, w.words.things, n), more = n > 1 ? plural(w, w.words.more, n - 1) : '';
  li.style.cssText = `--thread-r: ${Math.min(46, Math.round(3 + Math.sqrt(n) * 3.4))}px; --thread-long: ${(0.5 + 0.5 * Math.log(n + 1) / Math.log(w.most + 1)).toFixed(3)}`;
  button.type = 'button';
  button.setAttribute('aria-expanded', open);
  button.setAttribute('aria-label', said(w.words.year, { year, things, top: top.data.name, more }));
  words.append(make('b', { when: '' }, year), make('span', { top: '' }, top.data.name), ...more ? [make('span', { more: '' }, more)] : []);
  button.append(make('i', { stem: '' }), make('i', { disc: '' }), words);
  li.append(make('i', { line: '' }), button);
  if (w.seen.has(year) || still(w.part)) li.dataset.seen = '';
  if (open) { li.dataset.unfolded = ''; li.append(fold(w, year, true)); }
  return li;
}
/** The months and the days of a year. They are in the page only while it is open. */
function fold(w, year, still0 = false) {
  const box = make('div', { fold: '' }), inner = make('div'), months = new Map();
  let i = 0;
  for (const one of w.years.get(year)) { const { about, month } = one.date, key = about ? 'about' : month; if (!months.has(key)) months.set(key, []); months.get(key).push(one); }
  for (const [key, own] of months) {
    const text = key === 'about' ? said(w.words.about, { year }) : key ? format(w, { year, month: key }, { month: 'long' }) : said(w.words.some, { year }), group = make('div'), list = make('ul');
    group.setAttribute('role', 'group'); group.setAttribute('aria-label', key && key !== 'about' ? format(w, { year, month: key }, { month: 'long', year: 'numeric' }) : text);
    for (const one of own) {
      const li = make('li'), b = make('button', { item: one.data.id, role: one.group.role }), { day } = one.date;
      b.type = 'button'; b.style.setProperty('--i', still0 ? 0 : Math.min(DAYS, i++));
      b.setAttribute('aria-label', said(w.words.item, { date: dated(w, one), name: one.data.name, group: one.group.name }));
      if (String(one.data.id) === w.chosen) b.setAttribute('aria-current', 'true');
      b.append(make('i'), make('span', { day: '' }, day || (key && key !== 'about' ? w.words.day : '')), make('span', { name: '' }, one.data.name));
      li.append(b); list.append(li);
    }
    group.append(make('p', { month: '' }, text), list);
    inner.append(group);
  }
  box.append(inner);
  return box;
}
/** The small points round a disc, while it is in view: as many as the year has, 16 at the most, each in the colour of its thing. */
function moons(w, li, on) {
  const disc = li.querySelector('[data-disc]');
  if (!on) return disc.replaceChildren();
  if (disc.firstChild) return;
  const own = w.years.get(+li.dataset.year), rnd = chance(li.dataset.year), n = Math.min(MOONS, own.length - 1);
  disc.replaceChildren(...Array.from({ length: Math.max(0, n) }, (_, i) => { const moon = make('i', { moon: '', role: own[Math.floor(i * own.length / n)].group.role }); moon.style.cssText = `--at: ${Math.round((i + rnd() * 0.7) / n * 360)}deg; --far: ${(7 + rnd() * 15).toFixed(1)}px; --turn: ${Math.round(50 + rnd() * 70)}s`; moon.append(make('i')); return moon; }));
}
const eyes = globalThis.IntersectionObserver && new IntersectionObserver(list => { for (const { target, isIntersecting } of list) {
  const w = worlds.get(target.closest(`[data-part="${PART}"]`));
  if (!w || !target.isConnected) continue;
  if (isIntersecting) { w.seen.add(+target.dataset.year); target.dataset.seen = ''; }
  moons(w, target, isIntersecting);
} }, { rootMargin: '0px 0px -24px 0px' });

/** Each row says if it is in view (data-view: in, out), for thread.css and for an app that shows another look: a silence too, and to the edge of the box itself. Until the browser has told it, it says nothing. */
const views = globalThis.IntersectionObserver && new IntersectionObserver(list => { for (const { target, isIntersecting } of list) target.dataset.view = isIntersecting ? 'in' : 'out'; });

// ---- what is open, what is chosen ----
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('thread: fill() comes first'); return w; };
const rowOf = (w, year) => named(w.part, 'years').querySelector(`:scope > li[data-year="${year}"]`);
function unfold(w, year, on) {
  const li = rowOf(w, year), was = li.querySelector('[data-fold]');
  if (on) w.open.add(year); else w.open.delete(year);
  set(li.querySelector('[data-open]'), 'aria-expanded', on);
  if (on) { if (!was) li.append(fold(w, year)); li.getBoundingClientRect(); li.dataset.unfolded = ''; }
  else { delete li.dataset.unfolded; const gone = () => { if (!w.open.has(year)) li.querySelector('[data-fold]')?.remove(); }; if (still(w.part) || !was) gone(); else Promise.allSettled(was.getAnimations().map(a => a.finished)).then(gone); }
  rove(w);
}
/** Open a year, or close it: open(part, 2019, false). By the app itself, with no event. */
export function open(part, year, on = true) { const w = worldOf(part); if (!w.years.has(year)) throw new Error(`thread: nothing in ${year}`); if (w.open.has(year) !== on) unfold(w, year, on); }
/** A thing is the chosen one, and its year is open; null: none. No event. */
export function select(part, id) {
  const w = worldOf(part), one = id === null ? null : w.items.get(String(id));
  if (id !== null && !one) throw new Error(`thread: no thing ${id}`);
  w.chosen = one ? String(id) : null;
  for (const b of all(part, '[data-item][aria-current]')) b.removeAttribute('aria-current');
  if (!one) return;
  if (!w.open.has(one.date.year)) unfold(w, one.date.year, true);
  all(rowOf(w, one.date.year), '[data-item]').find(b => b.dataset.item === String(id)).setAttribute('aria-current', 'true');
}
/** 'back': from now, going back; 'start': from the first year. */
export function order(part, way) { const w = worldOf(part); if (w.order === way) return; w.order = way; w.at = null; draw(w); const box = named(part, 'years'); box.scrollTop = 0; }
/** The years that are open. */
export const opened = part => [...worldOf(part).open].sort((a, b) => a - b);

// ---- the keys: one tab stop for the years, and one for the days of each open year ----
function rove(w) {
  for (const li of named(w.part, 'years').children) {
    const button = li.querySelector('[data-open]'); if (!button) continue;
    set(button, 'tabindex', +li.dataset.year === w.at ? 0 : -1);
    const days = all(li, '[data-item]'), on = days.find(d => d.getAttribute('tabindex') === '0') ?? days[0];
    for (const d of days) set(d, 'tabindex', d === on ? 0 : -1);
  }
}
function go(el) { el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'nearest' }); }
define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const box = named(part, 'years'), data = named(part, 'data');
    if (box) give(box, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data && !worlds.has(part)) fill(part, JSON.parse(data.textContent));
  },
  on: {
    click(e) {
      const part = partOf(e, PART), w = worlds.get(part), button = e.target.closest?.('button');
      if (!w || !button || isOff(part) || isOff(button)) return;
      const by = e.detail ? 'hand' : 'key';
      if (button === named(part, 'turn')) { const way = w.order === 'back' ? 'start' : 'back'; if (send(part, { phase: 'order', order: way, by })) order(part, way); return; }
      if (button.hasAttribute('data-open')) { const year = +button.closest('[data-year]').dataset.year, on = !w.open.has(year); w.at = year; rove(w); if (send(part, { phase: 'open', year, on, by })) unfold(w, year, on); return; }
      if (button.hasAttribute('data-item')) { const { data } = w.items.get(button.dataset.item); if (send(part, { phase: 'choose', id: data.id, item: data, by })) select(part, data.id); }
    },
    keydown(e) {
      const part = partOf(e, PART), w = worlds.get(part), button = e.target.closest?.('[data-open], [data-item]');
      if (!w || !button || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const li = button.closest('[data-year]'), year = +li.dataset.year, isYear = button.hasAttribute('data-open'), years = all(named(part, 'years'), ':scope > [data-year] > [data-open]'), days = all(li, '[data-item]'), at = isYear ? years.indexOf(button) : days.indexOf(button);
      let to;
      if (isYear) to = { ArrowDown: years[at + 1], ArrowUp: years[at - 1], Home: years[0], End: years.at(-1), PageDown: years[Math.min(years.length - 1, at + 10)], PageUp: years[Math.max(0, at - 10)] }[e.key];
      else to = { ArrowDown: days[at + 1] ?? years[years.indexOf(li.querySelector('[data-open]')) + 1], ArrowUp: days[at - 1] ?? li.querySelector('[data-open]'), ArrowLeft: li.querySelector('[data-open]'), Escape: li.querySelector('[data-open]'), Home: days[0], End: days.at(-1) }[e.key];
      if (isYear && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const on = e.key === 'ArrowRight';
        e.preventDefault();
        if (on && w.open.has(year)) to = days[0]; else if (on !== w.open.has(year)) { if (send(part, { phase: 'open', year, on, by: 'key' })) unfold(w, year, on); return; }
      }
      if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp', 'Escape'].includes(e.key) && (to || e.key !== 'Escape')) e.preventDefault();
      go(to);
    },
    focusin(e) {
      const part = partOf(e, PART), w = worlds.get(part), li = e.target.closest?.('[data-year]');
      if (!w || !li) return;
      if (e.target.hasAttribute('data-open')) w.at = +li.dataset.year; else for (const d of all(li, '[data-item]')) set(d, 'tabindex', d === e.target ? 0 : -1);
      rove(w);
    },
  },
});

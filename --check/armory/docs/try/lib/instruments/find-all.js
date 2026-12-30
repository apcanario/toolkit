// Find all: one field that looks through different kinds of things. What fits stands under it in groups by kind, while a person types.
// The library never looks by itself: the app gives find(). It keeps the field, the groups, the keys, the words for nothing, and the place in the list.
//   import { fill, fits } from './instruments/find-all.js'; import { mount } from './core.js'; mount(document);
//   fill(part, { find(words, filters, limit) { return { groups: [{ id: 'plants', name: 'Plants', total: 12, rows: [{ id: 'p7', title: 'Blue iris', place: 'bed 4', date: '2024-03-02' }] }] }; }, examples: ['iris', '"blue iris"'], words });   or a promise
//   part.addEventListener('partchange', e => { const { phase, id, group } = e.detail; … });   back(part): the same row at the same place
import { all, define, give, isOff, named, send, set } from '../core.js';
import '../choice.js';
import '../disclosure.js';
import { folds, keepFocus, make, said, tell } from './make.js';
import { hold, scroller } from './place.js';

const PART = 'find-all', TYPING = 140, REST = 500, STEP = 30, MOST = 100, EACH = 5, ALONE = 6; // ms after the last letter; ms of rest before a screen reader hears the counts; rows at a time, and at most; rows that each group has before the first ones get more; words that are tried alone
/** The English words. {n}, {name}, {words} and {on} are filled in; one and other are the plural of the language. */
export const WORDS = {
  lang: 'en', hint: 'Type a word, or words in quotes that must stand together.', none: 'Nothing here. Fewer words, or no filter, find more.', alone: 'Nothing has all of it. One word alone finds:', one: '{words}, {n}', lost: '{name} did not load. The rest is here.', rest: '{name} did not load. The rest has nothing.', failed: 'It did not load. Try again.',
  ready: 'Getting ready, {n} %', more: '{n} more', most: 'These are the first {n}. More words find less.', filters: 'Filters', on: { one: '{on} on', other: '{on} on' }, any: 'Any',
};
const worlds = new WeakMap(); // part -> { find, words, filters, examples, ready, limit, turn, late, rest, shut, opened, … }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('find-all: fill() comes first'); return w; };
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const button = (data, value, ...inside) => { const b = make('button', data, ...inside); b.type = 'button'; b.value = value; return b; };

// ---- the words: an app can take these two for its find(), or do it in its own way ----
/** 'pond "blue iris"' is two things to look for: pond, and blue iris, which must stand together. A phone writes quotes of another form, and a quote that is not closed yet goes to the end. */
export const terms = text => [...text.matchAll(/["“”„«»]([^"“”„«»]*)["“”„«»]?|[^\s"“”„«»]+/g)].map(m => (m[1] ?? m[0]).trim().replace(/\s+/g, ' ')).filter(Boolean);
const plain = text => String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ');
/** A test for a text: all that is looked for is in it, without accents and capitals. */
export function fits(words) { const want = terms(words).map(plain); return text => { const own = plain(text); return want.every(t => own.includes(t)); }; }

// ---- what the app gives ----
/** ready: from 0 to 1, how much of the data is there; without it all is. filters: [{ id, name, choices: [{ id, name }], one }]. The same call again keeps the words and what is open. */
export function fill(part, { find, examples = [], filters = [], words = {}, ready: at = 1 }) {
  const was = worlds.get(part), w = { part, find, examples, filters, words: { ...WORDS, ...words }, ready: at, limit: STEP, turn: was?.turn ?? 0, late: 0, rest: 0, shut: was?.shut ?? new Map(), opened: was?.opened ?? null };
  clearTimeout(was?.late); clearTimeout(was?.rest); clearTimeout(was?.waits);
  w.rule = new Intl.PluralRules(w.words.lang); w.number = new Intl.NumberFormat(w.words.lang);
  worlds.set(part, w);
  if (!was) { named(part, 'groups').replaceChildren(); named(part, 'filters')?.replaceChildren(); }
  wire(part);
  choices(w);
  w.key = JSON.stringify(state(part));
  look(w);
}
/** How much of the data is there, 0 to 1. With 1 the words that a person wrote are looked for. */
export function ready(part, at) { const w = worldOf(part); w.ready = at; look(w); }
/** Look for these words, by the app itself: an address, a tap somewhere else. */
export function seek(part, text) { const w = worldOf(part); named(part, 'input').value = text; w.limit = STEP; w.key = JSON.stringify(state(part)); look(w); }
/** What a person looks for now: { words, filters }. */
export const state = part => ({ words: named(part, 'input').value.trim(), filters: chosen(worldOf(part)) });
/** A person comes back from the thing that they opened: the same row has the focus, at the same height. */
export function back(part) {
  const w = worldOf(part), { opened } = w;
  if (opened && w.shut.get(opened.group)) { w.shut.set(opened.group, false); again(w); }
  const row = opened && rowsOf(part).find(r => r.value === opened.id && groupOf(r) === opened.group);
  if (!row) return named(part, 'input').focus({ preventScroll: true });
  scroller(row).scrollTop = opened.top;
  row.focus({ preventScroll: true });
}

// ---- the filters ----
function choices(w) {
  const box = named(w.part, 'filters');
  if (!box) return;
  const was = box.firstElementChild ? chosen(w) : {}, open = !!box.querySelector('details')?.open;
  box.hidden = !w.filters.length;
  if (!w.filters.length) return box.replaceChildren();
  const fold = make('details', { part: 'disclosure', filters: '' }, make('summary', {}, make('span', { name: '' }, w.words.filters), make('span', { on: '' }), make('i', { turn: '' })), ...w.filters.map(f => {
    const items = [...f.one ? [{ id: '', name: f.any ?? w.words.any }] : [], ...f.choices].map(c => { const b = button({ el: 'item' }, c.id, c.name), on = (was[f.id] ?? []).includes(String(c.id)); b.setAttribute(f.one ? 'aria-checked' : 'aria-pressed', c.id === '' ? !was[f.id]?.length : on); return b; });
    const group = make('div', { part: 'choice', filter: f.id, ...!f.one && { many: '' } }, ...items);
    group.setAttribute('aria-label', f.name);
    return make('div', { group: '' }, make('span', { name: '' }, f.name), group);
  }));
  fold.open = open;
  keepFocus(w.part, at => { const own = at.closest('[data-filter]')?.dataset.filter; return own ? [own, at.value] : box.contains(at) || null; }, () => box.replaceChildren(fold), key => key === true ? fold.firstElementChild : [...fold.querySelectorAll(`[data-filter="${CSS.escape(key[0])}"] button`)].find(b => b.value === key[1]));
  count(w);
}
/** What is on: { kind: ['plants'] }. A filter with nothing on is not in it. */
const chosen = w => Object.fromEntries(all(w.part, '[data-filter]').map(g => [g.dataset.filter, all(g, ':is([aria-pressed="true"], [aria-checked="true"])').map(b => b.value).filter(Boolean)]).filter(([, on]) => on.length));
function count(w) { const n = Object.values(chosen(w)).flat().length, el = w.part.querySelector('[data-filters] [data-on]'); say(el, n ? plural(w, w.words.on, n, { on: n }) : ''); }
const plural = (w, forms, n, by) => said(forms[w.rule.select(n)] ?? forms.other, by);

// ---- looking ----
/** more: the same words, and so many rows. An answer that comes after a newer question is left away. */
function look(w, more = 0) {
  const { part } = w, { words: text, filters } = state(part), turn = ++w.turn, list = named(part, 'list');
  clearTimeout(w.late); clearTimeout(w.rest);
  if (w.ready < 1) return paint(w, { ready: w.ready });
  if (!terms(text).length && !Object.keys(filters).length) return paint(w, { hint: true });
  const now = () => turn === w.turn && worlds.get(part) === w, bad = () => { if (!now()) return; if (more) return trouble(w); w.key = null; paint(w, { failed: true }); }; // the same words can be asked again
  const ok = given => {
    if (!now()) return;
    if (!given) return bad();
    const found = { ...given, groups: given.groups ?? [] };
    if (more) w.limit = more;
    const alone = terms(text);
    paint(w, found, [], more ? 'more' : '');
    if (w.down) { w.down = false; if (part.getRootNode().activeElement === named(part, 'input')) shownRows(part)[0]?.focus(); }
    if (found.groups.some(g => g.total || g.rows.length) || alone.length < 2 || alone.length > ALONE) return;
    // nothing has all of it: what does one word alone find
    Promise.all(alone.map(t => w.find(t.includes(' ') ? `"${t}"` : t, filters, 0))).then(each => { if (now()) paint(w, found, alone.map((t, i) => [t, sum(each[i].groups)]).filter(([, n]) => n)); }, () => {});
  };
  let got;
  try { got = w.find(text, filters, more || w.limit); } catch (e) { queueMicrotask(() => { throw e; }); return bad(); }
  if (typeof got?.then !== 'function') return ok(got);
  set(list, 'aria-busy', true);
  got.then(ok, bad);
}
/** More rows did not come: those that are there stay, and the sentence stands beside the button, which can be tapped again. */
function trouble(w) { const { part, words } = w; named(part, 'list').removeAttribute('aria-busy'); say(named(part, 'trouble'), words.failed); tell(named(part, 'count'), words.failed); }
const sum = groups => groups.reduce((n, g) => n + g.total, 0);
/** A change of the words or of a filter. The app hears it first, and can keep the list as it is. */
function changed(w, by) {
  clearTimeout(w.late);
  const now = state(w.part), key = JSON.stringify(now);
  if (key === w.key) return;
  w.key = key;
  if (!send(w.part, { phase: 'look', ...now, by })) return;
  w.limit = STEP;
  named(w.part, 'list').scrollTop = 0; // other words are another list: it begins at its top
  look(w);
}

// ---- what is in the page ----
/** How many rows of each group stand in the page. A folded one has none and takes no place of the others. Each other one has its first rows at once, so none stands empty; what is left goes to them in their order. */
function shares(w, groups) {
  const open = groups.map(g => w.shut.get(String(g.id)) ?? !!g.folded ? 0 : g.rows.length), out = open.map(n => Math.min(n, EACH));
  let room = w.limit - out.reduce((a, b) => a + b, 0);
  return out.map((n, i) => { const more = Math.max(0, Math.min(open[i] - n, room)); room -= more; return n + more; });
}
/** The same answer again: a group was folded or opened. */
const again = w => paint(w, ...w.shown, 'again');
const shownRows = part => rowsOf(part).filter(r => r.checkVisibility());
const rowsOf = part => all(named(part, 'groups'), '[data-el="row"]'), groupOf = el => el.closest('[data-group]').dataset.group;
/** The children of an element are these, in this order. What is there already is not touched: it keeps its focus. */
function order(box, want) { for (const el of [...box.children]) if (!want.includes(el)) el.remove(); want.forEach((el, i) => { if (box.children[i] !== el) box.insertBefore(el, box.children[i] ?? null); }); }
function paint(w, given, alone = [], how = '') {
  const { groups = [], lost = [], hint, failed, ready: at } = given, before = w.count ?? 0;
  w.shown = [given, alone];
  const { part, words } = w, box = named(part, 'groups'), line = named(part, 'say'), more = named(part, 'more'), known = new Map([...box.children].map(d => [d.dataset.group, d]));
  let shown = 0;
  const there = groups.map(g => ({ ...g, rows: g.rows ?? [] })).filter(g => g.total || g.rows.length), share = shares(w, there), open = there.filter(g => !(w.shut.get(String(g.id)) ?? g.folded)), total = sum(open), texts = [], under = [];
  const old = new Set(rowsOf(part)), came = how === 'more';
  if (how !== 'again') named(part, 'list').removeAttribute('aria-busy');
  keepFocus(part, el => el.dataset.el === 'row' ? [groupOf(el), el.value] : null, () => order(box, there.map((g, i) => {
    const rows = g.rows.slice(0, share[i]), fold = known.get(String(g.id)) ?? group(w, g);
    shown += rows.length;
    if (fold.open === !!w.shut.get(String(g.id))) fold.open = !fold.open;
    say(fold.querySelector('[data-text]'), g.name); say(fold.querySelector('[data-count]'), w.number.format(g.total));
    const old = new Map(all(fold, '[data-el="row"]').map(r => [r.value, r]));
    order(fold.lastElementChild, rows.map(r => row(old.get(String(r.id)), r, w.opened?.id === String(r.id) && w.opened.group === String(g.id))));
    return fold;
  })), ([id, value]) => rowsOf(part).find(r => r.value === value && groupOf(r) === id) ?? named(part, 'input'));
  if (at !== undefined) { const bar = make('progress'), n = Math.round(at * 100); bar.max = 100; bar.value = n; bar.setAttribute('aria-label', words.ready.split(',')[0]); texts.push(said(words.ready, { n })); under.push(bar); }
  if (hint) { texts.push(words.hint); under.push(...w.examples.map(e => button({ put: '' }, e, e))); }
  if (failed) texts.push(words.failed);
  for (const name of lost) texts.push(said(there.length ? words.lost : words.rest, { name }));
  if (alone.length) { texts.push(words.alone); under.push(...alone.map(([t, n]) => { const put = t.includes(' ') ? `"${t}"` : t; return button({ put: '' }, put, said(words.one, { words: put, n: w.number.format(n) })); })); }
  else if (!there.length && !lost.length && at === undefined && !hint && !failed) texts.push(words.none);
  if (shown >= MOST && total > shown) texts.push(said(words.most, { n: MOST }));
  const same = [...line.children].map(e => e.outerHTML).join('');
  const next = [...texts.map(t => make('p', {}, t)), ...under];
  if (next.map(e => e.outerHTML).join('') !== same) line.replaceChildren(...next);
  line.hidden = !next.length;
  // 30 more at the end of the list; the focus goes to the first new row when the button is not there any more
  const firstNew = came && rowsOf(part).find(r => !old.has(r)), left = Math.min(total - shown, MOST - shown), had = part.getRootNode().activeElement === more;
  if (more) { say(more, said(words.more, { n: w.number.format(Math.min(STEP, left)) })); more.hidden = left <= 0; if (had && left <= 0) firstNew?.focus({ preventScroll: true }); }
  w.count = shown;
  say(named(part, 'trouble'), '');
  if (how === 'again') return;
  // one time, after a rest: a person who types hears their letters, and not the counts of each of them
  const told = came ? said(words.more, { n: w.number.format(shown - before) }) : [there.map(g => g.said ? plural(w, g.said, g.total, { n: w.number.format(g.total) }) : `${w.number.format(g.total)} ${g.name}`).join(', '), ...there.length ? lost.map(name => said(words.lost, { name })) : texts, ...alone.map(([t, n]) => said(words.one, { words: t, n }))].filter(Boolean).join(there.length ? '. ' : ' ');
  // how far the data is: only that it is not there yet, one time, and then what was found
  if (at !== undefined) { w.waits ||= setTimeout(() => tell(named(part, 'count'), told), REST); return; }
  clearTimeout(w.waits); clearTimeout(w.rest);
  w.waits = 0;
  w.rest = setTimeout(() => tell(named(part, 'count'), told), REST);
}
function group(w, g) {
  const fold = make('details', { part: 'disclosure', el: 'group', group: g.id }, make('summary', {}, make('h3', { el: 'name' }, make('span', { text: '' }, g.name), ' ', make('small', { count: '' })), make('i', { turn: '' })), make('div', { rows: '' }));
  if (g.folded && !w.shut.has(String(g.id))) w.shut.set(String(g.id), true);
  fold.open = !w.shut.get(String(g.id));
  return fold;
}
function row(old, { id, title, kind, place, date }, now) {
  const el = old ?? button({ el: 'row' }, String(id), make('b'), make('span')), where = [kind, place, date].filter(Boolean).join(' · ');
  say(el.firstElementChild, title); say(el.lastElementChild, where);
  if (now) set(el, 'aria-current', true); else el.removeAttribute('aria-current');
  return el;
}

/** What the part hears of the parts in it, one time for each part. */
const wired = new WeakSet();
function wire(part) {
  if (wired.has(part)) return;
  wired.add(part);
  let hand = false;
  part.addEventListener('click', e => { hand = e.detail > 0; }, true); part.addEventListener('keydown', () => { hand = false; }, true);
  folds(part, 'details', (fold, on) => { const w = worldOf(part), { group: id } = fold.dataset; hold(part, fold, () => { fold.open = on; if (id) { w.shut.set(id, !on); again(w); } }); });
  // the choice turns itself; the list follows when it has
  part.addEventListener('partchange', e => { if (e.target.matches('[data-filter]')) { e.stopPropagation(); queueMicrotask(() => { const w = worldOf(part); count(w); changed(w, hand ? 'hand' : 'key'); }); } }, true);
}

define(PART, {
  sync(part) {
    give(part, 'role', 'search');
    const input = named(part, 'input');
    if (!input) return;
    if (!input.labels?.length) give(input, 'aria-label', part.getAttribute('aria-label') ?? '');
    for (const [name, value] of [['autocomplete', 'off'], ['enterkeyhint', 'search']]) give(input, name, value);
  },
  on: {
    input(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || e.target !== named(part, 'input')) return;
      // a phone writes each word as one that is not finished: waiting for its end would be waiting for the next word
      clearTimeout(w.late); clearTimeout(w.rest);
      w.down = false;
      w.late = setTimeout(changed, TYPING, w, 'key');
    },
    click(e) {
      const at = e.target.closest?.('button'), part = at?.closest(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || isOff(at)) return;
      const by = e.detail ? 'hand' : 'key';
      if (at.dataset.el === 'row') {
        const was = w.opened;
        w.opened = { id: at.value, group: groupOf(at), top: scroller(at).scrollTop };
        if (!send(part, { phase: 'open', id: at.value, group: groupOf(at), by })) { w.opened = was; return; }
        for (const r of rowsOf(part)) if (r === at) set(r, 'aria-current', true); else r.removeAttribute('aria-current');
      } else if (at === named(part, 'more')) { if (named(part, 'list').getAttribute('aria-busy') !== 'true') look(w, Math.min(w.limit + STEP, MOST)); } else if (at.hasAttribute('data-put')) { const input = named(part, 'input'); input.value = at.value; input.focus({ preventScroll: true }); changed(w, by); }
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const input = named(part, 'input'), field = e.target === input;
      if (e.key === 'Escape') {
        // the first one empties the field, the next one closes: a dialog round the part hears that one itself
        if (input.value) { e.preventDefault(); input.value = ''; input.focus({ preventScroll: true }); changed(w, 'key'); } else send(part, { phase: 'close', by: 'key' });
        return;
      }
      if (field && e.key === 'Enter') { e.preventDefault(); return changed(w, 'key'); }
      if (!field && e.target.dataset.el !== 'row' && e.target !== named(part, 'more')) return;
      if (field && e.key !== 'ArrowDown') return;
      if (field) changed(w, 'key'); // what was typed a moment ago is looked for first
      // the rows that are there are those of older words: the key waits for the new ones
      if (field && named(part, 'list').getAttribute('aria-busy') === 'true') { e.preventDefault(); w.down = true; return; }
      const list = [...shownRows(part), ...named(part, 'more')?.hidden === false ? [named(part, 'more')] : []], i = list.indexOf(e.target), to = field ? 0 : { ArrowDown: Math.min(i + 1, list.length - 1), ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      (to < 0 ? input : list[to] ?? input).focus();
    },
  },
});

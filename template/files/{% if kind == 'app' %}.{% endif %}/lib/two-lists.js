// Two lists: what is there, and what a person chose from it. One ticks some and moves them over, takes them back, and puts the chosen ones in order. What is chosen goes with a form.
// Read on 2026-12-29: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/ (many picks with no key held) and its example listbox-rearrangeable (Enter adds, Delete takes out, Alt with an arrow puts in order, and where the focus is after that). The rule: parts/two-lists.json.
import { all, define, give, idOf, isControlled, isOff, named, partOf, redrawn, send, set } from './core.js';
import { find, isTyping, plain } from './letters.js';
import { wordsFor } from './plural.js';
import { hideIt } from './said.js';

const PART = 'two-lists', ITEM = '[data-el="item"]', NEW = 'data-new', PAGE = 10, HEARD = 60, FOUND = 400; // ms: words that are the same as before are heard again after an empty moment; and a search is told when a person stops typing
const KEYS = { add: 'Enter', take: 'Delete', up: 'Alt+ArrowUp', down: 'Alt+ArrowDown' };
const isOn = item => item.getAttribute('aria-selected') === 'true', textOf = item => (named(item, 'words') ?? item).textContent.trim(), valueOf = item => item.dataset.value ?? textOf(item);
const itemsIn = side => side ? all(side, ITEM) : [], seenIn = side => itemsIn(side).filter(item => !item.hidden), pickedIn = side => itemsIn(side).filter(item => isOn(item) && !isOff(item));
const sideOf = item => item.closest('[data-el="from"], [data-el="to"]'), from = el => named(el, 'from'), to = el => named(el, 'to');
/** Of each part: how it began, each item with its tick, for a reset; the item of the last tick in each side, for Shift; what is told next. */
const worlds = new WeakMap(), worldOf = el => { if (!worlds.has(el)) worlds.set(el, { began: null, timer: 0 }); return worlds.get(el); };
const lasts = new WeakMap(); // side -> the item that was ticked last
const places = new WeakMap(); // item -> its place, so what goes back stands where it was
let count = 0;

const digits = (el, n) => { try { return n.toLocaleString(el.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined); } catch { return String(n); } }; // a language that the browser cannot read
/** The words of the app for something that was done. They stand on the element that did it. */
function tell(el, by, n, more = {}, wait = HEARD) {
  const said = named(el, 'said'), w = worldOf(el);
  let text = by && wordsFor(by, n);
  if (!said || text === undefined) return;
  for (const [name, value] of Object.entries(more)) text = text.replaceAll(`{${name}}`, () => value);
  clearTimeout(w.timer);
  said.textContent = '';
  w.timer = setTimeout(() => { if (!isControlled(el)) said.textContent = text; }, wait);
}

/** The app hears it. False: it said no, or it drew the lists again in its listener. Then what it drew is the state, and `drawn` gets the part of now; the focus goes to the item with the value `goal`, or to the button that had it. */
function ask(el, root, item, detail, goal, drawn = _ => {}) {
  const { id } = el, at = root.activeElement, held = el.contains(at), name = at?.closest?.(ITEM) ? '' : at?.dataset.el, go = send(el, detail);
  if (!redrawn(el, item, id, root, held, now => name ? named(now, name) : all(now, ITEM).find(one => valueOf(one) === goal))) return go;
  const now = el.isConnected ? el : id && root.getElementById(id);
  if (go && now && !isControlled(now)) drawn(now);
  return false;
}

/** Can the ticked ones go one place on? Not over the end, and not while a search hides what they would go past. */
function canGo(el, way) {
  const items = itemsIn(to(el)), picked = pickedIn(to(el));
  if (!picked.length || named(to(el), 'search')?.value.trim()) return false;
  return (way === 'up' ? items.slice(0, picked.length) : items.slice(-picked.length)).some(item => !picked.includes(item));
}
/** One stop of the Tab key for each list: the item with the focus, else the first ticked one, else the first. */
function stop(side, item) {
  const seen = seenIn(side), at = item ?? seen.find(isOn) ?? seen[0];
  for (const one of itemsIn(side)) set(one, 'tabindex', one === at ? 0 : -1);
}
function draw(el, root) {
  for (const side of [from(el), to(el)]) {
    const list = named(side, 'list'), items = itemsIn(side), name = named(side, 'name'), words = named(side, 'count'), said = words && wordsFor(words, items.filter(isOn).length);
    give(list, 'role', 'listbox'); give(list, 'aria-multiselectable', true);
    if (name && !list.hasAttribute('aria-label')) give(list, 'aria-labelledby', idOf(name, root));
    // one that came just now, while the search has letters
    const text = plain(named(side, 'search')?.value ?? '');
    for (const item of text ? items : []) if (!places.has(item) && !plain(textOf(item)).includes(text)) item.hidden = true;
    for (const item of items) { give(item, 'role', 'option'); if (isOff(item) || !item.hasAttribute('aria-selected')) set(item, 'aria-selected', false); if (!places.has(item)) places.set(item, ++count); }
    const seen = seenIn(side);
    hideIt(list, !seen.length); hideIt(named(side, 'none'), items.length > 0); hideIt(named(side, 'nothing'), !items.length || seen.length > 0);
    if (said !== undefined) { const now = said.replaceAll('{all}', digits(el, items.length)); if (words.textContent !== now) words.textContent = now; }
    stop(side, seen.find(item => item === root.activeElement));
  }
  const can = { add: pickedIn(from(el)).length > 0, take: pickedIn(to(el)).length > 0, up: canGo(el, 'up'), down: canGo(el, 'down') };
  // off and not disabled: the button that was pressed keeps the focus when nothing is ticked any more
  for (const [name, key] of Object.entries(KEYS)) { const button = named(el, name); if (button) { set(button, 'aria-disabled', !can[name]); give(button, 'aria-keyshortcuts', key); } }
  const field = named(el, 'value'), value = itemsIn(to(el)).map(valueOf).join('\n');
  if (field && field.value !== value) field.value = value;
}

/** In view in its list. Only the list scrolls, and never the page. */
function show(item) {
  const list = item.closest('[data-el="list"]'), a = list.getBoundingClientRect(), b = item.getBoundingClientRect();
  if (b.top < a.top) list.scrollTop -= a.top - b.top; else if (b.bottom > a.bottom) list.scrollTop += b.bottom - a.bottom;
}
const mark = (el, items) => { for (const item of all(el, ITEM)) item.toggleAttribute(NEW, items.includes(item)); };
/** Into the other list: chosen ones at its end, in the order that they had; and what goes back stands where it was. */
function put(list, items) {
  const back = list.closest('[data-el="from"]');
  for (const item of items) {
    const next = back && all(list, ITEM).find(one => (places.get(one) ?? 0) > (places.get(item) ?? 0));
    if (next) next.before(item); else list.append(item);
  }
}
function carry(el, root, does, items) {
  const [side, other] = does === 'add' ? [from(el), to(el)] : [to(el), from(el)], values = items.map(valueOf), there = itemsIn(to(el)).map(valueOf);
  if (!items.length) return;
  const at = root.activeElement, seen = seenIn(side), held = items.includes(at), i = seen.indexOf(at);
  // from an item: the next one that stays has the focus, or the one before
  const next = held && (seen.slice(i).find(item => !items.includes(item)) ?? seen.slice(0, i).findLast(item => !items.includes(item)));
  const detail = { does, values, value: does === 'add' ? [...there, ...values] : there.filter(value => !values.includes(value)) };
  if (!ask(el, root, items[0], detail, at?.matches?.(ITEM) && valueOf(held ? next || items[0] : at), now => { mark(now, itemsIn(named(now, other.dataset.el)).filter(item => values.includes(valueOf(item)))); tell(now, named(now, does), values.length); })) return;
  // it is seen where it went, also when a search there would hide it. The next letter hides it again
  for (const item of items) { set(item, 'aria-selected', false); item.hidden = false; }
  hideIt(named(other, 'list'), false);
  put(named(other, 'list'), items);
  mark(el, items);
  draw(el, root);
  show(items.at(-1)); show(items[0]);
  // the list is empty now: what went is the one thing that is left to stand on
  if (held) (next || items[0]).focus({ preventScroll: !!next });
  tell(el, named(el, does), items.length);
}
function order(el, root, way, items) {
  const list = itemsIn(to(el)), up = way === 'up', be = [...list];
  // what stands in their way goes to their other side, so the one with the focus is never taken out of the page
  const steps = [];
  for (const item of up ? items : [...items].reverse()) { const i = be.indexOf(item), over = be[i + (up ? -1 : 1)]; if (!over || items.includes(over)) continue; be[i] = over; be[i + (up ? -1 : 1)] = item; steps.push([item, over]); }
  const at = root.activeElement, says = now => tell(now, named(now, way), items.length, { name: textOf(items[0]), at: digits(now, be.indexOf(items[0]) + 1), all: digits(now, be.length) });
  if (!steps.length || !ask(el, root, items[0], { does: way, values: items.map(valueOf), value: be.map(valueOf) }, at?.matches?.(ITEM) && valueOf(at), says)) return;
  for (const [item, over] of steps) if (up) item.after(over); else item.before(over);
  mark(el, []);
  draw(el, root);
  show(up ? items[0] : items.at(-1));
  says(el);
}
const DOES = { add: from, take: to, up: to, down: to };
function run(el, root, does, items = pickedIn(DOES[does](el))) {
  const button = named(el, does);
  // a button that the app left out, or turned off with its form, is a thing that cannot be done
  if (!button || button.matches(':disabled') || does !== 'add' && does !== 'take' && named(to(el), 'search')?.value.trim()) return;
  if (does === 'add' || does === 'take') carry(el, root, does, items); else order(el, root, does, items);
}

function tick(el, root, items, on) {
  const goal = root.activeElement;
  const change = items.filter(item => !isOff(item) && isOn(item) !== on);
  if (!change.length || el.closest('fieldset:disabled') || !ask(el, root, change[0], { does: 'tick', values: change.map(valueOf), on }, goal?.matches?.(ITEM) && valueOf(goal))) return;
  for (const item of change) set(item, 'aria-selected', on);
  draw(el, root);
}
/** From the last tick to this one. */
function range(el, root, item) {
  const side = sideOf(item), seen = seenIn(side), last = seen.indexOf(lasts.get(side)), at = seen.indexOf(item), a = last < 0 ? at : last;
  tick(el, root, seen.slice(Math.min(a, at), Math.max(a, at) + 1), true);
}
function press(el, root, item, shift) {
  const side = sideOf(item);
  if (shift) range(el, root, item); else tick(el, root, [item], !isOn(item));
  lasts.set(side, item);
}
function search(el, root, side, told) {
  const text = plain(named(side, 'search')?.value ?? '');
  for (const item of itemsIn(side)) { const off = !plain(textOf(item)).includes(text); if (item.hidden !== off) item.hidden = off; }
  draw(el, root);
  if (told && text) tell(el, named(side, 'search'), seenIn(side).length, {}, FOUND);
}

define(PART, {
  sync(el, root) {
    if (!from(el) || !to(el)) return;
    worldOf(el).began ??= [from(el), to(el)].map(side => itemsIn(side).map(item => [item, isOn(item)]));
    draw(el, root);
  },
  on: {
    click(e, root) {
      const el = partOf(e, PART), hit = el && !e.defaultPrevented && e.target.closest(`${ITEM}, button`), does = hit?.dataset.el;
      if (!hit) return;
      if (hit.matches(ITEM)) press(el, root, hit, e.shiftKey); else if (does in DOES) run(el, root, does);
    },
    input(e, root) { const el = partOf(e, PART); if (el && !isControlled(el) && e.target.dataset.el === 'search') search(el, root, sideOf(e.target), true); },
    focusin(e) { const el = partOf(e, PART), item = el && e.target.closest(ITEM); if (item && !isControlled(el)) stop(sideOf(item), item); },
    keydown(e, root) {
      const el = partOf(e, PART), item = el && e.target.closest(ITEM), { key } = e, ctrl = e.ctrlKey || e.metaKey;
      if (!el || e.defaultPrevented || e.isComposing) return;
      // in a form Enter would send it, and a person is only looking for a name
      if (!item) { if (key === 'Enter' && e.target.dataset.el === 'search') e.preventDefault(); return; }
      const side = sideOf(item), seen = seenIn(side), at = seen.indexOf(item), isTo = side === to(el), go = one => { one?.focus({ preventScroll: true }); if (one) show(one); };
      const these = () => { const picked = pickedIn(side); return picked.length ? picked : isOff(item) ? [] : [item]; };
      if (e.altKey) { if (ctrl || e.shiftKey || !isTo || key !== 'ArrowUp' && key !== 'ArrowDown') return; e.preventDefault(); return run(el, root, key === 'ArrowUp' ? 'up' : 'down', these()); }
      if (ctrl) {
        if (key.toLowerCase() === 'a' && !e.shiftKey) { const free = seen.filter(one => !isOff(one)); tick(el, root, free, !free.every(isOn)); }
        else if (e.shiftKey && (key === 'Home' || key === 'End')) { const end = key === 'Home' ? 0 : seen.length - 1; go(seen[end]); tick(el, root, seen.slice(Math.min(at, end), Math.max(at, end) + 1), true); }
        else return;
        return e.preventDefault();
      }
      if (key === ' ' && !isTyping(el, e.timeStamp)) { if (!e.repeat) press(el, root, item, e.shiftKey); }
      // one press, one move: a key that is held would empty the list
      else if (key === 'Enter') { if (!isTo && !e.repeat) run(el, root, 'add', these()); }
      else if (key === 'Delete' || key === 'Backspace') { if (isTo && !e.repeat) run(el, root, 'take', these()); }
      else if (key.length === 1) { const one = find(el, seen, at, key, e.timeStamp, textOf); if (!one) return; go(one); }
      else {
        const goal = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + PAGE, PageUp: at - PAGE, Home: 0, End: seen.length - 1 }[key];
        if (goal === undefined || e.shiftKey && !key.startsWith('Arrow')) return;
        const one = seen[Math.max(0, Math.min(goal, seen.length - 1))];
        go(one);
        if (e.shiftKey) { tick(el, root, [one], true); lasts.set(side, one); }
      }
      e.preventDefault();
    },
    // the browser empties the fields after this. The items go back to how the page began; one that came later stays where it is
    reset(e, root) {
      const form = e.target; // later the event has none
      setTimeout(() => {
        if (e.defaultPrevented) return;
        for (const el of all(form, `[data-part="${PART}"]`)) {
          const { began } = worldOf(el);
          if (!began || isControlled(el)) continue;
          [from(el), to(el)].forEach((side, i) => { const there = began[i].filter(([item]) => el.contains(item)); for (const [item, on] of there) set(item, 'aria-selected', on); named(side, 'list').prepend(...there.map(([item]) => item)); });
          mark(el, []);
          for (const side of [from(el), to(el)]) search(el, root, side, false);
        }
      });
    },
  },
});

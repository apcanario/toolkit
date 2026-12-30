// At name, "@name": in the words of a field a person writes a sign, and a list under the field offers whom or what they mean. The one that is picked stands in the text as words, and the form gets its value beside the text.
// The people and the things are the app's: all of them in the markup, or with data-asks those that it finds for what is typed. Label, hint and error are those of the field round it. The rule: parts/at-name.json.
// The keys are those of https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ with a first answer that is marked at once, read on 2026-12-29. HTML allows no role on a text area, so the field stays a text field, and a line that is heard says that there is a list.
import { afterReset, all, define, give, idOf, isControlled, isOff, named, partOf, resetDone, send, set } from './core.js';
import { outside } from './entry.js';
import { hang, isOpen } from './hang.js';
import { hideIt, inputOf, plain, plainOf, worldOf } from './pick-list.js';
import { wordsFor } from './plural.js';

const PART = 'at-name', MINE = `[data-part="${PART}"]`, NOW = 'data-now', REST = 200, MOST = 40; // ms that a person rests before the app is asked; letters after a sign that can still be a name
const BEFORE = /[\s([{"'«“‘¿¡]/, LETTER = /[\p{L}\p{N}_]/u;
let on = null; // the part with an open list. There is one: the list is of the field that has the focus
const boxOf = el => named(el, 'box'), carrierOf = el => named(el, 'value');
const listsOf = el => all(el, '[data-el="list"]'), signOf = list => list.dataset.sign || '@';
const optionsOf = list => all(list, '[data-el="option"]'), nowOf = el => el.querySelector(`[${NOW}]`);
const squeeze = text => text.trim().replace(/\s+/g, ' ');
/** The words that go into the text: the name of an option, or all that it says. */
const wordsOf = option => squeeze((named(option, 'name') ?? option).textContent), valueOf = option => option.dataset.value ?? wordsOf(option);
const freeOf = list => optionsOf(list).filter(option => !option.hidden && !isOff(option));
const isBusy = list => list.getAttribute('aria-busy') === 'true', can = input => !input.matches(':disabled') && !input.readOnly;
const asks = el => el.hasAttribute('data-asks');
const startsHere = (text, at) => !at || BEFORE.test(text[at - 1]);

/** Whom the app has ever offered here: sign and words -> the values with these words. The one that was picked last stands alone. */
const knownOf = el => worldOf(el).known ??= new Map();
function learn(el) {
  const known = knownOf(el);
  for (const list of listsOf(el)) for (const option of optionsOf(list)) {
    const words = wordsOf(option), key = (signOf(list) + words).toLowerCase(), had = known.get(key);
    if (!words) continue;
    if (!had) known.set(key, { sign: signOf(list), words, values: new Set([valueOf(option)]), picked: '' }); else had.values.add(valueOf(option));
  }
}
/** The ones that stand in the text, in its order: { value, words, sign, from, to }. The longest name wins. A name that two have counts when it was picked. */
export function namesIn(el) {
  resetDone();
  const text = inputOf(el).value, known = [...knownOf(el).values()].sort((a, b) => b.words.length - a.words.length), signs = new Set(known.map(one => one.sign)), found = [];
  for (let i = 0; i < text.length; i++) {
    if (!signs.has(text[i]) || !startsHere(text, i)) continue;
    const one = known.find(({ sign, words }) => sign === text[i] && text.slice(i + 1, i + 1 + words.length).toLowerCase() === words.toLowerCase() && !LETTER.test(text[i + 1 + words.length] ?? ''));
    const value = one && (one.picked || (one.values.size === 1 ? [...one.values][0] : ''));
    if (one && value) { found.push({ value, words: one.words, sign: one.sign, from: i, to: i + 1 + one.words.length }); i += one.words.length; }
  }
  return found;
}
/** One value on each line, each one time. What the app wrote there for names that it has not offered yet, as in a saved note, stays for as long as its text stands from the first sign on. */
function carry(el) {
  const carrier = carrierOf(el), w = worldOf(el), now = inputOf(el).value, known = knownOf(el);
  if (isControlled(el)) return;
  // the note was sent: who was picked for it is not picked for the next one
  if (!now) unpick(el);
  if (!carrier) return;
  if (carrier.value !== (w.carried ?? '')) w.given = givenOf(el, now, carrier.value);
  const stands = !!w.given?.text && now.includes(w.given.text);
  // two have this name, and the app says which one it is
  if (stands) for (const one of known.values()) if (one.values.size > 1 && !one.picked) one.picked = w.given.values.find(value => one.values.has(value)) ?? '';
  const offered = new Set([...known.values()].flatMap(one => [...one.values])), kept = stands ? w.given.values.filter(value => !offered.has(value)) : [];
  const text = [...new Set([...namesIn(el).map(one => one.value), ...kept])].join('\n');
  w.carried = text;
  if (carrier.value !== text) carrier.value = text;
}
/** What the app wrote for a text, and the piece of the text that it is of. */
const givenOf = (el, text, values) => ({ text: text.slice(Math.max(0, firstSign(el, text))).trim(), values: values.split('\n').filter(Boolean) });
/** Where the first name of a text can begin: what stands before it has nothing to do with who is named. */
const firstSign = (el, text) => { const signs = listsOf(el).map(signOf); return text.split('').findIndex((letter, i) => signs.includes(letter) && startsHere(text, i)); };
const unpick = el => { for (const one of knownOf(el).values()) one.picked = ''; };

/** After a reset nobody is picked. What the markup says of its own text is of that text, and not of one that a script has written since. */
function anew(el) {
  const w = worldOf(el), first = carrierOf(el)?.defaultValue ?? '';
  close(el); unpick(el);
  Object.assign(w, { given: givenOf(el, inputOf(el).defaultValue, first), carried: first });
  carry(el);
}

const ends = (text, words) => text.toLowerCase().startsWith(words.toLowerCase()) && text.length > words.length && !LETTER.test(text[words.length]);
/** A whole name with a space after it is done, but for "Mill " where there is a "Mill Bakery" too: that one can still come, unless "Mill" was picked. */
const isDone = (el, list, text) => [...knownOf(el).values()].some(({ sign, words, picked }) => sign === signOf(list) && ends(text, words) && (picked || !optionsOf(list).some(option => wordsOf(option).toLowerCase().startsWith(text.toLowerCase()))));
/** What a person is naming at the point where they write: { list, from, to, text }, or null. */
function naming(el) {
  const input = inputOf(el), { value, selectionStart: to } = input, lists = listsOf(el);
  if (to === null || to !== input.selectionEnd) return null;
  for (let from = to - 1; from >= 0 && to - from <= MOST + 1 && value[from] !== '\n'; from--) {
    const list = lists.find(one => signOf(one) === value[from]);
    if (!list || !startsHere(value, from)) continue;
    const text = value.slice(from + 1, to);
    // "@ 5" is no name
    return /^\s/.test(text) || isDone(el, list, text) ? null : { list, from, to, text };
  }
  return null;
}

function mark(el, option) {
  const input = inputOf(el);
  for (const old of all(el, `[${NOW}]`)) if (old !== option) { old.removeAttribute(NOW); set(old, 'aria-selected', false); }
  if (!option) return input.removeAttribute('aria-activedescendant');
  option.toggleAttribute(NOW, true); set(option, 'aria-selected', true);
  set(input, 'aria-activedescendant', idOf(option, el.getRootNode()));
  const list = option.closest('[data-el="list"]'), a = list.getBoundingClientRect(), b = option.getBoundingClientRect();
  if (b.top < a.top) list.scrollTop -= a.top - b.top; else if (b.bottom > a.bottom) list.scrollTop += b.bottom - a.bottom;
}
/** Ask the app. An older question that has no answer yet is taken back: its signal is aborted. */
function ask(el, { list, text }) {
  const w = worldOf(el), key = signOf(list) + text;
  if (!asks(el) || w.asked === key) return;
  forget(el);
  const stop = w.stop = new AbortController();
  w.asked = key;
  if (!isControlled(el)) set(list, 'aria-busy', true);
  w.late = setTimeout(() => { if (el.isConnected) send(el, { text, sign: signOf(list), signal: stop.signal }); }, text ? REST : 0);
}
function forget(el) { const w = worldOf(el); clearTimeout(w.late); w.stop?.abort(); w.asked = undefined; if (asks(el) && !isControlled(el)) for (const list of listsOf(el)) list.removeAttribute('aria-busy'); }

/** Which answers show, for the sign and the letters. The words of the app say that there are none, or that they are on their way. Gives back how many there are. */
function filter(el, { list, text }) {
  const options = optionsOf(list);
  if (isControlled(el)) return list.hidden ? 0 : options.filter(option => !option.hidden).length;
  const busy = isBusy(list), found = asks(el) && !busy, words = plain(text).split(' ').filter(Boolean);
  // after a space only the name itself goes on: "@mill b" is Mill Bakery, and the words of a sentence are not looked for in all that a list says
  const fits = option => /\s/.test(text) ? plain(wordsOf(option)).startsWith(plain(text) + (/\s$/.test(text) ? ' ' : '')) : words.every(word => plainOf(option).includes(word));
  let count = 0;
  for (const option of options) { const is = found || fits(option); hideIt(option, !is); if (is) count++; }
  for (const one of listsOf(el)) hideIt(one, one !== list || !count);
  hideIt(named(el, 'wait'), !busy); hideIt(named(el, 'none'), busy || count > 0); hideIt(named(el, 'full'), worldOf(el).full !== inputOf(el).value);
  return count;
}
/** The list in line with what stands before the point where one writes. typed: a letter came, or an answer, so it can open; else it only follows. */
function follow(el, typed = false) {
  const w = worldOf(el), now = can(inputOf(el)) ? naming(el) : null, at = now && now.from + signOf(now.list);
  if (now?.from !== w.no) w.no = undefined; // Escape was for the sign that stood there
  if (at !== w.dry?.at || !now.text.startsWith(w.dry.text)) w.dry = undefined;
  if (!now || w.no !== undefined || !typed && !isOpen(boxOf(el))) return close(el);
  const same = w.at === at && w.text === now.text;
  Object.assign(w, { at, text: now.text });
  // nobody has "pez", so nobody has "peze"
  if (w.dry) forget(el); else ask(el, now);
  const count = filter(el, now), busy = isBusy(now.list), told = named(el, 'told');
  if (!count && !busy && asks(el)) w.dry ??= { at, text: now.text };
  // with a space in it, what nobody has is a sentence and no name
  if (!count && !busy && /\s/.test(now.text)) return close(el);
  open(el);
  const free = freeOf(now.list), begins = plain(now.text);
  if (!same) now.list.scrollTop = 0;
  // the first one that begins with the letters is what most people mean. One that a person went to stays for as long as they type nothing
  if (!same || !free.includes(nowOf(el))) mark(el, free.find(option => plain(wordsOf(option)).startsWith(begins)) ?? free[0] ?? null);
  set(inputOf(el), 'aria-controls', idOf(now.list, el.getRootNode()));
  // heard when one rests, and not at each letter
  clearTimeout(w.tells);
  if (told && !busy) w.tells = setTimeout(() => tell(el, count && isOpen(boxOf(el)) ? wordsFor(told, count) ?? '' : ''), 500);
}
const tell = (el, words) => { const told = named(el, 'told'); if (told && !isControlled(el) && told.textContent !== words) told.textContent = words; };
function open(el) {
  const box = boxOf(el), input = inputOf(el), w = worldOf(el);
  if (isOpen(box)) return;
  box.showPopover();
  hang(box, input, () => { w.no = naming(el)?.from; close(el); });
  // it stays at the side that it took, also when it gets lower while a person types
  if (box.dataset.hangs === 'over' && !box.hasAttribute('data-side')) { w.side = true; set(box, 'data-side', 'over'); }
  on = el; w.root = el.getRootNode();
  w.root.addEventListener('keydown', keys, true);
}
function close(el) {
  const box = boxOf(el), w = worldOf(el);
  if (!isOpen(box)) return forget(el);
  box.hidePopover(); // and beforetoggle does the rest
  w.at = undefined;
}
function closed(el) {
  const w = worldOf(el);
  if (on === el) on = null;
  w.root?.removeEventListener('keydown', keys, true);
  forget(el); clearTimeout(w.tells); mark(el, null); tell(el, '');
  if (w.side) { w.side = false; boxOf(el).removeAttribute('data-side'); }
}

/** Put it into the text, in the place of the sign and the letters. */
function take(el, option) {
  const input = inputOf(el), now = naming(el), w = worldOf(el);
  if (!now || !option || isOff(option) || !now.list.contains(option)) return;
  const words = wordsOf(option), value = valueOf(option), text = input.value;
  // the letters right after the point are of the name when they go on with it: "@Pe|dro"
  const rest = text.slice(now.to).match(/^[\p{L}\p{N}_]*/u)[0], to = now.to + (rest && now.text && plain(words).startsWith(plain(now.text + rest)) ? rest.length : 0), space = /^[\s.,;:!?)\]}]/.test(text.slice(to)) ? '' : ' ';
  const piece = signOf(now.list) + words, long = text.length - (to - now.from) + piece.length + space.length;
  // half a name names nobody
  if (input.maxLength >= 0 && long > input.maxLength && long > text.length) { w.full = text; hideIt(named(el, 'full'), false); return; }
  if (!send(el, { value, words, sign: signOf(now.list), option })) return close(el);
  const known = knownOf(el).get(piece.toLowerCase());
  if (known) known.picked = value; else knownOf(el).set(piece.toLowerCase(), { sign: signOf(now.list), words, values: new Set([value]), picked: value });
  close(el);
  input.focus({ preventScroll: true });
  input.setSelectionRange(now.from, to);
  // as if it was typed: so the browser takes it back with one Ctrl Z, and the app hears input. Another way in is for a browser that does not know this one
  w.puts = true;
  if (!document.execCommand('insertText', false, piece + space)) { input.setRangeText(piece + space, now.from, to, 'end'); input.dispatchEvent(new Event('input', { bubbles: true })); }
  w.puts = false;
  // a space that was there already: one goes on writing after it
  if (!space && /\s/.test(input.value[input.selectionEnd] ?? '')) input.setSelectionRange(input.selectionEnd + 1, input.selectionEnd + 1);
}

/** The keys while the list is open. They are heard on the way down, before the app hears them, for a chat sends with Enter; what the list uses goes no further. Escape is of hang.js. */
function keys(e) {
  const el = on;
  if (!el || e.composedPath()[0] !== inputOf(el) || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  const { key } = e, now = naming(el), free = now ? freeOf(now.list) : [], at = free.indexOf(nowOf(el));
  if (!free.length || e.shiftKey) return;
  if (key === 'ArrowDown' || key === 'ArrowUp') mark(el, free[(at + (key === 'ArrowDown' ? 1 : -1) + free.length) % free.length]);
  else if ((key === 'Enter' || key === 'Tab') && at >= 0) { if (!e.repeat) { if (key === 'Enter') hold(worldOf(el).root); take(el, free[at]); } }
  else return;
  e.preventDefault(); e.stopImmediatePropagation();
}
/** The Enter that picked is still down: what it says again is no new line and sends nothing. */
function hold(root) {
  const off = new AbortController(), again = e => { if (e.key !== 'Enter') return; if (e.type === 'keydown' && e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); } else off.abort(); };
  for (const type of ['keydown', 'keyup']) root.addEventListener(type, again, { capture: true, signal: off.signal });
}
const partWith = (e, name) => { const el = partOf(e, PART); return el && e.target === named(el, name) ? el : null; };

define(PART, {
  sync(el, root) {
    const input = inputOf(el), box = boxOf(el), carrier = carrierOf(el), told = named(el, 'told');
    if (!input || !box) return;
    give(input, 'aria-autocomplete', 'list'); give(input, 'aria-haspopup', 'listbox'); give(input, 'autocomplete', 'off');
    // a list that scrolls would be a stop of the Tab key of its own
    for (const list of listsOf(el)) { give(list, 'role', 'listbox'); give(list, 'tabindex', -1); for (const option of optionsOf(list)) { give(option, 'role', 'option'); give(option, 'aria-selected', false); } }
    if (named(el, 'said')) give(named(el, 'said'), 'role', 'status'); if (told) give(told, 'role', 'status');
    if (carrier) { give(carrier, 'autocomplete', 'off'); if (carrier.disabled !== input.disabled) carrier.disabled = input.disabled; }
    learn(el);
    carry(el);
    // new answers came, or the field went off
    if (isOpen(box)) follow(el, true);
  },
  gone(el) { if (on === el) closed(el); },
  on: {
    input(e) { const el = partWith(e, 'input'); if (!el) return; carry(el); if (!worldOf(el).puts) follow(el, true); },
    // the point where one writes went to another place
    keyup(e) { const el = partWith(e, 'input'); if (el && /^(Arrow(Left|Right|Up|Down)|Home|End|Page(Up|Down))$/.test(e.key) && isOpen(boxOf(el))) follow(el); },
    // the focus stays in the text
    mousedown(e) { const el = partOf(e, PART); if (el && boxOf(el).contains(e.target)) e.preventDefault(); },
    click(e) {
      const el = partOf(e, PART), option = el && e.target.closest('[data-el="option"]');
      if (!el || e.defaultPrevented) return;
      if (option) take(el, option); else if (e.target === inputOf(el) && isOpen(boxOf(el))) follow(el);
    },
    focusout(e) { const el = partWith(e, 'input'); if (el && !boxOf(el).contains(e.relatedTarget)) close(el); },
    beforetoggle(e) { const el = partWith(e, 'box'); if (el && e.newState === 'closed') closed(el); },
    // the browser puts the first text back after it, and says no input
    reset(e) { const { target } = e; afterReset(e, () => [...all(target, MINE), ...outside(target, MINE)].forEach(anew)); },
  },
});

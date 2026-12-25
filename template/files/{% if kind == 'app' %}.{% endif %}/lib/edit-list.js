// List to edit: a person renames a row in its field, moves it up or down, removes it, and adds one. The library moves and removes the rows, and the focus stays with the hand.
// The app writes: the listener of partchange sets e.detail.until to the promise of its write. One that fails, or gives false, is refused, and the list goes back; words that were typed stay in their field.
import { all, define, isControlled, isOff, named, partOf, send, set } from './core.js';

const PART = 'edit-list', NAME = '[data-el="name"]';
const rowsOf = part => all(part, '[data-el="row"]'), rowOf = el => el.closest('[data-el="row"]');
const saved = new WeakMap(); // the words of a name that the app has
const gone = new WeakMap(); // the row that went last from a part: { row, parent, at }
const adding = new WeakMap(); // the words on their way from the field for a new one
const wordsOf = name => saved.get(name) ?? name.value;

/** The rows as they stand, for the app that writes the whole list: [{ value, text }]. A name that is not sent yet has its old words. */
export const read = part => rowsOf(part).map(row => ({ value: row.dataset.value, text: wordsOf(named(row, 'name')) }));

/** The fields of the names whose words the app does not have: not left yet, or refused. */
export const unsent = part => rowsOf(part).map(row => named(row, 'name')).filter(name => name && name.value !== wordsOf(name));

const ends = part => rowsOf(part).forEach((row, i, rows) => { for (const [el, off] of [[named(row, 'up'), i === 0], [named(row, 'down'), i === rows.length - 1]]) if (el) set(el, 'aria-disabled', off); });
/** Sends it; do() when the app agrees, and back() when the write is refused. Gives back false when it was not done. */
function change(part, detail, act, back) {
  if (!send(part, detail)) return false;
  act();
  ends(part);
  if (detail.until) { const refused = () => { back(); ends(part); }; Promise.resolve(detail.until).then(v => { if (v === false) refused(); }, refused); }
  return true;
}
/** The row is put before `next`, and the focus that is in it stays. */
function put(parent, row, next) {
  const root = row.getRootNode(), at = row.contains(root.activeElement) ? root.activeElement : null;
  parent.insertBefore(row, next?.parentNode === parent ? next : null);
  if (at && root.activeElement !== at) at.focus({ preventScroll: true });
}

/** A row that went is in its place again, among the rows that are there now. */
function home(part, { row, parent, at }) { const rows = rowsOf(part); put(parent, row, rows[at] ?? rows.at(-1)?.nextSibling ?? parent.firstChild); }

function rename(part, name) {
  const row = rowOf(name), was = wordsOf(name), text = name.value;
  if (text === was) return;
  if (!text.trim()) return remove(part, row, 'empty');
  const old = () => { if (saved.get(name) === text) saved.set(name, was); };
  saved.set(name, text); // Enter sends it, and the browser sends its own change after that: one time is enough
  if (!change(part, { what: 'rename', value: row.dataset.value, text, was, item: row }, () => {}, old) && !isControlled(part)) old();
}
function move(part, row, by) {
  const rows = rowsOf(part), from = rows.indexOf(row), to = from + by, other = rows[to], parent = row.parentNode;
  if (!other) return;
  // the neighbour moves, not the row in the hand: a move takes the focus away
  const step = up => (up ? put(parent, other, row.nextSibling) : put(parent, other, row));
  change(part, { what: 'move', value: row.dataset.value, from, to, item: row }, () => step(by < 0), () => { if (row.isConnected && other.isConnected) step(by > 0); });
}
function remove(part, row, by) {
  const rows = rowsOf(part), at = rows.indexOf(row), root = part.getRootNode(), focus = row.contains(root.activeElement) && root.activeElement.dataset.el;
  const place = { row, parent: row.parentNode, at }, name = named(row, 'name');
  const back = () => { if (!row.isConnected && place.parent.isConnected) home(part, place); if (gone.get(part) === place) gone.delete(part); };
  change(part, { what: 'remove', value: row.dataset.value, from: at, by, item: row }, () => {
    const next = rows[at + 1] ?? rows[at - 1];
    if (name) name.value = wordsOf(name); // an emptied name has its words again when the row comes back
    row.remove();
    gone.set(part, place);
    // the same button of the next row. With no row left the button that adds, and not a field: that would bring up the keyboard of a phone
    if (focus) ((next && named(next, focus)) ?? named(part, 'add') ?? named(part, 'field'))?.focus({ preventScroll: true });
  }, back);
}
/** Puts back the row that went last, in its place, with the focus on its name. The app calls it for its Undo. Gives back the row, or null. */
export function undo(part) {
  const place = gone.get(part);
  if (!place || place.row.isConnected) return null;
  gone.delete(part);
  home(part, place);
  ends(part);
  named(place.row, 'name')?.focus({ preventScroll: true });
  return place.row;
}
function add(part) {
  const field = named(part, 'field'), text = field?.value.trim();
  if (!text || adding.get(part) === text) return;
  const detail = { what: 'add', text }, go = send(part, detail);
  if (!go && !isControlled(part)) return;
  // the words stay in the field until the app has them; what is typed meanwhile stays too
  adding.set(part, text);
  const end = kept => { if (adding.get(part) === text) adding.delete(part); if (kept && field.value.trim() === text) field.value = ''; };
  if (detail.until) Promise.resolve(detail.until).then(v => end(v !== false), () => end(false)); else end(true);
}
/** Sends each name that a person has changed and not left yet, for an app that is put away. An emptied one waits: it can be in the middle. */
export function commit(part) { for (const row of rowsOf(part)) { const name = named(row, 'name'); if (name?.value.trim()) rename(part, name); } }
/** Tells the library that the app wrote `text` in the name of a row itself. */
export const wrote = (row, text) => { const name = named(row, 'name'); if (name) { name.value = text; saved.set(name, text); } };

// A press counts for the control on which it began, or for none. When the app draws the list again under a finger, or a held key goes on in the next row, the browser gives the click to what is there then.
const BUTTON = '[data-el="up"], [data-el="down"], [data-el="remove"], [data-el="add"]';
let hand = null, key = null; // what the last press began on: null when nobody pressed, as with a click from code or from a screen reader
let lifted = -Infinity; // ms: when a finger went up. Some browsers send the press of a mouse right after it, where the finger was: that is no new press
/** A control by what it is and by its row, so the same one that was drawn anew is the same. */
const controlOf = target => { const button = target.closest?.(BUTTON); return button ? `${button.dataset.el} ${rowOf(button)?.dataset.value ?? ''}` : ''; };
// A key can go up outside the root of the part, or in another window, which says nothing here: so the window is heard, and its loss of the focus ends the press too.
globalThis.addEventListener?.('keyup', e => { if (['Enter', ' ', 'Meta'].includes(e.key)) setTimeout(() => { key = null; }); }, true); // the click of the space bar comes after this. A Mac says only the way up of Cmd, not that of a key with it
globalThis.addEventListener?.('blur', () => { key = null; });

define(PART, {
  sync(part) {
    for (const row of rowsOf(part)) { const name = named(row, 'name'); if (name && !saved.has(name)) saved.set(name, name.value); }
    if (!isControlled(part)) ends(part);
  },
  on: {
    change(e) { const part = partOf(e, PART); if (part && e.target.matches(NAME)) rename(part, e.target); },
    pointerdown(e) { if (e.pointerType === 'mouse' && e.timeStamp - lifted < 50) return; hand = controlOf(e.target); key = null; },
    pointerup(e) { if (e.pointerType === 'touch') lifted = e.timeStamp; },
    keydown(e) {
      if (e.key === 'Enter' || e.key === ' ') { if (!e.repeat) key = controlOf(e.target); else key ??= ''; } // held since before the window had the focus: it began on nothing here
      const part = partOf(e, PART);
      if (!part || e.key !== 'Enter' || e.isComposing || e.defaultPrevented) return;
      if (e.target.matches('[data-el="field"]')) { e.preventDefault(); add(part); }
      else if (e.target.matches(NAME)) rename(part, e.target);
    },
    click(e) {
      const part = partOf(e, PART), button = part && e.target.closest(BUTTON), began = e.detail ? hand : key;
      if (e.detail) hand = null;
      if (!button || isOff(button) || began !== null && began !== controlOf(button)) return;
      const { el } = button.dataset;
      if (el === 'add') add(part); else if (el === 'remove') remove(part, rowOf(button), 'tap'); else move(part, rowOf(button), el === 'up' ? -1 : 1);
    },
  },
});

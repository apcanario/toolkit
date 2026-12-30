// Dialog: a box in the middle that stops the rest of the app until a person answers or closes it. Its name and its buttons stay in view, and what is between them scrolls.
// It stands on the sheet: the native dialog, the focus in it and back, one Escape for the one on top. Here is what a box with an answer needs more: where the focus goes first, whether a click beside it closes it, and that the app can say no.
// Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ and https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/. The rule: parts/dialog.json.
//   import './dialog.js'; import { mount } from './core.js'; mount(document);
import { define, give, idOf, isControlled, named, set } from './core.js';
import { has, needs, node } from './markup.js';
import { begin, modal, stopsIn } from './sheet.js';

const PART = 'dialog', TYPED = 'input:not([type="button"], [type="submit"], [type="reset"], [type="hidden"]), select, textarea, [contenteditable]';
const isQuestion = el => el.getAttribute('role') === 'alertdialog';
const ours = new WeakSet(), stops = new WeakMap(); // the dialogs whose `closedby` is of this file; the bodies that it made a stop for the keyboard -> what it wrote there

/** A click beside it closes it only when nothing is lost by that: no question, and no field in it. What the app wrote stays. */
function soften(el) {
  if (!el.hasAttribute('closedby')) ours.add(el);
  if (ours.has(el)) set(el, 'closedby', isQuestion(el) || el.querySelector(TYPED) ? 'closerequest' : 'any');
}
/** A body that scrolls is a stop for the keyboard, or its text cannot be read with the arrows. */
function reach(body) {
  const el = body.closest(`[data-part="${PART}"]`), more = body.scrollHeight > body.clientHeight + 1;
  if (!body.clientHeight || !el || isControlled(el)) return;
  if (more && !body.hasAttribute('tabindex')) {
    const title = body.hasAttribute('aria-label') ? null : el.getAttribute('aria-labelledby'), wants = Object.entries({ tabindex: 0, role: 'region', 'aria-labelledby': title }).filter(([name, value]) => value !== null && !body.hasAttribute(name));
    stops.set(body, wants.map(([name]) => name));
    for (const [name, value] of wants) set(body, name, value);
  } else if (!more && stops.has(body)) {
    const held = body.getRootNode().activeElement === body;
    for (const name of stops.get(body)) body.removeAttribute(name);
    stops.delete(body);
    if (held) first(el)?.focus();
  }
}
const sizes = globalThis.ResizeObserver && new ResizeObserver(list => { for (const { target } of list) if (target.isConnected) reach(target); });

/** Where the focus goes first: what the app says (autofocus); in a question the button that changes nothing; the first field or button in the body, when it is in view; a body that scrolls; the first button at the foot. */
function first(el) {
  const body = named(el, 'body'), foot = named(el, 'foot'), can = stopsIn(el), auto = can.find(x => x.hasAttribute('autofocus'));
  if (auto) return auto;
  const keeps = can.filter(x => x.dataset.el === 'close');
  if (isQuestion(el)) return keeps.find(x => foot?.contains(x)) ?? keeps[0] ?? can[0];
  const inner = can.find(x => x !== body && body?.contains(x)), low = body?.getBoundingClientRect().bottom ?? 0;
  if (inner && inner.getBoundingClientRect().bottom <= low + 1) return inner;
  return (can.includes(body) ? body : null) ?? inner ?? can.find(x => foot?.contains(x)) ?? can[0];
}
/** Open it, for a person who pressed `opener`, or for your own code. */
export function show(el, opener) {
  if (el.open) return;
  begin(el, opener);
  if (!isControlled(el)) soften(el);
  el.showModal();
  const body = named(el, 'body');
  if (body) reach(body);
  first(el)?.focus();
}

/** A dialog from words: put it into the page, and open it with show(), or with a button that has data-opens. */
export function make({ title, text, close, act, danger, question, cross, wide, id, body }) {
  needs(PART, { title, close }, 'title', 'close');
  const button = (el, words, kind) => node('button', { type: 'button', 'data-part': 'button', 'data-kind': kind, 'data-el': el }, words);
  const heading = node('h2', { 'data-el': 'heading' }, title), middle = node('div', { 'data-el': 'body' }, has(text) ? node('p', { 'data-el': 'text' }, text) : null, body);
  const el = node('dialog', { 'data-part': PART, 'data-el': PART, id, role: question ? 'alertdialog' : null, 'data-wide': wide },
    node('div', { 'data-el': 'head' }, heading, has(cross) ? node('button', { type: 'button', 'data-el': 'close', 'aria-label': cross }) : null),
    middle,
    node('div', { 'data-el': 'foot' }, button('close', close), has(act) ? button('act', act, danger ? 'danger' : 'main') : null));
  // written now, for show() can come before the library has looked at the page
  set(el, 'aria-labelledby', idOf(heading, document));
  if (question) set(el, 'aria-describedby', idOf(middle, document));
  return el;
}

const kind = modal(PART, { open: show, tells: true });
define(PART, {
  ...kind,
  sync(el, root) {
    soften(el);
    kind.sync(el, root);
    const body = named(el, 'body');
    if (!body) return;
    if (isQuestion(el)) give(el, 'aria-describedby', idOf(body, root));
    sizes.observe(body);
    reach(body);
  },
});

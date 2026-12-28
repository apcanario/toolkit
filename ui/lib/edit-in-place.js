// Edit in place: a value stands in the page as words, a press makes a field of it, and then it is words again. The field, its label, its hint and its error are those of `field`.
// Enter, the save button and leaving the field save; Escape gives the old value back. The app writes: the listener of partchange sets e.detail.until to the promise of its write, and what was typed stays in the field until that is done.
// Read on 2026-12-28: https://atlassian.design/components/inline-edit/usage . The rule: parts/edit-in-place.json.
import { define, give, idOf, isControlled, isOff, named, partOf, redrawn, send, set } from './core.js';
import { judge } from './entry.js';
import { say } from './said.js';

const PART = 'edit-in-place', MINE = `[data-part="${PART}"]`, SHORT = 400; // ms: a write that is quicker is not told as one that is on its way
const open = new WeakMap(); // part -> { value: what it was when it opened, wrong: the app had an error of its own then, busy: it is being written }
const inputOf = el => named(el, 'input'), can = input => !input.matches(':disabled') && !input.readOnly;
const hide = (el, off) => { if (el && el.hidden !== off) el.hidden = off; };
const holds = el => el.contains(el.getRootNode().activeElement);
const now = (el, is) => { if (is) set(el, 'data-is', is); else el.removeAttribute('data-is'); };

/** The words are those of the value. */
function draw(el, root) {
  const button = named(el, 'show'), words = named(el, 'words'), none = named(el, 'none'), { value } = inputOf(el), text = value && (el.dataset.text ?? '{value}').replace('{value}', () => value);
  if (words.textContent !== text) words.textContent = text;
  hide(none, !!value);
  // "Company, North Mill, Change"
  if (!button.hasAttribute('aria-label')) set(button, 'aria-labelledby', [named(el, 'label'), value ? words : none, named(el, 'sign')].filter(Boolean).map(one => idOf(one, root)).join(' '));
}
/** The new one is there before the old one goes, so the focus is never on nothing. */
function turn(el, on, focus) {
  const input = inputOf(el), button = named(el, 'show'), edit = named(el, 'edit');
  if (!isControlled(el)) hide(on ? edit : button, false);
  if (focus) {
    (on ? input : button).focus({ preventScroll: true });
    // typed words take the place of a short value; in a long text one goes on at its end
    if (on && input.localName !== 'textarea') input.select(); else if (on) input.setSelectionRange(input.value.length, input.value.length);
  }
  if (!isControlled(el)) hide(on ? button : edit, true);
}
const begin = el => { const input = inputOf(el); open.set(el, { value: input.value, wrong: input.validity.customError, busy: false }); };

/** With data-controlled the app draws it after this. What it did not open or close stays as it was. */
const follow = (el, on, focus) => setTimeout(() => {
  if (!el.isConnected || named(el, 'edit').hidden === on) return;
  if (on) begin(el); else open.delete(el);
  if (focus) turn(el, on, focus);
});

function start(el) {
  const button = named(el, 'show');
  if (open.has(el) || !button || isOff(button) || !can(inputOf(el))) return;
  const go = send(el, { open: true });
  if (isControlled(el)) return void follow(el, true, true);
  if (!go) return;
  now(el, '');
  begin(el);
  turn(el, true, true);
}
/** An error that the app wrote about words that are gone, or that change now, goes with them. */
const forgive = (el, state) => { const input = inputOf(el); if (input.validity.customError && !state.wrong) input.setCustomValidity(''); };
function end(el, focus) {
  const state = open.get(el);
  open.delete(el);
  forgive(el, state);
  judge(named(el, 'field'), true);
  draw(el, el.getRootNode());
  turn(el, false, focus);
}
function cancel(el) {
  const state = open.get(el), focus = holds(el);
  if (!state || state.busy) return;
  const go = send(el, { open: false });
  if (isControlled(el)) return void follow(el, false, focus);
  if (!go) return;
  inputOf(el).value = state.value;
  now(el, '');
  end(el, focus);
}
/** The app said no: what was typed stays, and an error that it wrote with setCustomValidity() shows. */
const refuse = el => inputOf(el).checkValidity();
function save(el) {
  const state = open.get(el), input = inputOf(el), root = el.getRootNode(), focus = holds(el), { value } = input;
  if (!state || state.busy) return;
  if (value === state.value) return cancel(el);
  // the field hears that it is wrong, and shows its error
  if (!input.checkValidity()) return;
  const detail = { value, was: state.value }, go = send(el, detail);
  if (redrawn(el, input, el.id, root, focus, again => named(again, 'show'))) return;
  if (isControlled(el)) return void follow(el, false, focus);
  if (!go) return void refuse(el);
  if (!detail.until) return end(el, focus);
  // read only and not off: the focus stays where it is
  state.busy = true; input.readOnly = true; now(el, 'work');
  const done = kept => {
    if (open.get(el) !== state) return;
    state.busy = false; input.readOnly = false;
    if (kept) { now(el, 'done'); end(el, holds(el)); } else now(el, refuse(el) ? 'failed' : '');
  };
  Promise.resolve(detail.until).then(kept => done(kept !== false), () => done(false));
}

// Escape is for the field before it is for what is round it: a dialog or a box that hangs would close too, and the field in it would be left, which saves
globalThis.addEventListener?.('keydown', e => {
  const el = e.key === 'Escape' && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.composedPath()[0].closest?.(MINE);
  if (!el || !open.has(el)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  cancel(el);
}, true);

define(PART, {
  sync(el, root) {
    const input = inputOf(el), edit = named(el, 'edit'), said = named(el, 'said');
    if (!input || !edit || !named(el, 'show') || !named(el, 'words')) return;
    if (edit.hidden) { open.delete(el); draw(el, root); } else if (!open.has(el)) begin(el); // the app opened it, or closed it
    const busy = !!open.get(el)?.busy;
    for (const name of ['save', 'cancel']) { const button = named(el, name); if (button) set(button, 'aria-disabled', busy); }
    if (said) { say(el, SHORT); give(said, 'aria-atomic', true); }
  },
  // with data-controlled too: it is open in the markup
  opens(el) { for (const part of [...el.matches?.(MINE) ? [el] : [], ...el.querySelectorAll(MINE)]) if (isControlled(part) && !open.has(part) && !named(part, 'edit')?.hidden) begin(part); },
  on: {
    // the focus stays in the field: a press on a button, or beside it, does not leave it
    mousedown(e) { const el = partOf(e, PART); if (el && open.has(el) && e.target !== inputOf(el)) e.preventDefault(); },
    click(e) {
      const el = partOf(e, PART), to = el && !e.defaultPrevented && e.target.closest('[data-el="show"], [data-el="label"], [data-el="save"], [data-el="cancel"]');
      if (!to) return;
      if (to.dataset.el === 'save') save(el); else if (to.dataset.el === 'cancel') cancel(el); else start(el);
    },
    input(e) {
      const el = partOf(e, PART), state = el && open.get(el);
      if (!state || e.target !== inputOf(el)) return;
      if (el.dataset.is === 'failed') now(el, '');
      forgive(el, state);
      judge(named(el, 'field'), false);
    },
    keydown(e) {
      const el = partOf(e, PART);
      if (!el || !open.has(el) || e.target !== inputOf(el) || e.key !== 'Enter' || e.defaultPrevented || e.isComposing || e.shiftKey || e.altKey || e.target.localName === 'textarea' && !e.ctrlKey && !e.metaKey) return;
      // a form round it is not sent; and a key that is held since the button opened it saves nothing
      e.preventDefault();
      if (!e.repeat) save(el);
    },
    focusout(e, root) {
      const el = partOf(e, PART);
      if (!el || !open.has(el) || el.contains(e.relatedTarget)) return;
      // the whole window can lose the focus, and then the field has it still
      setTimeout(() => { if (el.isConnected && !el.contains(root.activeElement)) save(el); });
    },
  },
});

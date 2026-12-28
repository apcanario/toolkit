// Comments: what people said about a thing, with the answers under it, and a field to say something. A person can answer, change their own words, or take them away.
// The app writes: the listener of partchange sets e.detail.until to the promise of its write. What was typed stays in the field until that is done, so a write that fails loses no word.
// The library makes no element of its own: a new comment and a field for an answer are copies of the templates of the app. The rule: parts/comments.json.
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set } from './core.js';
import { hideIt, say } from './said.js';

const PART = 'comments', ENTRY = '[data-el="entry"]', COMMENT = '[data-el="comment"]', FORM = 'form[data-el="write"]', SHORT = 400; // ms: a write that is quicker is not told as one that is on its way
const busy = new WeakSet(); // the forms with a write on its way
const kindOf = form => form.dataset.for ?? 'send', fieldOf = form => named(form, 'field'), commentOf = el => el.closest(COMMENT);
const nameOf = comment => named(comment, 'name') ?? named(comment, 'by');
const listOf = entry => [...entry.children].find(one => one.dataset.el === 'answers');
const entriesIn = list => list ? [...list.children].filter(one => one.matches(ENTRY)) : [];
const holds = el => el.contains(el.getRootNode().activeElement);
/** Has nobody the focus? The document knows it, and a shadow root does not: there it is null also when the focus is beside it. */
const isLost = el => { const { activeElement: at, body } = el.ownerDocument; return !at || at === body; };
const byValue = (el, value) => value === undefined ? undefined : all(el, COMMENT).find(one => one.dataset.value === String(value));
/** The app may have drawn it again while a write was on its way: then it is the new one with its value. */
const nowOf = (el, comment, value) => comment.isConnected ? comment : byValue(el, value);
const topOf = comment => { const entry = comment.closest(ENTRY); return entry.parentElement.closest(ENTRY) ?? entry; };
/** A promise that ends with `false` is a write that failed, as one that breaks. */
const after = (until, done) => { if (until) Promise.resolve(until).then(v => done(v !== false, v), () => done(false)); else done(true); };

/** The names, and what is there and what is not. */
function draw(el, root) {
  hideIt(named(el, 'none'), !!el.querySelector(ENTRY));
  for (const entry of all(el, ENTRY)) hideIt(listOf(entry), !entriesIn(listOf(entry)).length);
  for (const comment of all(el, COMMENT)) {
    const by = named(comment, 'by'), words = named(comment, 'words'), answer = named(comment, 'answer');
    if (!by || !words) continue;
    give(comment, 'aria-labelledby', idOf(by, root)); give(comment, 'tabindex', -1);
    // "Answer Mill Bakery", and "Take away" with the words that go
    if (answer) give(answer, 'aria-labelledby', `${idOf(answer, root)} ${idOf(nameOf(comment), root)}`);
    for (const name of ['change', 'remove']) { const button = named(comment, name); if (button) give(button, 'aria-describedby', idOf(words, root)); }
    // a field that is open in it has a line of its own, and stands after this one
    if (named(comment, 'said')?.parentElement === comment) say(comment, SHORT);
  }
  for (const form of all(el, FORM)) {
    const field = fieldOf(form), label = named(form, 'label');
    if (!field) continue;
    give(field, 'required', '');
    if (label && !label.htmlFor) label.htmlFor = idOf(field, root);
    say(form, SHORT);
  }
}
const offs = new WeakMap(); // a form or a comment -> the buttons that were turned off here, and not by the app
function turnOff(one, on) { if (on) offs.set(one, all(one, 'button').filter(button => !isOff(button))); for (const button of offs.get(one) ?? []) set(button, 'aria-disabled', on); }
/** A write begins, or it is over. */
function works(one, is) {
  if (is) set(one, 'data-is', is); else one.removeAttribute('data-is');
  turnOff(one, is === 'work');
  if (one.matches(FORM)) { if (is === 'work') busy.add(one); else busy.delete(one); fieldOf(one).readOnly = is === 'work'; set(named(one, 'send'), 'aria-busy', is === 'work'); } else set(one, 'aria-busy', is === 'work');
}

const fresh = new WeakSet(); // the forms that a key opened just now, which can still be held
/** A field under a comment: for an answer, or in the place of its words. */
function openForm(el, comment, kind, root) {
  const there = all(comment, FORM).find(form => kindOf(form) === kind), from = named(el, 'form')?.content;
  if (there) return fieldOf(there).focus();
  if (!from || !send(el, { does: 'open', form: kind, value: comment.dataset.value })) return;
  const form = from.querySelector(FORM).cloneNode(true), name = nameOf(comment).textContent.trim();
  form.dataset.for = kind;
  fresh.add(form);
  // the words for each of the two are the app's
  for (const one of [named(form, 'label'), named(form, 'send')]) if (one?.dataset[kind]) one.textContent = one.dataset[kind].replace('{name}', () => name);
  if (kind === 'change') {
    fieldOf(form).value = named(comment, 'words').textContent;
    hideIt(named(comment, 'words'), true); hideIt(named(comment, 'acts'), true);
  }
  comment.append(form);
  draw(el, root);
  const field = fieldOf(form);
  field.focus();
  field.setSelectionRange(field.value.length, field.value.length);
}
function closeForm(form, focus) {
  const comment = commentOf(form), kind = kindOf(form);
  if (kind === 'change') { hideIt(named(comment, 'words'), false); hideIt(named(comment, 'acts'), false); }
  // the button first, so the focus is never on nothing. While the words are changed it is hidden, and then that field has the focus
  if (focus) (named(comment, 'acts').hidden ? fieldOf(all(comment, FORM).find(one => one !== form)) : named(comment, kind))?.focus();
  form.remove();
}
/** One wants to close it: the app hears it, and can say no. */
function leave(form, focus) { const el = form.closest(`[data-part="${PART}"]`); if (send(el, { does: 'close', form: kindOf(form), value: commentOf(form).dataset.value })) closeForm(form, focus); }
const isSame = form => fieldOf(form).value.trim() === (kindOf(form) === 'change' ? named(commentOf(form), 'words').textContent.trim() : '');

/** A new one, from the template: in the thread `top`, or last of all. An app that drew it already has one with this value. */
function come(el, text, top, value, root) {
  const known = typeof value === 'string' || typeof value === 'number' ? value : null, there = known !== null && byValue(el, known);
  if (there) return there;
  const from = named(el, 'new')?.content.querySelector(ENTRY);
  if (!from) return null;
  const entry = from.cloneNode(true), comment = named(entry, 'comment');
  if (known !== null) comment.dataset.value = known;
  comment.setAttribute('data-new', '');
  named(comment, 'words').textContent = text;
  if (top) { listOf(entry)?.remove(); set(named(comment, 'by'), 'aria-level', +(named(top, 'by').getAttribute('aria-level') ?? named(top, 'by').localName.slice(1)) + 1); }
  (top ? listOf(top) : named(el, 'list')).append(entry);
  draw(el, root);
  return comment;
}
function submit(el, form, root) {
  const field = fieldOf(form), kind = kindOf(form), comment = commentOf(form), text = field.value.trim();
  if (busy.has(form)) return;
  // spaces alone are nothing, and the browser says so in its own words
  if (!text) { if (!isControlled(el)) field.value = ''; field.reportValidity(); return; }
  if (kind === 'change' && isSame(form)) return leave(form, holds(form));
  const detail = { does: kind, text, ...comment && { value: comment.dataset.value } }, thread = comment && topOf(comment), threadValue = thread && named(thread, 'comment').dataset.value;
  if (!send(el, detail)) return;
  if (detail.until) works(form, 'work');
  after(detail.until, (good, value) => {
    const focus = holds(form) || isLost(el);
    works(form, good ? '' : 'failed');
    if (!good) return;
    if (kind === 'change') {
      const now = nowOf(el, comment, detail.value);
      if (now) { named(now, 'words').textContent = text; hideIt(named(now, 'edited'), false); }
      if (form.isConnected) closeForm(form, focus); else if (focus) now?.focus();
      return;
    }
    // the comment can be gone meanwhile: its thread is the place then. With no thread the answer is the app's to show, and never a comment of its own
    const to = comment && nowOf(el, comment, detail.value), first = comment && (thread.isConnected ? named(thread, 'comment') : byValue(el, threadValue)), top = to ? topOf(to) : first ? topOf(first) : null;
    const now = el.isConnected && (!comment || top) && come(el, text, top, value, root);
    // a person who went on to another place stays there; an app that drew all of it again took the focus from everybody
    if (focus && now) now.focus();
    if (kind === 'answer') form.remove(); else field.value = '';
  });
}
/** It goes. One that has answers stays as a line that says so, or the answers would hang on nothing. */
function gone(el, comment, root, focus) {
  const entry = comment.closest(ENTRY), list = entry.parentElement, siblings = entriesIn(list), at = siblings.indexOf(entry);
  let next = siblings[at + 1] ?? siblings[at - 1], over = list.closest(ENTRY);
  if (entriesIn(listOf(entry)).length) {
    comment.setAttribute('data-gone', '');
    named(comment, 'words').textContent = el.dataset.gone ?? '';
    for (const name of ['acts', 'edited', 'only', 'said']) hideIt(named(comment, name), true);
    for (const form of all(comment, FORM)) form.remove();
    if (focus) comment.focus();
    return;
  }
  // the last answer to a comment that is gone takes that line with it
  if (!next && over && named(over, 'comment').hasAttribute('data-gone')) { const tops = entriesIn(over.parentElement), i = tops.indexOf(over); next = tops[i + 1] ?? tops[i - 1]; over.remove(); over = null; } else entry.remove();
  draw(el, root);
  if (!focus) return;
  const to = next ? named(next, 'comment') : over ? named(over, 'comment') : all(el, FORM).map(fieldOf).at(-1);
  if (!to) give(el, 'tabindex', -1);
  (to ?? el).focus();
}
function remove(el, comment, root) {
  // words that somebody types under it would go with it
  const open = all(comment, FORM).find(form => !isSame(form));
  if (open) return fieldOf(open).focus();
  const detail = { does: 'remove', value: comment.dataset.value };
  if (!send(el, detail)) return; // while it is on its way its buttons are off
  for (const form of all(comment, FORM)) closeForm(form, false); // nobody types into a field that goes
  if (detail.until) works(comment, 'work');
  after(detail.until, good => { const focus = holds(comment) || isLost(el), now = nowOf(el, comment, detail.value); works(comment, good ? '' : 'failed'); if (good && now) gone(el, now, root, focus); else if (now && now !== comment) { set(now, 'data-is', 'failed'); if (focus) now.focus(); } });
}

// Escape closes a field for an answer or a change that has nothing new in it. With new words in a field nothing happens, also not to a dialog round it: no word is lost by one key
globalThis.addEventListener?.('keydown', e => {
  const form = e.key === 'Escape' && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.composedPath()[0].closest?.(`[data-part="${PART}"] ${FORM}`);
  // the first field, with nothing in it, closes nothing: the key is for what is round it
  if (!form || !commentOf(form) && isSame(form)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (isSame(form) && !busy.has(form)) leave(form, true);
}, true);

define(PART, {
  sync: draw,
  on: {
    click(e, root) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('button');
      if (!button || isOff(button)) return;
      const { el: name } = button.dataset, comment = commentOf(button), form = button.closest(FORM);
      if (form) { if (name === 'cancel') leave(form, true); return; }
      if (!comment) return;
      if (name === 'answer' || name === 'change') openForm(el, comment, name, root); else if (name === 'remove') remove(el, comment, root);
    },
    submit(e, root) {
      const el = partOf(e, PART), form = el && e.target.closest(FORM);
      if (!form) return;
      e.preventDefault();
      submit(el, form, root);
    },
    input(e) { const el = partOf(e, PART), form = el && !isControlled(el) && e.target.closest(FORM); if (form && form.dataset.is === 'failed') form.removeAttribute('data-is'); },
    keydown(e) {
      const form = partOf(e, PART) && e.target.closest(FORM);
      if (!form || e.target !== fieldOf(form)) return;
      // the key that opened the field is still held: no empty lines
      if (e.key === 'Enter' && e.repeat && fresh.has(form)) return e.preventDefault();
      fresh.delete(form);
      if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey) || e.isComposing || e.defaultPrevented) return;
      e.preventDefault();
      if (!e.repeat) form.requestSubmit();
    },
  },
});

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
const byValue = (el, value) => all(el, COMMENT).find(one => one.dataset.value === String(value));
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
const turnOff = (one, on) => { for (const button of all(one, 'button')) set(button, 'aria-disabled', on); };
/** A write begins, or it is over. */
function works(one, is) {
  if (is) set(one, 'data-is', is); else one.removeAttribute('data-is');
  turnOff(one, is === 'work');
  if (one.matches(FORM)) { if (is === 'work') busy.add(one); else busy.delete(one); fieldOf(one).readOnly = is === 'work'; set(named(one, 'send'), 'aria-busy', is === 'work'); } else set(one, 'aria-busy', is === 'work');
}

/** A field under a comment: for an answer, or in the place of its words. */
function openForm(el, comment, kind, root) {
  const there = all(comment, FORM).find(form => kindOf(form) === kind), from = named(el, 'form')?.content;
  if (there) return fieldOf(there).focus();
  if (!from || !send(el, { does: 'open', form: kind, value: comment.dataset.value })) return;
  const form = from.querySelector(FORM).cloneNode(true), name = nameOf(comment).textContent.trim();
  form.dataset.for = kind;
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
  hideIt(named(comment, 'words'), false); hideIt(named(comment, 'acts'), false);
  // the button first, so the focus is never on nothing
  if (focus) named(comment, kind)?.focus();
  form.remove();
}
const isSame = form => fieldOf(form).value.trim() === (kindOf(form) === 'change' ? named(commentOf(form), 'words').textContent.trim() : '');

/** A new one, from the template: under the thread of the comment that it answers, or last of all. An app that drew it already has one with this value. */
function come(el, text, to, value, root) {
  const known = typeof value === 'string' || typeof value === 'number' ? value : null, there = known !== null && byValue(el, known);
  if (there) return there;
  const from = named(el, 'new')?.content.querySelector(ENTRY);
  if (!from) return null;
  const entry = from.cloneNode(true), comment = named(entry, 'comment'), top = to && (to.parentElement.closest(ENTRY).parentElement.closest(ENTRY) ?? to.closest(ENTRY));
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
  if (!text) { field.value = ''; field.reportValidity(); return; }
  if (kind === 'change' && isSame(form)) return closeForm(form, holds(form));
  const detail = { does: kind, text, ...comment && { value: comment.dataset.value } };
  if (!send(el, detail)) return;
  if (detail.until) works(form, 'work');
  after(detail.until, (good, value) => {
    const focus = holds(form), at = root.activeElement;
    works(form, good ? '' : 'failed');
    if (!good) return;
    if (kind === 'change') {
      named(comment, 'words').textContent = text;
      hideIt(named(comment, 'edited'), false);
      return closeForm(form, focus);
    }
    const now = el.isConnected && come(el, text, comment?.isConnected ? comment : null, value, root);
    // a person who went on to another place stays there; an app that drew all of it again took the focus from everybody
    if (focus || !at || at === document.body) now?.focus();
    if (kind === 'answer') form.remove(); else field.value = '';
  });
}
/** It goes. One that has answers stays as a line that says so, or the answers would hang on nothing. */
function gone(el, comment, root) {
  const entry = comment.closest(ENTRY), list = entry.parentElement, siblings = entriesIn(list), at = siblings.indexOf(entry), focus = holds(comment);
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
  if (focus) (next ? named(next, 'comment') : over ? named(over, 'comment') : [...all(el, FORM)].map(fieldOf).at(-1))?.focus();
}
function remove(el, comment, root) {
  const detail = { does: 'remove', value: comment.dataset.value };
  if (!send(el, detail)) return; // while it is on its way its buttons are off
  if (detail.until) works(comment, 'work');
  after(detail.until, good => { works(comment, good ? '' : 'failed'); if (good && comment.isConnected) gone(el, comment, root); });
}

// Escape closes a field that has nothing new in it. With new words in it nothing happens, also not to a dialog round it: no word is lost by one key
globalThis.addEventListener?.('keydown', e => {
  const form = e.key === 'Escape' && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.composedPath()[0].closest?.(`[data-part="${PART}"] ${COMMENT} ${FORM}`);
  if (!form || isControlled(form.closest(`[data-part="${PART}"]`))) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (isSame(form) && !busy.has(form)) closeForm(form, true);
}, true);

define(PART, {
  sync: draw,
  on: {
    click(e, root) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('button');
      if (!button || isOff(button)) return;
      const { el: name } = button.dataset, comment = commentOf(button), form = button.closest(FORM);
      if (form) { if (name === 'cancel') closeForm(form, true); return; }
      if (!comment) return;
      if (name === 'answer' || name === 'change') openForm(el, comment, name, root); else if (name === 'remove') remove(el, comment, root);
    },
    submit(e, root) {
      const el = partOf(e, PART), form = el && e.target.closest(FORM);
      if (!form) return;
      e.preventDefault();
      submit(el, form, root);
    },
    input(e) { const form = partOf(e, PART) && e.target.closest(FORM); if (form?.dataset.is === 'failed') form.removeAttribute('data-is'); },
    keydown(e) {
      const form = partOf(e, PART) && e.target.closest(FORM);
      if (!form || e.key !== 'Enter' || !(e.ctrlKey || e.metaKey) || e.isComposing || e.defaultPrevented) return;
      e.preventDefault();
      if (!e.repeat) form.requestSubmit();
    },
  },
});

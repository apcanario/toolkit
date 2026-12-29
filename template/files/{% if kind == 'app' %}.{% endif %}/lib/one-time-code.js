// One-time code: the field for a code from a message or an app. It is one native input in a `field`, so a screen reader hears one field, the phone offers the code by itself, and the value goes with the form.
// The input lies unseen over a row of cells, and the library writes each character into its cell. Before the script runs the cells are away, and it is a plain input.
// Here: what belongs into a code, a paste of all of it, one wrong digit that is typed over, the cell of now, and what the server said (refuse). Label, hint and error are those of field.js.
// Read on 2026-12-29: autocomplete="one-time-code" in the HTML standard, and SC 1.3.5 and 3.3.8 of WCAG 2.2. The rule: parts/one-time-code.json.
import { afterReset, all, define, give, isControlled, named, resetDone, send, set } from './core.js';
import { judge, outside } from './entry.js';

const PART = 'one-time-code', MINE = `[data-part="${PART}"]`;
const cellsOf = el => all(el, '[data-el="cell"]');
const letters = el => el.dataset.takes === 'letters';
const fieldOf = el => el.closest('[data-part="field"]');
/** What belongs into the code: digits, or letters and digits, and letters as capitals. The digits of a keyboard for Chinese or Japanese are digits too. */
const clean = (el, text) => text.normalize('NFKC').replace(letters(el) ? /[^0-9A-Za-z]/g : /[^0-9]/g, '').toUpperCase();
const valueOf = el => clean(el, named(el, 'input').value).slice(0, cellsOf(el).length);
const partWith = target => { const el = target?.closest?.(MINE); return el && target === named(el, 'input') ? el : null; };
const whole = new WeakMap(); // part -> the code that the app has heard of
const refused = new WeakMap(); // part -> the value that the server refused, and the words of its error before that

/** The characters into the cells, and the cell of now: where the next one goes, or what is marked. */
function draw(el) {
  if (isControlled(el)) return;
  const input = named(el, 'input'), cells = cellsOf(el), value = valueOf(el), { selectionStart: from, selectionEnd: to } = input, on = input === input.getRootNode().activeElement && !input.readOnly;
  const first = Math.min(from, cells.length - 1), last = Math.max(first, to - 1);
  cells.forEach((cell, i) => {
    if (cell.textContent !== (value[i] ?? '')) cell.textContent = value[i] ?? '';
    const now = on && i >= first && i <= last;
    if (cell.hasAttribute('data-now') !== now) cell.toggleAttribute('data-now', now);
  });
}
/** The error of refuse() was for the code that the server saw: with the first change it goes, and the words of the app are back. */
function forget(el) {
  if (!refused.has(el)) return;
  const field = fieldOf(el), error = field && named(field, 'error');
  named(el, 'input').setCustomValidity('');
  if (error && !isControlled(field)) { error.hidden = true; error.textContent = refused.get(el).words; }
  refused.delete(el);
}
/** After each change: only what belongs, the cells, and one word to the app when all of it is there. */
function changed(el, composing = false) {
  const input = named(el, 'input'), value = valueOf(el), full = value.length === cellsOf(el).length;
  forget(el);
  // a word that a keyboard still puts together is left alone until the last character
  if (input.value !== value && (!composing || full)) { const at = clean(el, input.value.slice(0, input.selectionStart)).length; input.value = value; input.setSelectionRange(at, at); }
  draw(el);
  judge(fieldOf(el), false);
  if (!full) whole.delete(el);
  else if (whole.get(el) !== value) { whole.set(el, value); send(el, { value }); }
}
/** The code in a text that somebody copied: one word of the right length, or all of it with no spaces and no lines. */
function codeIn(el, text) {
  const n = cellsOf(el).length, words = text.normalize('NFKC').split(letters(el) ? /[^0-9A-Za-z]+/ : /[^0-9]+/).filter(word => word.length === n);
  return clean(el, words.length === 1 ? words[0] : text).slice(0, n);
}
/** As if it was typed: the browser says input and change itself, and can take it back. A whole code goes over all that is there, a part of it over as many characters. */
function put(el, input, text) {
  const { selectionStart: from, selectionEnd: to, value } = input;
  if (text.length === cellsOf(el).length) input.select(); else if (from === to) input.setSelectionRange(from, Math.min(value.length, from + text.length));
  if (document.execCommand('insertText', false, text)) return;
  input.setRangeText(text, input.selectionStart, input.selectionEnd, 'end');
  for (const type of ['input', 'change']) input.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
}

/** The server said no: its words stand in the error, all of the code is marked, and what a person types now begins a new one. */
export function refuse(el, words) {
  resetDone();
  const input = named(el, 'input'), field = fieldOf(el), error = field && named(field, 'error');
  if (!refused.has(el)) refused.set(el, { words: error?.textContent ?? '' });
  refused.get(el).value = input.value;
  input.setCustomValidity(words);
  whole.delete(el);
  if (error && !isControlled(field)) { error.textContent = words; error.hidden = false; }
  input.focus({ preventScroll: true });
  input.select();
  draw(el);
  // no place for the words: then the browser shows them
  if (!error) input.reportValidity();
}

define(PART, {
  sync(el) {
    const input = named(el, 'input'), n = cellsOf(el).length;
    if (!input || !n) return;
    give(input, 'autocomplete', 'one-time-code');
    give(input, 'inputmode', letters(el) ? 'text' : 'numeric');
    give(input, 'maxlength', n);
    give(input, 'pattern', letters(el) ? `[0-9A-Za-z]{${n}}` : `[0-9]{${n}}`);
    if (letters(el)) { give(input, 'autocapitalize', 'characters'); give(input, 'spellcheck', 'false'); }
    // the look makes the row as wide as so many cells
    if (el.style.getPropertyValue('--code-cells') !== String(n)) el.style.setProperty('--code-cells', n);
    set(el, 'data-drawn', '');
    // the app wrote another value: it is no longer the one that it heard of, or that the server refused
    if (whole.has(el) && whole.get(el) !== valueOf(el)) whole.delete(el);
    if (refused.has(el) && refused.get(el).value !== input.value) forget(el);
    draw(el);
  },
  on: {
    beforeinput(e) {
      const el = partWith(e.target), { data } = e;
      if (!el || !data || e.isComposing || !e.cancelable || isControlled(el)) return;
      const text = data.length > 1 ? codeIn(el, data) : clean(el, data), { selectionStart: from, selectionEnd: to, value } = e.target;
      // a text that was dragged here, or a small letter: what belongs goes in, before the browser cuts it at the last cell, and no listener of the app sees the rest
      if (text !== data) { e.preventDefault(); if (text) put(el, e.target, text); }
      // one wrong digit is typed over, and nobody has to take it away first
      else if (from === to && from < value.length) e.target.setSelectionRange(from, Math.min(value.length, from + text.length));
    },
    input(e) { const el = partWith(e.target); if (!el) return; if (isControlled(el)) forget(el); else changed(el, e.isComposing); },
    compositionend(e) { const el = partWith(e.target); if (el && !isControlled(el)) changed(el); },
    paste(e) {
      const el = partWith(e.target), input = e.target;
      if (!el || e.defaultPrevented || isControlled(el) || input.readOnly) return;
      const text = codeIn(el, e.clipboardData?.getData('text') ?? '');
      e.preventDefault();
      if (text) put(el, input, text);
    },
    // the characters of the input do not stand under their cells: a press goes to the cell that a person sees
    click(e) {
      const el = partWith(e.target), input = e.target;
      if (!el || !e.detail || e.detail > 1 || input.selectionStart !== input.selectionEnd) return;
      const at = cellsOf(el).findIndex(cell => e.clientX < cell.getBoundingClientRect().right), i = Math.min(at < 0 ? input.value.length : at, input.value.length);
      input.setSelectionRange(i, i);
      draw(el);
    },
    selectionchange(e, root) { const el = partWith(root.activeElement); if (el) draw(el); },
    // for a browser that does not tell a shadow root of a new selection
    keyup(e) { const el = partWith(e.target); if (el) draw(el); },
    focusin(e) { const el = partWith(e.target); if (el) draw(el); },
    focusout(e) { const el = partWith(e.target); if (el) requestAnimationFrame(() => draw(el)); },
    reset(e) { const { target } = e; afterReset(e, () => { for (const el of [...all(target, MINE), ...outside(target, MINE)]) { forget(el); whole.delete(el); draw(el); } }); },
  },
});

// Number field: a native number input in a `field`, with a button for less and one for more. The value is the browser's own, so it goes with the form, and min, max and step are judged as in any number input.
// Here: the two buttons, Page Up and Page Down, a step for the keys that is larger than the smallest one (data-by), and a wheel that scrolls the page and not the number. Label, hint and error are those of field.js.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/ . Home and End stay with the caret, for a person types here. The rule: parts/number-field.json.
import { define, give, isControlled, isOff, named, partOf, send, set } from './core.js';

const PART = 'number-field', FAR = 10, KEYS = { ArrowUp: 1, ArrowDown: -1, PageUp: FAR, PageDown: -FAR };
const canChange = input => !input.matches(':disabled') && !input.readOnly;
/** The value so many presses on. A copy of the input counts, with the rule of the browser: it holds min, max and step, and 0.1 and 0.2 are 0.3. */
function after(input, presses) {
  const copy = input.cloneNode(), step = Number(input.step) || 1, by = Number(input.dataset.by) || step, steps = Math.max(1, Math.round(by / step)) * Math.abs(presses);
  copy.value = input.value;
  // any number is right: the buttons go to the next whole one
  if (copy.step === 'any') copy.step = '1';
  if (presses > 0) copy.stepUp(steps); else copy.stepDown(steps);
  return copy.value;
}
/** A button that has nowhere to go is off. aria-disabled and not disabled: under a finger it goes off in the middle of some presses. */
const tell = el => {
  const input = named(el, 'input');
  if (input && !isControlled(el)) for (const [name, way] of [['less', -1], ['more', 1]]) { const button = named(el, name); if (button) set(button, 'aria-disabled', !canChange(input) || after(input, way) === input.value); }
};
function go(el, presses) {
  const input = named(el, 'input'), value = after(input, presses);
  if (value === input.value || !send(el, { value })) return;
  input.value = value;
  // the browser says nothing of what a script writes: the field, the form and the app hear it as if it was typed
  for (const type of ['input', 'change']) input.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
}
const partWith = e => { const el = partOf(e, PART); return el && e.target === named(el, 'input') ? el : null; };
const buttonAt = (e, el) => el && e.target.closest('[data-el="less"], [data-el="more"]');

define(PART, {
  sync(el) {
    // the arrows do the same in the input, so the two are no stops of the Tab key
    for (const name of ['less', 'more']) { const button = named(el, name); if (button) give(button, 'tabindex', -1); }
    tell(el);
  },
  on: {
    input(e) { const el = partWith(e); if (el) tell(el); },
    keydown(e) {
      const el = partWith(e), presses = KEYS[e.key];
      if (!el || !presses || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !canChange(e.target)) return;
      e.preventDefault();
      go(el, presses);
    },
    // the focus stays where it is, and with it the keyboard of a phone
    mousedown(e) { if (buttonAt(e, partOf(e, PART))) e.preventDefault(); },
    click(e) {
      const el = partOf(e, PART), button = buttonAt(e, el);
      if (!button || e.defaultPrevented) return;
      // with a mouse one goes on by key; a finger would get a keyboard over the page
      if (e.pointerType === 'mouse') named(el, 'input').focus({ preventScroll: true });
      if (!isOff(button)) go(el, button.dataset.el === 'more' ? 1 : -1);
    },
    // a wheel over the input that has the focus would change the number, and nobody sees it: for this one turn it is read only, so the page scrolls
    wheel({ target }) {
      if (!partWith({ target }) || target.readOnly || target !== target.getRootNode().activeElement) return;
      target.readOnly = true;
      setTimeout(() => { target.readOnly = false; });
    },
  },
});

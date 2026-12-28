// Field with extras: a line round the input of a `field`, with a unit before or after it, a small picture, and a button that shows a password.
// The label, the hint and the error are those of field.js. Here: a press on a unit goes to the input, and the password is seen and hidden again.
import { define, fieldsOf, give, isControlled, isOff, named, partOf, send, set } from './core.js';

const PART = 'field-extras', FIXED = '[data-el="before"], [data-el="after"]';
/** The password as words or as points. The browser keeps the caret: both types have one. */
const turn = (input, on) => { const type = on ? 'text' : 'password'; if (input.type !== type) input.type = type; };
const hide = el => { const button = named(el, 'show'); if (button && !isControlled(el)) { set(button, 'aria-pressed', false); turn(named(el, 'input'), false); } };
const partsIn = form => fieldsOf(form).map(one => partOf({ target: one }, PART)).filter(Boolean);

define(PART, {
  sync(el) {
    const input = named(el, 'input'), button = named(el, 'show');
    // a screen reader has the unit from the label or the hint; alone it would be a word with no place
    for (const one of el.querySelectorAll(FIXED)) give(one, 'aria-hidden', true);
    if (!input || !button) return;
    give(button, 'aria-pressed', false);
    // a password that is seen is still one: nothing corrects it, or sends it away to be checked
    give(input, 'spellcheck', false); give(input, 'autocapitalize', 'none');
    turn(input, button.getAttribute('aria-pressed') === 'true');
  },
  on: {
    // the focus stays in the input, and with it the keyboard of a phone
    mousedown(e) { if (e.target.closest?.(`${FIXED}, [data-el="show"]`) && partOf(e, PART)) e.preventDefault(); },
    click(e) {
      const el = partOf(e, PART), input = el && named(el, 'input'), button = el && e.target.closest('[data-el="show"]');
      if (!input || e.defaultPrevented) return;
      if (e.target.closest(FIXED)) return input.focus();
      if (!button || isOff(button)) return;
      const on = button.getAttribute('aria-pressed') !== 'true';
      if (send(el, { shown: on })) { set(button, 'aria-pressed', on); turn(input, on); }
    },
    // sent as a password: the browser offers to keep it, and does not write it down among the words that one typed before
    submit(e) { if (e.submitter?.formNoValidate || !e.target.matches('[data-part="form"]:invalid')) partsIn(e.target).forEach(hide); }, // the part form stops a wrong one
    reset(e) { partsIn(e.target).forEach(hide); },
  },
});

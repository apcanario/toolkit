// Form: many fields in groups, in one column or two, and a list at the top of what is missing or wrong. A wrong form is not sent: the focus goes to the list, and each line leads to its field.
// The browser knows what is wrong (required, pattern, setCustomValidity). What stands at a field is of entry.js. The library shows the lines that the app wrote, and writes no word.
// Read on 2026-12-27: https://www.w3.org/WAI/tutorials/forms/notifications/ and G139 of WCAG 2.2. The rule: parts/form.json.
import { afterReset, all, define, give, idOf, isControlled, named, resetDone, send, set } from './core.js';

const PART = 'form', FORM = `[data-part="${PART}"]`, CAN = 'input:not([type="hidden"]), select, textarea, button, [tabindex], a[href]';
const isValid = input => !input.willValidate || input.validity.valid;
/** A field of a step that is still to come (form-steps.js) is not asked yet. */
const isRight = input => isValid(input) || !!input.closest('[data-later]');
/** What is wrong, in the order of the page. A set of radios is one answer. */
const wrongOf = form => { const names = new Set(); return [...form.elements].filter(one => !isRight(one) && (one.type !== 'radio' || !names.has(one.name) && names.add(one.name))); };
const linesOf = form => { const box = named(form, 'errors'); return box ? all(box, '[data-el="line"]') : []; };
/** Where a line leads: a field, or what holds some boxes. */
export const goalOf = line => { const id = line.querySelector('a[href^="#"]')?.getAttribute('href').slice(1); return id ? line.getRootNode().getElementById(id) : null; };
const answers = (line, form) => { const goal = goalOf(line); return goal ? [...form.elements].filter(one => one === goal || goal.contains(one) || one.type === 'radio' && goal.type === 'radio' && one.name === goal.name) : []; };
const hide = (one, off) => { if (one.hidden !== off) one.hidden = off; };

/** The focus to a field, or to the first wrong one of a set, with its name and its error in view and not the field alone. */
export function go(goal, form) {
  const many = all(goal, CAN).filter(one => !one.disabled), input = goal.matches(CAN) ? goal : many.find(one => one.validity && !isRight(one)) ?? many[0], part = goal.closest('[data-part]');
  if (!input) return;
  input.focus({ preventScroll: true });
  (part && part !== form && form.contains(part) ? part : goal).scrollIntoView({ block: 'nearest' });
}
/** Look at all answers now, show the list and bring the focus to it: also in code, after a server said no and the app wrote setCustomValidity(). True: each one is right. */
export function look(form) {
  resetDone();
  const wrong = wrongOf(form), box = named(form, 'errors');
  // each field hears that it is wrong, and shows its own error
  for (const one of wrong) one.checkValidity();
  // and one whose rule the app took away in code is right again
  for (const one of form.elements) if (isValid(one)) {
    const part = one.closest('[data-part="field"], [data-part="select"], [data-part="combobox"], [data-part="multiselect"], [data-part="switch-field"]'), error = part && named(part, 'error');
    // the part can hold more than its input: a value with no words, a button
    if (error && one === named(part, 'input') && !error.hidden && send(part, { valid: true })) error.hidden = true;
  }
  if (send(form, { valid: !wrong.length, wrong })) {
    const lines = linesOf(form);
    for (const line of lines) { line.removeAttribute('data-mended'); hide(line, !answers(line, form).some(one => wrong.includes(one))); }
    if (box) hide(box, lines.every(line => line.hidden));
  }
  if (!wrong.length) return true;
  // an app that draws the list itself does it after this
  const focus = () => { if (box && !box.hidden) { box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' }); } else go(wrong[0], form); };
  if (isControlled(form)) setTimeout(focus); else focus();
  return false;
}
/** The list goes, as in a form that nobody sent. */
export function clear(form) { for (const one of [named(form, 'errors'), ...linesOf(form)]) if (one) { hide(one, true); one.removeAttribute('data-mended'); } }
/** A line whose field is right now is told apart, and stays: a list that gets shorter while a person types would move what they type in. */
const mend = ({ target }) => {
  const form = target.form ?? target.closest?.(FORM); // a field can stand outside its form
  if (form?.matches(FORM) && !isControlled(form)) for (const line of linesOf(form)) if (!line.hidden) line.toggleAttribute('data-mended', answers(line, form).every(isValid));
};

define(PART, {
  sync(el, root) {
    const box = named(el, 'errors'), head = box && named(box, 'heading');
    // the list says it, and not the bubble of the browser. With no script the browser stops a wrong form itself
    give(el, 'novalidate', '');
    if (!box) return;
    give(box, 'tabindex', -1);
    // no alert: the focus goes there, so it is read, and an alert would say it a second time
    give(box, 'role', 'group');
    if (head && !box.hasAttribute('aria-label') && !root.getElementById(box.getAttribute('aria-labelledby') ?? '')) set(box, 'aria-labelledby', idOf(head, root));
  },
  on: {
    // on the way down, before the app hears it: as in a browser with no script, a wrong form sends no submit
    submit(e) { if (e.target.matches(FORM) && !e.submitter?.formNoValidate && !look(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } },
    input: mend,
    change: mend,
    click(e) {
      const link = e.target.closest?.(`${FORM} [data-el="errors"] a[href^="#"]`), goal = link && goalOf(link.closest('[data-el="line"]') ?? link.parentElement);
      if (!goal || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      go(goal, link.closest(FORM));
    },
    reset(e) { const { target } = e; if (target.matches(FORM)) afterReset(e, () => { if (!isControlled(target)) clear(target); }); },
  },
});

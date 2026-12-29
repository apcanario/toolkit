// Number field: a native number input in a `field`, with a button for less and one for more. The value is the browser's own, so it goes with the form, and min, max and step are judged as in any number input.
// Here: the two buttons, Page Up and Page Down, a step for the keys that is larger than the smallest one (data-by), and a wheel that scrolls the page and not the number. Label, hint and error are those of field.js.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/ . Home and End stay with the caret, for a person types here. The rule: parts/number-field.json.
import { all, define, give, isControlled, isOff, named, partOf, redrawn, send, set } from './core.js';
import { outside } from './entry.js';

const PART = 'number-field', FAR = 10, KEYS = { ArrowUp: 1, ArrowDown: -1, PageUp: FAR, PageDown: -FAR };
const canChange = input => !input.matches(':disabled') && !input.readOnly;
const same = (a, b) => a === b || a !== '' && b !== '' && Number(a) === Number(b);
/** How many places a number has after its point: "0.07" has 2, "1e-7" has 7. */
const places = text => { const [digits, power = 0] = text.toLowerCase().split('e'); return Math.max(0, (digits.split('.')[1] ?? '').length - Number(power)); };
/** With step="any" the browser does not count: one press adds `by`, with as many places as the two numbers have. */
function free(input, by, presses) {
  const now = Number(input.value), move = by * presses, { min, max } = input;
  let to = Number((now + move).toFixed(Math.min(100, Math.max(places(input.value), places(String(by))))));
  if (max !== '') to = Math.min(to, Number(max));
  if (min !== '') to = Math.max(to, Number(min));
  // over the most there is no more, and under the least no less
  return input.value !== '' && (to - now) * move <= 0 ? input.value : String(to);
}
/** The value so many presses on. A copy of the input counts, with the rule of the browser: it holds min, max and step, and 0.1 and 0.5 are 0.6. */
function after(input, presses) {
  const step = Number(input.step) || 1, by = Number(input.dataset.by) || step;
  if (input.step.toLowerCase() === 'any') return free(input, by, presses);
  const copy = input.cloneNode(), steps = Math.max(1, Math.round(by / step)) * Math.abs(presses);
  copy.value = input.value;
  if (presses > 0) copy.stepUp(steps); else copy.stepDown(steps);
  // empty, one less: Chromium begins at the least, and Safari does nothing
  if (presses < 0 && !copy.value && input.min !== '') copy.value = input.min;
  return copy.value;
}
/** A button that has nowhere to go is off. aria-disabled and not disabled: under a finger it goes off in the middle of some presses. */
const tell = el => {
  const input = named(el, 'input');
  if (input && !isControlled(el)) for (const [name, way] of [['less', -1], ['more', 1]]) { const button = named(el, name); if (button) set(button, 'aria-disabled', !canChange(input) || same(after(input, way), input.value)); }
};
function go(el, presses, root) {
  const input = named(el, 'input'), { id } = input, focused = input === root.activeElement, drawn = () => redrawn(input, input, id, root, focused, now => now);
  // asked again at each press: an app can turn a field off, or write a number, and say nothing
  if (!canChange(input)) return tell(el);
  const value = after(input, presses);
  if (same(value, input.value)) return tell(el);
  const does = send(el, { value });
  if (drawn() || !does) return;
  input.value = value;
  // the browser says nothing of what a script writes: the field, the form and the app hear it as if it was typed. As its own, a change stays in its shadow root
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  drawn();
  (input.isConnected ? input : id && root.getElementById(id))?.dispatchEvent(new Event('change', { bubbles: true }));
}
// a fieldset that goes off or on says no event, and takes all that is in it along
const MINE = `[data-part="${PART}"]`, watched = new WeakSet();
const watch = set => { if (watched.has(set)) return; watched.add(set); new MutationObserver(() => all(set, MINE).forEach(tell)).observe(set, { attributeFilter: ['disabled'] }); };
const partWith = e => { const el = partOf(e, PART); return el && e.target === named(el, 'input') ? el : null; };
const buttonAt = (e, el) => el && e.target.closest('[data-el="less"], [data-el="more"]');

define(PART, {
  sync(el) {
    // the arrows do the same in the input, so the two are no stops of the Tab key
    for (const name of ['less', 'more']) { const button = named(el, name); if (button) give(button, 'tabindex', -1); }
    for (let set = el.closest('fieldset'); set; set = set.parentElement?.closest('fieldset')) watch(set);
    tell(el);
  },
  on: {
    // what is in the form, core.js brings in line itself
    reset({ target }) { setTimeout(() => outside(target, MINE).forEach(tell)); },
    input(e) { const el = partWith(e); if (el) tell(el); },
    keydown(e, root) {
      const el = partWith(e), presses = KEYS[e.key];
      if (!el || !presses || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !canChange(e.target)) return;
      e.preventDefault();
      go(el, presses, root);
    },
    // the focus stays where it is, and with it the keyboard of a phone
    mousedown(e) { if (buttonAt(e, partOf(e, PART))) e.preventDefault(); },
    click(e, root) {
      const el = partOf(e, PART), button = buttonAt(e, el);
      if (!button || e.defaultPrevented) return;
      // with a mouse one goes on by key; a finger would get a keyboard over the page
      if (e.pointerType === 'mouse') named(el, 'input').focus({ preventScroll: true });
      if (!isControlled(el) || !isOff(button)) go(el, button.dataset.el === 'more' ? 1 : -1, root);
    },
    // a wheel over the input that has the focus would change the number, and nobody sees it: for this one turn it is read only, so the page scrolls. It ends before the next picture is drawn
    wheel({ target }) {
      if (!partWith({ target }) || target.readOnly || target !== target.getRootNode().activeElement) return;
      target.readOnly = true;
      requestAnimationFrame(() => { target.readOnly = false; });
    },
  },
});

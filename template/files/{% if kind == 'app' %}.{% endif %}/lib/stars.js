// Stars: gives a score from one to five, with native radios in a fieldset, or shows one that others gave (data-kind="shown"). The radios have the keys, the value for the form and the reset from the browser.
// Here: the words of the one that is chosen, a button that takes it back, for no key of a radio does that, and how far the stars of a score are full.
// Read on 2026-12-29: https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio-rating/ . The rule: parts/stars.json.
import { all, define, give, isControlled, named, partOf, send } from './core.js';
import { outside, withSets } from './entry.js';
import { hideIt } from './said.js';

const PART = 'stars', MINE = `[data-part="${PART}"]`, MOST = 5;
const boxesOf = el => all(el, '[data-el="box"]'), chosenOf = el => boxesOf(el).find(box => box.checked);

function draw(el) {
  if (el.dataset.kind === 'shown') {
    const at = Math.min(MOST, Math.max(0, parseFloat(el.dataset.at) || 0)), whole = Math.floor(at);
    // two numbers, for a look has a gap between two stars, and no part of a star is in it
    for (const [name, value] of [['--whole', whole], ['--piece', +(at - whole).toFixed(3)]]) if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value);
    return;
  }
  const on = chosenOf(el), says = named(el, 'says'), words = (on ? on.closest('label')?.textContent : says?.dataset.none)?.trim() ?? '';
  // the radio says its own words: the line does not say them again
  if (says) { give(says, 'aria-live', 'off'); if (says.textContent !== words) says.textContent = words; }
  hideIt(named(el, 'clear'), !on || on.matches(':disabled'));
}

const sets = withSets(MINE, el => { if (!isControlled(el)) draw(el); });
let held = false; // Enter took them back and is still down

define(PART, {
  sync(el) { draw(el); sets(el); },
  on: {
    change(e) { const el = partOf(e, PART); if (el && !isControlled(el)) draw(el); },
    click(e) {
      const el = partOf(e, PART), on = el && e.target.closest('[data-el="clear"]') && chosenOf(el);
      if (!on || !send(el, { value: '' })) return;
      held = true;
      on.checked = false;
      draw(el);
      // the button is gone: the focus is where one gives them
      boxesOf(el)[0].focus({ preventScroll: true });
      for (const type of ['input', 'change']) on.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
    },
    // the focus is on a star, and the key is still down: it sends no form
    keydown(e) { if (!e.repeat) held = false; else if (held && e.key === 'Enter') e.preventDefault(); },
    // what is in the form, core.js brings in line itself
    reset({ target }) { setTimeout(() => { for (const el of outside(target, MINE)) if (!isControlled(el)) draw(el); }); },
  },
});

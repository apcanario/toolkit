// Entry: what field and select do in the same way. No part of its own: ui/take.py brings it with the two.
import { all, give, idOf, isControlled, named, partOf, send, set } from './core.js';

/** The parts of a form that stand outside it: their input has form="<id>". A field with the name "elements" hides the list of the form, so it is read from the class. */
export const outside = (form, selector) => form.localName !== 'form' ? [] : [...Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, 'elements').get.call(form)].filter(one => !form.contains(one)).map(one => one.closest(selector)).filter(Boolean);

/** A fieldset round a part that goes on or off says no event, and takes all that is in it along: again(part) is called for each part in it. Gives back what a part calls in its sync(). */
export function withSets(selector, again) {
  const watched = new WeakSet();
  return el => { for (let set = el.parentElement?.closest('fieldset'); set; set = set.parentElement?.closest('fieldset')) {
    if (watched.has(set)) continue;
    const here = set;
    watched.add(here);
    new MutationObserver(() => all(here, selector).forEach(again)).observe(here, { attributeFilter: ['disabled'] });
  } };
}

// One input with a label, a hint and an error: field and select
/** late: the person has left it, so an error may show. */
export const judge = (el, late) => {
  const input = el && named(el, 'input'), error = el && named(el, 'error');
  if (!input || !error) return;
  const valid = input.validity.valid;
  // a person who still types is not told of an error; one that is there goes when it is repaired
  if (valid !== error.hidden && (valid || late) && send(el, { valid })) error.hidden = valid;
};

/** `name`: the data-part. */
export const entry = name => ({
  sync(el, root) {
    const input = named(el, 'input'), label = named(el, 'label'), error = named(el, 'error');
    if (!input) return;
    if (label?.localName === 'label' && !label.contains(input)) give(label, 'for', idOf(input, root));
    const wrong = !!error && !error.hidden && error.textContent.trim() !== '';
    if (error) give(error, 'role', 'alert');
    // words that the app tied to the input itself stay
    const own = [named(el, 'hint'), error].filter(Boolean).map(x => idOf(x, root)), others = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && !own.includes(id));
    const ids = [...others, ...own.filter(id => { const x = root.getElementById(id); return x && !x.hidden && x.textContent.trim(); })].join(' ');
    if (ids) set(input, 'aria-describedby', ids); else input.removeAttribute('aria-describedby');
    if (error) set(input, 'aria-invalid', wrong);
  },
  on: {
    input(e) { judge(partOf(e, name), false); },
    change(e) { judge(partOf(e, name), true); },
    invalid(e) { judge(partOf(e, name), true); },
    reset(e) { const { target } = e; setTimeout(() => { if (e.defaultPrevented) return; const mine = `[data-part="${name}"]`; for (const el of [...all(target, mine), ...outside(target, mine)]) { const error = named(el, 'error'); if (error && !isControlled(el)) error.hidden = true; } }); },
  },
});

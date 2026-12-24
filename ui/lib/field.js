// Field: a native text input or textarea. The library ties the label, the hint and the error to it, and shows the error when the browser says
// that the value is not valid. The rule is a native one (required, pattern, type) or the app's own, given with setCustomValidity().
// select.js takes the same behaviour for a native select: entry('select').
import { all, define, give, idOf, isControlled, named, partOf, send, set } from './core.js';

const judge = (el, late) => {
  const input = el && named(el, 'input'), error = el && named(el, 'error');
  if (!input || !error) return;
  const valid = input.validity.valid;
  // a person who still types is not told of an error; one that is there goes when it is repaired
  if (valid !== error.hidden && (valid || late) && send(el, { valid })) error.hidden = valid;
};

/** What a part with one entry does: its label, its hint, its error. `name`: the data-part. */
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
    reset({ target }) { setTimeout(() => { for (const el of all(target, `[data-part="${name}"]`)) { const error = named(el, 'error'); if (error && !isControlled(el)) error.hidden = true; } }); },
  },
});

define('field', entry('field'));

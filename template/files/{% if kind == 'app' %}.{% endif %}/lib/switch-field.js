// Switch field: a setting in a form that is saved with the rest. It is a native checkbox with the role switch, so its name and value go with the form, a reset turns it back, and a fieldset that is off takes it out: all of that is the browser's.
// Here: the role when it is missing, and the hint and the error as in a field (entry.js). A setting that acts at once is switch.js.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/switch/examples/switch-checkbox/ . The rule: parts/switch-field.json.
import { define, give, named } from './core.js';
import { entry } from './entry.js';

const PART = 'switch-field', base = entry(PART);

define(PART, {
  sync(el, root) {
    const input = named(el, 'input');
    if (input) give(input, 'role', 'switch');
    base.sync(el, root);
  },
  on: base.on,
});

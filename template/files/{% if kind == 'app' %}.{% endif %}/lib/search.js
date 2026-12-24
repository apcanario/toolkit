// Search: a native input of the type search. The library adds the button that empties it, the same in each browser: it is there while there are words,
// and the focus goes back to the input. What is found is the app's: it listens to `input`.
import { define, give, isControlled, named, partOf, send } from './core.js';

const show = el => { const input = named(el, 'input'), clear = named(el, 'clear'); if (input && clear && clear.hidden !== !input.value) clear.hidden = !input.value; };
function empty(el) {
  const input = named(el, 'input');
  if (!input.value || input.disabled || input.readOnly) return;
  if (send(el, { value: '' })) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
  input.focus();
}

define('search', {
  sync(el) { const found = named(el, 'found'); if (found) give(found, 'role', 'status'); show(el); },
  on: {
    input(e) { const el = partOf(e, 'search'); if (el && !isControlled(el)) show(el); },
    click(e) { if (e.target.closest?.('[data-el="clear"]')) { const el = partOf(e, 'search'); if (el) empty(el); } },
    // some browsers do it and some do not. With words in it the key is for the search, and a sheet round it stays open
    keydown(e) { const el = e.key === 'Escape' && !e.isComposing && !e.defaultPrevented && partOf(e, 'search'); if (el && e.target === named(el, 'input') && e.target.value) { e.preventDefault(); empty(el); } },
    reset({ target }) { setTimeout(() => { for (const el of target.querySelectorAll('[data-part="search"]')) if (!isControlled(el)) show(el); }); },
  },
});

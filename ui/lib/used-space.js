// Used space: how much of a place that has an end is full, with the native element: 8 of 10 GB. The app writes the numbers and all the words; the library says which line is true now, and a screen reader hears it when that changes, and no step between.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/meter/ (no progress bar, for no job goes to its end here; the value in words). The rule: parts/used-space.json.
import { define, give, idOf, named, set } from './core.js';
import { hideIt } from './said.js';

const LINES = ['near', 'full', 'over'], words = el => el?.textContent.trim() ?? '';
/** What the numbers say. As they are written: the property `value` of a meter never says more than its max. */
function stand(bar) {
  const has = name => bar.hasAttribute(name) && Number.isFinite(parseFloat(bar.getAttribute(name))), at = name => parseFloat(bar.getAttribute(name));
  if (!has('value')) return 'none';
  const most = has('max') ? at('max') : 1, value = at('value');
  return value > most ? 'over' : value === most ? 'full' : value >= at('high') ? 'near' : 'good';
}
define('used-space', {
  sync(el, root) {
    const bar = named(el, 'bar'), label = named(el, 'label'), said = named(el, 'said'), small = el.hasAttribute('data-small');
    if (!bar) return;
    const is = stand(bar);
    set(el, 'data-is', is);
    if (label?.localName === 'label') give(label, 'for', idOf(bar, root)); else if (label && !bar.ariaLabel) give(bar, 'aria-labelledby', idOf(label, root));
    if (said && !small) give(said, 'role', 'status'); // in a table many of them would speak
    for (const name of LINES) hideIt(named(el, name), name !== is);
    // a person who goes to the bar hears "8 of 10 GB" and not "80 %"; in a table the line is not seen, so it is heard here
    const text = [words(named(el, 'value')), small ? words(named(el, is)) : ''].filter(Boolean).join('. ');
    if (text) set(bar, 'aria-valuetext', text); else bar.removeAttribute('aria-valuetext');
  },
});

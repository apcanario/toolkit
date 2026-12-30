// Count: how many are new, on a thing. The app writes one number, data-count; from it come the short number that one sees, the whole number that one hears, and nothing at all when it is 0.
// It says nothing aloud by itself: a number that jumps while a person works is for the app to say, or not. The rule: parts/count.json.
import { define, named } from './core.js';
import { wordsFor } from './plural.js';
import { hideIt } from './said.js';

const PART = 'count', MOST = 99;
const put = (el, text) => { if (el && text !== undefined && el.textContent !== text) el.textContent = text; };

define(PART, {
  sync(el) {
    const { count = '', most } = el.dataset, n = Math.floor(+count), top = +most > 0 ? +most : MOST;
    if (!count.trim() || !(n >= 0)) return; // the app wrote it all itself
    hideIt(el, n === 0);
    if (!n) return;
    put(named(el, 'number'), n > top ? `${top}+` : String(n));
    put(named(el, 'words'), wordsFor(el, n));
  },
});
